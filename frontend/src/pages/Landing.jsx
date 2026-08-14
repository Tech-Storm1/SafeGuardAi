import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, BrainCircuit, CheckCircle2, ChevronDown, Menu, Radar, Shield, X } from 'lucide-react';
import {
  HeroSection,
  FeaturesSection,
  HowItWorks,
  TargetUsersSection,
  TestimonialsSection,
  PricingSection,
  CTASection,
} from '../components/landing';

const MonitoringPreview = () => {
  const events = [
    { label: 'Harmful keyword detected', value: 'Resolved', tone: 'danger' },
    { label: 'Allowed app launched', value: 'Safe', tone: 'safe' },
    { label: 'School report synced', value: 'New', tone: 'info' },
  ];

  const toneClass = {
    danger: 'bg-danger-500/15 text-danger-300 border-danger-400/30',
    safe: 'bg-accent-500/15 text-accent-300 border-accent-400/30',
    info: 'bg-secondary-500/15 text-secondary-300 border-secondary-400/30',
  };

  return (
    <section id="monitoring" className="section-pad relative overflow-hidden bg-surface-950/70">
      <div className="animated-gradient-blob absolute -left-24 top-20 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />
      <div className="animated-gradient-blob absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-secondary-500/20 blur-3xl" />
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}>
          <div className="mb-4 inline-flex rounded-full border border-secondary-400/30 bg-secondary-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-secondary-300">
            Live AI Detection
          </div>
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            One command center for <span className="text-gradient">parents and schools.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-dark-300">
            The upgraded UI presents threat signals, child profiles, restrictions, allowed kiosk apps, activity logs, and school updates in a clean dashboard that is easy to demo.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: BrainCircuit, title: 'AI filter' },
              { icon: Radar, title: 'Live sync' },
              { icon: CheckCircle2, title: 'Safe status' },
            ].map((item) => (
              <div key={item.title} className="glass-card rounded-2xl p-4 text-center">
                <item.icon className="mx-auto mb-3 h-6 w-6 text-secondary-300" />
                <p className="text-sm font-bold text-white">{item.title}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }} className="glass-card rounded-[2rem] p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-secondary-300">Monitoring Feed</p>
              <h3 className="mt-1 text-2xl font-black text-white">SafeGuard AI Console</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-300">
              <Activity className="h-6 w-6" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: 'Safety Score', value: '97%', sub: '+8% this week' },
              { label: 'Active Devices', value: '12', sub: 'All synced' },
              { label: 'Critical Alerts', value: '03', sub: 'Needs review' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-dark-400">{stat.label}</p>
                <p className="mt-2 text-3xl font-black text-white">{stat.value}</p>
                <p className="mt-1 text-xs text-secondary-300">{stat.sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            {events.map((event, idx) => (
              <motion.div key={event.label} initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.08 }} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-surface-950/50 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-2.5 w-2.5 rounded-full bg-secondary-300 shadow-neon-cyan" />
                  <p className="text-sm font-semibold text-white">{event.label}</p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${toneClass[event.tone]}`}>{event.value}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const FAQSection = () => {
  const faqs = [
    { q: 'Does this update change backend APIs?', a: 'No. The redesign keeps the existing Axios API calls, JWT localStorage flow, and parent/school routes intact.' },
    { q: 'Is it responsive for mobile and tablet?', a: 'Yes. Landing sections stack cleanly, dashboard tables scroll horizontally, and the sidebar becomes a mobile drawer.' },
    { q: 'Can it be presented in a final year demo?', a: 'Yes. The theme, cards, dashboards, forms, and status badges are designed to look polished and presentation-ready.' },
  ];

  return (
    <section id="faq" className="section-pad bg-surface-900">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <p className="text-sm font-black uppercase tracking-[0.24em] text-secondary-300">FAQ</p>
          <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">Questions before the demo</h2>
        </div>
        <div className="space-y-4">
          {faqs.map((item) => (
            <details key={item.q} className="group glass-card rounded-2xl p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-white">
                {item.q}
                <ChevronDown className="h-5 w-5 text-secondary-300 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 leading-relaxed text-dark-300">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

const Landing = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleGetStarted = () => navigate('/login');
  const handleExplore = () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how' },
    { label: 'Monitoring', href: '#monitoring' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <div className="app-shell min-h-screen overflow-hidden text-text-primary">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-surface-950/70 shadow-soft backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <motion.button whileHover={{ scale: 1.03 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 via-purple-500 to-secondary-500 shadow-glow-soft">
              <Shield className="h-6 w-6 text-white" />
            </span>
            <span className="text-lg font-black tracking-tight text-white">SafeGuard <span className="text-secondary-300">AI</span></span>
          </motion.button>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="rounded-xl px-4 py-2 text-sm font-semibold text-dark-300 transition hover:bg-white/10 hover:text-white">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button onClick={handleGetStarted} className="btn-gradient hidden rounded-2xl px-5 py-3 text-sm font-bold transition sm:inline-flex">
              Sign In
            </button>
            <button onClick={() => setIsMenuOpen((v) => !v)} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-white lg:hidden" aria-label="Toggle menu">
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <motion.div initial={false} animate={{ height: isMenuOpen ? 'auto' : 0, opacity: isMenuOpen ? 1 : 0 }} className="overflow-hidden border-t border-white/10 bg-surface-900/95 lg:hidden">
          <div className="space-y-2 p-4">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setIsMenuOpen(false)} className="block rounded-2xl px-4 py-3 font-semibold text-dark-200 hover:bg-white/10 hover:text-white">
                {link.label}
              </a>
            ))}
            <button onClick={handleGetStarted} className="btn-gradient w-full rounded-2xl px-4 py-3 font-bold">Sign In</button>
          </div>
        </motion.div>
      </header>

      <HeroSection onGetStarted={handleGetStarted} onExplore={handleExplore} />
      <section id="features"><FeaturesSection /></section>
      <section id="how"><HowItWorks /></section>
      <TargetUsersSection />
      <MonitoringPreview />
      <section id="testimonials"><TestimonialsSection /></section>
      <section id="pricing"><PricingSection /></section>
      <FAQSection />
      <CTASection onGetStarted={handleGetStarted} />

      <footer className="border-t border-white/10 bg-surface-950 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500">
                <Shield className="h-5 w-5 text-white" />
              </span>
              <span className="text-lg font-black text-white">SafeGuard AI</span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-dark-400">A modern child digital safety, parental control, and school monitoring interface built for a polished university final year project presentation.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { title: 'Product', links: ['Features', 'Monitoring', 'Pricing'] },
              { title: 'Users', links: ['Parents', 'Schools', 'Institutions'] },
              { title: 'System', links: ['Security', 'Dashboard', 'Reports'] },
            ].map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 font-bold text-white">{col.title}</h3>
                <ul className="space-y-2 text-sm text-dark-400">
                  {col.links.map((link) => <li key={link}>{link}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-4 border-t border-white/10 pt-6 text-sm text-dark-500 sm:flex-row">
          <p>© 2026 SafeGuard AI. Final year project demo UI.</p>
          <p>React • Vite • Tailwind CSS • Framer Motion</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
