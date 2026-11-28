import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

export const CopyRow = ({ label, value, testId }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(`Copy your ${label}`, value);
    }
  };
  return (
    <div className="rounded-2xl border border-[#243244] bg-[#101722] p-4">
      <p className="text-[13px] font-semibold uppercase tracking-wider text-[#9AA7B7]">{label}</p>
      <div className="mt-2 flex items-center gap-3">
        <span data-testid={testId} className="min-w-0 flex-1 break-all text-base font-bold text-white">{value}</span>
        <button type="button" onClick={copy} aria-label={`Copy ${label}`} data-testid={`${testId}-copy-btn`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#243244] text-[#00D68F] active:scale-95 transition-transform">
          {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
        </button>
      </div>
      {copied && <span className="sr-only" role="status">Copied</span>}
    </div>
  );
};

export const referralLink = (memberId, side) =>
  `${window.location.origin}/signup?ref=${memberId}${side ? `&pos=${side === "L" ? "left" : "right"}` : ""}`;

const inviteText = (memberId, side) =>
  `Join OZO with my Sponsor ID ${memberId}${side ? ` (${side === "L" ? "Left" : "Right"} team)` : ""}`;

export const shareReferral = (memberId, side) =>
  navigator.share?.({ title: "Join OZO", text: inviteText(memberId, side), url: referralLink(memberId, side) }).catch(() => {});

export const whatsappUrl = (memberId, side) =>
  `https://wa.me/?text=${encodeURIComponent(`${inviteText(memberId, side)}: ${referralLink(memberId, side)}`)}`;
