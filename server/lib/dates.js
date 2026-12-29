function todayInZone(timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const part = type => parts.find(p => p.type === type).value;
    return part('year').padStart(4, '0') + '-' + part('month') + '-' + part('day');
}

function isDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
    const date = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function reportRanges(date) {
    const monthStart = date.slice(0, 7) + '-01';
    const last = new Date(monthStart + 'T00:00:00Z');
    last.setUTCDate(0);
    const end = last.toISOString().slice(0, 10);
    return {
        daily: { start: date, end: date },
        monthToDate: { start: monthStart, end: date },
        monthly: monthStart === '0001-01-01'
            ? { start: null, end: null }
            : { start: end.slice(0, 7) + '-01', end }
    };
}

module.exports = { todayInZone, isDate, reportRanges };
