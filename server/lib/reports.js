function summarize(range, rows) {
    if (!rows.length) return { ...range, highest: null, lowest: null, average: null, count: 0 };
    const values = rows.map(row => row.value);
    const sum = values.reduce((total, value) => total + value, 0);
    // Positive integer measurements: round the ratio to one decimal.
    return {
        ...range,
        highest: Math.max(...values),
        lowest: Math.min(...values),
        average: Math.round(sum * 10 / values.length) / 10,
        count: values.length
    };
}

function buildReports(date, ranges, rows) {
    const current = rows.filter(row => row.date >= ranges.monthToDate.start && row.date <= date);
    const previous = ranges.monthly.start
        ? rows.filter(row => row.date >= ranges.monthly.start && row.date <= ranges.monthly.end)
        : [];
    const daily = current.filter(row => row.date === date);
    const publicRow = ({ date, slot, value }) => ({ date, slot, value });
    return {
        date,
        daily: { ...summarize(ranges.daily, daily), readings: daily },
        monthToDate: summarize(ranges.monthToDate, current),
        monthly: summarize(ranges.monthly, previous),
        periodReadings: { monthToDate: current.map(publicRow), monthly: previous.map(publicRow) }
    };
}

module.exports = { buildReports, summarize };
