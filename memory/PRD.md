
## 2026-11 — Task 01: Mobile-first landing page (DONE)
- Route `/` now renders `src/pages/Landing.jsx` (was redirect to /signin). Components in `src/components/landing/` (Navbar, MobileMenu, HeroSection, TradingDashboardPreview, ValuePropositions, AboutOZO, FeatureCards, MarketCards, Workflow, TechnologySection, CTASection, FAQ, Footer, SectionHeader, Logo, data.js, landing.css).
- Stack kept as React CRA (not Next.js). Manrope font, SEO/OG meta, favicon.svg in public/index.html.
- All market numbers are static illustrative demo data; all features labelled "Upcoming".
- Placeholders: typographic OZO wordmark (no official logo asset), footer legal/social links href="#".
- Tested iteration_4 at 320–1440px; mobile-menu-after-scroll bug fixed and re-verified.
- Backlog: official logo, legal pages, restyle /signin & /signup to dark brand, Google OAuth, Razorpay.
