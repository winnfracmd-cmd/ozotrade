import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flag } from "lucide-react";
import { TradingDashboardPreview } from "./TradingDashboardPreview";

export const HeroSection = () => (
  <section id="home" data-testid="hero-section" className="oz-noise relative overflow-hidden px-5 pb-20 pt-[104px] md:px-10 lg:pb-28 lg:pt-[150px]">
    <div className="oz-grid-bg absolute inset-0" aria-hidden="true" />
    <div className="oz-glow left-[-30%] top-[-10%] h-[420px] w-[420px] bg-[#00D68F]/15" aria-hidden="true" />
    <div className="oz-glow right-[-35%] top-[30%] h-[380px] w-[380px] bg-[#00A8FF]/[0.12]" aria-hidden="true" />

    <div className="oz-container relative grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div>
        <p className="oz-eyebrow oz-reveal inline-flex items-center gap-2 rounded-full border border-[#00D68F]/25 bg-[#00D68F]/[0.06] px-3 py-1.5 !text-[11px] !tracking-[0.14em] sm:!text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00D68F] oz-pulse" aria-hidden="true" />
          Next-generation algorithmic trading
        </p>
        <h1 className="oz-h1 oz-reveal mt-6" style={{ animationDelay: "80ms" }}>
          TRADE SMARTER.<br />
          <span className="oz-grad-text">THINK ALGORITHMIC.</span>
        </h1>
        <p className="oz-reveal oz-muted mt-6 max-w-[540px] text-base leading-[1.7] md:text-lg" style={{ animationDelay: "160ms" }}>
          Discover a smarter approach to the Indian stock market with OZO. Harness algorithmic trading technology to analyze markets, identify opportunities, and execute structured strategies.
        </p>
        <div className="oz-reveal mt-8 grid gap-3 sm:flex" style={{ animationDelay: "240ms" }}>
          <a href="#platform" data-testid="hero-explore-btn" className="oz-btn oz-btn-ghost w-full sm:w-auto">Explore OZO</a>
          <Link to="/signup" data-testid="hero-get-started-btn" className="oz-btn oz-btn-primary w-full sm:w-auto">
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="oz-reveal mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#9AA7B7]" style={{ animationDelay: "320ms" }}>
          <Flag className="h-4 w-4 text-[#00D68F]" aria-hidden="true" /> Designed for Indian Financial Markets
        </p>
      </div>
      <div className="oz-reveal" style={{ animationDelay: "200ms" }}>
        <TradingDashboardPreview />
      </div>
    </div>
  </section>
);
