import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BadgeCheck, Lock, Loader2, ArrowRight, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField, AuthError, AuthHeading } from '../components/auth/AuthField';
import { EyeToggle } from '../components/auth/EyeToggle';

const SignIn = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [f, setF] = useState({ user_id: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (isAuthenticated) navigate('/dashboard'); }, [isAuthenticated, navigate]);

  const set = (k) => (e) => { const v = k === 'user_id' ? e.target.value.toUpperCase().replace(/\s/g, '') : e.target.value; setF((p) => ({ ...p, [k]: v })); if (error) setError(''); };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.user_id || !f.password) { setError('Please enter your User ID and password'); return; }
    setLoading(true);
    const res = await login(f.user_id, f.password);
    setLoading(false);
    if (res.success) navigate('/dashboard'); else setError(res.error || 'Login failed. Please try again.');
  };

  return (
    <AuthShell>
      <AuthHeading eyebrow="Welcome back" title="Login to" accent="OZO" text="Login with your OZO User ID and password." />
      <form onSubmit={submit} noValidate data-testid="login-form" className="oz-reveal mt-8 space-y-5" style={{ animationDelay: '80ms' }}>
        <AuthError message={error} testId="login-error" />
        <AuthField id="user_id" testPrefix="login" label="User ID" icon={BadgeCheck} placeholder="e.g. OZO10001" autoComplete="username" autoCapitalize="characters" spellCheck={false} value={f.user_id} onChange={set('user_id')}
          labelRight={<Link to="/forgot-user-id" data-testid="login-forgot-id-link" className="text-sm font-semibold text-[#00D68F] hover:underline">Forgot User ID?</Link>}
          hint="Your User ID was shown after registration (starts with OZO)" />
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
