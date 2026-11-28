import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { AtSign, Loader2, ArrowLeft, MailCheck } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField, AuthError, AuthHeading } from '../components/auth/AuthField';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^(\+?91)?[6-9]\d{9}$/;

const ForgotUserId = () => {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const v = value.trim();
    if (!EMAIL_RE.test(v) && !MOBILE_RE.test(v.replace(/[\s-]/g, ''))) { setError('Enter your registered email or 10-digit mobile number'); return; }
    setLoading(true);
    try {
      await axios.post(`${API}/auth/forgot-user-id`, { identifier: v });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.detail && typeof err.response.data.detail === 'string' ? err.response.data.detail : 'Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const back = <Link to="/signin" data-testid="forgot-id-back-login" className="oz-btn oz-btn-ghost w-full"><ArrowLeft className="h-4 w-4" /> Back to Login</Link>;

  if (sent) {
    return (
      <AuthShell>
        <section data-testid="forgot-id-success" className="oz-reveal">
          <MailCheck className="h-14 w-14 text-[#00D68F]" aria-hidden="true" />
          <h1 className="mt-5 text-[clamp(1.75rem,7vw,2.25rem)] font-extrabold leading-tight tracking-tight">Check your inbox</h1>
          <p className="oz-muted mt-2 text-base">If an account matches, we've emailed the User ID to the registered email address.</p>
          <div className="mt-8">{back}</div>
        </section>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeading eyebrow="Account recovery" title="Forgot" accent="User ID?" text="Enter your registered email or mobile number. We'll email your User ID to your registered inbox." />
      <form onSubmit={submit} noValidate data-testid="forgot-id-form" className="oz-reveal mt-8 space-y-5" style={{ animationDelay: '80ms' }}>
        <AuthError message={error} testId="forgot-id-error" />
        <AuthField id="identifier" testPrefix="forgot-id" label="Email or Mobile No." icon={AtSign} placeholder="you@example.com or 98XXXXXXXX" autoComplete="username"
          value={value} onChange={(e) => { setValue(e.target.value); setError(''); }} />
        <button type="submit" disabled={loading} data-testid="forgot-id-submit-btn" className="oz-btn oz-btn-primary w-full disabled:opacity-60">
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending…</> : 'Email my User ID'}
        </button>
        {back}
      </form>
    </AuthShell>
  );
};

export default ForgotUserId;
