import React from "react";
import { ArrowLeftCircle, ArrowRightCircle } from "lucide-react";

const OPTIONS = [
  { value: "L", label: "Left", icon: ArrowLeftCircle },
  { value: "R", label: "Right", icon: ArrowRightCircle },
];

export const PositionPicker = ({ value, onChange }) => (
  <fieldset>
    <legend className="mb-2 block text-sm font-semibold text-white">Position</legend>
    <div role="radiogroup" aria-label="Position under sponsor" className="grid grid-cols-2 gap-3">
      {OPTIONS.map(({ value: v, label, icon: Icon }) => {
        const active = value === v;
        return (
          <button key={v} type="button" role="radio" aria-checked={active} onClick={() => onChange(v)} data-testid={`register-position-${label.toLowerCase()}`}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-[14px] border text-base font-bold transition-[background-color,border-color,color] duration-200 active:scale-[0.98] ${
              active ? "border-[#00D68F] bg-[#00D68F]/[0.12] text-[#00D68F]" : "border-[#243244] bg-[#101722] text-[#9AA7B7] hover:border-[#3a4f6a]"
            }`}>
            <Icon className="h-5 w-5" aria-hidden="true" /> {label}
          </button>
        );
      })}
    </div>
    <p className="mt-1.5 text-[13px] font-medium text-[#9AA7B7]">Your place in the sponsor's tree. If that side is filled, you'll go to the bottom of that side.</p>
  </fieldset>
);
