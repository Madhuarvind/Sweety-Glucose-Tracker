const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { HttpError, asyncRoute } = require('../lib/http');
const { todayInZone } = require('../lib/dates');

function authRoutes(pool, config) {
    const router = express.Router();

    function sendSession(res, user, status = 200) {
        const token = jwt.sign({}, config.jwtSecret, {
            subject: String(user.id), expiresIn: '2h', algorithm: 'HS256'
        });
        res.status(status).json({
            token, user: { id: user.id, name: user.name, email: user.email },
            today: todayInZone(config.timeZone), timeZone: config.timeZone
        });
    }

    router.post('/register', asyncRoute(async (req, res) => {
        const body = req.body || {};
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
        const password = body.password;
        if (!name || name.length > 100) throw new HttpError(400, 'Please enter a name (1–100 characters).');
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new HttpError(400, 'Please enter a valid email.');
        }
        if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
            throw new HttpError(400, 'Password must have at least 8 characters and at most 72 UTF-8 bytes.');
        }

        const hash = await bcrypt.hash(password, 12);
        try {
            const result = await pool.query(
                'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
                [name, email, hash]
            );
            sendSession(res, result.rows[0], 201);
        } catch (error) {
            if (error.code === '23505') throw new HttpError(409, 'An account with this email already exists.');
            throw error;
        }
    }));

    router.post('/login', asyncRoute(async (req, res) => {
        const body = req.body || {};
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
        const password = body.password;
        if (!email || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
            throw new HttpError(401, 'Invalid email or password.');
        }
        const result = await pool.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [email]);
        const user = result.rows[0];
        if (!user || !await bcrypt.compare(password, user.password_hash)) {
            throw new HttpError(401, 'Invalid email or password.');
        }
        sendSession(res, user);
    }));

    return router;
}

module.exports = authRoutes;
