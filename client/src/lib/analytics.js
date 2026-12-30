import { slotLabel } from '../constants.js';

const DAY = 86400000;

export function shiftDay(date, offset) {
    const time = Date.parse(date + 'T00:00:00Z');
    return new Date(time + offset * DAY).toISOString().slice(0, 10);
}

export function daysBetween(start, end) {
    return Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / DAY);
}

export function summarizeDays(readings) {
    const groups = new Map();
    for (const reading of readings) {
        if (!groups.has(reading.date)) groups.set(reading.date, []);
        groups.get(reading.date).push(reading.value);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, values]) => ({
        date,
        count: values.length,
        average: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 10) / 10,
        lowest: Math.min(...values),
        highest: Math.max(...values)
    }));
}

function csvCell(value) {
    // Only the known date, slot and numeric glucose fields are exported.
    return '"' + String(value).replaceAll('"', '""') + '"';
}

export function readingsCsv(readings) {
    const lines = ['Date,Time slot,Glucose (mg/dl)'];
    for (const reading of readings) {
        lines.push([reading.date, slotLabel(reading.slot), reading.value].map(csvCell).join(','));
    }
    return lines.join('\r\n') + '\r\n';
}
