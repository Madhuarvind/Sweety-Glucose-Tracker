const express = require('express');
const { asyncRoute } = require('../lib/http');
const { validateDate } = require('../lib/readings');
const { todayInZone, reportRanges } = require('../lib/dates');

function reportRoutes(pool, config) {
    const router = express.Router();

    async function summarize(userId, range) {
        if (!range.start) return { ...range, highest: null, lowest: null, average: null, count: 0 };
        const result = await pool.query(
            'SELECT MAX(glucose_value) AS highest, MIN(glucose_value) AS lowest, ROUND(AVG(glucose_value), 1)::float AS average, COUNT(*)::int AS count ' +
            'FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3',
            [userId, range.start, range.end]
        );
        return { ...range, ...result.rows[0] };
    }

    async function periodReadings(userId, range) {
        if (!range.start) return [];
        const result = await pool.query(
            "SELECT reading_date::text AS date, time_slot AS slot, glucose_value AS value " +
            "FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3 " +
            "ORDER BY reading_date, CASE time_slot WHEN 'morning' THEN 1 WHEN 'breakfast' THEN 2 WHEN 'lunch' THEN 3 ELSE 4 END",
            [userId, range.start, range.end]
        );
        return result.rows;
    }

    router.get('/', asyncRoute(async (req, res) => {
        const date = validateDate(req.query.date === undefined ? todayInZone(config.timeZone) : req.query.date, config.timeZone);
        const ranges = reportRanges(date);
        const [daily, monthToDate, monthly, readings, currentRows, previousRows] = await Promise.all([
            summarize(req.userId, ranges.daily),
            summarize(req.userId, ranges.monthToDate),
            summarize(req.userId, ranges.monthly),
            pool.query("SELECT id, reading_date::text AS date, time_slot AS slot, glucose_value AS value FROM readings WHERE user_id = $1 AND reading_date = $2 ORDER BY CASE time_slot WHEN 'morning' THEN 1 WHEN 'breakfast' THEN 2 WHEN 'lunch' THEN 3 ELSE 4 END", [req.userId, date]),
            periodReadings(req.userId, ranges.monthToDate),
            periodReadings(req.userId, ranges.monthly)
        ]);
        res.json({ date, daily: { ...daily, readings: readings.rows }, monthToDate, monthly,
            periodReadings: { monthToDate: currentRows, monthly: previousRows } });
    }));

    return router;
}

module.exports = reportRoutes;
