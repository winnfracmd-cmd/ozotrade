import React from "react";

const TONES = { ok: "text-[#00D68F]", error: "text-[#FF5C7A]", muted: "text-[#9AA7B7]" };

export const AuthField = ({ id, label, icon: Icon, prefix, right, hint, hintTone = "muted", testPrefix = "register", labelRight, ...input }) => (
  <div>
    <div className="mb-2 flex items-center justify-between">
      <label htmlFor={id} className="block text-sm font-semibold text-white">{label}</label>
      {labelRight}
    </div>
    <div className="flex min-h-[52px] items-center gap-3 rounded-[14px] border border-[#243244] bg-[#101722] px-4 transition-[border-color,box-shadow] duration-200 focus-within:border-[#00D68F]/60 focus-within:shadow-[0_0_0_4px_rgba(0,214,143,0.12)]">
      {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-[#9AA7B7]" aria-hidden="true" />}
      {prefix && <span className="border-r border-[#243244] pr-3 text-base font-semibold text-[#9AA7B7]">{prefix}</span>}
      <input id={id} name={id} data-testid={`${testPrefix}-${id}-input`}
        className="min-w-0 flex-1 bg-transparent py-3 text-base text-white placeholder:text-[#5f6d80] outline-none" {...input} />
      {right}
    </div>
    {hint && <p data-testid={`${testPrefix}-${id}-hint`} className={`mt-1.5 text-[13px] font-medium ${TONES[hintTone]}`}>{hint}</p>}
  </div>
);

export const AuthError = ({ message, testId, innerRef }) =>
  message ? (
    <div ref={innerRef} role="alert" data-testid={testId} className="flex items-start gap-2 rounded-xl border border-[#FF5C7A]/40 bg-[#FF5C7A]/10 p-3 text-sm font-semibold text-[#FF8FA3]">
      <span aria-hidden="true">!</span><span>{message}</span>
    </div>
  ) : null;

export const AuthHeading = ({ eyebrow, title, accent, text }) => (
  <div className="oz-reveal">
    <p className="oz-eyebrow">{eyebrow}</p>
    <h1 className="mt-3 text-[clamp(1.9rem,8vw,2.5rem)] font-extrabold leading-[1.08] tracking-tight">{title} <span className="oz-grad-text">{accent}</span></h1>
    {text && <p className="oz-muted mt-2 text-base">{text}</p>}
  </div>
);
