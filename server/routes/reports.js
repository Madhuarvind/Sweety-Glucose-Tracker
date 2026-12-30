const express = require('express');
const { asyncRoute } = require('../lib/http');
const { validateDate } = require('../lib/readings');
const { todayInZone, reportRanges } = require('../lib/dates');
const { buildReports } = require('../lib/reports');

function reportRoutes(pool, config) {
    const router = express.Router();

    router.get('/', asyncRoute(async (req, res) => {
        const date = validateDate(req.query.date === undefined ? todayInZone(config.timeZone) : req.query.date, config.timeZone);
        const ranges = reportRanges(date);

        // One consistent database snapshot, covering at most two calendar months.
        // The unique daily-slot constraint limits this to at most 248 readings.
        const result = await pool.query(
            "SELECT id, reading_date::text AS date, time_slot AS slot, glucose_value AS value " +
            "FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3 " +
            "ORDER BY reading_date, CASE time_slot WHEN 'morning' THEN 1 WHEN 'breakfast' THEN 2 WHEN 'lunch' THEN 3 ELSE 4 END",
            [req.userId, ranges.monthly.start || ranges.monthToDate.start, date]
        );

        res.json(buildReports(date, ranges, result.rows));
    }));

    return router;
}

module.exports = reportRoutes;
