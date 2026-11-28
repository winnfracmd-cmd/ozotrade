import React from "react";

export const LOGO_URL = "https://customer-assets-7cd3h4nn.emergentagent.net/job_code-rooms/artifacts/200a53323229d72e_OZO%20ALGO%20%281080%20x%201080%20px%29.png";

export const BrandLogo = ({ className = "h-8", backdrop = false, testId = "brand-logo" }) => {
  const mark = (
    <span data-testid={testId} className={`relative block overflow-hidden ${className}`} style={{ aspectRatio: "883 / 369" }}>
      <img src={LOGO_URL} alt="OZO" draggable="false" decoding="async"
        className="absolute max-w-none select-none" style={{ width: "122.3%", left: "-10.99%", top: "-91.3%" }} />
    </span>
  );
  if (!backdrop) return mark;
  return <span className="inline-flex rounded-xl bg-[#080B12] px-3 py-2">{mark}</span>;
};
