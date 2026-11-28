import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { User, BadgeCheck, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField } from '../components/auth/AuthField';
import { RegisterSuccess } from '../components/auth/RegisterSuccess';
import { useSponsorCheck } from '../hooks/useSponsorCheck';
import { PositionPicker } from '../components/auth/PositionPicker';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(f, sponsorStatus) {
  if (f.name.trim().length < 2) return 'Please enter your full name';
  if (!f.sponsor_id.trim()) return 'Sponsor ID is required';
  if (sponsorStatus === 'invalid') return 'Invalid Sponsor ID';
  if (!['L', 'R'].includes(f.position)) return 'Please select a position (Left or Right)';
  if (!EMAIL_RE.test(f.email)) return 'Enter a valid email address';
  if (!/^[6-9]\d{9}$/.test(f.mobile)) return 'Enter a valid 10-digit Indian mobile number';
  if (f.password.length < 8) return 'Password must be at least 8 characters';
  if (f.password !== f.confirm) return 'Passwords do not match';
  if (!f.accept_terms) return 'Please accept the Terms & Conditions';
  return '';
}

const EyeToggle = ({ shown, onClick, testId }) => (
  <button type="button" onClick={onClick} aria-label={shown ? 'Hide password' : 'Show password'} data-testid={testId}
    className="-mr-2 flex h-11 w-11 items-center justify-center text-[#9AA7B7] hover:text-white">
    {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
  </button>
);

const SignUp = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { register, isAuthenticated } = useAuth();
  const [f, setF] = useState({ name: '', sponsor_id: (params.get('ref') || '').toUpperCase(), position: { l: 'L', left: 'L', r: 'R', right: 'R' }[(params.get('pos') || '').toLowerCase()] || '', email: '', mobile: '', password: '', confirm: '', accept_terms: false });
  const [show, setShow] = useState({ p: false, c: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const sponsor = useSponsorCheck(f.sponsor_id);
  const errRef = useRef(null);

  useEffect(() => { if (error) errRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [error]);

  useEffect(() => { if (isAuthenticated && !created && !loading) navigate('/dashboard'); }, [isAuthenticated, created, loading, navigate]);

  const set = (k) => (e) => {
    let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (k === 'mobile') v = v.replace(/\D/g, '').slice(0, 10);
    if (k === 'sponsor_id') v = v.toUpperCase().replace(/\s/g, '');
    setF((p) => ({ ...p, [k]: v }));
    if (error) setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const msg = validate(f, sponsor.status);
    if (msg) { setError(msg); return; }
    setLoading(true);
    const { confirm, ...payload } = f;
    const res = await register({ ...payload, email: f.email.trim().toLowerCase() });
    if (res.success) setCreated(res.user); else setError(res.error || 'Registration failed. Please try again.');
    setLoading(false);
  };

  if (created) return <AuthShell><RegisterSuccess user={created} /></AuthShell>;

  const sponsorHint = { checking: ['Checking sponsor…', 'muted'], valid: [`Sponsor: ${sponsor.name}`, 'ok'], invalid: ['Sponsor ID not found', 'error'] }[sponsor.status] || ['Ask the person who invited you, e.g. OZO10001', 'muted'];
  const pwMismatch = f.confirm && f.password !== f.confirm;

  return (
    <AuthShell>
      <div className="oz-reveal">
        <p className="oz-eyebrow">Create account</p>
        <h1 className="mt-3 text-[clamp(1.9rem,8vw,2.5rem)] font-extrabold leading-[1.08] tracking-tight">Register with <span className="oz-grad-text">OZO</span></h1>
        <p className="oz-muted mt-2 text-base">Your User ID is generated automatically after signup.</p>
      </div>

      <form onSubmit={submit} noValidate className="oz-reveal mt-8 space-y-5" style={{ animationDelay: '80ms' }} data-testid="register-form">
        {error && (
          <div ref={errRef} role="alert" data-testid="register-error" className="flex items-start gap-2 rounded-xl border border-[#FF5C7A]/40 bg-[#FF5C7A]/10 p-3 text-sm font-semibold text-[#FF8FA3]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span>
          </div>
        )}
        <AuthField id="name" label="Full Name" icon={User} placeholder="Enter your full name" autoComplete="name" value={f.name} onChange={set('name')} />
        <AuthField id="sponsor_id" label="Sponsor ID" icon={BadgeCheck} placeholder="e.g. OZO10001" autoCapitalize="characters" value={f.sponsor_id} onChange={set('sponsor_id')}
          hint={sponsorHint[0]} hintTone={sponsorHint[1]} />
        <PositionPicker value={f.position} onChange={(v) => { setF((p) => ({ ...p, position: v })); if (error) setError(''); }} />
        <AuthField id="email" label="Mail ID" icon={Mail} type="email" inputMode="email" placeholder="you@example.com" autoComplete="email" value={f.email} onChange={set('email')} />
        <AuthField id="mobile" label="Mobile No." prefix="+91" type="tel" inputMode="numeric" placeholder="10-digit mobile number" autoComplete="tel-national" value={f.mobile} onChange={set('mobile')} />
        <AuthField id="password" label="Password" icon={Lock} type={show.p ? 'text' : 'password'} placeholder="Minimum 8 characters" autoComplete="new-password" value={f.password} onChange={set('password')}
          right={<EyeToggle shown={show.p} onClick={() => setShow((s) => ({ ...s, p: !s.p }))} testId="register-password-toggle" />} />
        <AuthField id="confirm" label="Confirm Password" icon={Lock} type={show.c ? 'text' : 'password'} placeholder="Re-enter password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')}
          hint={pwMismatch ? 'Passwords do not match' : ''} hintTone="error"
          right={<EyeToggle shown={show.c} onClick={() => setShow((s) => ({ ...s, c: !s.c }))} testId="register-confirm-toggle" />} />

        <label htmlFor="accept_terms" className="flex min-h-[44px] cursor-pointer items-start gap-3 pt-1">
          <input id="accept_terms" type="checkbox" checked={f.accept_terms} onChange={set('accept_terms')} data-testid="register-terms-checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#00D68F]" />
          <span className="text-sm leading-relaxed text-[#9AA7B7]">
            I agree to the <a href="/#faq" className="font-semibold text-[#00D68F] underline-offset-2 hover:underline">Terms &amp; Conditions</a> and understand that trading involves market risk and profits are not guaranteed.
          </span>
        </label>

        <button type="submit" disabled={loading} data-testid="register-submit-btn" className="oz-btn oz-btn-primary w-full disabled:opacity-60">
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Creating account…</> : <>Register <ArrowRight className="h-4 w-4" /></>}
        </button>
        <p className="pb-6 text-center text-[15px] text-[#9AA7B7]">
          Already have an account? <Link to="/signin" data-testid="register-signin-link" className="font-bold text-white hover:text-[#00D68F]">Login</Link>
        </p>
      </form>
    </AuthShell>
  );
};

export default SignUp;
