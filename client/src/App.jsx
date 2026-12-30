import React, { useCallback, useEffect, useState } from 'react';
import { request } from './api';
import { formatDate, slots, slotLabel } from './constants';
import AuthPage from './pages/AuthPage';
import Brand from './components/Brand';
import ReadingForm from './components/ReadingForm';
import ReadingTable from './components/ReadingTable';
import Report, { Stats } from './components/Report';
import TrendChart from './components/TrendChart';
import ReportExport from './components/ReportExport';
import { shiftDay } from './lib/analytics.js';

const sessionKey = 'sweety-session';

function storedSession() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(sessionKey));
        return saved?.token && saved?.user?.name ? saved : null;
    } catch {
        return null;
    }
}

export default function App() {
    const [session, setSession] = useState(storedSession);
    const [notice, setNotice] = useState('');
    function startSession(data) {
        sessionStorage.setItem(sessionKey, JSON.stringify(data));
        setNotice('');
        setSession(data);
    }
    const signOut = useCallback((message = '') => {
        sessionStorage.removeItem(sessionKey);
        setSession(null);
        setNotice(message);
    }, []);

    if (!session) return <AuthPage onSession={startSession} notice={notice} />;
    return <Journal key={session.token} session={session} signOut={signOut} />;
}

function Journal({ session, signOut }) {
    const [today, setToday] = useState(session.today);
    const [date, setDate] = useState(session.today);
    const [view, setView] = useState('Dashboard');
    const [historyFilter, setHistoryFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [reports, setReports] = useState(null);
    const [history, setHistory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [form, setForm] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [revision, setRevision] = useState(0);
    const token = session.token;

    useEffect(() => {
        const controller = new AbortController();
        function syncDate() {
            request('/meta', { signal: controller.signal }).then(data => setToday(data.today)).catch(() => {});
        }
        syncDate();
        window.addEventListener('focus', syncDate);
        return () => { controller.abort(); window.removeEventListener('focus', syncDate); };
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        const query = '?page=' + page + '&limit=20' + (historyFilter === 'selected' ? '&date=' + date : '');
        Promise.all([
            request('/reports?date=' + date, { token, signal: controller.signal }),
            request('/readings' + query, { token, signal: controller.signal })
        ]).then(([report, list]) => {
            if (controller.signal.aborted) return;
            setReports(report);
            setHistory(list);
        }).catch(error => {
            if (controller.signal.aborted) return;
            if (error.status === 401) signOut('Your session expired. Please sign in again.');
            else setError(error.message);
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [token, date, page, historyFilter, revision, signOut]);

    function refresh() { setRevision(value => value + 1); }
    function chooseDate(value) {
        if (value && value <= today) { setDate(value); setPage(1); setForm(null); setMessage(''); }
    }
    function navigate(next) {
        setView(next); setForm(null); setMessage('');
    }
    function openForm(reading = {}) { setForm(reading); setMessage(''); }
    async function saveReading(body, id) {
        try {
            await request('/readings' + (id ? '/' + id : ''), { token, method: id ? 'PUT' : 'POST', body });
            setForm(null); setDate(body.date); setPage(1); refresh();
            setMessage(id ? 'Reading updated.' : 'Reading saved.');
        } catch (error) {
            if (error.status === 401) signOut('Your session expired. Please sign in again.');
            throw error;
        }
    }
    async function deleteReading(reading) {
        if (!window.confirm('Delete the ' + slotLabel(reading.slot) + ' reading for ' + formatDate(reading.date) + '?')) return;
        setDeleting(true); setError(''); setMessage('');
        try {
            await request('/readings/' + reading.id, { token, method: 'DELETE' });
            setPage(1); refresh(); setMessage('Reading deleted.');
        } catch (error) {
            if (error.status === 401) signOut('Your session expired. Please sign in again.');
            else setError(error.message);
        } finally { setDeleting(false); }
    }

    const daily = reports?.daily;
    const pages = history ? Math.max(1, Math.ceil(history.total / history.limit)) : 1;
    const name = session.user.name.split(/\s+/)[0];
    return <div className="app-shell">
        <aside className="sidebar">
            <Brand />
            <nav aria-label="Main navigation">
                {['Dashboard', 'Readings', 'Reports'].map(item => <button type="button" key={item} className={'nav-link ' + (view === item ? 'active' : '')} onClick={() => navigate(item)} aria-current={view === item ? 'page' : undefined}><span className="nav-icon" aria-hidden="true">{item === 'Dashboard' ? '▦' : item === 'Readings' ? '≡' : '▥'}</span>{item}</button>)}
            </nav>
            <div className="sidebar-footer">
                <div className="profile"><span className="avatar">{name.charAt(0).toUpperCase()}</span><div><strong>{session.user.name}</strong><small>Personal journal</small></div></div>
                <button className="button secondary wide" onClick={() => signOut()}>Sign out</button>
            </div>
        </aside>
        <main className="main-content">
            <header className="page-header">
                <div><span className="eyebrow">PERSONAL GLUCOSE JOURNAL</span><h1>{view === 'Dashboard' ? 'Hello, ' + name + '.' : view === 'Readings' ? 'Your readings' : 'Glucose reports'}</h1><p className="muted">{view === 'Dashboard' ? 'Keep track of your daily measurements.' : view === 'Readings' ? 'Manage and review your recorded measurements.' : 'Review patterns across the selected day and months.'}</p></div>
                <button className="button primary" onClick={() => openForm()} disabled={deleting}>+ Add reading</button>
            </header>
            <div className="date-toolbar panel">
                <label htmlFor="selected-date">Selected date<input id="selected-date" type="date" value={date} max={today} onChange={event => chooseDate(event.target.value)} /></label>
                <div className="date-actions">
                    <button className="button secondary" aria-label="Previous day" disabled={date === '0001-01-01'} onClick={() => chooseDate(shiftDay(date, -1))}>←</button>
                    <button className="button secondary" onClick={() => chooseDate(today)}>Today</button>
                    <button className="button secondary" aria-label="Next day" disabled={date >= today} onClick={() => chooseDate(shiftDay(date, 1))}>→</button>
                </div>
                <span className="date-caption">{formatDate(date)} · {session.timeZone}</span>
            </div>
            {message && <p className="notice" role="status">{message}</p>}
            {error && <div className="error" role="alert">{error} <button className="text-button" onClick={refresh}>Retry</button></div>}
            {form && <ReadingForm key={form.id || 'new-' + (form.slot || 'morning')} reading={form} date={date} today={today} onSave={saveReading} onClose={() => setForm(null)} />}
            {loading && <div className="panel empty" role="status">Loading your journal…</div>}
            {!loading && !error && daily && history && <>
                {view === 'Dashboard' && <>
                    <section className="overview-heading"><div><span className="eyebrow">DAILY OVERVIEW</span><h2>{formatDate(date)}</h2></div><span className="status-pill">{daily.count} / 4 recorded</span></section>
                    <Stats report={daily} />
                    {!daily.count && <div className="panel empty">No readings for this date. Add a reading to begin.</div>}
                    <section className="panel">
                        <div className="section-heading"><div><span className="eyebrow">DAILY CHECK-INS</span><h2>Four reading slots</h2></div><span className="muted">{daily.count} of 4</span></div>
                        <div className="progress"><span style={{ width: daily.count * 25 + '%' }} /></div>
                        <div className="slot-grid">{slots.map((slot, index) => {
                            const reading = daily.readings.find(item => item.slot === slot.key);
                            return <div className="slot-card" key={slot.key}>
                                <div className="slot-top"><span className="slot-number">0{index + 1}</span><span className={'status-pill ' + (reading ? '' : 'pending')}>{reading ? 'Recorded' : 'Not recorded'}</span></div>
                                <h3>{slot.label}</h3>
                                <div className="slot-value">{reading ? reading.value : '—'} <small>mg/dl</small></div>
                                <button className="button secondary small" disabled={deleting} onClick={() => openForm(reading || { slot: slot.key })}>{reading ? 'Edit reading' : 'Add reading'}</button>
                            </div>;
                        })}</div>
                    </section>
                    <TrendChart reports={reports} />
                    <Report title="Month to date" description="THIS MONTH" report={reports.monthToDate} />
                </>}
                {view === 'Readings' && <section className="panel">
                    <div className="section-heading"><div><span className="eyebrow">READING HISTORY</span><h2>{history.total} {history.total === 1 ? 'reading' : 'readings'}</h2></div>
                        <div className="filter-label"><label htmlFor="history-filter">Show readings</label><select id="history-filter" value={historyFilter} onChange={event => { setHistoryFilter(event.target.value); setPage(1); }}><option value="all">All dates</option><option value="selected">Selected date</option></select></div>
                    </div>
                    <ReadingTable readings={history.readings} onEdit={openForm} onDelete={deleteReading} busy={deleting} />
                    <div className="pagination"><button className="button secondary small" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button><span>Page {page} of {pages}</span><button className="button secondary small" disabled={page >= pages} onClick={() => setPage(value => value + 1)}>Next</button></div>
                </section>}
                {view === 'Reports' && <>
                    <ReportExport reports={reports} />
                    <TrendChart reports={reports} />
                    <Report title="Daily report" description="SELECTED DATE" report={daily}><h3 className="report-list-heading">Daily readings</h3><ReadingTable readings={daily.readings} /></Report>
                    <Report title="Month-to-date report" description="FIRST DAY TO SELECTED DATE" report={reports.monthToDate} />
                    <Report title="Monthly report" description="ENTIRE PREVIOUS MONTH" report={reports.monthly} />
                </>}
            </>}
            <footer className="app-footer">Your readings are private to your account. Sweety is a recording tool, not a medical advice service.</footer>
        </main>
    </div>;
}
