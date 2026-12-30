import test from 'node:test';
import assert from 'node:assert/strict';
import { shiftDay, daysBetween, summarizeDays, readingsCsv } from '../src/lib/analytics.js';

test('calendar navigation handles leap days and year boundaries', () => {
    assert.equal(shiftDay('2024-03-01', -1), '2024-02-29');
    assert.equal(shiftDay('2026-12-31', 1), '2027-01-01');
    assert.equal(daysBetween('2024-02-01', '2024-02-29'), 28);
});

test('trend groups real days only and rounds the average', () => {
    assert.deepEqual(summarizeDays([
        { date: '2024-03-03', value: 110 },
        { date: '2024-03-01', value: 100 },
        { date: '2024-03-01', value: 111 },
        { date: '2024-03-01', value: 112 }
    ]), [
        { date: '2024-03-01', count: 3, average: 107.7, lowest: 100, highest: 112 },
        { date: '2024-03-03', count: 1, average: 110, lowest: 110, highest: 110 }
    ]);
    assert.deepEqual(summarizeDays([]), []);
});

test('CSV has readable slot labels, exact values and no private account identifiers', () => {
    assert.equal(readingsCsv([{ date: '2024-03-01', slot: 'morning', value: 98, user_id: 123 }]),
        'Date,Time slot,Glucose (mg/dl)\r\n"2024-03-01","Morning (fasting)","98"\r\n');
    assert.equal(readingsCsv([]), 'Date,Time slot,Glucose (mg/dl)\r\n');
});
