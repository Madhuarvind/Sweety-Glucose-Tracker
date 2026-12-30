import React, { useId, useMemo, useState } from 'react';
import { formatDate } from '../constants.js';
import { daysBetween, summarizeDays } from '../lib/analytics.js';

const W = 640, H = 250, L = 52, R = 22, T = 22, B = 37;
const plotWidth = W - L - R;
const plotHeight = H - T - B;

export default function TrendChart({ reports }) {
    const id = useId();
    const [period, setPeriod] = useState('monthToDate');
    const [focusedDate, setFocusedDate] = useState('');
    const report = reports[period];
    const rows = reports.periodReadings[period];
    const days = useMemo(() => summarizeDays(rows), [rows]);
    const calendarDays = report.start ? daysBetween(report.start, report.end) + 1 : 0;
    const focused = days.find(day => day.date === focusedDate) || days.at(-1);
    const selected = period === 'monthToDate' ? 'Month to date' : 'Previous month';
    const coverage = calendarDays ? Math.round(days.length / calendarDays * 100) : 0;

    const low = days.length ? Math.max(0, Math.floor((Math.min(...days.map(d => d.lowest)) - 10) / 20) * 20) : 0;
    const high = days.length ? Math.ceil((Math.max(...days.map(d => d.highest)) + 10) / 20) * 20 : 200;
    const x = date => L + (calendarDays <= 1 ? plotWidth / 2 : daysBetween(report.start, date) / (calendarDays - 1) * plotWidth);
    const y = value => T + (high - value) / (high - low) * plotHeight;
    const ticks = Array.from({ length: 5 }, (_, i) => low + (high - low) * i / 4);
    const dayTicks = [...new Set([0, Math.floor((calendarDays - 1) / 2), calendarDays - 1])].filter(n => n >= 0);
    const trend = days.map(day => x(day.date) + ',' + y(day.average)).join(' ');

    return <section className="panel trend-panel" aria-labelledby={id + '-heading'}>
        <div className="section-heading trend-header">
            <div><span className="eyebrow">GLUCOSE INSIGHTS</span><h2 id={id + '-heading'}>Monthly glucose trends</h2><p className="muted trend-subtitle">Daily averages and measured ranges</p></div>
            <div className="trend-toggle" role="group" aria-label="Trend period">
                {[['monthToDate', 'Month to date'], ['monthly', 'Previous month']].map(([key, label]) =>
                    <button key={key} type="button" aria-pressed={period === key} onClick={() => { setPeriod(key); setFocusedDate(''); }}>{label}</button>
                )}
            </div>
        </div>
        <div className="trend-metrics">
            <div><span>Recorded days</span><strong>{days.length}<small> / {calendarDays}</small></strong></div>
            <div><span>Day coverage</span><strong>{coverage}<small>%</small></strong></div>
            <div><span>Readings in period</span><strong>{rows.length}</strong></div>
        </div>
        <p className="trend-period">{report.start ? formatDate(report.start) + ' – ' + formatDate(report.end) : 'No earlier calendar month'}</p>
        {!days.length ? <div className="empty">No trend data for this period. Record a measurement to begin.</div> : <>
            <div className="chart-wrap">
                <svg viewBox={'0 0 ' + W + ' ' + H} role="img" aria-labelledby={id + '-title ' + id + '-description'}>
                    <title id={id + '-title'}>{selected} glucose trend</title>
                    <desc id={id + '-description'}>Daily average line, with lowest and highest measured values. Missing days have no point. Exact values are available below.</desc>
                    {ticks.map(tick => <g key={tick}>
                        <line x1={L} y1={y(tick)} x2={W - R} y2={y(tick)} className="chart-gridline"/>
                        <text x={L - 9} y={y(tick) + 4} textAnchor="end" className="chart-axis">{Math.round(tick)}</text>
                    </g>)}
                    <text x={L} y="12" className="chart-axis">mg/dl</text>
                    {dayTicks.map(offset => {
                        const position = L + (calendarDays <= 1 ? plotWidth / 2 : offset / (calendarDays - 1) * plotWidth);
                        const day = Number(report.start.slice(-2)) + offset;
                        return <text key={offset} x={position} y={H - 12} textAnchor={calendarDays === 1 ? 'middle' : offset === 0 ? 'start' : offset === calendarDays - 1 ? 'end' : 'middle'} className="chart-axis">{day}</text>;
                    })}
                    {focused && <line x1={x(focused.date)} x2={x(focused.date)} y1={T} y2={H - B} className="chart-focus"/>}
                    {days.length > 1 && <polyline points={trend} className="chart-line" fill="none"/>}
                    {days.map(day => <g key={day.date}>
                        <line x1={x(day.date)} x2={x(day.date)} y1={y(day.lowest)} y2={y(day.highest)} className="chart-range"/>
                        <circle cx={x(day.date)} cy={y(day.average)} r={focused?.date === day.date ? 6 : 4} className="chart-point">
                            <title>{formatDate(day.date)}: average {day.average.toFixed(1)}, range {day.lowest}–{day.highest} mg/dl</title>
                        </circle>
                    </g>)}
                </svg>
            </div>
            <div className="chart-legend"><span><i className="legend-average"/>Daily average</span><span><i className="legend-range"/>Lowest – highest</span></div>
            <div className="trend-detail">
                <div className="field"><label htmlFor={id + '-day'}>Inspect recorded day</label><select id={id + '-day'} value={focused.date} onChange={event => setFocusedDate(event.target.value)}>{days.map(day => <option key={day.date} value={day.date}>{formatDate(day.date)}</option>)}</select></div>
                <div className="trend-detail-value"><span>Average</span><strong>{focused.average.toFixed(1)} <small>mg/dl</small></strong></div>
                <div className="trend-detail-value"><span>Measured range</span><strong>{focused.lowest}–{focused.highest} <small>mg/dl</small></strong></div>
                <div className="trend-detail-value"><span>Readings</span><strong>{focused.count}</strong></div>
            </div>
            <details className="trend-table"><summary>View exact daily values</summary><div className="table-wrap"><table><thead><tr><th>Date</th><th>Average</th><th>Lowest</th><th>Highest</th><th>Count</th></tr></thead><tbody>{days.map(day => <tr key={day.date}><td>{formatDate(day.date)}</td><td>{day.average.toFixed(1)}</td><td>{day.lowest}</td><td>{day.highest}</td><td>{day.count}</td></tr>)}</tbody></table></div></details>
            <p className="chart-note">The line connects recorded days only. No readings are estimated for missing days. Day coverage is a recording metric, not a clinical score.</p>
        </>}
    </section>;
}
