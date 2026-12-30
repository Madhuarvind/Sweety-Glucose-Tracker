const path = require('node:path');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const { todayInZone, reportRanges } = require('../lib/dates');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

async function seed() {
    const password = process.env.DEMO_PASSWORD;
    if (!process.env.DATABASE_URL || !password || password.length < 8 || Buffer.byteLength(password) > 72) {
        throw new Error('Set DATABASE_URL and a valid DEMO_PASSWORD in .env first.');
    }
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    let client;
    try {
        client = await pool.connect();
        await client.query('BEGIN');
        const hash = await bcrypt.hash(password, 12);
        const email = 'demo@example.com';
        await client.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING', ['Demo Patient', email, hash]);
        const result = await client.query('SELECT id, password_hash FROM users WHERE email = $1', [email]);
        const user = result.rows[0];
        if (!await bcrypt.compare(password, user.password_hash)) {
            throw new Error('Existing demo account has a different password. Use a fresh local database or the existing password.');
        }
        const today = todayInZone(process.env.APP_TIME_ZONE || 'Asia/Kolkata');
        const ranges = reportRanges(today);
        const previous = ranges.monthly.end;
        const earlier = (date, days) => {
            const d = new Date(date + 'T00:00:00Z');
            d.setUTCDate(d.getUTCDate() - days);
            return d.toISOString().slice(0, 10);
        };
        const samples = [
            [today, 'morning', 98], [today, 'breakfast', 126],
            [today, 'lunch', 145], [today, 'dinner', 121],
            [previous, 'morning', 102], [previous, 'lunch', 138]
        ];
        // Synthetic sample readings from several dates illustrate the trend chart.
        for (const [index, offset] of [2, 5, 8, 12, 16, 20].entries()) {
            const currentDay = earlier(today, offset);
            const previousDay = earlier(previous, offset);
            if (currentDay >= ranges.monthToDate.start) {
                samples.push([currentDay, 'morning', 92 + index * 3],
                    [currentDay, 'lunch', 137 + (index % 3) * 7]);
            }
            if (previousDay >= ranges.monthly.start) {
                samples.push([previousDay, 'morning', 97 + index * 2],
                    [previousDay, 'dinner', 142 - index * 3]);
            }
        }
        for (const [date, slot, value] of samples) {
            await client.query('INSERT INTO readings (user_id, reading_date, time_slot, glucose_value) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, reading_date, time_slot) DO NOTHING', [user.id, date, slot, value]);
        }
        await client.query('COMMIT');
        console.log('Synthetic demo data ready. Login with demo@example.com and your DEMO_PASSWORD.');
    } catch (error) {
        if (client) await client.query('ROLLBACK');
        throw error;
    } finally {
        if (client) client.release();
        await pool.end();
    }
}

seed().catch(error => { console.error(error.message); process.exitCode = 1; });
