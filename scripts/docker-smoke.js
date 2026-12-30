const assert = require('node:assert/strict');

async function main() {
    const base = 'http://127.0.0.1:3001';
    const login = await fetch(base + '/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'demo@example.com', password: process.env.DEMO_PASSWORD })
    });
    assert.equal(login.status, 200);
    const session = await login.json();
    const response = await fetch(base + '/api/reports?date=' + session.today, {
        headers: { Authorization: 'Bearer ' + session.token }
    });
    assert.equal(response.status, 200);
    const reports = await response.json();
    assert.equal(reports.daily.count, 4);
    assert.ok(reports.periodReadings.monthToDate.length >= 4);
    const ui = await fetch(base + '/');
    assert.equal(ui.status, 200);
    assert.match(await ui.text(), /Sweety/);
    console.log('Docker Compose smoke test passed: built frontend, login, database, seed and reports.');
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
