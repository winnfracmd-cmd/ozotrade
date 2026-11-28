import React from "react";
import { UserPlus, GitMerge, Crown, Repeat, Award, CalendarClock, Wallet, Loader2 } from "lucide-react";
import { formatINR } from "../../hooks/useDashboardSummary";

const CARDS = [
  { key: "direct", label: "Direct Income", icon: UserPlus, tint: "#00D68F" },
  { key: "matching", label: "Matching Income", icon: GitMerge, tint: "#00A8FF" },
  { key: "leadership", label: "Leadership Income", icon: Crown, tint: "#F5B700" },
  { key: "recurring", label: "Recurring Income", icon: Repeat, tint: "#A78BFA" },
  { key: "rank_bonus", label: "Rank Bonus", icon: Award, tint: "#FF8A5C" },
  { key: "today", label: "Today Income", icon: CalendarClock, tint: "#00D68F" },
];

const IncomeCard = ({ label, icon: Icon, tint, value, testId }) => (
  <li data-testid={testId} className="flex min-w-0 flex-col rounded-2xl border border-[#243244] bg-[#141E2B] p-4 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#3a4f6a]">
    <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${tint}1f` }}>
      <Icon className="h-5 w-5" style={{ color: tint }} aria-hidden="true" />
    </span>
    <p className="mt-3 text-[13px] font-semibold text-[#9AA7B7]">{label}</p>
    <p title={value} className="mt-0.5 break-all text-[clamp(0.95rem,4.2vw,1.15rem)] font-extrabold leading-snug tabular-nums xl:text-[1.05rem]" data-testid={`${testId}-value`}>{value}</p>
  </li>
);

export const IncomeStats = ({ income, error }) => (
  <section data-testid="income-stats" aria-labelledby="income-title" className="rounded-[20px] border border-[#243244] bg-[#101722] p-4 md:p-6">
    <div className="flex items-center justify-between gap-3">
      <h2 id="income-title" className="text-lg font-extrabold">Income Statistics</h2>
      {!income && !error && <Loader2 className="h-4 w-4 animate-spin text-[#9AA7B7]" aria-label="Loading" />}
    </div>
    {error && <p data-testid="income-error" className="mt-3 text-sm text-[#FF8FA3]">{error}</p>}

    <div data-testid="income-total" className="relative mt-4 overflow-hidden rounded-2xl border border-[#00D68F]/35 bg-[#00D68F]/[0.07] p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#00D68F]/20 blur-3xl" aria-hidden="true" />
      <div className="relative flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00D68F] text-[#04150E]"><Wallet className="h-6 w-6" aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#9AA7B7]">Total Income</p>
          <p data-testid="income-total-value" title={formatINR(income?.total)} className="break-all text-[clamp(1.4rem,7vw,2.25rem)] font-extrabold leading-tight tabular-nums">{formatINR(income?.total)}</p>
        </div>
      </div>
    </div>

    <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {CARDS.map((c) => <IncomeCard key={c.key} {...c} value={formatINR(income?.[c.key])} testId={`income-${c.key.replace("_", "-")}`} />)}
    </ul>
  </section>
);
