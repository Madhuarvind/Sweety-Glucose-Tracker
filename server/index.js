const { Pool } = require('pg');
const { loadConfig } = require('./config');
const createApp = require('./app');

async function main() {
    const config = loadConfig();
    const pool = new Pool({ connectionString: config.databaseUrl });
    try {
        await pool.query('SELECT 1');
    } catch (error) {
        await pool.end();
        throw error;
    }
    pool.on('error', error => console.error('Database connection error:', error.code || error.name));
    const server = createApp(pool, config).listen(config.port, () => console.log('Sweety API listening on port ' + config.port));
    function shutdown() {
        server.close(() => pool.end().catch(() => { process.exitCode = 1; }));
    }
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
