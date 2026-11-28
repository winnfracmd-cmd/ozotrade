import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS } from "./data";

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    <header
      data-testid="landing-navbar"
      className={`oz-safe-top fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 border-b ${
        scrolled ? "bg-[#080B12]/80 backdrop-blur-xl border-[#243244]" : "bg-transparent border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-10 lg:h-[72px]">
        <Logo />
        <ul className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} data-testid={`nav-link-${l.href.slice(1)}`} className="px-3.5 py-2 rounded-lg text-[15px] font-semibold text-[#9AA7B7] hover:text-white transition-colors">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link to="/signin" data-testid="nav-login-btn" className="inline-flex min-h-[44px] items-center rounded-xl px-4 text-[15px] font-semibold text-white hover:text-[#00D68F] transition-colors">
            Login
          </Link>
          <Link to="/signup" data-testid="nav-get-started-btn" className="oz-btn oz-btn-primary !hidden lg:!inline-flex !min-h-[44px] !px-5 !text-[15px]">
            Get Started
          </Link>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="oz-mobile-menu"
            data-testid="mobile-menu-open-btn"
            onClick={() => setOpen(true)}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#243244] bg-white/[0.03] active:scale-95 transition-transform"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>
    </header>
    <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
};
