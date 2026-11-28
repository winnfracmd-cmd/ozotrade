import React from "react";

export const SectionHeader = ({ eyebrow, title, text, center = false }) => (
  <div className={center ? "mx-auto max-w-[720px] text-center" : "max-w-[720px]"}>
    {eyebrow && <p className="oz-eyebrow">{eyebrow}</p>}
    <h2 className="oz-h2 mt-3">{title}</h2>
    {text && <p className="oz-muted mt-4 text-base leading-[1.7] md:text-lg">{text}</p>}
  </div>
);
