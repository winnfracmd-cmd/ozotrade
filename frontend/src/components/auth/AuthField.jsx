import React from "react";

export const AuthField = ({ id, label, icon: Icon, prefix, right, hint, hintTone = "muted", ...input }) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-sm font-semibold text-white">{label}</label>
    <div className="flex min-h-[52px] items-center gap-3 rounded-[14px] border border-[#243244] bg-[#101722] px-4 transition-[border-color,box-shadow] duration-200 focus-within:border-[#00D68F]/60 focus-within:shadow-[0_0_0_4px_rgba(0,214,143,0.12)]">
      {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-[#9AA7B7]" aria-hidden="true" />}
      {prefix && <span className="border-r border-[#243244] pr-3 text-base font-semibold text-[#9AA7B7]">{prefix}</span>}
      <input id={id} name={id} data-testid={`register-${id}-input`}
        className="min-w-0 flex-1 bg-transparent py-3 text-base text-white placeholder:text-[#5f6d80] outline-none" {...input} />
      {right}
    </div>
    {hint && (
      <p data-testid={`register-${id}-hint`} className={`mt-1.5 text-[13px] font-medium ${hintTone === "ok" ? "text-[#00D68F]" : hintTone === "error" ? "text-[#FF5C7A]" : "text-[#9AA7B7]"}`}>
        {hint}
      </p>
    )}
  </div>
);
