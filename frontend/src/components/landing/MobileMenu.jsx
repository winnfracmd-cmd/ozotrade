import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X, ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./data";

export const MobileMenu = ({ open, onClose }) => {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      id="oz-mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      aria-hidden={!open}
      data-testid="mobile-menu"
      className={`lg:hidden fixed inset-0 z-[60] bg-[#080B12]/[0.97] backdrop-blur-2xl transition-[opacity,visibility] duration-300 ${open ? "opacity-100 visible" : "opacity-0 invisible"}`}
    >
      <div className="oz-safe-top oz-safe-bottom flex h-full flex-col px-4">
        <div className="flex h-16 items-center justify-between">
          <span onClick={onClose}><Logo /></span>
          <button ref={closeRef} type="button" aria-label="Close menu" data-testid="mobile-menu-close-btn" onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#243244] bg-white/[0.03] active:scale-95 transition-transform">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="mt-6 flex-1 space-y-1 overflow-y-auto">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} className={open ? "oz-reveal" : ""} style={{ animationDelay: `${60 + i * 45}ms` }}>
              <a href={l.href} onClick={onClose} tabIndex={open ? 0 : -1} data-testid={`mobile-nav-link-${l.href.slice(1)}`}
                className="flex min-h-[56px] items-center justify-between border-b border-[#243244]/70 text-[1.4rem] font-bold tracking-tight active:text-[#00D68F]">
                {l.label}
                <ArrowUpRight className="h-5 w-5 text-[#9AA7B7]" />
              </a>
            </li>
          ))}
        </ul>
        <div className="grid gap-3 pt-6">
          <Link to="/signin" tabIndex={open ? 0 : -1} data-testid="mobile-menu-login-btn" className="oz-btn oz-btn-ghost w-full">Login</Link>
          <Link to="/signup" tabIndex={open ? 0 : -1} data-testid="mobile-menu-get-started-btn" className="oz-btn oz-btn-primary w-full">Get Started</Link>
        </div>
      </div>
    </div>
  );
};
