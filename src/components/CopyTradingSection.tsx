import { useState } from 'react';
import { ArrowRight, Copy } from 'lucide-react';
import maraAvatar from '../assets/images/trader_mara_keller_1798753311232.jpg';
import jonasAvatar from '../assets/images/trader_jonas_brandt_1798753311633.jpg';
import aikoAvatar from '../assets/images/trader_aiko_tanaka_1798753311580.jpg';
import lenaAvatar from '../assets/images/trader_lena_wolff_1798753311690.jpg';

interface CopyTradingSectionProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: 'standard' | 'raw' | 'pro') => void;
}

interface StrategyProvider {
  id: string;
  name: string;
  handle: string;
  code: string;
  focus: string;
  return30d: string;
  return12m: string;
  pnlUsd: string;
  winRate: string;
  allocated: string;
  trackRecord: string;
  avgHolding: string;
  tradesPerWeek: string;
  instruments: string;
  followers: string;
  positive: boolean;
  avatar?: string;
  initials: string;
  spark: string;
}

const PROVIDERS: StrategyProvider[] = [
  {
    id: 'mara',
    name: 'Mara Keller',
    handle: '@mara.keller',
    code: 'R4',
    focus: 'FX & gold',
    return30d: '+4.8%',
    return12m: '+38.4%',
    pnlUsd: '+24,760',
    winRate: '67.3%',
    allocated: 'USD 2.41M',
    trackRecord: '26 months',
    avgHolding: '6h 20m',
    tradesPerWeek: '14',
    instruments: 'FX · XAU',
    followers: '1,284',
    positive: true,
    avatar: maraAvatar,
    initials: 'MK',
    spark: '0,22 16,18 32,20 48,13 64,15 80,8 96,4',
  },
  {
    id: 'jonas',
    name: 'Jonas Brandt',
    handle: '@jonas.brandt',
    code: 'R5',
    focus: 'Gold swing',
    return30d: '+3.1%',
    return12m: '+29.6%',
    pnlUsd: '+18,420',
    winRate: '63.8%',
    allocated: 'USD 1.72M',
    trackRecord: '19 months',
    avgHolding: '11h 45m',
    tradesPerWeek: '9',
    instruments: 'XAU · XAG',
    followers: '942',
    positive: true,
    avatar: jonasAvatar,
    initials: 'JB',
    spark: '0,20 16,16 32,19 48,14 64,11 80,10 96,7',
  },
  {
    id: 'aiko',
    name: 'Aiko Tanaka',
    handle: '@aiko.tanaka',
    code: 'R5',
    focus: 'Index momentum',
    return30d: '-1.2%',
    return12m: '+21.4%',
    pnlUsd: '+11,290',
    winRate: '59.1%',
    allocated: 'USD 980K',
    trackRecord: '15 months',
    avgHolding: '3h 15m',
    tradesPerWeek: '18',
    instruments: 'US500 · JP225',
    followers: '618',
    positive: false,
    avatar: aikoAvatar,
    initials: 'AT',
    spark: '0,8 16,11 32,9 48,14 64,16 80,19 96,21',
  },
  {
    id: 'lena',
    name: 'Lena Wolff',
    handle: '@lena.wolff',
    code: 'R6',
    focus: 'Crypto trend',
    return30d: '+6.4%',
    return12m: '+46.2%',
    pnlUsd: '+31,180',
    winRate: '61.5%',
    allocated: 'USD 1.34M',
    trackRecord: '22 months',
    avgHolding: '8h 10m',
    tradesPerWeek: '11',
    instruments: 'BTC · ETH',
    followers: '1,105',
    positive: true,
    avatar: lenaAvatar,
    initials: 'LW',
    spark: '0,23 16,20 32,16 48,18 64,10 80,7 96,3',
  },
  {
    id: 'tomas',
    name: 'Tomás Reyes',
    handle: '@tomas.reyes',
    code: 'R6',
    focus: 'Energy swing',
    return30d: '+1.9%',
    return12m: '+19.8%',
    pnlUsd: '+9,540',
    winRate: '60.4%',
    allocated: 'USD 640K',
    trackRecord: '14 months',
    avgHolding: '14h 30m',
    tradesPerWeek: '6',
    instruments: 'USOIL · UKOIL',
    followers: '437',
    positive: true,
    initials: 'TR',
    spark: '0,19 16,18 32,14 48,15 64,11 80,12 96,9',
  },
];

const FEATURES = [
  {
    title: 'Proportionally scaled',
    description: 'Lot sizes matched to your account balance.',
  },
  {
    title: 'Your limits',
    description: 'Amount, stop loss and max. drawdown.',
  },
  {
    title: 'Always in control',
    description: 'Pause or stop with one click.',
  },
];

function ProviderAvatar({
  provider,
  size = 'md',
}: {
  provider: StrategyProvider;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cls =
    size === 'lg'
      ? 'w-12 h-12 text-[14px]'
      : size === 'sm'
      ? 'w-8 h-8 text-[11px]'
      : 'w-10 h-10 text-[12px]';
  if (provider.avatar) {
    return (
      <img
        src={provider.avatar}
        alt={provider.name}
        referrerPolicy="no-referrer"
        className={`${cls} rounded-full object-cover shrink-0 border border-slate-200/80`}
      />
    );
  }
  return (
    <div
      className={`${cls} rounded-full bg-[#1a65ff]/12 text-[#1a65ff] font-bold inline-flex items-center justify-center shrink-0 border border-[#1a65ff]/20`}
    >
      {provider.initials}
    </div>
  );
}

export function CopyTradingSection({ onOpenAccount }: CopyTradingSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(PROVIDERS[0].id);
  const active = PROVIDERS.find((p) => p.id === selectedId) ?? PROVIDERS[0];

  return (
    <section id="copy-trading" className="bg-white pb-16 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[28px] bg-[#f4f7fc] border border-[#e2e9f5] p-6 sm:p-10 lg:p-12">
          {/* Top split: Copy + 2-phone mirroring diagram */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
                AVO COPY
              </div>

              <h2 className="mt-2.5 text-[32px] sm:text-[42px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#091124]">
                Trade Smarter
                <br />
                <span className="text-[#1a65ff]">With Copy Trading.</span>
              </h2>

              <p className="mt-4 text-[15.5px] leading-[1.6] text-[#4b5870] max-w-[490px]">
                Copy CFD trading strategies in real time while staying in control of your
                funds, risk and personal limits.
              </p>

              <div className="mt-7 divide-y divide-[#dde5f2] border-t border-b border-[#dde5f2]">
                {FEATURES.map((feat) => (
                  <div key={feat.title} className="py-4">
                    <div className="text-[15px] font-bold text-[#091124]">{feat.title}</div>
                    <div className="mt-0.5 text-[13.5px] text-[#5c6b84]">{feat.description}</div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAccount('live', 'raw')}
                  className="px-6 py-3.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.99] text-white text-[14.5px] font-semibold inline-flex items-center gap-2 transition-all shadow-[0_8px_20px_rgba(26,101,255,0.24)] whitespace-nowrap"
                >
                  <span>Start copy trading</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAccount('live', 'pro')}
                  className="text-[14px] font-semibold text-[#091124] hover:text-[#1a65ff] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Become a provider</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-3 text-[12px] text-slate-400">Sample profiles</div>
            </div>

            {/* Dual phone mirror illustration */}
            <div className="lg:col-span-6 flex flex-col items-center">
              {/* Top Phone: Strategy Provider */}
              <div className="w-full max-w-[300px] rounded-[28px] bg-[#091124] p-2 shadow-[0_20px_44px_-16px_rgba(9,17,36,0.45)]">
                <div className="rounded-[21px] bg-[#0c1630] p-4 text-white">
                  <div className="text-[10px] font-semibold text-slate-400 mb-2">
                    Strategy provider
                  </div>
                  <div className="flex items-center gap-3">
                    <ProviderAvatar provider={PROVIDERS[0]} size="md" />
                    <div>
                      <div className="text-[14px] font-bold">Mara Keller</div>
                      <div className="text-[11px] text-slate-400">FX &amp; gold</div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center border-y border-white/10 py-2.5">
                    <div>
                      <div className="text-[13px] font-bold text-emerald-400 tabular-nums">+38.4%</div>
                      <div className="text-[9.5px] text-slate-400">12M return</div>
                    </div>
                    <div>
                      <div className="text-[13px] font-bold tabular-nums">67.3%</div>
                      <div className="text-[9.5px] text-slate-400">Win rate</div>
                    </div>
                    <div>
                      <div className="text-[13px] font-bold tabular-nums">1,284</div>
                      <div className="text-[9.5px] text-slate-400">Followers</div>
                    </div>
                  </div>
                  <div className="mt-3 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">XAU/USD · SELL</span>
                      <span className="text-rose-400 font-bold tabular-nums">-46.64</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">EUR/USD · SELL</span>
                      <span className="text-rose-400 font-bold tabular-nums">-15.19</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Copy ratio connector */}
              <div className="my-2.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm text-[12px] font-bold text-[#1a65ff] tabular-nums">
                <span className="w-6 h-6 rounded-lg bg-[#1a65ff] text-white inline-flex items-center justify-center">
                  <Copy className="w-3.5 h-3.5" />
                </span>
                <span>× 0.10</span>
              </div>

              {/* Bottom Phone: My copy account */}
              <div className="w-full max-w-[300px] rounded-[28px] bg-[#091124] p-2 shadow-[0_20px_44px_-16px_rgba(9,17,36,0.45)]">
                <div className="rounded-[21px] bg-[#0c1630] p-4 text-white">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10.5px] font-semibold text-slate-400">
                      My copy account
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-400">Active</span>
                  </div>
                  <div className="text-[24px] font-extrabold tracking-tight tabular-nums">
                    10,245.65
                  </div>
                  <div className="text-[10.5px] text-slate-400 mb-3">
                    Copying Mara Keller · Ratio 0.10× · Max DD -15.0%
                  </div>
                  <div className="space-y-2 border-t border-white/10 pt-2.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">XAU/USD · 0.10 Lot</span>
                      <span className="text-rose-400 font-bold tabular-nums">-4.66</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">EUR/USD · 0.10 Lot</span>
                      <span className="text-rose-400 font-bold tabular-nums">-1.52</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Split: Top strategies list + Selected Provider Profile */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-[22px] bg-white border border-[#e2e9f5] p-5 sm:p-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-[16px] font-bold text-[#091124]">Top strategies</h3>
                <span className="text-[12px] font-medium text-slate-400">30-day return</span>
              </div>

              <div className="divide-y divide-slate-100">
                {PROVIDERS.map((p) => {
                  const selected = p.id === active.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setSelectedId(p.id);
                      }}
                      className={`py-3.5 flex items-center justify-between gap-3 cursor-pointer rounded-xl px-2 -mx-2 transition-colors ${
                        selected ? 'bg-[#f4f8ff]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ProviderAvatar provider={p} size="md" />
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-[#091124] truncate">
                            {p.name}
                          </div>
                          <div className="text-[11.5px] text-slate-500 truncate">
                            {p.code} · {p.focus}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <svg viewBox="0 0 96 26" className="w-16 h-6 hidden sm:block" aria-hidden="true">
                          <polyline
                            fill="none"
                            stroke={p.positive ? '#10b981' : '#f43f5e'}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={p.spark}
                          />
                        </svg>
                        <span
                          className={`text-[13.5px] font-bold tabular-nums w-12 text-right ${
                            p.positive ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {p.return30d}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenAccount('live', 'raw');
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#091124] hover:bg-[#1a65ff] text-white text-[12px] font-semibold transition-colors"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Provider Profile card */}
            <div className="lg:col-span-6 rounded-[22px] bg-white border border-[#e2e9f5] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-bold text-[#091124]">Provider profile</h3>
                <span className="text-[12px] font-medium text-slate-400">Sample profile</span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3 min-w-0">
                  <ProviderAvatar provider={active} size="lg" />
                  <div className="min-w-0">
                    <div className="text-[17px] font-extrabold text-[#091124] truncate">
                      {active.name}
                    </div>
                    <div className="text-[12.5px] text-slate-500 truncate">
                      {active.handle} · {active.focus}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAccount('live', 'raw')}
                  className="px-4 py-2 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[13px] font-semibold transition-colors shrink-0"
                >
                  Copy
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center sm:text-left">
                <div>
                  <div className="text-[20px] sm:text-[22px] font-extrabold text-emerald-600 tabular-nums">
                    {active.return12m}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-400">12M RETURN</div>
                </div>
                <div>
                  <div className="text-[20px] sm:text-[22px] font-extrabold text-[#091124] tabular-nums">
                    {active.pnlUsd}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-400">P&amp;L USD</div>
                </div>
                <div>
                  <div className="text-[20px] sm:text-[22px] font-extrabold text-[#091124] tabular-nums">
                    {active.winRate}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-400">WIN RATE</div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
                <span>
                  Allocated funds: <strong className="text-[#091124] tabular-nums">{active.allocated}</strong>
                </span>
                <span>
                  Track record: <strong className="text-[#091124]">{active.trackRecord}</strong>
                </span>
              </div>

              {/* Mini entry chart */}
              <div className="mt-4 rounded-xl bg-[#07112b] p-3.5 text-white">
                <div className="flex items-center justify-between text-[11px] mb-2">
                  <span className="font-semibold text-slate-200">Provider entries · XAU/USD</span>
                  <span className="text-emerald-400 font-bold tabular-nums">2,384.52</span>
                </div>
                <svg viewBox="0 0 260 56" className="w-full h-14" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="#3478ff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="0,42 36,34 72,38 112,24 148,28 190,14 226,20 260,10"
                  />
                  {[
                    [36, 34],
                    [112, 24],
                    [190, 14],
                  ].map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#22c997" stroke="#07112b" strokeWidth="1.5" />
                  ))}
                </svg>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-[12px] pt-1">
                <div>
                  <div className="text-slate-400">Avg. holding</div>
                  <div className="font-bold text-[#091124] tabular-nums">{active.avgHolding}</div>
                </div>
                <div>
                  <div className="text-slate-400">Trades / week</div>
                  <div className="font-bold text-[#091124] tabular-nums">{active.tradesPerWeek}</div>
                </div>
                <div className="text-right">
                  <div className="text-slate-400">Instruments</div>
                  <div className="font-bold text-[#091124]">{active.instruments}</div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 text-[11.5px] leading-[1.6] text-slate-400 text-center max-w-3xl mx-auto">
            Illustrative example with fictitious figures and people. Past performance is not a reliable
            indicator of future results. Copy trading carries the risks of CFD trading; the provider&rsquo;s
            losses are copied proportionally.
          </p>
        </div>
      </div>
    </section>
  );
}
