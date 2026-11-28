import React from "react";
import { BrandLogo } from "../BrandLogo";

export const Logo = ({ className = "" }) => (
  <a href="#home" aria-label="OZO home" data-testid="ozo-logo" className={`inline-flex items-center min-h-[44px] ${className}`}>
    <BrandLogo className="h-7 md:h-8" testId="ozo-logo-img" />
  </a>
);
