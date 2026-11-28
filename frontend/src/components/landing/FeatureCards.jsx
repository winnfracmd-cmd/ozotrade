import React from "react";
import { SectionHeader } from "./SectionHeader";
import { FEATURES } from "./data";

export const FeatureCards = () => (
  <section id="features" data-testid="features-section" className="oz-section bg-[#101722]">
    <div className="oz-container">
      <SectionHeader
        eyebrow="Platform features"
        title={<>POWERFUL TECHNOLOGY. <span className="oz-grad-text">SMARTER TRADING.</span></>}
        text="The capabilities we're building into OZO. Each is in active development and labelled accordingly."
      />
      <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <li key={title} data-testid={`feature-card-${i}`}
            className="oz-card group relative flex h-full flex-col overflow-hidden p-4 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[#00A8FF]/40 active:scale-[0.98] md:p-7">
            <span className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#00A8FF]/0 blur-2xl transition-[background-color] duration-500 group-hover:bg-[#00A8FF]/20" aria-hidden="true" />
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00A8FF]/10 ring-1 ring-[#00A8FF]/25">
              <Icon className="h-5 w-5 text-[#00A8FF]" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[15px] font-extrabold leading-snug md:text-xl">{title}</h3>
            <p className="oz-muted mt-1.5 flex-1 text-sm leading-relaxed md:text-[15px]">{text}</p>
            <span className="mt-4 inline-flex w-fit rounded-full border border-[#243244] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9AA7B7]">
              Upcoming
            </span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
