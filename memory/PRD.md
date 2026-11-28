
## 2026-11 — Task 01: Mobile-first landing page (DONE)
- Route `/` now renders `src/pages/Landing.jsx` (was redirect to /signin). Components in `src/components/landing/` (Navbar, MobileMenu, HeroSection, TradingDashboardPreview, ValuePropositions, AboutOZO, FeatureCards, MarketCards, Workflow, TechnologySection, CTASection, FAQ, Footer, SectionHeader, Logo, data.js, landing.css).
- Stack kept as React CRA (not Next.js). Manrope font, SEO/OG meta, favicon.svg in public/index.html.
- All market numbers are static illustrative demo data; all features labelled "Upcoming".
- Placeholders: typographic OZO wordmark (no official logo asset), footer legal/social links href="#".
- Tested iteration_4 at 320–1440px; mobile-menu-after-scroll bug fixed and re-verified.
- Backlog: official logo, legal pages, restyle /signin & /signup to dark brand, Google OAuth, Razorpay.
- 2026-11: Official OZO logo applied via shared `src/components/BrandLogo.jsx` (public asset URL, cropped to artwork). Used in landing navbar/footer/tech core, SignIn, SignUp, ForgotPassword, ResetPassword, dashboard sidebar; favicon/apple-touch/og:image in index.html. Removed placeholder favicon.svg. On light backgrounds the logo sits on a dark pill (white letters).
- 2026-11: Registration page rebuilt (/signup and /register) in dark landing style: Full Name, Sponsor ID (required, must exist, live check), Mail ID, Mobile (+91, 10 digits 6-9, unique), Password, Confirm, Terms checkbox. Auto member_id OZO10001+ (counter collection `counters`), existing users backfilled (admin = OZO10001 root sponsor). Success screen shows User ID + referral link `/signup?ref=ID` (prefills sponsor). GET /api/auth/sponsor/{id}. Tested iteration_5 (100%).
- Backlog: restyle /signin, forgot/reset to dark style; show referral link + team list in dashboard; real Terms page (T&C link currently /#faq).
- 2026-11: Login/Forgot/Reset restyled to dark OZO AuthShell; Login has Register button -> /signup. Dashboard: ReferralCard (ID, link, copy, share, WhatsApp) + TeamList (GET /api/team, direct referrals name/ID/join date); /team page + sidebar "My Team". Dashboard sidebar is a mobile drawer (<768px). Axios 401 -> /auth/refresh interceptor. Reset invalidates all user's pending reset tokens. Password reset email is MOCKED (link only logged). Tested iteration_6.
- 2026-11: Login now uses User ID (member_id, case-insensitive) + password instead of email (POST /api/auth/login {user_id, password}); success -> /dashboard. Fixed oz-btn colors outside .oz-root.
