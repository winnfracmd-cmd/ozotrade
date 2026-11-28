import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField, AuthError, AuthHeading } from '../components/auth/AuthField';
import { EyeToggle } from '../components/auth/EyeToggle';

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { resetPassword } = useAuth();
  const [f, setF] = useState({ password: '', confirm: '' });
  const [show, setShow] = useState({ p: false, c: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(token ? '' : 'This reset link is invalid or incomplete. Please request a new one.');
  const [done, setDone] = useState(false);

  const set = (k) => (e) => { setF((p) => ({ ...p, [k]: e.target.value })); setError(''); };

  const submit = async (e) => {
    e.preventDefault();
    if (!token) { setError('This reset link is invalid or incomplete. Please request a new one.'); return; }
    if (f.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    if (f.password !== f.confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    const res = await resetPassword(token, f.password);
    setLoading(false);
    if (res.success) setDone(true); else setError(res.error || 'Failed to reset password');
  };

  if (done) {
    return (
      <AuthShell>
        <section data-testid="reset-success" className="oz-reveal">
          <CheckCircle2 className="h-14 w-14 text-[#00D68F]" aria-hidden="true" />
          <h1 className="mt-5 text-[clamp(1.75rem,7vw,2.25rem)] font-extrabold leading-tight tracking-tight">Password updated</h1>
          <p className="oz-muted mt-2 text-base">You can now log in with your new password.</p>
          <Link to="/signin" data-testid="reset-go-login-btn" className="oz-btn oz-btn-primary mt-8 w-full">Go to Login <ArrowRight className="h-4 w-4" /></Link>
        </section>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeading eyebrow="Account recovery" title="Set a new" accent="password" text="Choose a strong password with at least 8 characters." />
      <form onSubmit={submit} noValidate data-testid="reset-form" className="oz-reveal mt-8 space-y-5" style={{ animationDelay: '80ms' }}>
        <AuthError message={error} testId="reset-error" />
        <AuthField id="password" testPrefix="reset" label="New Password" icon={Lock} type={show.p ? 'text' : 'password'} placeholder="Minimum 8 characters" autoComplete="new-password" value={f.password} onChange={set('password')}
          right={<EyeToggle shown={show.p} onClick={() => setShow((s) => ({ ...s, p: !s.p }))} testId="reset-password-toggle" />} />
        <AuthField id="confirm" testPrefix="reset" label="Confirm Password" icon={Lock} type={show.c ? 'text' : 'password'} placeholder="Re-enter password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')}
          hint={f.confirm && f.password !== f.confirm ? 'Passwords do not match' : ''} hintTone="error"
          right={<EyeToggle shown={show.c} onClick={() => setShow((s) => ({ ...s, c: !s.c }))} testId="reset-confirm-toggle" />} />
        <button type="submit" disabled={loading} data-testid="reset-submit-btn" className="oz-btn oz-btn-primary w-full disabled:opacity-60">
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Updating…</> : 'Reset Password'}
        </button>
        <p className="pb-6 text-center text-[15px] text-[#9AA7B7]">
          Remembered it? <Link to="/signin" data-testid="reset-login-link" className="font-bold text-white hover:text-[#00D68F]">Login</Link>
        </p>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
