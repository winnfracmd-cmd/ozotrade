import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const NODES = [[50, 60], [250, 50], [40, 220], [260, 230], [150, 20], [150, 270]];

const AIIllustration = () => (
  <svg viewBox="0 0 300 290" className="mx-auto w-full max-w-[380px]" role="img" aria-label="Illustration of the OZO algorithm core connected to market data nodes">
    <defs>
      <radialGradient id="core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#00D68F" stopOpacity=".55" />
        <stop offset="100%" stopColor="#00D68F" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ring" x1="0" x2="1">
        <stop offset="0%" stopColor="#00D68F" />
        <stop offset="100%" stopColor="#00A8FF" />
      </linearGradient>
    </defs>
    <circle cx="150" cy="145" r="120" fill="url(#core)" opacity=".5" />
    {NODES.map(([x, y]) => (
      <line key={`${x}${y}`} x1="150" y1="145" x2={x} y2={y} stroke="#243244" strokeWidth="1.5" strokeDasharray="4 5" />
    ))}
    <g className="oz-spin-slow">
      <circle cx="150" cy="145" r="78" fill="none" stroke="url(#ring)" strokeWidth="1.5" strokeDasharray="2 8" />
    </g>
    <circle cx="150" cy="145" r="54" fill="#141E2B" stroke="url(#ring)" strokeWidth="2" />
    <path d="M118 158 L135 140 L148 150 L168 126 L182 134" fill="none" stroke="#00D68F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="182" cy="134" r="4" fill="#00D68F" />
    {NODES.map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="14" fill="#101722" stroke={i % 2 ? "#00A8FF" : "#00D68F"} strokeWidth="1.5" />
        <circle cx={x} cy={y} r="4" fill={i % 2 ? "#00A8FF" : "#00D68F"} className="oz-pulse" style={{ animationDelay: `${i * 300}ms` }} />
      </g>
    ))}
  </svg>
);

export const AboutOZO = () => (
  <section id="platform" data-testid="about-section" className="oz-section">
    <div className="oz-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        <SectionHeader
          eyebrow="Introducing OZO"
          title={<>THE FUTURE OF TRADING IS <span className="oz-grad-text">ALGORITHMIC.</span></>}
          text="Markets move fast. OZO brings algorithmic trading technology, structured strategies, market analysis, and risk awareness together in one unified platform."
        />
        <Link to="/signup" data-testid="about-cta-btn" className="oz-btn oz-btn-primary mt-8 !hidden w-auto lg:!inline-flex">
          Start with OZO <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div>
        <AIIllustration />
        <Link to="/signup" data-testid="about-cta-btn-mobile" className="oz-btn oz-btn-primary mt-10 w-full lg:!hidden">
          Start with OZO <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>
);
