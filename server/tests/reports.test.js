const test = require('node:test');
const assert = require('node:assert/strict');
const { reportRanges } = require('../lib/dates');
const { buildReports, summarize } = require('../lib/reports');

test('one reading snapshot produces matching reports, series and counts', () => {
    const date = '2024-03-03';
    const rows = [
        { id: 1, date: '2024-02-29', slot: 'morning', value: 101 },
        { id: 2, date: '2024-03-01', slot: 'morning', value: 99 },
        { id: 3, date, slot: 'morning', value: 100 },
        { id: 4, date, slot: 'lunch', value: 101 },
        { id: 5, date: '2024-03-04', slot: 'morning', value: 600 }
    ];
    const result = buildReports(date, reportRanges(date), rows);
    assert.equal(result.daily.average, 100.5);
    assert.equal(result.monthToDate.average, 100);
    assert.equal(result.monthly.average, 101);
    assert.equal(result.daily.count, result.daily.readings.length);
    assert.equal(result.monthToDate.count, result.periodReadings.monthToDate.length);
    assert.equal(result.monthly.count, result.periodReadings.monthly.length);
    assert.equal(result.daily.readings[0].id, 3);
    assert.equal(Object.hasOwn(result.periodReadings.monthly[0], 'id'), false);
});

test('report summary preserves empty state and rounds half up', () => {
    const range = { start: '2024-01-01', end: '2024-01-31' };
    assert.deepEqual(summarize(range, []), { ...range, highest: null, lowest: null, average: null, count: 0 });
    assert.equal(summarize(range, [100,100,100,101].map(value => ({ value }))).average, 100.3);
    const oldest = buildReports('0001-01-01', reportRanges('0001-01-01'), []);
    assert.equal(oldest.monthly.count, 0);
    assert.deepEqual(oldest.periodReadings.monthly, []);
});
