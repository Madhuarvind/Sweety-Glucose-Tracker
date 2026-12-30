const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const authenticate = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const readingsRoutes = require('./routes/readings');
const reportRoutes = require('./routes/reports');
const { todayInZone } = require('./lib/dates');

function createApp(pool, config) {
    const app = express();
    app.disable('x-powered-by');
    app.use(cors({ origin: config.clientOrigin }));
    app.use((req, res, next) => {
        res.set('X-Content-Type-Options', 'nosniff');
        res.set('X-Frame-Options', 'DENY');
        res.set('Referrer-Policy', 'no-referrer');
        next();
    });
    app.use('/api', (req, res, next) => {
        res.set('Cache-Control', 'no-store');
        next();
    });
    app.use(express.json({ limit: '16kb' }));

    app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
    app.get('/api/meta', (req, res) => res.json({ today: todayInZone(config.timeZone), timeZone: config.timeZone }));
    app.use('/api/auth', authRoutes(pool, config));
    app.use('/api/readings', authenticate(config.jwtSecret), readingsRoutes(pool, config));
    app.use('/api/reports', authenticate(config.jwtSecret), reportRoutes(pool, config));
    app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));

    const clientDist = path.resolve(__dirname, '../client/dist');
    if (fs.existsSync(path.join(clientDist, 'index.html'))) {
        app.use(express.static(clientDist));
        app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
    }

    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON request.' });
        if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
        const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
        // Do not log request bodies, passwords, tokens or glucose readings.
        if (status === 500) console.error('Server error:', error.code || error.name);
        res.status(status).json({ message: status === 500 ? 'Something went wrong. Please try again.' : error.message });
    });

    return app;
}

module.exports = createApp;
