import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, FileText, Network, ShieldCheck, Sparkles } from 'lucide-react';
import '../styles/LandingPage.css';

const LandingPage = () => (
  <div className="landing-page">
    <header className="landing-header">
      <a className="landing-brand" href="#home" aria-label="OZO AI Bot home">
        <span className="landing-brand-mark"><Sparkles size={20} /></span>
        <span>OZO <strong>AI BOT</strong></span>
      </a>
      <nav className="landing-nav" aria-label="Main navigation">
        <a href="#about">About</a>
        <a href="#program">The program</a>
        <Link className="landing-signin" to="/login">Member sign in <ArrowRight size={16} /></Link>
      </nav>
    </header>

    <main>
      <section className="landing-hero" id="home">
        <div className="landing-hero-copy">
          <div className="landing-eyebrow"><span /> MEMBERSHIP &amp; REFERRAL COMMUNITY</div>
          <h1>Build connections.<br /><span>Start with clarity.</span></h1>
          <p>
            OZO AI Bot is a membership and referral program. Learn what participation
            involves, review the terms, and make an informed decision before joining.
          </p>
          <div className="landing-hero-actions">
            <Link className="landing-primary-button" to="/signup">Explore membership <ArrowRight size={18} /></Link>
            <a className="landing-text-link" href="#program">How it works <ArrowDown size={16} /></a>
          </div>
          <div className="landing-hero-note"><ShieldCheck size={17} /> No promised earnings or investment returns</div>
        </div>

        <div className="landing-visual" aria-label="Illustration of a connected community">
          <div className="landing-orbit landing-orbit-one" />
          <div className="landing-orbit landing-orbit-two" />
          <div className="landing-visual-core"><Sparkles size={36} /><span>OZO</span></div>
          <div className="landing-node landing-node-top"><Network size={20} /></div>
          <div className="landing-node landing-node-left"><span>01</span></div>
          <div className="landing-node landing-node-right"><span>02</span></div>
          <div className="landing-node landing-node-bottom"><Network size={20} /></div>
          <div className="landing-visual-caption">Community first. Informed choices always.</div>
        </div>
      </section>

      <section className="landing-about" id="about">
        <div className="landing-section-label">A clear introduction</div>
        <h2>What OZO AI Bot is — and isn’t.</h2>
        <p className="landing-section-intro">
          The name is OZO AI Bot, but this page describes a membership and referral
          community—not a trading strategy or a verified, automated trading product.
        </p>
        <div className="landing-info-grid">
          <article className="landing-info-card">
            <span className="landing-info-icon"><Network size={22} /></span>
            <h3>A referral-based community</h3>
            <p>Membership is presented around community participation and referrals. Check the official program terms for the exact structure.</p>
          </article>
          <article className="landing-info-card">
            <span className="landing-info-icon"><FileText size={22} /></span>
            <h3>Review the details first</h3>
            <p>Understand any fees, eligibility rules, referral conditions, and cancellation terms before you decide to join.</p>
          </article>
          <article className="landing-info-card">
            <span className="landing-info-icon"><ShieldCheck size={22} /></span>
            <h3>Set realistic expectations</h3>
            <p>Participation does not guarantee income or investment returns. Do not join based on earnings promises.</p>
          </article>
        </div>
      </section>

      <section className="landing-program" id="program">
        <div>
          <div className="landing-section-label">Before you join</div>
          <h2>Make an informed choice.</h2>
          <p>Ask for the current written membership and compensation terms, and take time to review them before signing up.</p>
        </div>
        <Link className="landing-secondary-button" to="/signup">Continue to sign up <ArrowRight size={18} /></Link>
      </section>
    </main>

    <footer className="landing-footer">
      <span>© {new Date().getFullYear()} OZO AI Bot</span>
      <p>OZO AI Bot does not represent that it provides a live AI trading strategy. No income or investment outcome is guaranteed.</p>
      <Link to="/login">Member sign in</Link>
    </footer>
  </div>
);

export default LandingPage;
