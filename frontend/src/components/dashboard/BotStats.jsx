import React from "react";
import { Bot, ArrowLeftCircle, ArrowRightCircle } from "lucide-react";

const SIDES = [
  { key: "left_active", label: "Left Team BOT", icon: ArrowLeftCircle, tint: "#00D68F", testId: "bot-left" },
  { key: "right_active", label: "Right Team BOT", icon: ArrowRightCircle, tint: "#00A8FF", testId: "bot-right" },
];

const BotCard = ({ label, icon: Icon, tint, value, testId }) => (
  <li data-testid={testId} className="relative overflow-hidden rounded-2xl border border-[#243244] bg-[#141E2B] p-4 md:p-5">
    <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl" style={{ background: `${tint}26` }} aria-hidden="true" />
    <div className="relative flex items-center gap-1.5 text-[13px] font-extrabold leading-tight sm:text-sm" style={{ color: tint }}>
      <Icon className="h-4 w-4" aria-hidden="true" /> {label}
    </div>
    <p data-testid={`${testId}-count`} className="relative mt-3 text-[clamp(1.75rem,8vw,2.5rem)] font-extrabold leading-none tabular-nums">{value ?? "—"}</p>
    <p className="relative mt-1.5 text-[13px] font-semibold text-[#9AA7B7]">Active bots</p>
  </li>
);

export const BotStats = ({ bots }) => (
  <section data-testid="bot-stats" aria-labelledby="bot-title" className="rounded-[20px] border border-[#243244] bg-[#101722] p-4 md:p-6">
    <div className="flex items-center gap-2.5">
      <Bot className="h-5 w-5 text-[#00D68F]" aria-hidden="true" />
      <h2 id="bot-title" className="text-lg font-extrabold">Bot Statistics</h2>
    </div>
    <ul className="mt-4 grid grid-cols-2 gap-3">
      {SIDES.map((s) => <BotCard key={s.key} {...s} value={bots?.[s.key]} />)}
    </ul>
  </section>
);
