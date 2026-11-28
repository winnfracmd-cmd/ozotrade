import React from "react";
import { BrandLogo } from "../BrandLogo";
import { SectionHeader } from "./SectionHeader";
import { TECH } from "./data";

const TechCore = () => (
  <div className="relative mx-auto my-10 flex h-56 w-56 items-center justify-center lg:my-0 lg:h-72 lg:w-72" aria-hidden="true">
    <div className="oz-glow inset-6 bg-[#00D68F]/25" />
    <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
      <g className="oz-spin-slow"><circle cx="100" cy="100" r="94" fill="none" stroke="#243244" strokeWidth="1" strokeDasharray="1 6" /></g>
      <circle cx="100" cy="100" r="72" fill="none" stroke="#00A8FF" strokeOpacity=".4" strokeWidth="1" />
      <circle cx="100" cy="100" r="50" fill="none" stroke="#00D68F" strokeOpacity=".6" strokeWidth="1.5" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={100 + 72 * Math.cos((a * Math.PI) / 180)} cy={100 + 72 * Math.sin((a * Math.PI) / 180)} r="3.5" fill="#00A8FF" />
      ))}
    </svg>
    <span className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-[#00D68F]/40 bg-[#141E2B] lg:h-28 lg:w-28">
      <BrandLogo className="h-7 lg:h-8" testId="tech-core-logo" />
    </span>
  </div>
);

const TechItem = ({ icon: Icon, title, text }) => (
  <li className="flex gap-4 border-b border-[#243244]/70 py-4 last:border-0">
    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#00D68F]" aria-hidden="true" />
    <div>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="oz-muted mt-1 text-sm leading-relaxed">{text}</p>
    </div>
  </li>
);

export const TechnologySection = () => (
  <section id="technology" data-testid="technology-section" className="oz-section oz-noise overflow-hidden">
    <div className="oz-container">
      <SectionHeader center eyebrow="Technology" title={<>ENGINEERED FOR THE NEXT GENERATION <span className="oz-grad-text">OF TRADING</span></>} />
      <div className="mt-6 grid items-center lg:mt-14 lg:grid-cols-[1fr_auto_1fr] lg:gap-12">
        <ul>{TECH.slice(0, 3).map((t) => <TechItem key={t.title} {...t} />)}</ul>
        <div className="order-first lg:order-none"><TechCore /></div>
        <ul>{TECH.slice(3).map((t) => <TechItem key={t.title} {...t} />)}</ul>
      </div>
    </div>
  </section>
);
