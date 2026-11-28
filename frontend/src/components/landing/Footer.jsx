import React from "react";
import { ChevronDown, Twitter, Linkedin, Instagram, Youtube } from "lucide-react";
import { Logo } from "./Logo";
import { FOOTER_GROUPS } from "./data";

const SOCIALS = [
  { icon: Twitter, label: "OZO on X" },
  { icon: Linkedin, label: "OZO on LinkedIn" },
  { icon: Instagram, label: "OZO on Instagram" },
  { icon: Youtube, label: "OZO on YouTube" },
];

const LinkList = ({ links, className }) => (
  <ul className={className}>
    {links.map(([label, href]) => (
      <li key={label}>
        <a href={href} className="flex min-h-[44px] items-center text-[15px] text-[#9AA7B7] hover:text-white transition-colors md:min-h-0">{label}</a>
      </li>
    ))}
  </ul>
);

const FooterGroup = ({ title, links }) => (
  <>
    <details className="border-b border-[#243244] md:hidden" data-testid={`footer-group-${title.toLowerCase()}`}>
      <summary className="flex min-h-[56px] cursor-pointer items-center justify-between text-[15px] font-bold">
        {title}
        <ChevronDown className="oz-chev h-5 w-5 text-[#9AA7B7] transition-transform duration-200" aria-hidden="true" />
      </summary>
      <LinkList links={links} className="space-y-1 pb-4" />
    </details>
    <div className="hidden md:block">
      <h3 className="pb-4 text-[15px] font-bold">{title}</h3>
      <LinkList links={links} className="space-y-2.5" />
    </div>
  </>
);

export const Footer = () => (
  <footer data-testid="landing-footer" className="oz-safe-bottom border-t border-[#243244] bg-[#080B12] px-5 pt-14 md:px-10">
    <div className="oz-container">
      <div className="grid gap-8 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-10">
        <div>
          <Logo />
          <p className="oz-muted mt-3 max-w-[320px] text-[15px] leading-relaxed">
            Algorithmic trading technology built for the Indian stock market.
          </p>
          <ul className="mt-5 flex gap-2">
            {SOCIALS.map(({ icon: Icon, label }) => (
              <li key={label}>
                <a href="#" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#243244] text-[#9AA7B7] hover:text-[#00D68F] hover:border-[#00D68F]/40 transition-colors">
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:contents">{FOOTER_GROUPS.map((g) => <FooterGroup key={g.title} {...g} />)}</div>
      </div>
      <p data-testid="footer-risk-disclaimer" className="mt-10 rounded-2xl border border-[#243244] bg-[#101722] p-4 text-sm leading-relaxed text-[#9AA7B7]">
        <strong className="text-white">Risk disclaimer: </strong>
        Trading in securities and derivatives involves substantial market risk. Algorithmic trading does not guarantee profits or eliminate losses. Users should understand the risks before participating in financial markets.
      </p>
      <p className="mt-6 pb-2 text-center text-sm text-[#9AA7B7] md:text-left">© 2026 OZO. All Rights Reserved.</p>
    </div>
  </footer>
);
