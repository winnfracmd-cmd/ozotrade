import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2, Plus, Sparkles, LayoutTemplate, MessageCircle, Send, Youtube, Instagram, LifeBuoy, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ReferralCard } from '../components/dashboard/ReferralCard';
import { TeamList } from '../components/dashboard/TeamList';
import { IncomeStats } from '../components/dashboard/IncomeStats';
import { RankProgress } from '../components/dashboard/RankProgress';
import { BotStats } from '../components/dashboard/BotStats';
import { useDashboardSummary } from '../hooks/useDashboardSummary';

const TEMPLATES = ['1.5 % SL Strangle BNF', 'Nifty ND and Option buying', 'Sniper Nifty Option Buying'];
const CHANNELS = [
  { name: 'Telegram Channel', icon: Send, tint: '#00A8FF' },
  { name: 'YouTube Channel', icon: Youtube, tint: '#FF5C7A' },
  { name: 'Instagram', icon: Instagram, tint: '#E879F9' },
];

const Card = ({ className = '', children, ...rest }) => (
  <section className={`rounded-[20px] border border-[#243244] bg-[#141E2B] p-5 md:p-6 ${className}`} {...rest}>{children}</section>
);

const CardTitle = ({ icon: Icon, children, badge }) => (
  <div className="flex items-center gap-2.5">
    <Icon className="h-5 w-5 text-[#00D68F]" aria-hidden="true" />
    <h2 className="text-lg font-extrabold">{children}</h2>
    {badge && <span className="rounded-full border border-[#243244] px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider text-[#9AA7B7]">{badge}</span>}
  </div>
);

const Welcome = ({ name }) => (
  <div className="oz-reveal flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="oz-eyebrow">My Dashboard</p>
      <h1 data-testid="dashboard-welcome" className="mt-2 text-[clamp(1.6rem,6vw,2.25rem)] font-extrabold leading-tight tracking-tight">
        Welcome back, <span className="oz-grad-text">{name}</span>
      </h1>
    </div>
    <span data-testid="dashboard-broker-status" className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#243244] bg-[#101722] px-3.5 text-sm font-semibold text-[#9AA7B7]">
      <span className="h-2 w-2 rounded-full bg-[#9AA7B7]" aria-hidden="true" /> No broker connected
    </span>
  </div>
);

const QuickActions = ({ navigate }) => (
  <div className="grid gap-5 md:grid-cols-2">
    <Card data-testid="connect-broker-card" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#00A8FF]/15 blur-3xl" aria-hidden="true" />
      <CardTitle icon={Link2} badge="Coming soon">Connect your broker</CardTitle>
      <p className="mt-2 text-[15px] leading-relaxed text-[#9AA7B7]">Deploy, manage and track strategies from one broker account.</p>
      <button type="button" onClick={() => navigate('/add-broker')} data-testid="dashboard-add-broker-btn" className="oz-btn oz-btn-primary mt-5 w-full md:w-auto">
        <Plus className="h-4 w-4" /> Add Broker
      </button>
    </Card>
    <Card data-testid="strategies-card">
      <CardTitle icon={Sparkles}>No strategies deployed</CardTitle>
      <p className="mt-2 text-[15px] leading-relaxed text-[#9AA7B7]">You haven't deployed any trading strategies yet.</p>
      <button type="button" onClick={() => navigate('/strategy-builder')} data-testid="dashboard-create-strategy-btn" className="oz-btn oz-btn-ghost mt-5 w-full md:w-auto">
        Create Strategy <ArrowRight className="h-4 w-4" />
      </button>
    </Card>
  </div>
);

const Templates = () => (
  <Card data-testid="templates-card">
    <CardTitle icon={LayoutTemplate} badge="Preview">Strategy templates</CardTitle>
    <ul className="mt-4 grid gap-3 md:grid-cols-3">
      {TEMPLATES.map((t, i) => (
        <li key={t} data-testid={`template-${i}`} className="flex flex-col justify-between gap-4 rounded-2xl border border-[#243244] bg-[#101722] p-4">
          <h3 className="text-[15px] font-bold">{t}</h3>
          <button type="button" disabled className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#243244] text-sm font-semibold text-[#9AA7B7]">
            Available after broker setup
          </button>
        </li>
      ))}
    </ul>
  </Card>
);

const Community = () => (
  <div className="grid gap-5 md:grid-cols-2">
    <Card data-testid="community-card">
      <CardTitle icon={MessageCircle}>Join us</CardTitle>
      <ul className="mt-3">
        {CHANNELS.map(({ name, icon: Icon, tint }) => (
          <li key={name} className="flex items-center gap-3 border-b border-[#243244] py-3 last:border-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${tint}1f` }}><Icon className="h-5 w-5" style={{ color: tint }} /></span>
            <span className="flex-1 text-[15px] font-semibold">{name}</span>
            <span className="text-[13px] font-semibold text-[#9AA7B7]">Coming soon</span>
          </li>
        ))}
      </ul>
    </Card>
    <Card data-testid="support-card">
      <CardTitle icon={LifeBuoy}>Need help?</CardTitle>
      <p className="mt-2 text-[15px] leading-relaxed text-[#9AA7B7]">Have questions or facing issues? Our support team will be reachable here soon.</p>
    </Card>
  </div>
);

const DashboardHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, error } = useDashboardSummary();
  return (
    <div data-testid="dashboard-home" className="mx-auto max-w-[1200px] space-y-5 text-white">
      <Welcome name={(user?.name || 'Trader').split(' ')[0]} />
      <IncomeStats income={data?.income} error={error} />
      <RankProgress progress={0} />
      <BotStats bots={data?.bots} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <ReferralCard />
        <TeamList limit={5} />
      </div>
      <QuickActions navigate={navigate} />
      <Templates />
      <Community />
    </div>
  );
};

export default DashboardHome;
