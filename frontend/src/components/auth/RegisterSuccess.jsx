import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Copy, Check, Share2, ArrowRight } from "lucide-react";

const CopyRow = ({ label, value, testId }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      window.prompt(`Copy your ${label}`, value);
      return;
    }
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="rounded-2xl border border-[#243244] bg-[#101722] p-4">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-[#9AA7B7]">{label}</p>
      <div className="mt-2 flex items-center gap-3">
        <span data-testid={testId} className="min-w-0 flex-1 break-all text-base font-bold">{value}</span>
        <button type="button" onClick={copy} aria-label={`Copy ${label}`} data-testid={`${testId}-copy-btn`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#243244] text-[#00D68F] active:scale-95 transition-transform">
          {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
};

export const RegisterSuccess = ({ user }) => {
  const link = `${window.location.origin}/signup?ref=${user.member_id}`;
  const share = () => navigator.share?.({ title: "Join OZO", text: `Join OZO with my Sponsor ID ${user.member_id}`, url: link });
  return (
    <section data-testid="register-success" className="oz-reveal">
      <CheckCircle2 className="h-14 w-14 text-[#00D68F]" aria-hidden="true" />
      <h1 className="mt-5 text-[clamp(1.75rem,7vw,2.25rem)] font-extrabold leading-tight tracking-tight">Welcome to OZO, {user.name.split(" ")[0]}!</h1>
      <p className="oz-muted mt-2 text-base">Your account is ready. Share your referral link to invite others.</p>
      <div className="mt-8 space-y-3">
        <CopyRow label="Your User ID / Sponsor ID" value={user.member_id} testId="register-member-id" />
        <CopyRow label="Your referral link" value={link} testId="register-referral-link" />
      </div>
      <div className="mt-8 grid gap-3">
        {typeof navigator.share === "function" && (
          <button type="button" onClick={share} data-testid="register-share-btn" className="oz-btn oz-btn-ghost w-full"><Share2 className="h-4 w-4" /> Share link</button>
        )}
        <Link to="/dashboard" data-testid="register-go-dashboard-btn" className="oz-btn oz-btn-primary w-full">Go to Dashboard <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
  );
};
