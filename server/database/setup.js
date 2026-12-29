const fs = require('node:fs/promises');
const path = require('node:path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

async function setup() {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    try {
        const sql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
        await pool.query(sql);
        console.log('Database tables are ready.');
    } finally {
        await pool.end();
    }
}
setup().catch(error => { console.error(error.message); process.exitCode = 1; });
