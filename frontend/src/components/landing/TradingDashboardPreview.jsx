import React from "react";
import { ArrowUpRight, ArrowDownRight, Bot, TrendingUp } from "lucide-react";
import { sparkPath } from "./data";

const Spark = ({ seed, up, h = 40, id }) => {
  const d = sparkPath(seed, 120, h, 28, up);
  const c = up ? "#00D68F" : "#FF5C7A";
  return (
    <svg viewBox={`0 0 120 ${h}`} preserveAspectRatio="none" className="w-full" style={{ height: h }} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.35" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L120 ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={c} strokeWidth="1.6" className="oz-draw" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

const IndexCard = ({ name, value, change, up, seed }) => (
  <div className="rounded-2xl border border-[#243244] bg-[#101722] p-3.5 min-w-0">
    <div className="text-[13px] font-bold tracking-wide text-[#9AA7B7]">{name}</div>
    <div className="mt-0.5 text-[1.05rem] font-extrabold tabular-nums">{value}</div>
    <span className={`inline-flex items-center text-[13px] font-bold ${up ? "text-[#00D68F]" : "text-[#FF5C7A]"}`}>
      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}{change}
    </span>
    <div className="mt-2"><Spark seed={seed} up={up} h={34} id={`sp-${seed}`} /></div>
  </div>
);

const SIGNALS = [
  { side: "BUY", sym: "NIFTY 24400 CE", t: "09:42", up: true },
  { side: "SELL", sym: "BANKNIFTY FUT", t: "10:15", up: false },
  { side: "BUY", sym: "NIFTY FUT", t: "11:03", up: true },
];

export const TradingDashboardPreview = () => (
  <figure data-testid="hero-dashboard-preview" aria-label="Illustrative OZO dashboard preview with demo data" className="relative mx-auto w-full max-w-[400px]">
    <div className="oz-glow -inset-6 bg-[#00D68F]/20" aria-hidden="true" />
    <div className="relative rounded-[30px] border border-[#243244] bg-[#141E2B]/90 p-3.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] backdrop-blur-xl">
      <div className="flex items-center justify-between px-1.5 pb-3">
        <div>
          <div className="text-[13px] text-[#9AA7B7] font-semibold">Market overview</div>
          <div className="text-base font-extrabold">Today</div>
        </div>
        <span data-testid="demo-data-badge" className="rounded-full border border-[#00A8FF]/40 bg-[#00A8FF]/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00A8FF]">
          Demo data
        </span>
      </div>

      <div className="rounded-2xl border border-[#243244] bg-[#101722] p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[13px] font-bold text-[#9AA7B7]">NIFTY 50</div>
            <div className="text-2xl font-extrabold tabular-nums">24,358.20</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#00D68F]/[0.12] px-2 py-1 text-[13px] font-bold text-[#00D68F]">
            <TrendingUp className="h-3.5 w-3.5" /> +0.84%
          </span>
        </div>
        <div className="relative mt-3">
          <Spark seed={7} up h={86} id="sp-main" />
          <span className="absolute left-[38%] top-[44%] h-2.5 w-2.5 rounded-full bg-[#00D68F] ring-4 ring-[#00D68F]/25" aria-hidden="true" />
          <span className="absolute left-[34%] top-[18%] rounded-md bg-[#00D68F] px-1.5 py-0.5 text-[11px] font-extrabold text-[#04150E]">BUY</span>
          <span className="absolute left-[72%] top-[30%] h-2.5 w-2.5 rounded-full bg-[#FF5C7A] ring-4 ring-[#FF5C7A]/25" aria-hidden="true" />
          <span className="absolute left-[68%] top-[4%] rounded-md bg-[#FF5C7A] px-1.5 py-0.5 text-[11px] font-extrabold text-white">SELL</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <IndexCard name="BANK NIFTY" value="52,104.65" change="+1.12%" up seed={2} />
        <IndexCard name="SENSEX" value="80,221.40" change="-0.21%" up={false} seed={3} />
      </div>

      <div className="mt-3 rounded-2xl border border-[#243244] bg-[#101722] p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00A8FF]/[0.12]"><Bot className="h-4 w-4 text-[#00A8FF]" /></span>
            <div>
              <div className="text-[13px] font-bold">Momentum Algo</div>
              <div className="text-[13px] text-[#9AA7B7]">Monitoring · 3 signals</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#00D68F]">
            <span className="h-2 w-2 rounded-full bg-[#00D68F] oz-pulse" /> Running
          </span>
        </div>
        <ul className="mt-3 space-y-2">
          {SIGNALS.map((s) => (
            <li key={s.sym} className="flex items-center justify-between rounded-xl bg-white/[0.025] px-3 py-2">
              <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold ${s.up ? "bg-[#00D68F]/15 text-[#00D68F]" : "bg-[#FF5C7A]/15 text-[#FF5C7A]"}`}>{s.side}</span>
              <span className="flex-1 px-3 text-[13px] font-semibold truncate">{s.sym}</span>
              <span className="text-[13px] tabular-nums text-[#9AA7B7]">{s.t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
    <figcaption className="mt-3 text-center text-[13px] text-[#9AA7B7]">Illustrative demo data — not live market information.</figcaption>
  </figure>
);
