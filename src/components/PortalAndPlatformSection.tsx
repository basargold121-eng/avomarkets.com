import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import type { AccountType } from '../data/marketsData';

interface PortalAndPlatformSectionProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: AccountType['id']) => void;
  onTryDemo: () => void;
}

const PORTAL_TABS = ['Overview', 'Deposit', 'Accounts', 'Documents'] as const;
type PortalTab = (typeof PORTAL_TABS)[number];

const PLATFORMS = ['Windows', 'macOS', 'iOS', 'Android', 'WebTrader'] as const;
type PlatformName = (typeof PLATFORMS)[number];

const PLATFORM_NOTES: Record<PlatformName, string> = {
  Windows: 'Full desktop terminal with EAs, custom indicators, and multi-monitor charts.',
  macOS: 'Native desktop build optimized for smooth charting and rapid order execution.',
  iOS: 'Full account management and one-tap order entry on iPhone and iPad.',
  Android: 'Fast mobile trading with interactive candlesticks and instant alerts.',
  WebTrader: 'Trade directly in any modern browser with zero downloads required.',
};

const MT5_FEATURES = [
  'One-click trading straight from the chart',
  '21 timeframes, 38 indicators and 44 drawing tools',
  'Depth of market and built-in economic calendar',
  'Expert Advisors and a powerful strategy tester',
];

const MT5_CANDLES = [
  { o: 1.0842, h: 1.085, l: 1.0838, c: 1.0847 },
  { o: 1.0847, h: 1.0852, l: 1.0841, c: 1.0843 },
  { o: 1.0843, h: 1.0849, l: 1.0837, c: 1.0848 },
  { o: 1.0848, h: 1.0856, l: 1.0845, c: 1.0854 },
  { o: 1.0854, h: 1.0858, l: 1.0846, c: 1.0849 },
  { o: 1.0849, h: 1.0855, l: 1.0844, c: 1.0853 },
  { o: 1.0853, h: 1.0861, l: 1.085, c: 1.0859 },
  { o: 1.0859, h: 1.0862, l: 1.0851, c: 1.0852 },
  { o: 1.0852, h: 1.0858, l: 1.0848, c: 1.0856 },
  { o: 1.0856, h: 1.086, l: 1.085, c: 1.0854 },
];

const STEPS = [
  {
    num: '01',
    title: 'Register',
    description: 'Complete the online form and choose your account type.',
  },
  {
    num: '02',
    title: 'Verify',
    description: 'Securely upload your ID and proof of address.',
  },
  {
    num: '03',
    title: 'Fund & trade',
    description: 'Fund your account and start trading in MetaTrader.',
  },
];

export function PortalAndPlatformSection({
  onOpenAccount,
  onTryDemo,
}: PortalAndPlatformSectionProps) {
  const [portalTab, setPortalTab] = useState<PortalTab>('Overview');
  const [platform, setPlatform] = useState<PlatformName>('Windows');

  const minP = 1.0835;
  const maxP = 1.0864;
  const toY = (p: number) => 124 - ((p - minP) / (maxP - minP)) * 108;

  return (
    <>
      {/* CLIENT PORTAL */}
      <section id="portal" className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
              CLIENT PORTAL
            </div>
            <h2 className="mt-2.5 text-[34px] sm:text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#091124] [text-wrap:balance]">
              One Portal.
              <br />
              <span className="text-[#1a65ff]">Complete Control.</span>
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.6] text-[#4b5870]">
              Manage your trading accounts, deposits, withdrawals and documents from one
              secure portal, with everything accessible in real time.
            </p>
          </div>

          {/* Interactive Tab Switcher */}
          <div className="mt-8 flex items-center justify-center">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f1f5fb] border border-[#e2e9f5] overflow-x-auto max-w-full">
              {PORTAL_TABS.map((tab) => {
                const active = tab === portalTab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPortalTab(tab)}
                    className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#1a65ff] shadow-sm'
                        : 'text-slate-600 hover:text-[#091124]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Browser Preview Card */}
          <div className="mt-6 max-w-4xl mx-auto rounded-[24px] bg-white border border-slate-200 shadow-[0_22px_50px_-24px_rgba(9,17,36,0.18)] overflow-hidden">
            {/* Browser chrome */}
            <div className="px-4 py-2.5 bg-[#f6f8fc] border-b border-slate-200/80 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              </div>
              <div className="flex-1 max-w-xs mx-auto px-3 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-500 flex items-center justify-center gap-1.5 truncate">
                <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">dashboard.avomarkets.com/{portalTab.toLowerCase()}</span>
              </div>
            </div>

            {/* Dynamic Portal Content */}
            <div className="p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <div className="text-[18px] sm:text-[20px] font-extrabold text-[#091124]">
                    Good afternoon, Max
                  </div>
                  <div className="text-[12.5px] text-slate-500">Your accounts at a glance</div>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#eef4ff] text-[#1a65ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0">
                  MW
                </div>
              </div>

              {portalTab === 'Overview' && (
                <div className="mt-5 space-y-5">
                  <div className="rounded-2xl bg-[#f7faff] border border-[#e3ecfa] p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <div className="text-[12px] font-medium text-slate-500">
                        Total equity · live accounts
                      </div>
                      <div className="mt-1 text-[32px] sm:text-[36px] font-extrabold tracking-[-0.03em] text-[#091124] tabular-nums leading-none">
                        $30,043.58
                      </div>
                      <div className="mt-2 text-[12px] font-medium text-slate-500">
                        Unrealised +$397.40 <span className="mx-1.5 text-slate-300">·</span>{' '}
                        <span className="text-emerald-600 font-semibold">+0.42% today</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                      {['1D', '1W', '1M', '1Y'].map((range) => (
                        <span
                          key={range}
                          className={`px-2.5 py-1 rounded-md ${
                            range === '1M'
                              ? 'bg-[#1a65ff] text-white'
                              : 'bg-white border border-slate-200 text-slate-600'
                          }`}
                        >
                          {range}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* My accounts */}
                    <div className="rounded-2xl border border-slate-200/90 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-[14px] font-bold text-[#091124]">My accounts</div>
                        <span className="text-[12px] font-semibold text-[#1a65ff]">View all</span>
                      </div>
                      <div className="divide-y divide-slate-100 text-[13px]">
                        {[
                          { name: 'Raw Live', num: '#5102 3847', bal: '$32,480.15', tag: 'LIVE' },
                          { name: 'Standard Live', num: '#2208 1164', bal: '$11,264.90', tag: 'LIVE' },
                          { name: 'Demo', num: '#9011 5520', bal: '$100,000.00', tag: 'DEMO' },
                        ].map((acc) => (
                          <div key={acc.num} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="px-2 py-1 rounded-md bg-[#eef4ff] text-[#1a65ff] text-[10px] font-bold shrink-0">
                                MT5
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold text-[#091124] truncate">{acc.name}</div>
                                <div className="text-[11px] text-slate-400 tabular-nums">{acc.num}</div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-bold text-[#091124] tabular-nums">{acc.bal}</div>
                              <div className="text-[10px] font-semibold text-slate-400">{acc.tag}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Open positions */}
                    <div className="rounded-2xl border border-slate-200/90 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-[14px] font-bold text-[#091124]">Open positions</div>
                        <span className="text-[11px] font-medium text-slate-400">Illustration</span>
                      </div>
                      <div className="divide-y divide-slate-100 text-[13px]">
                        {[
                          { sym: 'XAU/USD', side: 'BUY', pnl: '+$216.23', pos: true },
                          { sym: 'EUR/USD', side: 'SELL', pnl: '-$57.95', pos: false },
                          { sym: 'US500', side: 'BUY', pnl: '+$203.20', pos: true },
                          { sym: 'GER40', side: 'SELL', pnl: '+$15.65', pos: true },
                        ].map((pos) => (
                          <div key={pos.sym} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#091124]">{pos.sym}</span>
                              <span className="text-[10.5px] font-semibold text-slate-500">
                                {pos.side}
                              </span>
                            </div>
                            <span
                              className={`font-bold tabular-nums ${
                                pos.pos ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {pos.pnl}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {portalTab === 'Deposit' && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13.5px]">
                  {[
                    { title: 'USDT (BEP20)', meta: 'Instant crediting · $0 fee', status: 'Available' },
                    { title: 'BNB Smart Chain', meta: 'Fast on-chain settlement', status: 'Available' },
                    { title: 'Bank Transfer', meta: 'SEPA / Wire · 1–2 days', status: 'Supported' },
                  ].map((item) => (
                    <div key={item.title} className="rounded-2xl bg-[#f7faff] border border-[#e3ecfa] p-4">
                      <Wallet className="w-5 h-5 text-[#1a65ff] mb-2.5" />
                      <div className="font-bold text-[#091124]">{item.title}</div>
                      <div className="mt-1 text-[12px] text-slate-500">{item.meta}</div>
                      <div className="mt-3 text-[11.5px] font-semibold text-emerald-600">
                        {item.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {portalTab === 'Accounts' && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13.5px]">
                  {[
                    { name: 'Raw Live', meta: 'From 0.0 pips · 1:500', bal: '$32,480.15' },
                    { name: 'Standard Live', meta: 'From 1.2 pips · Zero comm.', bal: '$11,264.90' },
                    { name: 'Pro Live', meta: 'From 0.0 pips · $2/lot', bal: '$0.00' },
                  ].map((a) => (
                    <div key={a.name} className="rounded-2xl border border-slate-200 p-4">
                      <div className="text-[11px] font-bold text-[#1a65ff]">MetaTrader 5</div>
                      <div className="mt-1 font-bold text-[#091124]">{a.name}</div>
                      <div className="mt-0.5 text-[12px] text-slate-500">{a.meta}</div>
                      <div className="mt-4 text-[20px] font-extrabold text-[#091124] tabular-nums">
                        {a.bal}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {portalTab === 'Documents' && (
                <div className="mt-5 space-y-2.5 text-[13.5px]">
                  {[
                    { label: 'Identity Verification (Passport / National ID)', state: 'Verified' },
                    { label: 'Proof of Address (Utility Bill / Statement)', state: 'Verified' },
                    { label: 'Client Agreement & Risk Disclosure', state: 'Accepted' },
                  ].map((doc) => (
                    <div
                      key={doc.label}
                      className="rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCheck2 className="w-4 h-4 text-[#1a65ff] shrink-0" />
                        <span className="font-medium text-[#091124] truncate">{doc.label}</span>
                      </div>
                      <span className="text-[12px] font-semibold text-emerald-600 shrink-0">
                        {doc.state}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-400">
                Illustrative example with fictitious figures. Past performance is not a reliable indicator of future results.
              </div>
            </div>
          </div>

          {/* Two clean portal highlights below preview */}
          <div className="mt-8 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#eef4ff] text-[#1a65ff] inline-flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15.5px] font-bold text-[#091124]">
                  Fast &amp; Flexible Funding
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-slate-500">
                  Manage live accounts and move funds between Wallet and Copy Trading with ease.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#eef4ff] text-[#1a65ff] inline-flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15.5px] font-bold text-[#091124]">
                  Secure &amp; Simple Verification
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-slate-500">
                  Upload documents securely, track verification status, and access statements anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* METATRADER 5 SHOWCASE */}
      <section id="platforms" className="bg-[#061029] text-white py-16 sm:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#5c98ff]">
                TRADING PLATFORM
              </div>
              <h2 className="mt-2.5 text-[34px] sm:text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
                MetaTrader 5.
                <br />
                <span className="text-[#5c98ff]">Trade anywhere.</span>
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.6] text-slate-300/85 max-w-lg">
                Access your AVO account anytime on desktop, in your browser or on your smartphone.
                MetaTrader 5 gives you professional tools for modern CFD trading.
              </p>

              <ul className="mt-7 space-y-3 text-[14px] text-slate-200">
                {MT5_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4d8bff] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const active = p === platform;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatform(p)}
                      className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                        active
                          ? 'bg-[#1a65ff] border-[#1a65ff] text-white'
                          : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {p === 'iOS' || p === 'Android' ? (
                        <Smartphone className="w-3.5 h-3.5" />
                      ) : (
                        <Monitor className="w-3.5 h-3.5" />
                      )}
                      <span>{p}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[12.5px] text-slate-400">{PLATFORM_NOTES[platform]}</p>
            </div>

            {/* Right phone mockup */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-[266px] sm:w-[292px] rounded-[40px] bg-[#0a132b] p-[10px] border border-white/15 shadow-[0_28px_60px_rgba(0,0,0,0.48)]">
                <div className="rounded-[31px] bg-[#050b1c] px-4 pt-3 pb-4 text-white">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-3">
                    <span className="tabular-nums font-semibold">9:41</span>
                    <span className="w-16 h-4 rounded-full bg-black border border-white/10" />
                    <span>{platform}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[14px] font-bold">EURUSD</div>
                      <div className="text-[10px] text-slate-400">Euro vs US Dollar · M15</div>
                    </div>
                    <span className="text-[11px] font-bold text-[#4d8bff] tabular-nums">1.0854</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-2.5 py-2">
                      <div className="text-rose-300 text-[9.5px] font-semibold">SELL</div>
                      <div className="font-bold tabular-nums">1.08538</div>
                    </div>
                    <div className="rounded-xl bg-[#1a65ff]/25 border border-[#1a65ff]/45 px-2.5 py-2 text-right">
                      <div className="text-blue-200 text-[9.5px] font-semibold">BUY</div>
                      <div className="font-bold tabular-nums">1.08546</div>
                    </div>
                  </div>
                  <div className="mt-3 h-[138px]">
                    <svg viewBox="0 0 220 132" className="w-full h-full" aria-label="EURUSD illustrative chart">
                      {[20, 52, 84, 116].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="220"
                          y2={y}
                          stroke="rgba(148,163,184,0.14)"
                          strokeDasharray="2 3"
                        />
                      ))}
                      {MT5_CANDLES.map((c, idx) => {
                        const x = 14 + idx * 20;
                        const bull = c.c >= c.o;
                        const col = bull ? '#2b7fff' : '#f43f5e';
                        const top = toY(Math.max(c.o, c.c));
                        const bot = toY(Math.min(c.o, c.c));
                        return (
                          <g key={idx}>
                            <line
                              x1={x}
                              y1={toY(c.h)}
                              x2={x}
                              y2={toY(c.l)}
                              stroke={col}
                              strokeWidth="1.2"
                            />
                            <rect
                              x={x - 5}
                              y={top}
                              width="10"
                              height={Math.max(bot - top, 3)}
                              rx="1.5"
                              fill={col}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Quotes</span>
                    <span>Chart</span>
                    <span className="text-[#5c98ff] font-semibold">Trade</span>
                    <span>History</span>
                    <span>Settings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE STEPS */}
      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
              THREE STEPS
            </div>
            <h2 className="mt-2.5 text-[32px] sm:text-[42px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#091124]">
              Ready to trade in minutes.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step) => (
              <div key={step.num} className="text-center px-4">
                <div className="w-12 h-12 rounded-full bg-[#eef4ff] border border-[#d6e4ff] text-[#1a65ff] text-[14px] font-extrabold inline-flex items-center justify-center mx-auto tabular-nums">
                  {step.num}
                </div>
                <h3 className="mt-4 text-[19px] font-bold text-[#091124]">{step.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-slate-500 max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom Blue CTA Banner */}
          <div className="mt-16 rounded-[28px] bg-gradient-to-br from-[#0b2a73] via-[#1342b8] to-[#1a65ff] px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-[0_24px_56px_-22px_rgba(26,101,255,0.45)]">
            <h2 className="text-[30px] sm:text-[42px] font-extrabold leading-[1.1] tracking-[-0.03em] [text-wrap:balance]">
              Ready for your next trade?
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-blue-100/90 max-w-md mx-auto">
              Open a live account or practise risk-free with virtual funds.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAccount('live', 'raw')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-[#091124] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Open account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTryDemo}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-[14.5px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                Try a demo
              </button>
            </div>
            <div className="mt-5 flex items-center justify-center gap-2 text-[12px] text-blue-100/80">
              <Check className="w-3.5 h-3.5" />
              <span>MetaTrader 5</span>
              <span aria-hidden="true">·</span>
              <span>Multi-Asset CFDs</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
