import React from "react";
import { VALUE_PROPS } from "./data";

export const ValuePropositions = () => (
  <section aria-label="Why OZO" data-testid="value-props-section" className="px-5 pb-6 md:px-10">
    <ul className="oz-container grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {VALUE_PROPS.map(({ icon: Icon, title, text }, i) => (
        <li key={title} data-testid={`value-card-${i}`}
          className="oz-card flex h-full flex-col p-4 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[#00D68F]/40 active:scale-[0.98] md:p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D68F]/20 to-[#00A8FF]/10 ring-1 ring-[#00D68F]/25">
            <Icon className="h-5 w-5 text-[#00D68F]" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-[15px] font-extrabold leading-snug md:text-lg">{title}</h3>
          <p className="oz-muted mt-1.5 text-sm leading-relaxed">{text}</p>
        </li>
      ))}
    </ul>
  </section>
);
