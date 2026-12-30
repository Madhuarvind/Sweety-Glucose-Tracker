const express = require('express');
const { HttpError, asyncRoute } = require('../lib/http');
const { validateReading, validateDate, readingId, SLOT_LABELS } = require('../lib/readings');

const columns = 'id, reading_date::text AS date, time_slot AS slot, glucose_value AS value';
const slotOrder = "CASE time_slot WHEN 'morning' THEN 1 WHEN 'breakfast' THEN 2 WHEN 'lunch' THEN 3 ELSE 4 END";

function readingsRoutes(pool, config) {
    const router = express.Router();

    async function checkAvailability(userId, reading, excludeId = null) {
        const result = await pool.query(
            'SELECT time_slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND ($3::integer IS NULL OR id <> $3)',
            [userId, reading.date, excludeId]
        );
        if (result.rows.length >= 4) throw new HttpError(409, 'You can add only 4 readings per day.');
        if (result.rows.some(row => row.time_slot === reading.slot)) {
            throw new HttpError(409, 'You already have an ' + SLOT_LABELS[reading.slot] + ' reading for this date.');
        }
    }

    // The database UNIQUE and CHECK constraints also protect against simultaneous requests.
    async function handleConflict(error, userId, reading, excludeId = null) {
        if (error.code !== '23505') throw error;
        await checkAvailability(userId, reading, excludeId);
        throw new HttpError(409, 'A reading already exists for this slot and date. Please refresh.');
    }

    router.get('/', asyncRoute(async (req, res) => {
        const { date } = req.query;
        if (date !== undefined) validateDate(date, config.timeZone);
        const parsePage = (value, fallback) => value === undefined
            ? fallback : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
        const page = parsePage(req.query.page, 1);
        const limit = parsePage(req.query.limit, 20);
        if (!Number.isInteger(page) || page < 1 || page > 1000000 ||
            !Number.isInteger(limit) || limit < 1 || limit > 100) {
            throw new HttpError(400, 'Page must be positive and limit must be between 1 and 100.');
        }
        const params = [req.userId, date || null];
        const where = ' WHERE user_id = $1 AND ($2::date IS NULL OR reading_date = $2)';
        const [rows, count] = await Promise.all([
            pool.query('SELECT ' + columns + ' FROM readings' + where +
                ' ORDER BY reading_date DESC, ' + slotOrder + ' LIMIT $3 OFFSET $4',
                [...params, limit, (page - 1) * limit]),
            pool.query('SELECT COUNT(*)::int AS total FROM readings' + where, params)
        ]);
        res.json({ readings: rows.rows, total: count.rows[0].total, page, limit });
    }));

    router.get('/:id', asyncRoute(async (req, res) => {
        const id = readingId(req.params.id);
        const result = await pool.query('SELECT ' + columns + ' FROM readings WHERE id = $1 AND user_id = $2', [id, req.userId]);
        if (!result.rowCount) throw new HttpError(404, 'Reading not found.');
        res.json(result.rows[0]);
    }));

    router.post('/', asyncRoute(async (req, res) => {
        const reading = validateReading(req.body, config.timeZone);
        await checkAvailability(req.userId, reading);
        try {
            const result = await pool.query(
                'INSERT INTO readings (user_id, reading_date, time_slot, glucose_value) VALUES ($1, $2, $3, $4) RETURNING ' + columns,
                [req.userId, reading.date, reading.slot, reading.value]
            );
            res.status(201).json(result.rows[0]);
        } catch (error) {
            await handleConflict(error, req.userId, reading);
        }
    }));

    router.put('/:id', asyncRoute(async (req, res) => {
        const id = readingId(req.params.id);
        const existing = await pool.query('SELECT id FROM readings WHERE id = $1 AND user_id = $2', [id, req.userId]);
        if (!existing.rowCount) throw new HttpError(404, 'Reading not found.');
        const reading = validateReading(req.body, config.timeZone);
        await checkAvailability(req.userId, reading, id);
        try {
            const result = await pool.query(
                'UPDATE readings SET reading_date = $1, time_slot = $2, glucose_value = $3, updated_at = NOW() WHERE id = $4 AND user_id = $5 RETURNING ' + columns,
                [reading.date, reading.slot, reading.value, id, req.userId]
            );
            if (!result.rowCount) throw new HttpError(404, 'Reading not found.');
            res.json(result.rows[0]);
        } catch (error) {
            await handleConflict(error, req.userId, reading, id);
        }
    }));

    router.delete('/:id', asyncRoute(async (req, res) => {
        const result = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [readingId(req.params.id), req.userId]);
        if (!result.rowCount) throw new HttpError(404, 'Reading not found.');
        res.status(204).end();
    }));

    return router;
}

module.exports = readingsRoutes;
