import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField, AuthError, AuthHeading } from '../components/auth/AuthField';
import { EyeToggle } from '../components/auth/EyeToggle';

const SignIn = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [f, setF] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (isAuthenticated) navigate('/dashboard'); }, [isAuthenticated, navigate]);

  const set = (k) => (e) => { setF((p) => ({ ...p, [k]: e.target.value })); if (error) setError(''); };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.email.trim() || !f.password) { setError('Please enter your email and password'); return; }
    setLoading(true);
    const res = await login(f.email.trim().toLowerCase(), f.password);
    setLoading(false);
    if (res.success) navigate('/dashboard'); else setError(res.error || 'Login failed. Please try again.');
  };

  return (
    <AuthShell>
      <AuthHeading eyebrow="Welcome back" title="Login to" accent="OZO" text="Sign in to manage your strategies and team." />
      <form onSubmit={submit} noValidate data-testid="login-form" className="oz-reveal mt-8 space-y-5" style={{ animationDelay: '80ms' }}>
        <AuthError message={error} testId="login-error" />
        <AuthField id="email" testPrefix="login" label="Mail ID" icon={Mail} type="email" inputMode="email" placeholder="you@example.com" autoComplete="email" value={f.email} onChange={set('email')} />
        <AuthField id="password" testPrefix="login" label="Password" icon={Lock} type={show ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" value={f.password} onChange={set('password')}
          labelRight={<Link to="/forgot-password" data-testid="login-forgot-link" className="text-sm font-semibold text-[#00D68F] hover:underline">Forgot password?</Link>}
          right={<EyeToggle shown={show} onClick={() => setShow(!show)} testId="login-password-toggle" />} />
        <button type="submit" disabled={loading} data-testid="login-submit-btn" className="oz-btn oz-btn-primary w-full disabled:opacity-60">
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Logging in…</> : <>Login <ArrowRight className="h-4 w-4" /></>}
        </button>
        <div className="flex items-center gap-3 py-1 text-[13px] font-semibold uppercase tracking-wider text-[#9AA7B7]" aria-hidden="true">
          <span className="h-px flex-1 bg-[#243244]" /> New to OZO? <span className="h-px flex-1 bg-[#243244]" />
        </div>
        <Link to="/signup" data-testid="login-register-btn" className="oz-btn oz-btn-ghost w-full">
          <UserPlus className="h-4 w-4" /> Register
        </Link>
      </form>
    </AuthShell>
  );
};

export default SignIn;
