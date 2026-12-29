const { HttpError } = require('./http');
const { isDate, todayInZone } = require('./dates');

const SLOT_LABELS = {
    morning: 'Morning (fasting)',
    breakfast: 'After breakfast',
    lunch: 'After lunch',
    dinner: 'After dinner'
};

function validateDate(date, timeZone) {
    if (!isDate(date)) throw new HttpError(400, 'Please enter a valid date.');
    if (date > todayInZone(timeZone)) throw new HttpError(400, 'Date cannot be in the future.');
    return date;
}

function validateReading(body, timeZone) {
    const { date, slot, value } = body || {};
    if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) {
        throw new HttpError(400, 'Please enter a glucose value.');
    }
    const number = typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value.trim()))
        ? Number(value) : NaN;
    if (!Number.isInteger(number) || number < 40 || number > 600) {
        throw new HttpError(400, 'Value must be between 40 and 600 mg/dl.');
    }
    validateDate(date, timeZone);
    if (typeof slot !== 'string' || !Object.hasOwn(SLOT_LABELS, slot)) {
        throw new HttpError(400, 'Please choose a valid time slot.');
    }
    return { date, slot, value: number };
}

function readingId(raw) {
    if (typeof raw !== 'string' || !/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 2147483647) {
        throw new HttpError(404, 'Reading not found.');
    }
    return Number(raw);
}

module.exports = { SLOT_LABELS, validateDate, validateReading, readingId };
