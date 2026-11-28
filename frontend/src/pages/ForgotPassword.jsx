import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Loader2, ArrowLeft, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField, AuthError, AuthHeading } from '../components/auth/AuthField';

const ForgotPassword = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter a valid email address'); return; }
    setLoading(true);
    const res = await forgotPassword(email.trim().toLowerCase());
    setLoading(false);
    if (res.success) setSent(true); else setError(res.error || 'Failed to send reset link');
  };

  const back = (
    <Link to="/signin" data-testid="forgot-back-login" className="oz-btn oz-btn-ghost w-full"><ArrowLeft className="h-4 w-4" /> Back to Login</Link>
  );

  if (sent) {
    return (
      <AuthShell>
        <section data-testid="forgot-success" className="oz-reveal">
          <MailCheck className="h-14 w-14 text-[#00D68F]" aria-hidden="true" />
          <h1 className="mt-5 text-[clamp(1.75rem,7vw,2.25rem)] font-extrabold leading-tight tracking-tight">Check your email</h1>
          <p className="oz-muted mt-2 text-base">If an account exists for <span className="font-semibold text-white">{email}</span>, a password reset link will arrive shortly.</p>
          <div className="mt-8">{back}</div>
        </section>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeading eyebrow="Account recovery" title="Forgot" accent="password?" text="Enter your registered Mail ID and we'll send you a reset link." />
      <form onSubmit={submit} noValidate data-testid="forgot-form" className="oz-reveal mt-8 space-y-5" style={{ animationDelay: '80ms' }}>
        <AuthError message={error} testId="forgot-error" />
        <AuthField id="email" testPrefix="forgot" label="Mail ID" icon={Mail} type="email" inputMode="email" placeholder="you@example.com" autoComplete="email"
          value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} />
        <button type="submit" disabled={loading} data-testid="forgot-submit-btn" className="oz-btn oz-btn-primary w-full disabled:opacity-60">
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending…</> : 'Send Reset Link'}
        </button>
        {back}
      </form>
    </AuthShell>
  );
};

export default ForgotPassword;
