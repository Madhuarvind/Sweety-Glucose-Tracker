const test = require('node:test');
const assert = require('node:assert/strict');
const { isDate, todayInZone, reportRanges } = require('../lib/dates');
const { validateReading } = require('../lib/readings');

test('validates real calendar dates and leap years', () => {
    for (const date of ['2024-02-29', '2026-01-01', '0001-01-01']) assert.equal(isDate(date), true);
    for (const date of ['2023-02-29', '2026-02-30', '2026-13-01', '2026-1-01', '0000-01-01', null, []]) assert.equal(isDate(date), false);
});

test('reports honor selected date, previous month and year boundaries', () => {
    assert.deepEqual(reportRanges('2026-10-15'), {
        daily: { start: '2026-10-15', end: '2026-10-15' },
        monthToDate: { start: '2026-10-01', end: '2026-10-15' },
        monthly: { start: '2026-09-01', end: '2026-09-30' }
    });
    assert.deepEqual(reportRanges('2027-01-01').monthly, { start: '2026-12-01', end: '2026-12-31' });
    assert.deepEqual(reportRanges('2024-03-01').monthly, { start: '2024-02-01', end: '2024-02-29' });
    assert.deepEqual(reportRanges('2025-03-01').monthly, { start: '2025-02-01', end: '2025-02-28' });
    assert.deepEqual(reportRanges('0001-01-01').monthly, { start: null, end: null });
});

test('validates required, whole-number and inclusive glucose boundaries', () => {
    const timeZone = 'Asia/Kolkata';
    const base = { date: todayInZone(timeZone), slot: 'morning' };
    for (const value of [undefined, null, '', ' ']) {
        assert.throws(() => validateReading({ ...base, value }, timeZone), /Please enter a glucose value/);
    }
    for (const value of [39, 601, 40.5, '40.5', '40abc', '1e2', true, [], {}]) {
        assert.throws(() => validateReading({ ...base, value }, timeZone), /Value must be between 40 and 600/);
    }
    for (const value of [40, 600, '100']) assert.equal(validateReading({ ...base, value }, timeZone).value, Number(value));
});

test('rejects future dates, invalid calendar dates and unknown slots', () => {
    const timeZone = 'Asia/Kolkata';
    const base = { date: todayInZone(timeZone), slot: 'morning', value: 100 };
    assert.throws(() => validateReading({ ...base, date: '9999-12-31' }, timeZone), /Date cannot be in the future/);
    assert.throws(() => validateReading({ ...base, date: '2023-02-29' }, timeZone), /valid date/);
    assert.throws(() => validateReading({ ...base, slot: 'snack' }, timeZone), /valid time slot/);
    assert.throws(() => validateReading({ ...base, slot: 'toString' }, timeZone), /valid time slot/);
});
