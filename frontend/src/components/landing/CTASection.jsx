import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export const CTASection = () => (
  <section data-testid="cta-section" className="px-5 py-10 md:px-10 md:py-16">
    <div className="oz-container oz-noise relative overflow-hidden rounded-[28px] border border-[#00D68F]/25 bg-[#101722] px-6 py-14 text-center md:px-16 md:py-20">
      <div className="oz-glow left-1/2 top-[-40%] h-[340px] w-[340px] -translate-x-1/2 bg-[#00D68F]/30" aria-hidden="true" />
      <div className="relative">
        <h2 className="oz-h2 mx-auto max-w-[760px]">YOUR NEXT MOVE STARTS WITH <span className="oz-grad-text">OZO.</span></h2>
        <p className="oz-muted mx-auto mt-5 max-w-[560px] text-base leading-[1.7] md:text-lg">
          Experience a more systematic approach to trading with algorithmic technology built for the Indian market.
        </p>
        <div className="mx-auto mt-9 grid max-w-[460px] gap-3 sm:grid-cols-2">
          <Link to="/signup" data-testid="cta-get-started-btn" className="oz-btn oz-btn-primary w-full">Get Started <ArrowRight className="h-4 w-4" /></Link>
          <a href="#features" data-testid="cta-explore-btn" className="oz-btn oz-btn-ghost w-full">Explore Platform</a>
        </div>
      </div>
    </div>
  </section>
);
