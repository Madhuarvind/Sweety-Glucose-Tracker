const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const request = require('supertest');
const createApp = require('../app');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

let admin, pool, api, tokenA, tokenB, userA;
const schema = 'test_' + randomUUID().replaceAll('-', '');
const password = 'Test-only-password123!';
const config = { jwtSecret: 'integration-tests-only-not-a-real-secret', timeZone: 'Asia/Kolkata', clientOrigin: 'http://localhost:5173' };
const auth = token => 'Bearer ' + token;

before(async () => {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) throw new Error('Set TEST_DATABASE_URL to a dedicated PostgreSQL test database.');
    if (url === process.env.DATABASE_URL) throw new Error('Test and app database URLs must differ.');
    admin = new Pool({ connectionString: url });
    await admin.query('CREATE SCHEMA ' + schema);
    pool = new Pool({ connectionString: url, options: '-c search_path=' + schema });
    await pool.query(await fs.readFile(path.resolve(__dirname, '../database/schema.sql'), 'utf8'));
    api = request(createApp(pool, config));
    const first = await api.post('/api/auth/register').send({ name: 'Test A', email: 'a@example.com', password });
    const second = await api.post('/api/auth/register').send({ name: 'Test B', email: 'b@example.com', password });
    assert.equal(first.status, 201, JSON.stringify(first.body));
    assert.equal(second.status, 201, JSON.stringify(second.body));
    tokenA = first.body.token;
    tokenB = second.body.token;
    userA = first.body.user;
});

after(async () => {
    if (pool) await pool.end();
    if (admin) {
        try { await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); }
        finally { await admin.end(); }
    }
});

function add(token, date, slot, value) {
    return api.post('/api/readings').set('Authorization', auth(token)).send({ date, slot, value });
}
function get(path, token = tokenA) {
    return api.get('/api' + path).set('Authorization', auth(token));
}

test('registration hashes passwords; login and normalized duplicate email', async () => {
    const stored = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userA.id]);
    assert.notEqual(stored.rows[0].password_hash, password);
    assert.equal(await bcrypt.compare(password, stored.rows[0].password_hash), true);
    assert.equal(Object.hasOwn(userA, 'password_hash'), false);
    const login = await api.post('/api/auth/login').send({ email: ' A@EXAMPLE.COM ', password });
    assert.equal(login.status, 200);
    assert.equal(login.body.user.id, userA.id);
    assert.equal((await api.post('/api/auth/login').send({ email: 'a@example.com', password: 'incorrect' })).status, 401);
    assert.equal((await api.post('/api/auth/register').send({ name: 'Duplicate', email: 'A@example.com', password })).status, 409);
    assert.equal((await api.post('/api/auth/register').send({ name: '', email: 'not-email', password: 'short' })).status, 400);
});

test('protected routes reject missing and invalid tokens', async () => {
    assert.equal((await api.get('/api/readings')).status, 401);
    assert.equal((await api.get('/api/reports').set('Authorization', 'Bearer invalid')).status, 401);
    assert.equal((await api.post('/api/readings').send({})).status, 401);
    assert.equal((await api.put('/api/readings/1').send({})).status, 401);
    assert.equal((await api.delete('/api/readings/1')).status, 401);
});

test('all required validation errors and four daily slots', async () => {
    const date = '2024-04-01';
    const missing = await add(tokenA, date, 'morning', '');
    assert.equal(missing.status, 400);
    assert.equal(missing.body.message, 'Please enter a glucose value.');
    for (const value of [39, 601, 120.1, true]) {
        const result = await add(tokenA, date, 'morning', value);
        assert.equal(result.status, 400);
        assert.equal(result.body.message, 'Value must be between 40 and 600 mg/dl.');
    }
    const future = await add(tokenA, '9999-12-31', 'morning', 120);
    assert.equal(future.status, 400);
    assert.equal(future.body.message, 'Date cannot be in the future.');
    assert.equal((await add(tokenA, '2023-02-29', 'morning', 120)).status, 400);
    assert.equal((await add(tokenA, date, 'snack', 120)).status, 400);
    assert.equal((await add(tokenA, date, 'morning', 40)).status, 201);
    const duplicate = await add(tokenA, date, 'morning', 100);
    assert.equal(duplicate.status, 409);
    assert.match(duplicate.body.message, /already have/);
    for (const [slot, value] of [['breakfast', 120], ['lunch', 140], ['dinner', 600]]) {
        assert.equal((await add(tokenA, date, slot, value)).status, 201);
    }
    const fifth = await add(tokenA, date, 'morning', 110);
    assert.equal(fifth.status, 409);
    assert.equal(fifth.body.message, 'You can add only 4 readings per day.');
    const list = await get('/readings?date=' + date);
    assert.equal(list.body.total, 4);
    assert.deepEqual(list.body.readings.map(r => r.slot), ['morning', 'breakfast', 'lunch', 'dinner']);
    const paged = await get('/readings?date=' + date + '&page=2&limit=2');
    assert.deepEqual(paged.body.readings.map(r => r.slot), ['lunch', 'dinner']);
    assert.equal(paged.body.total, 4);
    assert.equal((await get('/readings?page=0')).status, 400);
});

test('read, edit and delete own records; cross-user operations are denied', async () => {
    const date = '2024-05-01';
    const first = await add(tokenA, date, 'morning', 110);
    const second = await add(tokenA, date, 'lunch', 130);
    assert.equal(first.status, 201);
    assert.equal(second.status, 201);
    const id = first.body.id;
    assert.equal((await get('/readings/' + id)).body.value, 110);
    assert.equal((await get('/readings/' + id, tokenB)).status, 404);
    assert.equal((await get('/readings?date=' + date, tokenB)).body.total, 0);
    assert.equal((await get('/reports?date=' + date, tokenB)).body.daily.count, 0);
    const body = { date, slot: 'morning', value: 115 };
    assert.equal((await api.put('/api/readings/' + id).set('Authorization', auth(tokenB)).send(body)).status, 404);
    assert.equal((await api.delete('/api/readings/' + id).set('Authorization', auth(tokenB))).status, 404);
    const conflict = await api.put('/api/readings/' + id).set('Authorization', auth(tokenA)).send({ ...body, slot: 'lunch' });
    assert.equal(conflict.status, 409);
    const updated = await api.put('/api/readings/' + id).set('Authorization', auth(tokenA)).send(body);
    assert.equal(updated.status, 200);
    assert.equal(updated.body.value, 115);
    const moved = await api.put('/api/readings/' + id).set('Authorization', auth(tokenA)).send({ date: '2024-05-02', slot: 'dinner', value: 117 });
    assert.equal(moved.status, 200);
    assert.equal(moved.body.date, '2024-05-02');
    assert.equal(moved.body.slot, 'dinner');
    assert.equal((await api.delete('/api/readings/' + id).set('Authorization', auth(tokenA))).status, 204);
    assert.equal((await get('/readings/' + id)).status, 404);
    assert.equal((await get('/readings?date=2024-05-02')).body.total, 0);
});

test('concurrent duplicate submissions cannot bypass database uniqueness', async () => {
    const date = '2024-06-01';
    const results = await Promise.all([add(tokenA, date, 'morning', 110), add(tokenA, date, 'morning', 120)]);
    assert.deepEqual(results.map(r => r.status).sort(), [201, 409]);
    assert.equal((await get('/readings?date=' + date)).body.total, 1);
});

test('daily, month-to-date and previous-month reports use exact dates and isolation', async () => {
    for (const [date, slot, value] of [
        ['2024-01-01', 'morning', 90], ['2024-01-15', 'morning', 100],
        ['2024-01-15', 'lunch', 111], ['2024-01-15', 'dinner', 112],
        ['2024-01-16', 'morning', 500], ['2023-12-01', 'morning', 80],
        ['2023-12-31', 'dinner', 120], ['2023-11-30', 'morning', 600]
    ]) assert.equal((await add(tokenA, date, slot, value)).status, 201);
    assert.equal((await add(tokenB, '2024-01-15', 'morning', 600)).status, 201);
    const result = await get('/reports?date=2024-01-15');
    assert.equal(result.status, 200);
    const { daily, monthToDate, monthly } = result.body;
    assert.deepEqual({ ...daily, readings: undefined }, {
        start: '2024-01-15', end: '2024-01-15', highest: 112, lowest: 100, average: 107.7, count: 3, readings: undefined
    });
    assert.deepEqual(daily.readings.map(row => row.slot), ['morning', 'lunch', 'dinner']);
    assert.deepEqual(monthToDate, { start: '2024-01-01', end: '2024-01-15', highest: 112, lowest: 90, average: 103.3, count: 4 });
    assert.deepEqual(monthly, { start: '2023-12-01', end: '2023-12-31', highest: 120, lowest: 80, average: 100, count: 2 });
    const other = await get('/reports?date=2024-01-15', tokenB);
    assert.equal(other.body.daily.average, 600);
    const empty = await get('/reports?date=2022-02-02');
    assert.equal(empty.body.daily.count, 0);
    assert.equal(empty.body.daily.average, null);
    assert.equal(empty.body.daily.highest, null);
    assert.deepEqual(empty.body.daily.readings, []);
    assert.equal((await get('/reports?date=9999-12-31')).status, 400);
});

test('monthly trend rows respect selected date and ownership', async () => {
    for (const [date, slot, value] of [
        ['2024-08-03', 'dinner', 145], ['2024-08-03', 'morning', 99],
        ['2024-08-10', 'lunch', 121], ['2024-08-11', 'morning', 200],
        ['2024-07-31', 'breakfast', 113], ['2024-06-30', 'morning', 100]
    ]) assert.equal((await add(tokenA, date, slot, value)).status, 201);
    assert.equal((await add(tokenB, '2024-08-03', 'lunch', 155)).status, 201);
    const { body } = await get('/reports?date=2024-08-10');
    assert.deepEqual(body.periodReadings.monthToDate, [
        { date: '2024-08-03', slot: 'morning', value: 99 },
        { date: '2024-08-03', slot: 'dinner', value: 145 },
        { date: '2024-08-10', slot: 'lunch', value: 121 }
    ]);
    assert.deepEqual(body.periodReadings.monthly, [
        { date: '2024-07-31', slot: 'breakfast', value: 113 }
    ]);
    const other = await get('/reports?date=2024-08-10', tokenB);
    assert.deepEqual(other.body.periodReadings.monthToDate, [
        { date: '2024-08-03', slot: 'lunch', value: 155 }
    ]);
    assert.deepEqual(other.body.periodReadings.monthly, []);
    const empty = await get('/reports?date=2021-02-01');
    assert.deepEqual(empty.body.periodReadings, { monthToDate: [], monthly: [] });
});

test('private API responses are not cached and pagination rejects ambiguous input', async () => {
    const result = await get('/reports?date=2024-08-10');
    assert.equal(result.headers['cache-control'], 'no-store');
    assert.equal(result.headers['x-content-type-options'], 'nosniff');
    assert.equal(result.headers['x-frame-options'], 'DENY');
    assert.equal(result.headers['referrer-policy'], 'no-referrer');
    for (const query of ['page=1&page=2', 'page=1e2', 'page[]=1', 'limit=2.5', 'limit=101']) {
        assert.equal((await get('/readings?' + query)).status, 400);
    }
    const invalid = await api.post('/api/readings').set('Authorization', auth(tokenA))
        .set('Content-Type', 'application/json').send('{invalid');
    assert.equal(invalid.status, 400);
    assert.equal(invalid.headers['cache-control'], 'no-store');
});
