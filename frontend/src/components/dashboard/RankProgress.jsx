import React from "react";
import { Trophy, ChevronRight } from "lucide-react";

export const RankProgress = ({ progress = 0, currentRank = "No rank yet", nextRank = "Next rank" }) => {
  const pct = Math.max(0, Math.min(100, progress));
  return (
    <section data-testid="rank-progress" aria-labelledby="rank-title" className="rounded-[20px] border border-[#243244] bg-[#101722] p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5B700]/[0.12] ring-1 ring-[#F5B700]/30"><Trophy className="h-5 w-5 text-[#F5B700]" aria-hidden="true" /></span>
          <div>
            <h2 id="rank-title" className="whitespace-nowrap text-lg font-extrabold">Rank Progress</h2>
            <p className="text-sm text-[#9AA7B7]">Current: <span data-testid="rank-current" className="font-bold text-white">{currentRank}</span></p>
          </div>
        </div>
        <span data-testid="rank-details-link" aria-disabled="true" title="Rank details coming soon"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[#243244] px-3 text-sm font-semibold text-[#9AA7B7]">
          Rank details <ChevronRight className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-[#9AA7B7]">Progress to {nextRank}</span>
          <span data-testid="rank-progress-percent" className="tabular-nums text-white">{pct}%</span>
        </div>
        <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Rank progress"
          className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#141E2B] ring-1 ring-[#243244]">
          <div data-testid="rank-progress-bar" className="h-full rounded-full bg-gradient-to-r from-[#00D68F] to-[#00A8FF] transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[13px] text-[#9AA7B7]">Rank rules coming soon — your progress will update live here.</p>
      </div>
    </section>
  );
};
