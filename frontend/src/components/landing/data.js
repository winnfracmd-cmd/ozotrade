import {
  Cpu, MapPin, Layers, ShieldCheck, Bot, BrainCircuit, Workflow as WorkflowIcon,
  Activity, ShieldAlert, BarChart3, Database, Server, Zap, Radar, LineChart, Link2,
  SlidersHorizontal, MonitorDot, ClipboardCheck,
} from "lucide-react";

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Platform", href: "#platform" },
  { label: "Features", href: "#features" },
  { label: "Markets", href: "#markets" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
];

export const VALUE_PROPS = [
  { icon: Cpu, title: "Algorithmic Intelligence", text: "Rules-based logic that removes emotion from decisions." },
  { icon: MapPin, title: "Indian Market Focus", text: "Designed around NSE & BSE indices and sessions." },
  { icon: Layers, title: "Structured Trading", text: "Repeatable strategies with clear entry and exit rules." },
  { icon: ShieldCheck, title: "Risk Management", text: "Exposure limits and stop rules built into every plan." },
];

export const FEATURES = [
  { icon: Bot, title: "Algorithmic Trading", text: "Define rules once and let strategies follow them consistently." },
  { icon: BrainCircuit, title: "AI Market Analysis", text: "Pattern and trend detection across Indian indices." },
  { icon: WorkflowIcon, title: "Smart Strategy Engine", text: "Compose conditions, filters and actions visually." },
  { icon: Activity, title: "Real-Time Monitoring", text: "Track signals and strategy state as sessions unfold." },
  { icon: ShieldAlert, title: "Risk Management", text: "Position sizing, daily loss caps and stop controls." },
  { icon: BarChart3, title: "Performance Analytics", text: "Review P&L, drawdown and win-rate by strategy." },
];

export const MARKETS = [
  { name: "NIFTY 50", exchange: "NSE", value: "24,358.20", change: "+0.84%", up: true, seed: 1 },
  { name: "BANK NIFTY", exchange: "NSE", value: "52,104.65", change: "+1.12%", up: true, seed: 2 },
  { name: "SENSEX", exchange: "BSE", value: "80,221.40", change: "-0.21%", up: false, seed: 3 },
  { name: "NIFTY FIN SERVICE", exchange: "NSE", value: "23,786.10", change: "+0.46%", up: true, seed: 4 },
  { name: "NIFTY IT", exchange: "NSE", value: "41,912.35", change: "-0.58%", up: false, seed: 5 },
  { name: "NIFTY MIDCAP 100", exchange: "NSE", value: "56,430.80", change: "+0.73%", up: true, seed: 6 },
];

export const STEPS = [
  { n: "01", icon: Link2, title: "Connect", text: "Connect an eligible supported broker account." },
  { n: "02", icon: SlidersHorizontal, title: "Configure", text: "Select and configure your trading strategy." },
  { n: "03", icon: MonitorDot, title: "Monitor", text: "Monitor signals, market conditions, and execution activity." },
  { n: "04", icon: ClipboardCheck, title: "Manage", text: "Review positions, performance, and risk exposure." },
];

export const TECH = [
  { icon: BrainCircuit, title: "Algorithmic decision engine", text: "Evaluates strategy rules against incoming market state." },
  { icon: Database, title: "Market data processing", text: "Normalises index and price data into clean signals." },
  { icon: Server, title: "Trading strategy infrastructure", text: "Isolated, versioned strategy definitions." },
  { icon: Zap, title: "Automated execution architecture", text: "Designed to route orders via supported brokers." },
  { icon: Radar, title: "Risk monitoring", text: "Continuous checks against your exposure limits." },
  { icon: LineChart, title: "Intelligent analytics", text: "Strategy-level insight into what works and why." },
];

export const FAQS = [
  { q: "What is OZO?", a: "OZO is an algorithmic trading technology platform being built for the Indian stock market. It brings strategy configuration, market analysis, monitoring and risk awareness into one place." },
  { q: "What is algorithmic trading?", a: "Algorithmic trading uses predefined, rules-based instructions — such as price, time or indicator conditions — to analyse markets and place trades systematically instead of relying on manual, emotional decisions." },
  { q: "How does OZO work?", a: "You connect an eligible broker, configure a strategy with clear rules, then monitor signals and execution activity while reviewing performance and risk. Broker connectivity and automated execution are currently in development." },
  { q: "Which Indian markets does OZO support?", a: "OZO is designed around major Indian indices including NIFTY 50, BANK NIFTY, SENSEX, NIFTY Financial Services, NIFTY IT and NIFTY Midcap 100. Exact instrument coverage will be confirmed at launch." },
  { q: "Can I connect my broker account?", a: "Broker integrations are being developed. When live, you will be able to connect eligible supported broker accounts. OZO does not currently place orders on any broker." },
  { q: "Does OZO execute trades automatically?", a: "Automated execution is an upcoming capability. When available, trades will only execute according to the rules and risk limits you configure, and you stay in control of starting or stopping any strategy." },
  { q: "Is OZO suitable for beginners?", a: "OZO aims to make systematic trading easier to understand, but trading in securities and derivatives is risky. Beginners should learn the fundamentals and start cautiously with capital they can afford to lose." },
  { q: "Is profit guaranteed?", a: "No. Trading involves substantial market risk and profits are never guaranteed. Algorithmic trading does not eliminate losses — past or simulated performance does not indicate future results." },
];

export const FOOTER_GROUPS = [
  { title: "Platform", links: [["Features", "#features"], ["Markets", "#markets"], ["How It Works", "#how-it-works"], ["Technology", "#technology"]] },
  { title: "Company", links: [["About OZO", "#platform"], ["FAQ", "#faq"], ["Login", "/signin"], ["Get Started", "/signup"]] },
  { title: "Legal", links: [["Terms of Use", "#"], ["Privacy Policy", "#"], ["Risk Disclosure", "#"], ["Disclaimer", "#"]] },
];

export function sparkPath(seed, w = 120, h = 40, points = 24, up = true) {
  let v = 0.5;
  const pts = [];
  for (let i = 0; i < points; i++) {
    const r = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    v += (r - Math.floor(r) - 0.5) * 0.22 + (up ? 0.012 : -0.012);
    v = Math.min(0.92, Math.max(0.08, v));
    pts.push([(i / (points - 1)) * w, h - v * h]);
  }
  return pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
}
