const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

function loadConfig() {
    const { DATABASE_URL, JWT_SECRET } = process.env;
    if (!DATABASE_URL) throw new Error('DATABASE_URL is required.');
    if (!JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith('replace-this')) {
        throw new Error('Set JWT_SECRET to a random secret of at least 32 characters.');
    }
    const timeZone = process.env.APP_TIME_ZONE || 'Asia/Kolkata';
    // Fail at startup if the timezone is invalid.
    new Intl.DateTimeFormat('en', { timeZone }).format();
    return {
        databaseUrl: DATABASE_URL,
        jwtSecret: JWT_SECRET,
        timeZone,
        port: Number(process.env.PORT || 3000),
        clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
    };
}

module.exports = { loadConfig };
