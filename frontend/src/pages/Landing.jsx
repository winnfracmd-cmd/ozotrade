import React, { useEffect } from "react";
import "../components/landing/landing.css";
import { Navbar } from "../components/landing/Navbar";
import { HeroSection } from "../components/landing/HeroSection";
import { ValuePropositions } from "../components/landing/ValuePropositions";
import { AboutOZO } from "../components/landing/AboutOZO";
import { FeatureCards } from "../components/landing/FeatureCards";
import { MarketCards } from "../components/landing/MarketCards";
import { Workflow } from "../components/landing/Workflow";
import { TechnologySection } from "../components/landing/TechnologySection";
import { CTASection } from "../components/landing/CTASection";
import { FAQ } from "../components/landing/FAQ";
import { Footer } from "../components/landing/Footer";

export default function Landing() {
  useEffect(() => {
    const html = document.documentElement;
    html.style.scrollBehavior = "smooth";
    html.style.scrollPaddingTop = "72px";
    return () => { html.style.scrollBehavior = ""; html.style.scrollPaddingTop = ""; };
  }, []);

  return (
    <div className="oz-root" data-testid="landing-page">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-[#00D68F] focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <Navbar />
      <main id="main">
        <HeroSection />
        <ValuePropositions />
        <AboutOZO />
        <FeatureCards />
        <MarketCards />
        <Workflow />
        <TechnologySection />
        <CTASection />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
