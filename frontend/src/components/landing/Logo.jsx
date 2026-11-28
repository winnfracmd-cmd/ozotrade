import React from "react";

export const Logo = ({ className = "" }) => (
  <a href="#home" aria-label="OZO home" data-testid="ozo-logo" className={`inline-flex items-center gap-2 min-h-[44px] ${className}`}>
    <span className="text-[1.55rem] font-extrabold tracking-[-0.04em] leading-none">
      OZ<span className="oz-grad-text">O</span>
    </span>
  </a>
);
