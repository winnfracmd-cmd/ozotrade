import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Share2, ArrowRight } from "lucide-react";
import { CopyRow, referralLink, shareReferral } from "./CopyRow";

export const RegisterSuccess = ({ user }) => (
  <section data-testid="register-success" className="oz-reveal">
    <CheckCircle2 className="h-14 w-14 text-[#00D68F]" aria-hidden="true" />
    <h1 className="mt-5 text-[clamp(1.75rem,7vw,2.25rem)] font-extrabold leading-tight tracking-tight">Welcome to OZO, {user.name.split(" ")[0]}!</h1>
    <p className="oz-muted mt-2 text-base">Your account is ready. Use your User ID below to login, and share your referral link to invite others.</p>
    {user.parent_id && (
      <p data-testid="register-placement" className="mt-4 rounded-xl border border-[#00D68F]/30 bg-[#00D68F]/[0.07] px-4 py-3 text-sm font-semibold text-[#C9F5E3]">
        Placed on the {user.position === "L" ? "Left" : "Right"} of {user.parent_id} (sponsor {user.sponsor_id})
      </p>
    )}
    <div className="mt-8 space-y-3">
      <CopyRow label="Your User ID / Sponsor ID" value={user.member_id} testId="register-member-id" />
      <CopyRow label="Your referral link" value={referralLink(user.member_id)} testId="register-referral-link" />
    </div>
    <div className="mt-8 grid gap-3">
      {typeof navigator.share === "function" && (
        <button type="button" onClick={() => shareReferral(user.member_id)} data-testid="register-share-btn" className="oz-btn oz-btn-ghost w-full"><Share2 className="h-4 w-4" /> Share link</button>
      )}
      <Link to="/dashboard" data-testid="register-go-dashboard-btn" className="oz-btn oz-btn-primary w-full">Go to Dashboard <ArrowRight className="h-4 w-4" /></Link>
    </div>
  </section>
);
