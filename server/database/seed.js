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
        const previous = reportRanges(today).monthly.end;
        const samples = [
            [today, 'morning', 98], [today, 'breakfast', 126],
            [today, 'lunch', 145], [today, 'dinner', 121],
            [previous, 'morning', 102], [previous, 'lunch', 138]
        ];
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
