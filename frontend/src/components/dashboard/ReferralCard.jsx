import React from "react";
import { Share2, Gift } from "lucide-react";
import "../landing/landing.css";
import { useAuth } from "../../context/AuthContext";
import { CopyRow, referralLink, shareReferral, whatsappUrl } from "../auth/CopyRow";

export const ReferralCard = () => {
  const { user } = useAuth();
  if (!user?.member_id) return null;
  const canShare = typeof navigator.share === "function";
  return (
    <section data-testid="referral-card" className="relative overflow-hidden rounded-[20px] border border-[#243244] bg-[#101722] p-5 text-white md:p-6" style={{ fontFamily: "Manrope, Inter, sans-serif" }}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#00D68F]/20 blur-3xl" aria-hidden="true" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00D68F]/[0.12] ring-1 ring-[#00D68F]/30"><Gift className="h-5 w-5 text-[#00D68F]" /></span>
        <div>
          <h2 className="text-lg font-extrabold">Invite & grow your team</h2>
          <p className="text-sm text-[#9AA7B7]">Anyone who registers with your link joins under you.</p>
        </div>
      </div>
      <div className="relative mt-5 grid gap-3 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
        <CopyRow label="Your User ID / Sponsor ID" value={user.member_id} testId="dashboard-member-id" />
        <CopyRow label="Your referral link" value={referralLink(user.member_id)} testId="dashboard-referral-link" />
      </div>
      <div className="relative mt-4 grid grid-cols-2 gap-3 md:flex">
        {canShare && (
          <button type="button" onClick={() => shareReferral(user.member_id)} data-testid="dashboard-share-btn" className="oz-btn oz-btn-primary !min-h-[48px] w-full md:w-auto">
            <Share2 className="h-4 w-4" /> Share
          </button>
        )}
        <a href={whatsappUrl(user.member_id)} target="_blank" rel="noopener noreferrer" data-testid="dashboard-whatsapp-btn"
          className={`oz-btn ${canShare ? "oz-btn-ghost" : "oz-btn-primary col-span-2"} !min-h-[48px] w-full md:w-auto`}>
          WhatsApp
        </a>
      </div>
    </section>
  );
};
