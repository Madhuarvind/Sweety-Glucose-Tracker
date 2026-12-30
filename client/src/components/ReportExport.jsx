import React, { useId, useState } from 'react';
import { formatDate } from '../constants.js';
import { readingsCsv } from '../lib/analytics.js';

export default function ReportExport({ reports }) {
    const id = useId();
    const [period, setPeriod] = useState('monthToDate');
    const report = reports[period];
    const rows = period === 'daily' ? reports.daily.readings : reports.periodReadings[period];
    function download() {
        const file = new Blob([readingsCsv(rows)], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(file);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'sweety-' + period + '-' + reports.date + '.csv';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return <section className="panel export-panel">
        <div><span className="eyebrow">YOUR DATA</span><h2>Export readings</h2><p className="muted">Download your selected report period as a CSV. Keep your health data private.</p></div>
        <div className="export-controls">
            <div className="field"><label htmlFor={id}>Export period</label><select id={id} value={period} onChange={event => setPeriod(event.target.value)}>
                <option value="daily">Selected day</option><option value="monthToDate">Month to date</option><option value="monthly">Previous month</option>
            </select></div>
            <button type="button" className="button primary" onClick={download} disabled={!rows.length}>↓ Download CSV</button>
        </div>
        <small className="export-caption">{rows.length} {rows.length === 1 ? 'reading' : 'readings'}{report.start ? ' · ' + formatDate(report.start) + (report.end !== report.start ? ' – ' + formatDate(report.end) : '') : ''}</small>
    </section>;
}
