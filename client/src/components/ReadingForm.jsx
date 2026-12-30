import React, { useState } from 'react';
import { slots } from '../constants';

export default function ReadingForm({ reading, date, today, onSave, onClose }) {
    const [form, setForm] = useState({
        date: reading.date || date, slot: reading.slot || 'morning',
        value: reading.value === undefined ? '' : String(reading.value)
    });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    function change(event) {
        setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
        setError('');
    }

    async function submit(event) {
        event.preventDefault();
        if (!form.value.trim()) return setError('Please enter a glucose value.');
        if (!/^\d+$/.test(form.value.trim()) || Number(form.value) < 40 || Number(form.value) > 600) {
            return setError('Value must be between 40 and 600 mg/dl.');
        }
        if (!form.date) return setError('Please enter a valid date.');
        if (form.date > today) return setError('Date cannot be in the future.');
        setBusy(true);
        setError('');
        try {
            await onSave({ ...form, value: Number(form.value) }, reading.id);
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return <section className="panel form-panel" aria-labelledby="reading-form-title">
        <div className="section-heading">
            <div><span className="eyebrow">YOUR JOURNAL</span><h2 id="reading-form-title">{reading.id ? 'Edit reading' : 'Add a reading'}</h2></div>
            <button className="button secondary small" type="button" disabled={busy} onClick={onClose}>Close</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <form noValidate onSubmit={submit}>
            <div className="form-grid">
                <label>Date<input type="date" name="date" disabled={busy} max={today} value={form.date} onChange={change} required /></label>
                <div className="field"><label htmlFor="reading-slot">Time slot</label><select id="reading-slot" name="slot" disabled={busy} value={form.slot} onChange={change}>{slots.map(slot => <option key={slot.key} value={slot.key}>{slot.label}</option>)}</select></div>
                <label>Glucose value (mg/dl)<input name="value" disabled={busy} type="number" inputMode="numeric" min={40} max={600} step={1} value={form.value} onChange={change} placeholder="e.g. 120" required autoFocus /></label>
            </div>
            <div className="form-footer">
                <small className="muted">One whole-number reading per slot per day. Range: 40–600 mg/dl.</small>
                <button type="submit" className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save reading'}</button>
            </div>
        </form>
    </section>;
}
