import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Users, LineChart } from "lucide-react";
import "../landing/landing.css";
import { BrandLogo } from "../BrandLogo";

const POINTS = [
  { icon: LineChart, text: "Algorithmic trading built for Indian markets" },
  { icon: Users, text: "Grow your network with your own referral link" },
  { icon: ShieldCheck, text: "Secure, encrypted account access" },
];

const BrandPanel = () => (
  <aside className="relative hidden overflow-hidden border-r border-[#243244] bg-[#101722] lg:flex lg:w-[46%] lg:flex-col lg:justify-center lg:px-16">
    <div className="oz-grid-bg absolute inset-0" aria-hidden="true" />
    <div className="oz-glow left-[-20%] top-[10%] h-[420px] w-[420px] bg-[#00D68F]/15" aria-hidden="true" />
    <div className="relative max-w-[460px]">
      <p className="oz-eyebrow">Join OZO</p>
      <h2 className="oz-h2 mt-4">TRADE SMARTER. <span className="oz-grad-text">THINK ALGORITHMIC.</span></h2>
      <ul className="mt-10 space-y-5">
        {POINTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-4 text-base font-semibold">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00D68F]/10 ring-1 ring-[#00D68F]/25">
              <Icon className="h-5 w-5 text-[#00D68F]" aria-hidden="true" />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  </aside>
);

export const AuthShell = ({ children }) => (
  <div className="oz-root oz-noise relative flex min-h-screen" data-testid="auth-shell">
    <BrandPanel />
    <div className="relative flex flex-1 flex-col">
      <div className="oz-glow right-[-30%] top-[-10%] h-[360px] w-[360px] bg-[#00D68F]/[0.12] lg:hidden" aria-hidden="true" />
      <header className="oz-safe-top relative flex h-16 items-center justify-between px-5 md:px-10">
        <Link to="/" aria-label="OZO home" data-testid="auth-logo-link" className="inline-flex min-h-[44px] items-center">
          <BrandLogo className="h-7 md:h-8" />
        </Link>
        <Link to="/" data-testid="auth-back-home" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#9AA7B7] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </header>
      <main className="oz-safe-bottom relative flex flex-1 items-start justify-center px-5 pt-6 md:items-center md:px-10">
        <div className="w-full max-w-[460px]">{children}</div>
      </main>
    </div>
  </div>
);
