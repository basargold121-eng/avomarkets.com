import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import {
  formatCountdown,
  formatMoney,
  getDailyCycleStatus,
  roundMoney,
  type CopySubscription,
} from '../data/walletEngine';

interface SmartBotViewProps {
  symbol: string;
  copyBalance: number;
  walletBalance: number;
  subscription: CopySubscription;
  onStartCopy: () => void;
  onStopCopy: () => void;
  onOpenTransfer: () => void;
}

function SmartBotBadge({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls =
    size === 'lg'
      ? 'w-16 h-16'
      : size === 'sm'
      ? 'w-10 h-10'
      : 'w-14 h-14';
  return (
    <div
      className={`${cls} rounded-full shrink-0 relative flex items-center justify-center bg-[#06131a] border-2 border-[#22c997] shadow-[0_0_16px_rgba(34,201,151,0.45)]`}
    >
      <svg viewBox="0 0 64 64" className="w-[86%] h-[86%]" aria-hidden="true">
        <defs>
          <linearGradient id="sb-arrow" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#12b886" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
        </defs>
        <line x1="27" y1="12" x2="27" y2="17" stroke="#22c997" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="27" cy="10" r="2.6" fill="#4ade80" />
        <rect x="13" y="17" width="28" height="20" rx="6" fill="#0d2a26" stroke="#22c997" strokeWidth="2" />
        <rect x="9.5" y="23" width="3.5" height="8" rx="1.5" fill="#22c997" />
        <rect x="41" y="23" width="3.5" height="8" rx="1.5" fill="#ef4444" />
        <circle cx="21.5" cy="26.5" r="2.6" fill="#4ade80" />
        <circle cx="32.5" cy="26.5" r="2.6" fill="#ef4444" />
        <path d="M22 32C24.5 34.2 29.5 34.2 32 32" stroke="#4ade80" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <rect x="40" y="34" width="4" height="7" rx="1" fill="#10b981" opacity="0.8" />
        <rect x="45.5" y="29" width="4" height="12" rx="1" fill="#22c997" />
        <rect x="51" y="23" width="4" height="18" rx="1" fill="#4ade80" />
        <path d="M35 37L46 25L53 16" stroke="url(#sb-arrow)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M48 16H54V22" stroke="#4ade80" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text
          x="32"
          y="53"
          textAnchor="middle"
          fontSize="10.2"
          fontWeight="800"
          fill="#4ade80"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-0.3"
        >
          SmartBot
        </text>
      </svg>
    </div>
  );
}

function ReturnCurve() {
  return (
    <svg viewBox="0 0 180 68" className="w-full h-14 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="avo-sb-curve-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c997" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#22c997" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M4 60 C 42 38, 92 20, 176 4 L 176 64 L 4 64 Z"
        fill="url(#avo-sb-curve-fill)"
      />
      <path
        d="M4 60 C 42 38, 92 20, 176 4"
        fill="none"
        stroke="#22c997"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LivePositionCurve({ progressPct }: { progressPct: number }) {
  const pct = Math.min(100, Math.max(4, progressPct));
  const endX = 4 + (pct / 100) * 292;
  const t = pct / 100;
  // Smooth curve point approximation from (4,72) to (296,10)
  const endY = 72 - 62 * Math.pow(t, 0.85);
  return (
    <svg viewBox="0 0 300 84" className="w-full h-20 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="pos-curve-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c997" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#22c997" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Projected dashed guide */}
      <path
        d="M4 72 Q 120 36, 296 10"
        fill="none"
        stroke="#2c4070"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      {/* Filled progress curve */}
      <path
        d={`M4 72 Q ${Math.max(20, endX * 0.45)} ${(72 + endY) * 0.52}, ${endX} ${endY} L ${endX} 78 L 4 78 Z`}
        fill="url(#pos-curve-fill)"
      />
      <path
        d={`M4 72 Q ${Math.max(20, endX * 0.45)} ${(72 + endY) * 0.52}, ${endX} ${endY}`}
        fill="none"
        stroke="#22c997"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={endX} cy={endY} r="4.5" fill="#22c997" />
      <circle cx={endX} cy={endY} r="9" fill="#22c997" opacity="0.22" />
    </svg>
  );
}

const LEADERBOARD_ROWS = [
  {
    rank: 1,
    name: 'Premium Strategy',
    author: 'Smartbot',
    returnPct: '+76.29%',
    winRate: '100.00%',
    drawdown: '6.80%',
    featured: true,
  },
  {
    rank: 2,
    name: 'Steady Macro FX',
    author: 'AVO Quant',
    returnPct: '+41.84%',
    winRate: '88.40%',
    drawdown: '7.20%',
    featured: false,
  },
  {
    rank: 3,
    name: 'Gold Pulse Pro',
    author: 'Metals Desk',
    returnPct: '+34.12%',
    winRate: '84.10%',
    drawdown: '9.40%',
    featured: false,
  },
];

export function SmartBotView({
  symbol,
  copyBalance,
  walletBalance,
  subscription,
  onStartCopy,
  onStopCopy,
  onOpenTransfer,
}: SmartBotViewProps) {
  const [subTab, setSubTab] = useState<'all' | 'leaderboard'>('all');
  const [showPosition, setShowPosition] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [needFundsOpen, setNeedFundsOpen] = useState(false);
  const [lockedOpen, setLockedOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isFirstCycle = subscription.history.length === 0;
  const cycle = getDailyCycleStatus(now, isFirstCycle);
  const isLiveSession = subscription.active && cycle.phase === 'running';
  const hasPositionData = subscription.active || subscription.history.length > 0;
  const lastSettled = subscription.history[0] ?? null;
  const targetProfit = roundMoney(copyBalance * (cycle.todayRatePct / 100));
  const floatingProfit = isLiveSession
    ? roundMoney(targetProfit * (cycle.progressPct / 100))
    : 0;

  const handleCopyAction = () => {
    if (subscription.active) {
      setShowPosition(true);
      return;
    }
    if (!cycle.canOpenTrade) {
      setLockedOpen(true);
      return;
    }
    if (copyBalance <= 0) {
      setNeedFundsOpen(true);
      return;
    }
    onStartCopy();
    setShowPosition(true);
  };

  // Dedicated Position Page (live during 4 PM–10 PM, summary & history outside hours)
  if (showPosition && hasPositionData) {
    return (
      <div className="space-y-5">
        {/* Header bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowPosition(false)}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#8ea2c7] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to strategies</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold border ${
              cycle.phase === 'running'
                ? 'bg-[#0b2a29] border-[#22c997]/40 text-[#22c997]'
                : cycle.phase === 'weekend'
                ? 'bg-slate-800/80 border-slate-600/50 text-slate-300'
                : 'bg-[#0d2252] border-[#1d6dff]/40 text-[#4da3ff]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cycle.phase === 'running'
                  ? 'bg-[#22c997] animate-pulse'
                  : cycle.phase === 'weekend'
                  ? 'bg-slate-400'
                  : 'bg-[#4da3ff]'
              }`}
            />
            {cycle.phase === 'running'
              ? 'Live Position'
              : cycle.phase === 'weekend'
              ? 'Weekend Pause'
              : 'Scheduled'}
          </span>
        </div>

        {/* Main Position Card */}
        <section className="rounded-[22px] bg-[#111e42] border border-[#203363] overflow-hidden shadow-[0_14px_38px_rgba(2,7,22,0.45)]">
          <div className="h-[3.5px] w-full bg-[#22c997]" />
          <div className="p-5 sm:p-6 space-y-5">
            {/* Title & Pair */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <SmartBotBadge size="md" />
                <div className="min-w-0">
                  <h1 className="text-[20px] font-extrabold text-white truncate">
                    Premium Strategy
                  </h1>
                  <p className="text-[12.5px] text-[#8ea2c7] font-mono">
                    CT-930774 · XAU/USD · EUR/USD Auto
                  </p>
                </div>
              </div>
            </div>

            {/* Live / Settled Profit Display */}
            <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-4 sm:p-5 space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-[12px] font-medium text-[#8ea2c7]">
                    {cycle.phase === 'running'
                      ? 'Floating profit'
                      : lastSettled
                      ? `Last session profit (${lastSettled.dayLabel}, ${lastSettled.cycleDate})`
                      : `Total profit earned`}
                  </div>
                  <div className="mt-1 text-[30px] sm:text-[34px] font-extrabold leading-none text-[#22c997] tabular-nums">
                    +
                    {formatMoney(
                      symbol,
                      cycle.phase === 'running'
                        ? floatingProfit
                        : lastSettled
                        ? lastSettled.profit
                        : subscription.totalProfitEarned
                    )}
                  </div>
                  <div className="mt-1.5 text-[12.5px] font-semibold text-[#7ae7c4]">
                    {cycle.phase === 'running'
                      ? 'Auto-settles at 10:00 PM'
                      : `Next session opens ${cycle.nextSessionLabel}`}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-[#8ea2c7]">
                    {cycle.phase === 'running' ? 'Payout in' : 'Opens in'}
                  </div>
                  <div className="mt-0.5 font-mono text-[16px] font-extrabold text-white tabular-nums">
                    {formatCountdown(cycle.remainingMs)}
                  </div>
                </div>
              </div>

              <LivePositionCurve progressPct={cycle.progressPct} />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11.5px] text-[#8ea2c7]">
                  <span>4:00 PM Start</span>
                  <span className="font-semibold text-white tabular-nums">
                    {cycle.phase === 'running'
                      ? `${Math.round(cycle.progressPct)}% complete`
                      : cycle.phase === 'after-close'
                      ? 'Completed (100%)'
                      : 'Waiting for 4:00 PM'}
                  </span>
                  <span>10:00 PM Payout</span>
                </div>
                <div className="h-2 rounded-full bg-[#192b59] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#22c997] transition-all duration-1000"
                    style={{ width: `${cycle.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Balance Breakdown Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-3.5">
                <div className="text-[11.5px] text-[#8ea2c7]">Active copy balance</div>
                <div className="mt-1 text-[19px] font-extrabold text-white tabular-nums">
                  {formatMoney(symbol, copyBalance)}
                </div>
              </div>
              <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-3.5">
                <div className="text-[11.5px] text-[#8ea2c7]">Total profit earned</div>
                <div className="mt-1 text-[19px] font-extrabold text-[#22c997] tabular-nums">
                  +{formatMoney(symbol, subscription.totalProfitEarned)}
                </div>
              </div>
            </div>

            {/* Schedule Summary */}
            <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-4 space-y-2.5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#8ea2c7]">
                  <Calendar className="w-3.5 h-3.5" />
                  Trading days
                </span>
                <span className="font-semibold text-white">Mon – Fri (Sat &amp; Sun closed)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Daily session</span>
                <span className="font-semibold text-white">4:00 PM – 10:00 PM (6h)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Settlement</span>
                <span className="font-semibold text-[#22c997]">Automatic compounding</span>
              </div>
            </div>

            {subscription.active && cycle.phase === 'running' ? (
              <div className="w-full py-3 px-4 rounded-xl bg-[#0a1533] border border-[#24396b] text-[#9eb2d4] text-[12.5px] font-semibold flex items-center justify-center gap-2 text-center">
                <Lock className="w-4 h-4 text-[#4da3ff] shrink-0" />
                <span>Manual close locked · Auto-closes at 10:00 PM with profit</span>
              </div>
            ) : subscription.active ? (
              <button
                type="button"
                onClick={() => {
                  onStopCopy();
                  setShowPosition(false);
                }}
                className="w-full py-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-[13.5px] font-semibold transition-colors"
              >
                Stop copying
              </button>
            ) : null}
          </div>
        </section>

        {/* Booked Daily Profit History */}
        <section className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-white">Profit history</h2>
            <span className="text-[12px] text-[#8ea2c7]">
              {subscription.history.length} settled {subscription.history.length === 1 ? 'session' : 'sessions'}
            </span>
          </div>

          {subscription.history.length === 0 ? (
            <p className="text-[13px] text-[#8ea2c7]">
              Your first profit payout will be credited automatically at 10:00 PM after the
              6-hour session closes and will auto-compound into the next trading day.
            </p>
          ) : (
            <div className="divide-y divide-[#1e315c]">
              {subscription.history.slice(0, 12).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#0b2a29] text-[#22c997] inline-flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-white truncate">
                        {item.dayLabel}, {item.cycleDate} · +{item.ratePct.toFixed(2)}%
                      </div>
                      <div className="text-[11.5px] text-[#8ea2c7] tabular-nums">
                        Entry {formatMoney(symbol, item.baseBalance)} → {formatMoney(symbol, item.newBalance)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[13.5px] font-bold tabular-nums text-[#22c997]">
                      +{formatMoney(symbol, item.profit)}
                    </div>
                    <div className="text-[11px] font-semibold text-[#8ea2c7]">
                      Compounded
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar matching screenshot */}
      <div className="flex items-center gap-6 border-b border-[#1c2f59] -mx-4 sm:-mx-6 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setSubTab('all')}
          className={`py-3 text-[15px] font-semibold relative transition-colors ${
            subTab === 'all' ? 'text-white' : 'text-[#8ea2c7] hover:text-white'
          }`}
        >
          All strategies
          {subTab === 'all' && (
            <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#1d6dff]" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('leaderboard')}
          className={`py-3 text-[15px] font-semibold relative transition-colors ${
            subTab === 'leaderboard' ? 'text-white' : 'text-[#8ea2c7] hover:text-white'
          }`}
        >
          Leaderboard
          {subTab === 'leaderboard' && (
            <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#1d6dff]" />
          )}
        </button>
      </div>

      {subTab === 'all' ? (
        <>
          <div>
            <h1 className="text-[24px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-white">
              Available to copy
            </h1>
            <p className="mt-1 text-[14px] text-[#8ea2c7] leading-snug">
              Strategies you can copy right now from your Copy Trading account.
            </p>
          </div>

          {cycle.phase === 'weekend' && (
            <div className="rounded-2xl bg-[#111e42] border border-amber-400/40 px-4 py-3.5 flex items-start gap-3">
              <Lock className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[12.5px] leading-[1.5]">
                <div className="font-bold text-amber-300">
                  Market closed — Saturday &amp; Sunday
                </div>
                <p className="text-[#9eb2d4] mt-0.5">
                  New trades are locked on weekends. Trading reopens Monday at 4:00 PM (Mon–Fri, 4:00 PM – 10:00 PM).
                </p>
              </div>
            </div>
          )}

          {/* Featured Premium Strategy Card matching screenshot */}
          <article className="rounded-[20px] bg-[#111e42] border border-[#203363] overflow-hidden shadow-[0_14px_38px_rgba(2,7,22,0.45)]">
            <div className="h-[3.5px] w-full bg-[#22c997]" />

            <div className="p-5 space-y-4">
              {/* Header row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <SmartBotBadge />
                  <div className="min-w-0">
                    <h2 className="text-[21px] font-extrabold text-white leading-tight truncate">
                      Premium Strategy
                    </h2>
                    <p className="text-[14px] text-[#8ea2c7] mt-0.5">by Smartbot</p>
                  </div>
                </div>
                {isLiveSession ? (
                  <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0b2a29] border border-[#22c997]/40 text-[#22c997] text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22c997] animate-pulse" />
                    Active
                  </span>
                ) : subscription.active ? (
                  <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0d2252] border border-[#1d6dff]/40 text-[#4da3ff] text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4da3ff]" />
                    Scheduled
                  </span>
                ) : null}
              </div>

              {/* Return (3M) inset card with curve */}
              <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-4 flex items-center justify-between gap-4">
                <div className="shrink-0">
                  <div className="text-[13px] font-medium text-[#8ea2c7]">Return (3M)</div>
                  <div className="mt-1 text-[28px] sm:text-[32px] font-extrabold text-[#22c997] tracking-[-0.02em] leading-none tabular-nums">
                    +76.29%
                  </div>
                </div>
                <div className="flex-1 max-w-[180px]">
                  <ReturnCurve />
                </div>
              </div>

              {/* Win rate & Max drawdown */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] px-4 py-3">
                  <div className="text-[12.5px] text-[#8ea2c7]">Win rate</div>
                  <div className="mt-1 text-[18px] font-extrabold text-white tabular-nums">
                    100.00%
                  </div>
                </div>
                <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] px-4 py-3">
                  <div className="text-[12.5px] text-[#8ea2c7]">Max drawdown</div>
                  <div className="mt-1 text-[18px] font-extrabold text-white tabular-nums">
                    6.80%
                  </div>
                </div>
              </div>

              {/* Mon-Fri 4 PM Trade Window */}
              <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-3.5 space-y-2.5 text-[12px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Clock
                      className={`w-3.5 h-3.5 ${
                        cycle.phase === 'running' ? 'text-[#22c997]' : 'text-[#4da3ff]'
                      }`}
                    />
                    <span>{cycle.label}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#8ea2c7]">
                    Mon – Fri
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8ea2c7]">{cycle.targetLabel}</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {formatCountdown(cycle.remainingMs)}
                  </span>
                </div>

                {cycle.phase === 'running' && (
                  <div className="h-1.5 rounded-full bg-[#1a2c57] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#22c997] transition-all duration-1000"
                      style={{ width: `${cycle.progressPct}%` }}
                    />
                  </div>
                )}

                <div className="pt-2 border-t border-[#1b2e5b] flex items-center justify-between gap-2 text-[11.5px] text-[#8ea2c7]">
                  <span>Session duration: 6 hours</span>
                  <span>Sat &amp; Sun closed</span>
                </div>
              </div>

              {/* Current Copy Trading Balance & Settled Profit */}
              {(copyBalance > 0 || subscription.totalProfitEarned > 0) && (
                <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-3.5 grid grid-cols-2 gap-3 text-[12px]">
                  <div>
                    <div className="text-[#8ea2c7]">Copy Trading (CT-930774)</div>
                    <div className="mt-0.5 text-[16px] font-extrabold text-white tabular-nums">
                      {formatMoney(symbol, copyBalance)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#8ea2c7]">Total profit earned</div>
                    <div className="mt-0.5 text-[16px] font-extrabold text-[#22c997] tabular-nums">
                      +{formatMoney(symbol, subscription.totalProfitEarned)}
                    </div>
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="text-[12.5px] leading-[1.5] text-[#8ea2c7] space-y-1">
                <p>
                  Calculated by AVO Markets from booked daily results · as of Dec 23, 2026
                </p>
                <p>Past performance is not a reliable indicator of future results.</p>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => (hasPositionData ? setShowPosition(true) : setDetailsOpen(true))}
                  className="py-3 rounded-xl border border-[#2c4070] bg-transparent hover:bg-white/5 text-white text-[14.5px] font-semibold transition-colors"
                >
                  {hasPositionData && !subscription.active ? 'Profit history' : 'View details'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyAction}
                  disabled={!subscription.active && !cycle.canOpenTrade}
                  className={`py-3 rounded-xl text-[14.5px] font-semibold transition-all inline-flex items-center justify-center gap-1.5 ${
                    subscription.active
                      ? isLiveSession
                        ? 'bg-[#16a37a] hover:bg-[#138c68] text-white shadow-[0_8px_20px_rgba(34,201,151,0.25)]'
                        : 'bg-[#1d6dff] hover:bg-[#1557d6] text-white shadow-[0_8px_20px_rgba(29,109,255,0.28)]'
                      : !cycle.canOpenTrade
                      ? 'bg-[#162242] border border-[#2c4070] text-[#8ea2c7] cursor-not-allowed opacity-85'
                      : 'bg-[#1d6dff] hover:bg-[#1557d6] text-white shadow-[0_8px_20px_rgba(29,109,255,0.28)]'
                  }`}
                >
                  {subscription.active ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>View position</span>
                    </>
                  ) : !cycle.canOpenTrade ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {cycle.phase === 'weekend' ? 'Closed · Weekend' : 'Opens 4:00 PM'}
                      </span>
                    </>
                  ) : (
                    <span>Copy</span>
                  )}
                </button>
              </div>
            </div>
          </article>

          {/* Top Gainer & Safest */}
          <div className="pt-2 space-y-3">
            <div>
              <h2 className="text-[20px] font-extrabold text-white">
                Top Gainer &amp; Safest
              </h2>
              <p className="text-[13.5px] text-[#8ea2c7] mt-0.5">
                Strong returns at a moderate risk score.
              </p>
            </div>

            <div className="rounded-[18px] bg-[#111e42] border border-[#203363] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <SmartBotBadge size="sm" />
                <div className="min-w-0">
                  <div className="text-[14.5px] font-bold text-white truncate">
                    Premium Strategy
                  </div>
                  <div className="text-[12px] text-[#8ea2c7]">
                    Mon–Fri · 4:00 PM · Sat &amp; Sun closed
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[15px] font-extrabold text-[#22c997] tabular-nums">
                  +76.29%
                </div>
                <div className="text-[11px] text-[#8ea2c7]">3M return</div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div>
            <h1 className="text-[24px] font-extrabold tracking-[-0.02em] text-white">
              Leaderboard
            </h1>
            <p className="mt-1 text-[14px] text-[#8ea2c7]">
              Top-performing strategies ranked by 3-month booked return.
            </p>
          </div>

          <div className="space-y-3">
            {LEADERBOARD_ROWS.map((row) => (
              <div
                key={row.rank}
                className={`rounded-[18px] bg-[#111e42] border p-4 flex items-center justify-between gap-3 ${
                  row.featured ? 'border-[#22c997]/60' : 'border-[#203363]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full text-[12px] font-extrabold inline-flex items-center justify-center shrink-0 ${
                      row.rank === 1
                        ? 'bg-[#22c997]/20 text-[#22c997]'
                        : 'bg-[#0a1533] text-[#8ea2c7]'
                    }`}
                  >
                    {row.rank === 1 ? <Trophy className="w-3.5 h-3.5" /> : row.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-white truncate">
                      {row.name}
                    </div>
                    <div className="text-[12px] text-[#8ea2c7]">
                      by {row.author} · Win {row.winRate} · DD {row.drawdown}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[15px] font-extrabold text-[#22c997] tabular-nums">
                    {row.returnPct}
                  </div>
                  {row.featured && (
                    <button
                      type="button"
                      onClick={handleCopyAction}
                      disabled={!subscription.active && !cycle.canOpenTrade}
                      className={`mt-1 text-[11.5px] font-semibold inline-flex items-center gap-1 ${
                        !subscription.active && !cycle.canOpenTrade
                          ? 'text-[#8ea2c7] cursor-not-allowed'
                          : 'text-[#4da3ff] hover:underline'
                      }`}
                    >
                      {!subscription.active && !cycle.canOpenTrade ? (
                        <>
                          <Lock className="w-3 h-3" />
                          <span>{cycle.phase === 'weekend' ? 'Closed' : 'Locked'}</span>
                        </>
                      ) : isLiveSession ? (
                        'Position'
                      ) : (
                        'Copy'
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strategy Details Modal */}
      {detailsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030817]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[22px] bg-[#111e42] border border-[#24396b] shadow-2xl p-6 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <SmartBotBadge size="sm" />
                <div>
                  <h3 className="text-[17px] font-extrabold text-white">
                    Premium Strategy
                  </h3>
                  <p className="text-[12.5px] text-[#8ea2c7]">by Smartbot</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                aria-label="Close details"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 inline-flex items-center justify-center text-slate-200 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-[#0a1533] border border-[#1b2e5b] p-4 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Trading days</span>
                <span className="font-semibold text-white">Mon – Fri only</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Weekend (Sat &amp; Sun)</span>
                <span className="font-semibold text-slate-300">Closed</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Daily trade window</span>
                <span className="font-semibold text-white">4:00 PM – 10:00 PM (6h)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Settlement</span>
                <span className="font-semibold text-[#22c997]">Automatic compounding</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#1b2e5b]">
                <span className="text-[#8ea2c7]">Copy Trading balance</span>
                <span className="font-bold text-white tabular-nums">
                  {formatMoney(symbol, copyBalance)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8ea2c7]">Total profit earned</span>
                <span className="font-bold text-[#22c997] tabular-nums">
                  +{formatMoney(symbol, subscription.totalProfitEarned)}
                </span>
              </div>
            </div>

            <p className="mt-3 text-[12px] leading-[1.55] text-[#8ea2c7]">
              Copy trading sessions run Monday to Friday from 4:00 PM to 10:00 PM (6 hours).
              Completed sessions settle automatically into your Copy Trading balance and
              compound on the next trading day. Trading is closed on Saturday and Sunday.
            </p>

            <div className="mt-5 space-y-2.5">
              {isLiveSession ? (
                <button
                  type="button"
                  onClick={() => {
                    setDetailsOpen(false);
                    setShowPosition(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#16a37a] hover:bg-[#138c68] text-white text-[13.5px] font-semibold transition-colors"
                >
                  Open live position
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!subscription.active && !cycle.canOpenTrade}
                  onClick={() => {
                    setDetailsOpen(false);
                    handleCopyAction();
                  }}
                  className={`w-full py-2.5 rounded-xl text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    !subscription.active && !cycle.canOpenTrade
                      ? 'bg-[#162242] border border-[#2c4070] text-[#8ea2c7] cursor-not-allowed'
                      : 'bg-[#1d6dff] hover:bg-[#1557d6] text-white'
                  }`}
                >
                  {!subscription.active && !cycle.canOpenTrade ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {cycle.phase === 'weekend' ? 'Closed · Sat & Sun' : 'Opens at 4:00 PM'}
                      </span>
                    </>
                  ) : (
                    <span>{subscription.active ? 'View position' : 'Copy strategy'}</span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Locked Before 4 PM / Weekend Modal */}
      {lockedOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030817]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLockedOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[22px] bg-[#111e42] border border-[#24396b] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[#4da3ff] font-bold text-[16px]">
                <Lock className="w-4.5 h-4.5 shrink-0" />
                <span>Please trade at the right time.</span>
              </div>
              <button
                type="button"
                onClick={() => setLockedOpen(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 inline-flex items-center justify-center text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] leading-[1.55] text-[#9eb2d4]">
              {cycle.phase === 'weekend'
                ? 'Markets are closed on Saturday and Sunday. Please trade at the right time — Monday to Friday from 4:00 PM to 10:00 PM.'
                : cycle.phase === 'after-close'
                ? `Today's trading session has ended. Please trade at the right time — next session opens ${cycle.nextSessionLabel}.`
                : 'Trading is only available from 4:00 PM to 10:00 PM (Monday–Friday). Please return during the open trading window.'}
            </p>

            <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] px-4 py-3 flex items-center justify-between text-[13px]">
              <span className="text-[#8ea2c7]">{cycle.targetLabel}</span>
              <span className="font-mono font-extrabold text-white tabular-nums">
                {formatCountdown(cycle.remainingMs)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLockedOpen(false)}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Need Funds Prompt Modal */}
      {needFundsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030817]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setNeedFundsOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[22px] bg-[#111e42] border border-[#24396b] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[17px] font-extrabold text-white">
                Add Copy Trading funds
              </h3>
              <button
                type="button"
                onClick={() => setNeedFundsOpen(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 inline-flex items-center justify-center text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] leading-[1.55] text-[#8ea2c7]">
              Transfer funds from your Wallet ({formatMoney(symbol, walletBalance)}) to your
              Copy Trading account (CT-930774) before activating Premium Strategy.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setNeedFundsOpen(false);
                  onOpenTransfer();
                }}
                className="w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[13.5px] font-semibold transition-colors"
              >
                Transfer funds now
              </button>
              <button
                type="button"
                onClick={() => setNeedFundsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
