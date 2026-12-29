import React, { useState } from 'react';
import Brand from '../components/Brand';
import { request } from '../api';

export default function AuthPage({ onSession, notice }) {
    const [register, setRegister] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    function change(event) {
        setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
        setError('');
    }
    async function submit(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const data = await request(register ? '/auth/register' : '/auth/login', {
                method: 'POST', body: register ? form : { email: form.email, password: form.password }
            });
            onSession(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }
    return <main className="auth-layout">
        <section className="auth-story">
            <Brand />
            <div className="auth-story-content">
                <span className="eyebrow light">YOUR DAILY HEALTH JOURNAL</span>
                <h1>Small check-ins.<br/>Clearer patterns.</h1>
                <p>Keep all four daily glucose readings in one private, easy-to-use space.</p>
                <div className="auth-preview" aria-hidden="true">
                    <div><span>Morning (fasting)</span><strong>98 <small>mg/dl</small></strong></div>
                    <div><span>After breakfast</span><strong>126 <small>mg/dl</small></strong></div>
                    <div><span>After lunch</span><strong>145 <small>mg/dl</small></strong></div>
                    <div><span>After dinner</span><strong>121 <small>mg/dl</small></strong></div>
                    <small>Illustrative values only</small>
                </div>
            </div>
            <p className="auth-caption">Private records. Simple reports. One day at a time.</p>
        </section>
        <section className="auth-form-panel">
            <div className="auth-form">
                <div className="mobile-brand"><Brand /></div>
                <span className="eyebrow">WELCOME TO SWEETY</span>
                <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
                <p className="muted">{register ? 'Start your personal glucose journal.' : 'Sign in to review your readings and reports.'}</p>
                {notice && <p className="notice" role="status">{notice}</p>}
                {error && <p className="error" role="alert">{error}</p>}
                <form onSubmit={submit}>
                    {register && <label>Full name<input name="name" value={form.name} onChange={change} autoComplete="name" required maxLength={100} /></label>}
                    <label>Email address<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required placeholder="you@example.com" /></label>
                    <label>Password<input name="password" type="password" value={form.password} onChange={change} autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : undefined} placeholder="Your password" /></label>
                    {register && <small className="muted">Use at least 8 characters.</small>}
                    <button className="button primary wide" disabled={busy} type="submit">{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
                </form>
                <p className="auth-switch">{register ? 'Already have an account?' : 'New to Sweety?'} <button type="button" className="text-button" disabled={busy} onClick={() => { setRegister(!register); setError(''); setForm({ name: '', email: '', password: '' }); }}>{register ? 'Sign in' : 'Create account'}</button></p>
                <p className="disclaimer">Sweety records your measurements. It does not provide medical advice.</p>
            </div>
        </section>
    </main>;
}
