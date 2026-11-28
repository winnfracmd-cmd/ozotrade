import React from "react";
import { SectionHeader } from "./SectionHeader";
import { STEPS } from "./data";

export const Workflow = () => (
  <section id="how-it-works" data-testid="workflow-section" className="oz-section bg-[#101722]">
    <div className="oz-container">
      <SectionHeader eyebrow="How OZO works" title={<>FROM MARKET ANALYSIS <span className="oz-grad-text">TO EXECUTION</span></>} />
      <ol className="relative mt-12 grid gap-0 lg:grid-cols-4 lg:gap-6">
        <span className="absolute bottom-8 left-[23px] top-8 w-px bg-gradient-to-b from-[#00D68F] via-[#00A8FF] to-[#243244] lg:hidden" aria-hidden="true" />
        <span className="absolute left-8 right-8 top-[23px] hidden h-px bg-gradient-to-r from-[#00D68F] via-[#00A8FF] to-[#243244] lg:block" aria-hidden="true" />
        {STEPS.map(({ n, icon: Icon, title, text }) => (
          <li key={n} data-testid={`workflow-step-${n}`} className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:pb-0">
            <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#00D68F]/50 bg-[#080B12] text-sm font-extrabold text-[#00D68F] shadow-[0_0_24px_-6px_rgba(0,214,143,.7)]">
              {n}
            </span>
            <div className="oz-card flex-1 p-5">
              <div className="flex items-center gap-2.5">
                <Icon className="h-5 w-5 text-[#00A8FF]" aria-hidden="true" />
                <h3 className="text-lg font-extrabold uppercase tracking-wide">{title}</h3>
              </div>
              <p className="oz-muted mt-2 text-[15px] leading-relaxed">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="oz-muted mt-8 text-sm">Broker connectivity and automated execution are in development and not yet available.</p>
    </div>
  </section>
);
