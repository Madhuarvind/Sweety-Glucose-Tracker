import React from 'react';
import { formatDate } from '../constants';

export function Stats({ report }) {
    const items = [
        { label: 'Average glucose', value: report.count ? report.average.toFixed(1) : '—', unit: 'mg/dl', accent: true },
        { label: 'Highest reading', value: report.highest ?? '—', unit: 'mg/dl' },
        { label: 'Lowest reading', value: report.lowest ?? '—', unit: 'mg/dl' },
        { label: 'Readings recorded', value: report.count, unit: 'readings' }
    ];
    return <div className="stats-grid">{items.map(item => <div className={'stat ' + (item.accent ? 'stat-accent' : '')} key={item.label}>
        <span className="stat-label">{item.label}</span><strong>{item.value}</strong><small>{item.unit}</small>
    </div>)}</div>;
}

export default function Report({ title, description, report, children }) {
    return <section className="panel report-panel">
        <div className="section-heading"><div><span className="eyebrow">{description}</span><h2>{title}</h2></div>
            <span className="date-range">{report.start ? formatDate(report.start) + (report.start !== report.end ? ' – ' + formatDate(report.end) : '') : 'No earlier calendar month'}</span>
        </div>
        {!report.count && <div className="empty">No readings recorded in this period. Add a reading to start your journal.</div>}
        <Stats report={report} />
        {children}
    </section>;
}
