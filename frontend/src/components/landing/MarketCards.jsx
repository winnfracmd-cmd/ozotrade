import React from "react";
import { ArrowUpRight, ArrowDownRight, Info } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { MARKETS, sparkPath } from "./data";

const MarketCard = ({ m, i }) => {
  const c = m.up ? "#00D68F" : "#FF5C7A";
  return (
    <li data-testid={`market-card-${i}`} className="oz-card w-[78%] shrink-0 snap-start p-5 sm:w-[46%] lg:w-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold">{m.name}</h3>
          <p className="text-[13px] font-semibold text-[#9AA7B7]">{m.exchange} · Index</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${c}1f` }}>
          {m.up ? <ArrowUpRight className="h-5 w-5" style={{ color: c }} /> : <ArrowDownRight className="h-5 w-5" style={{ color: c }} />}
        </span>
      </div>
      <svg viewBox="0 0 120 44" preserveAspectRatio="none" className="mt-4 h-14 w-full" aria-hidden="true">
        <path d={sparkPath(m.seed + 10, 120, 44, 24, m.up)} fill="none" stroke={c} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-3 flex items-end justify-between">
        <span className="text-xl font-extrabold tabular-nums">{m.value}</span>
        <span className="text-sm font-bold" style={{ color: c }}>{m.change}</span>
      </div>
    </li>
  );
};

export const MarketCards = () => (
  <section id="markets" data-testid="markets-section" className="oz-section">
    <div className="oz-container">
      <SectionHeader eyebrow="Markets" title={<>BUILT FOR THE <span className="oz-grad-text">INDIAN STOCK MARKET</span></>}
        text="Focused on the benchmark indices that drive NSE and BSE trading sessions." />
      <p data-testid="markets-demo-note" className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#00A8FF]/30 bg-[#00A8FF]/[0.07] px-3 py-2 text-sm font-semibold text-[#9AA7B7]">
        <Info className="h-4 w-4 shrink-0 text-[#00A8FF]" aria-hidden="true" /> Illustrative demo data — not live prices.
      </p>
    </div>
    <div className="oz-container">
      <ul aria-label="Supported Indian indices" data-testid="markets-list" className="oz-scroll scroll-px-5 md:scroll-px-10 -mx-5 mt-8 flex gap-3 overflow-x-auto px-5 pb-2 md:-mx-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
        {MARKETS.map((m, i) => <MarketCard key={m.name} m={m} i={i} />)}
      </ul>
    </div>
    <p className="oz-muted mt-3 text-center text-[13px] lg:hidden" aria-hidden="true">Swipe to see more indices →</p>
  </section>
);
