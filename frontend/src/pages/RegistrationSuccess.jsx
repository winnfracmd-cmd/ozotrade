import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Copy, Check, ShieldAlert, ArrowRight, Share2, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { CopyRow, referralLink, shareReferral } from '../components/auth/CopyRow';
import { getRegistrationResult } from '../components/auth/registrationStore';

const useCopy = () => {
  const [done, setDone] = useState(false);
  const copy = async (text, label) => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); }
    catch { window.prompt(`Copy your ${label}`, text); }
  };
  return [done, copy];
};

const PasswordRow = ({ password }) => {
  const [shown, setShown] = useState(true);
  const [copied, copy] = useCopy();
  return (
    <div className="rounded-2xl border border-[#243244] bg-[#101722] p-4">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-[#9AA7B7]">Your password</p>
      <div className="mt-2 flex items-center gap-2">
        <span data-testid="success-password" className="min-w-0 flex-1 break-all font-mono text-base font-bold text-white">{shown ? password : '•'.repeat(password.length)}</span>
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'} data-testid="success-password-toggle"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#243244] text-[#9AA7B7] hover:text-white">
          {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
        <button type="button" onClick={() => copy(password, 'password')} aria-label="Copy password" data-testid="success-password-copy-btn"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#243244] text-[#00D68F] active:scale-95 transition-transform">
          {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
};

const Details = ({ u, password }) => {
  const [copied, copy] = useCopy();
  const side = u.position === 'L' ? 'Left' : u.position === 'R' ? 'Right' : null;
  const all = [`OZO account details`, `Name: ${u.name}`, `User ID: ${u.member_id}`, password && `Password: ${password}`,
    u.sponsor_id && `Sponsor ID: ${u.sponsor_id}`, side && `Position: ${side} of ${u.parent_id}`, `Login: ${window.location.origin}/signin`].filter(Boolean).join('\n');
  return (
    <>
      <div className="mt-8 space-y-3">
        <CopyRow label="Your User ID (login ID)" value={u.member_id} testId="success-member-id" />
        {password && <PasswordRow password={password} />}
      </div>
      {side && (
        <dl data-testid="success-placement" className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl border border-[#243244] bg-[#101722] p-4"><dt className="text-[13px] font-semibold uppercase tracking-wider text-[#9AA7B7]">Sponsor ID</dt><dd className="mt-1 text-base font-bold">{u.sponsor_id}</dd></div>
          <div className="rounded-2xl border border-[#243244] bg-[#101722] p-4"><dt className="text-[13px] font-semibold uppercase tracking-wider text-[#9AA7B7]">Position</dt><dd className="mt-1 text-base font-bold">{side} of {u.parent_id}</dd></div>
        </dl>
      )}
      <button type="button" onClick={() => copy(all, 'account details')} data-testid="success-copy-all-btn" className="oz-btn oz-btn-ghost mt-3 w-full">
        {copied ? <><Check className="h-4 w-4 text-[#00D68F]" /> Details copied</> : <><ClipboardList className="h-4 w-4" /> Copy all details</>}
      </button>
    </>
  );
};

export default function RegistrationSuccess() {
  const { user, loading } = useAuth();
  const result = getRegistrationResult();
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const u = result?.user || user;
  if (!u && !loading) return <Navigate to="/signin" replace />;
  if (!u) return null;
  const password = result?.password;

  return (
    <AuthShell>
      <section data-testid="registration-success-page" className="oz-reveal pb-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00D68F]/[0.12] ring-1 ring-[#00D68F]/40">
          <CheckCircle2 className="h-9 w-9 text-[#00D68F]" aria-hidden="true" />
        </span>
        <p className="oz-eyebrow mt-6">Registration successful</p>
        <h1 className="mt-2 text-[clamp(1.75rem,7vw,2.4rem)] font-extrabold leading-tight tracking-tight">
          Welcome to <span className="oz-grad-text">OZO</span>, {u.name.split(' ')[0]}!
        </h1>
        <p className="oz-muted mt-2 text-base">Your account is ready. Use the User ID and password below to log in.</p>

        <Details u={u} password={password} />

        <p data-testid="success-save-warning" className="mt-4 flex items-start gap-2 rounded-xl border border-[#F5B700]/35 bg-[#F5B700]/[0.08] p-3 text-sm font-semibold text-[#F5D37A]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {password ? 'Save these details now. For your security, your password will not be shown again.' : 'Keep your User ID safe — you will need it to log in.'}
        </p>

        <div className="mt-6">
          <CopyRow label="Your referral link" value={referralLink(u.member_id)} testId="success-referral-link" />
        </div>

        <div className="mt-8 grid gap-3">
          <Link to="/dashboard" data-testid="success-go-dashboard-btn" className="oz-btn oz-btn-primary w-full">Go to Dashboard <ArrowRight className="h-4 w-4" /></Link>
          {typeof navigator.share === 'function' && (
            <button type="button" onClick={() => shareReferral(u.member_id)} data-testid="success-share-btn" className="oz-btn oz-btn-ghost w-full"><Share2 className="h-4 w-4" /> Share referral link</button>
          )}
        </div>
      </section>
    </AuthShell>
  );
}
