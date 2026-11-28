import React from "react";
import { Share2, Gift, ArrowLeftCircle, ArrowRightCircle } from "lucide-react";
import "../landing/landing.css";
import { useAuth } from "../../context/AuthContext";
import { CopyRow, referralLink, shareReferral, whatsappUrl } from "../auth/CopyRow";

const SIDES = [
  { side: "L", label: "Left", icon: ArrowLeftCircle, tint: "#00D68F" },
  { side: "R", label: "Right", icon: ArrowRightCircle, tint: "#00A8FF" },
];

const SideLink = ({ memberId, side, label, icon: Icon, tint, canShare }) => {
  const key = label.toLowerCase();
  return (
    <div data-testid={`referral-${key}`} className="rounded-2xl border border-[#243244] bg-[#141E2B] p-3">
      <p className="mb-2 flex items-center gap-2 px-1 text-sm font-extrabold" style={{ color: tint }}>
        <Icon className="h-4 w-4" aria-hidden="true" /> {label} team link
      </p>
      <CopyRow label={`${label} referral link`} value={referralLink(memberId, side)} testId={`dashboard-${key}-link`} />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={whatsappUrl(memberId, side)} target="_blank" rel="noopener noreferrer" data-testid={`dashboard-${key}-whatsapp-btn`}
          className={`oz-btn oz-btn-ghost !min-h-[44px] !px-3 !text-sm ${canShare ? "" : "col-span-2"}`}>WhatsApp</a>
        {canShare && (
          <button type="button" onClick={() => shareReferral(memberId, side)} data-testid={`dashboard-${key}-share-btn`}
            className="oz-btn oz-btn-ghost !min-h-[44px] !px-3 !text-sm"><Share2 className="h-4 w-4" /> Share</button>
        )}
      </div>
    </div>
  );
};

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
          <p className="text-sm text-[#9AA7B7]">Share the Left or Right link — new members join that side automatically.</p>
        </div>
      </div>
      <div className="relative mt-5">
        <CopyRow label="Your User ID / Sponsor ID" value={user.member_id} testId="dashboard-member-id" />
      </div>
      <div className="relative mt-3 grid gap-3 md:grid-cols-2">
        {SIDES.map((s) => <SideLink key={s.side} memberId={user.member_id} canShare={canShare} {...s} />)}
      </div>
    </section>
  );
};
