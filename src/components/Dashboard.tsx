import { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  LogOut,
  Menu,
  Plus,
  Shield,
  UserPlus,
  X,
} from 'lucide-react';
import { AvoLogo } from './AvoLogo';
import { LANGUAGES } from '../data/marketsData';
import { useAuth } from './AuthContext';

interface DashboardProps {
  language: string;
  onChangeLanguage: (code: string) => void;
  onOpenProfile: () => void;
  onTriggerOpenAccountError: () => void;
}

function FlagCircle({ code, size = 'sm' }: { code: string; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'w-7 h-7 rounded-full shrink-0' : 'w-4 h-4 rounded-full shrink-0';
  if (code === 'US') {
    return (
      <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
        <rect width="24" height="24" fill="#B22234" />
        <rect y="3.4" width="24" height="2.4" fill="#FFFFFF" />
        <rect y="8.2" width="24" height="2.4" fill="#FFFFFF" />
        <rect y="13" width="24" height="2.4" fill="#FFFFFF" />
        <rect y="17.8" width="24" height="2.4" fill="#FFFFFF" />
        <rect width="12" height="12.5" fill="#3C3B6E" />
        <circle cx="3" cy="3" r="0.8" fill="#FFFFFF" />
        <circle cx="6.5" cy="3" r="0.8" fill="#FFFFFF" />
        <circle cx="10" cy="3" r="0.8" fill="#FFFFFF" />
        <circle cx="4.7" cy="6" r="0.8" fill="#FFFFFF" />
        <circle cx="8.2" cy="6" r="0.8" fill="#FFFFFF" />
        <circle cx="3" cy="9" r="0.8" fill="#FFFFFF" />
        <circle cx="6.5" cy="9" r="0.8" fill="#FFFFFF" />
        <circle cx="10" cy="9" r="0.8" fill="#FFFFFF" />
      </svg>
    );
  }
  if (code === 'BN') {
    return (
      <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
        <rect width="24" height="24" fill="#006A4E" />
        <circle cx="11" cy="12" r="5.5" fill="#F42A41" />
      </svg>
    );
  }
  if (code === 'ES') {
    return (
      <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
        <rect width="24" height="24" fill="#AA151B" />
        <rect y="6" width="24" height="12" fill="#F1BF00" />
      </svg>
    );
  }
  if (code === 'DE') {
    return (
      <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
        <rect width="24" height="8" fill="#111111" />
        <rect y="8" width="24" height="8" fill="#DD0000" />
        <rect y="16" width="24" height="8" fill="#FFCE00" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2" />
      <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.2" />
    </svg>
  );
}

const NEWS_ITEMS = [
  {
    id: 'global-payments',
    tag: 'ANNOUNCEMENT',
    title: 'Global Payments – Available Within the ...',
    fullTitle: 'Global Payments – Available Within the Next 24 Hours',
    excerpt:
      'AVO Markets is expanding its global payment infrastructure. Within the next 24 hours, clients worldwide will be able to ma...',
    fullBody:
      'AVO Markets is expanding its global payment infrastructure. Within the next 24 hours, clients worldwide will be able to make deposits and withdrawals using cards, bank transfers, digital wallets, and major crypto rails with transparent processing times and zero hidden broker fees.',
    badgeText: 'DEPOSITS & WITHDRAWALS · 24H',
    variant: 'payments' as const,
  },
  {
    id: 'trading-upgrade',
    tag: 'PLATFORM UPDATE',
    title: 'Major Trading Upgrade Now Live',
    fullTitle: 'Major Trading Upgrade Now Live on AVO Markets',
    excerpt:
      'AVO Markets introduces a refreshed ecosystem with enhanced CFD routing, expanded metals and clearer reporting...',
    fullBody:
      'AVO Markets has rolled out a major platform update delivering lower latency execution on MetaTrader 5, improved Copy Trading analytics, and unified wallet management across accounts.',
    badgeText: 'MT5 · COPY TRADING · WALLET',
    variant: 'upgrade' as const,
  },
];

type ActionDialog =
  | null
  | { type: 'deposit' | 'withdraw' | 'transfer' | 'verification' | 'twofa' | 'privacy' | 'smartbot' | 'news'; newsId?: string };

export function Dashboard({
  language,
  onChangeLanguage,
  onOpenProfile,
  onTriggerOpenAccountError,
}: DashboardProps) {
  const { user, logout } = useAuth();
  const [currency, setCurrency] = useState<'EUR' | 'USD'>('USD');
  const [langOpen, setLangOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newsIdx, setNewsIdx] = useState(0);
  const [showVerification, setShowVerification] = useState(true);
  const [showTwoFa, setShowTwoFa] = useState(true);
  const [showSmartBot, setShowSmartBot] = useState(true);
  const [smartBotConsent, setSmartBotConsent] = useState(false);
  const [smartBotNotice, setSmartBotNotice] = useState('');
  const [dialog, setDialog] = useState<ActionDialog>(null);
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const newsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const displayName = user?.fullName || 'ABUBAKKAR';
  const symbol = currency === 'EUR' ? '€' : '$';
  const formattedBalance = `${symbol}100.00`;
  const formattedZero = `${symbol}0.00`;

  const handleNewsScroll = () => {
    const el = newsRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / Math.max(el.clientWidth * 0.78, 1));
    setNewsIdx(Math.min(Math.max(idx, 0), NEWS_ITEMS.length - 1));
  };

  const handleSmartBotCreate = () => {
    setSmartBotNotice('Forex copy market is open Monday to Friday.');
    setDialog({ type: 'smartbot' });
  };

  const activeNews =
    dialog?.type === 'news'
      ? NEWS_ITEMS.find((n) => n.id === dialog.newsId) ?? NEWS_ITEMS[0]
      : null;

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-[#091124] flex flex-col">
      {/* Dashboard Top Bar matching screenshot */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="shrink-0">
            <AvoLogo />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Language switcher */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => {
                  setLangOpen((p) => !p);
                  setBellOpen(false);
                }}
                className="h-9 px-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#091124] hover:bg-slate-50 rounded-lg transition-colors"
                aria-expanded={langOpen}
              >
                <FlagCircle code={language} />
                <span>{language}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        onChangeLanguage(item.code);
                        setLangOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-[13px] font-medium flex items-center gap-2 hover:bg-slate-50 ${
                        language === item.code ? 'text-[#1a65ff] bg-[#f4f8ff]' : 'text-slate-700'
                      }`}
                    >
                      <FlagCircle code={item.code} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Bell notification button */}
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => {
                  setBellOpen((p) => !p);
                  setLangOpen(false);
                }}
                aria-label="Notifications"
                className="w-9 h-9 rounded-full hover:bg-slate-100 inline-flex items-center justify-center text-[#091124] transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl p-4 z-50">
                  <div className="text-[13px] font-bold text-[#091124]">Notifications</div>
                  <p className="mt-1.5 text-[12.5px] text-slate-500">
                    Welcome back, {displayName}. Your account dashboard is ready.
                  </p>
                </div>
              )}
            </div>

            {/* Avatar button showing AB */}
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Account profile"
              className="w-9 h-9 rounded-full bg-[#091124] hover:bg-[#1a2644] text-white text-[12px] font-bold inline-flex items-center justify-center tracking-wide transition-colors shrink-0"
            >
              AB
            </button>

            {/* Menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="w-9 h-9 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center text-[#091124] transition-colors shrink-0"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Slide-down Dashboard Navigation Menu */}
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white shadow-lg">
            <nav className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-1 text-[14.5px] font-semibold">
              <a
                href="#dash-balance"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-slate-50 text-[#091124]"
              >
                Dashboard
              </a>
              <a
                href="#dash-accounts"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-slate-50 text-[#091124]"
              >
                Accounts
              </a>
              <a
                href="#dash-copy"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-slate-50 text-[#091124]"
              >
                Copy Trading
              </a>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfile();
                }}
                className="px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left text-[#091124]"
              >
                Profile ({displayName})
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void logout();
                }}
                className="mt-1 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-left text-rose-700 inline-flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-5">
        {/* Greeting Title */}
        <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-[#091124]">
          Good afternoon, {displayName}
        </h1>

        {/* Total Value Card */}
        <section
          id="dash-balance"
          className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-slate-500">Total value</div>
              <div className="mt-1 text-[34px] sm:text-[38px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#091124]">
                {formattedBalance}
              </div>
              <div className="mt-3 text-[12px] text-slate-500">Available</div>
              <div className="text-[14px] font-bold tabular-nums text-[#091124]">
                {formattedBalance}
              </div>
            </div>

            {/* EUR / USD Segmented Switch */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#f1f3f7] border border-slate-200/60 shrink-0">
              {(['EUR', 'USD'] as const).map((curr) => {
                const active = currency === curr;
                return (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-all ${
                      active
                        ? 'bg-white text-[#091124] shadow-sm'
                        : 'text-slate-500 hover:text-[#091124]'
                    }`}
                  >
                    {curr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={() => setDialog({ type: 'deposit' })}
              className="w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.99] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-[0_6px_16px_rgba(26,101,255,0.22)]"
            >
              <Download className="w-4 h-4" />
              <span>Deposit</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDialog({ type: 'withdraw' })}
                className="py-2.5 rounded-xl bg-[#f2f4f8] hover:bg-[#e7ebf2] text-slate-500 text-[13.5px] font-semibold transition-colors"
              >
                Withdraw
              </button>
              <button
                type="button"
                onClick={() => setDialog({ type: 'transfer' })}
                className="py-2.5 rounded-xl bg-[#f2f4f8] hover:bg-[#e7ebf2] text-[#091124] text-[13.5px] font-semibold transition-colors"
              >
                Transfer
              </button>
            </div>

            <a
              href="#dash-accounts"
              className="w-full py-2.5 rounded-xl bg-[#f2f4f8] hover:bg-[#e7ebf2] text-[#091124] text-[13.5px] font-semibold inline-flex items-center justify-center transition-colors"
            >
              Accounts
            </a>
          </div>

          <div className="mt-3 text-[12px] text-slate-400">Updated now</div>
        </section>

        {/* News Section */}
        <section>
          <h2 className="text-[16.5px] font-bold text-[#091124] mb-3">News</h2>

          <div
            ref={newsRef}
            onScroll={handleNewsScroll}
            className="flex md:grid md:grid-cols-2 gap-3.5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-1"
          >
            {NEWS_ITEMS.map((item) => (
              <article
                key={item.id}
                className="snap-start shrink-0 w-[86%] sm:w-[78%] md:w-auto rounded-[18px] bg-white border border-slate-200/80 shadow-[0_2px_10px_rgba(9,17,36,0.03)] overflow-hidden flex flex-col"
              >
                {/* Branded visual promo banner matching screenshot */}
                {item.variant === 'payments' ? (
                  <div className="relative h-[138px] bg-gradient-to-br from-[#06246f] via-[#0f58dc] to-[#0a2f82] text-white p-4 overflow-hidden flex flex-col justify-between">
                    <div
                      aria-hidden="true"
                      className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-[#4ca8ff]/35 blur-2xl"
                    />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-[9.5px] font-extrabold tracking-[0.14em] uppercase px-2 py-0.5 rounded bg-white/15 border border-white/20">
                        {item.tag}
                      </span>
                      <span className="text-[10px] font-bold tracking-[0.18em] text-blue-100">
                        AVO MARKETS
                      </span>
                    </div>
                    <div className="relative z-10">
                      <div className="text-[20px] font-extrabold leading-[1.05] tracking-tight">
                        GLOBAL
                        <br />
                        <span className="text-[#8ad0ff]">PAYMENTS</span>
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.06em] bg-[#061844]/70 border border-white/15 px-2.5 py-1 rounded-full">
                        {item.badgeText}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative h-[138px] bg-gradient-to-br from-[#051d52] via-[#0d63e5] to-[#0997e6] text-white p-4 overflow-hidden flex flex-col justify-between">
                    <div
                      aria-hidden="true"
                      className="absolute right-[-20px] bottom-[-20px] w-36 h-36 rounded-full bg-cyan-300/30 blur-2xl"
                    />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-[9.5px] font-extrabold tracking-[0.14em] uppercase px-2 py-0.5 rounded bg-white/15 border border-white/20">
                        {item.tag}
                      </span>
                      <span className="text-[10px] font-bold tracking-[0.18em] text-blue-100">
                        AVO MARKETS
                      </span>
                    </div>
                    <div className="relative z-10">
                      <div className="text-[19px] font-extrabold leading-[1.08] tracking-tight">
                        MAJOR TRADING
                        <br />
                        <span className="text-cyan-200">UPGRADE LIVE</span>
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.06em] bg-[#051944]/70 border border-white/15 px-2.5 py-1 rounded-full">
                        {item.badgeText}
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[14.5px] font-bold text-[#091124] leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-[1.5] text-slate-500 line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDialog({ type: 'news', newsId: item.id })}
                    className="mt-3 text-left text-[12.5px] font-semibold text-[#091124] underline underline-offset-2 hover:text-[#1a65ff] transition-colors w-fit"
                  >
                    Read more
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Mobile news indicator dots */}
          <div className="mt-2.5 flex md:hidden items-center justify-center gap-1.5">
            {NEWS_ITEMS.map((item, idx) => (
              <span
                key={item.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === newsIdx ? 'w-5 bg-[#1a65ff]' : 'w-1.5 bg-slate-300'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Complete your verification card */}
        {showVerification && (
          <section className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[15.5px] font-bold text-[#091124]">
                  Verification status
                </h2>
                <p className="text-[12.5px] text-[#1a65ff] font-medium mt-0.5">
                  Your level: Under review
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVerification(false)}
                aria-label="Dismiss verification card"
                className="p-1 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-[#eef4ff] border border-[#cfe0ff] px-3.5 py-3 flex items-start gap-2.5 text-[13px] leading-[1.5] text-[#0f3d9e]">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#1a65ff]" />
              <span>
                Your verification has already been submitted. Please allow up to{' '}
                <strong className="font-bold">72 hours</strong> for your verification to be
                completed.
              </span>
            </div>

            <div className="mt-4 text-[13px] font-semibold text-[#091124]">
              Next level: Verified.
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2 text-[12px] font-medium">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-[#091124]">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copy Trading
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-[#091124]">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Crypto Deposits
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-[#091124]">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Crypto Withdrawals
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-slate-600">
                <X className="w-3.5 h-3.5 text-rose-500" />
                Trading Accounts (Live, coming soon)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-slate-600">
                <X className="w-3.5 h-3.5 text-rose-500" />
                Fiat Deposits (coming soon)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-slate-600">
                <X className="w-3.5 h-3.5 text-rose-500" />
                Fiat Withdrawals (coming soon)
              </span>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3 text-[13px]">
              <span className="inline-flex items-center gap-2 font-medium text-[#091124] min-w-0 truncate">
                <CheckCircle2 className="w-4 h-4 text-[#1a65ff] shrink-0" />
                <span className="truncate">Identity verification (ID document + selfie)</span>
              </span>
              <span className="text-[12px] font-semibold text-[#1a65ff] shrink-0">
                Submitted
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDialog({ type: 'verification' })}
              className="mt-4 w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[13.5px] font-semibold text-[#091124] transition-colors"
            >
              Verification submitted
            </button>
          </section>
        )}

        {/* Two-step verification Card */}
        {showTwoFa && (
          <section className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="w-9 h-9 rounded-full bg-[#eef4ff] text-[#1a65ff] inline-flex items-center justify-center shrink-0">
                <Shield className="w-4.5 h-4.5" />
              </span>
              <div>
                <h2 className="text-[15.5px] font-bold text-[#091124] leading-snug">
                  Protect your account with two-step verification
                </h2>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-slate-500">
                  Without a second step, your password alone protects your account and
                  withdrawals. It takes about two minutes to set up.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDialog({ type: 'twofa' })}
              className="mt-4 w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[14px] font-semibold transition-colors"
            >
              {twoFaEnabled ? 'Manage 2FA' : 'Activate now'}
            </button>
            <button
              type="button"
              onClick={() => setShowTwoFa(false)}
              className="mt-2 w-full py-2 text-[13.5px] font-semibold text-[#091124] hover:text-[#1a65ff] transition-colors"
            >
              Later
            </button>
          </section>
        )}

        {/* Create your SmartBot account Card */}
        {showSmartBot && (
          <section className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-full bg-[#eef4ff] text-[#1a65ff] inline-flex items-center justify-center shrink-0">
                  <UserPlus className="w-4.5 h-4.5" />
                </span>
                <div>
                  <h2 className="text-[15.5px] font-bold text-[#091124] leading-snug">
                    Create your SmartBot account
                  </h2>
                  <p className="mt-1 text-[13px] leading-[1.5] text-slate-500">
                    You do not have a SmartBot account yet. We prepare it with your AVO
                    details, you only choose a password.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSmartBot(false)}
                aria-label="Dismiss SmartBot card"
                className="p-1 text-slate-400 hover:text-slate-700 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="mt-4 space-y-2.5 text-[13px] text-[#091124] pl-12">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>See your AVO account, Copy Trading figures and commissions in SmartBot.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Get your own SmartBot referral link and earn referral commissions.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>No second registration: your details are already filled in.</span>
              </li>
            </ul>

            <label className="mt-5 flex items-start gap-3 text-[12.5px] leading-[1.55] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={smartBotConsent}
                onChange={(e) => {
                  setSmartBotConsent(e.target.checked);
                  setSmartBotNotice('');
                }}
                className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1a65ff] focus:ring-[#1a65ff]"
              />
              <span>
                I want to activate my SmartBot account. For this, AVO Markets Ltd. shares my
                name, e-mail address, phone number and language with SmartBot (ALH
                TRADEAUTOMATIONFX LTD). SmartBot uses them to activate the account already
                prepared for me in my existing team structure and gives me a link to set my
                password. Details are in the{' '}
                <button
                  type="button"
                  onClick={() => setDialog({ type: 'privacy' })}
                  className="text-[#1a65ff] underline"
                >
                  AVO Markets Privacy Policy (section &ldquo;Smartbot&rdquo;)
                </button>{' '}
                and in{' '}
                <button
                  type="button"
                  onClick={() => setDialog({ type: 'privacy' })}
                  className="text-[#1a65ff] underline"
                >
                  SmartBot&apos;s privacy policy
                </button>
                .
              </span>
            </label>

            {smartBotNotice && (
              <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-[12.5px] font-medium text-[#091124]">
                {smartBotNotice}
              </div>
            )}

            <button
              type="button"
              onClick={handleSmartBotCreate}
              className="mt-4 w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[14px] font-semibold transition-colors"
            >
              Create SmartBot account
            </button>
            <p className="mt-2.5 text-[12px] text-slate-400">
              SmartBot opens in a new tab. The link works once and for 15 minutes.
            </p>
          </section>
        )}

        {/* Accounts Card */}
        <section
          id="dash-accounts"
          className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold text-[#091124]">Accounts</h2>
            <button
              type="button"
              onClick={onOpenProfile}
              className="text-[13px] font-semibold text-[#1a65ff] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            <div className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <FlagCircle code="US" size="md" />
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#091124]">
                    Account balance
                  </div>
                  <div className="text-[12px] text-slate-500">Wallet</div>
                </div>
              </div>
              <span className="text-[14.5px] font-bold tabular-nums text-[#091124]">
                {formattedBalance}
              </span>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <FlagCircle code="US" size="md" />
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#091124]">
                    Copy Trading
                  </div>
                  <div className="text-[12px] text-slate-500 font-mono">CT-930774</div>
                </div>
              </div>
              <span className="text-[14.5px] font-bold tabular-nums text-[#091124]">
                {formattedZero}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onTriggerOpenAccountError}
              className="text-[13.5px] font-semibold text-[#1a65ff] hover:underline inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Open account</span>
            </button>
          </div>
        </section>

        {/* My copy trading Card */}
        <section
          id="dash-copy"
          className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold text-[#091124]">My copy trading</h2>
            <button
              type="button"
              onClick={() => setDialog({ type: 'transfer' })}
              className="text-[13px] font-semibold text-[#1a65ff] hover:underline inline-flex items-center gap-1"
            >
              <span>Investor dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 rounded-2xl bg-[#f4f6fa] p-4 grid grid-cols-3 gap-3">
            <div>
              <div className="text-[11.5px] font-medium text-slate-500">Equity</div>
              <div className="mt-1 text-[15px] font-bold tabular-nums text-[#091124]">
                {formattedZero}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-slate-500">PnL</div>
              <div className="mt-1 text-[15px] font-bold tabular-nums text-[#091124] leading-tight">
                {formattedZero}
                <div className="text-[12px] font-semibold text-slate-500">(0.00%)</div>
              </div>
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-slate-500">Free balance</div>
              <div className="mt-1 text-[15px] font-bold tabular-nums text-[#091124]">
                {formattedZero}
              </div>
            </div>
          </div>

          <p className="mt-3.5 text-[13px] text-slate-500">
            You are not copying a strategy yet
          </p>
        </section>

        {/* Recent transactions Card */}
        <section className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6">
          <h2 className="text-[16px] font-bold text-[#091124]">Recent transactions</h2>
          <p className="mt-2.5 text-[13px] text-slate-500">
            No transactions yet.{' '}
            <button
              type="button"
              onClick={() => setDialog({ type: 'deposit' })}
              className="font-semibold text-[#1a65ff] hover:underline"
            >
              Make your first deposit
            </button>
          </p>
        </section>

        {/* Legal & Risk Disclaimer matching screenshot footer */}
        <footer className="pt-4 pb-6 text-[11.5px] leading-[1.6] text-slate-500 space-y-3">
          <p>
            AVO Markets Ltd. (Company No. 2026-00779, registered in Saint Lucia) offers
            exclusively Contracts for Difference (CFDs). We do not offer bonds, securities,
            physical cryptocurrencies or any other financial instruments. All products,
            including Forex, Cryptocurrencies, Indices and Commodities, are traded solely as
            CFDs. Clients do not acquire ownership of any underlying asset.
          </p>
          <p>
            <strong className="font-bold text-[#091124]">Risk Warning:</strong> CFDs are
            complex instruments and come with a high risk of losing money rapidly due to
            leverage. You should consider whether you understand how CFDs work and whether
            you can afford to take the high risk of losing your money.
          </p>
        </footer>
      </main>

      {/* Lightweight Interactive Dialogs */}
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDialog(null)}
        >
          <div
            className="w-full max-w-md rounded-[22px] bg-white border border-slate-200 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[18px] font-extrabold text-[#091124]">
                {dialog.type === 'deposit' && 'Deposit funds'}
                {dialog.type === 'withdraw' && 'Withdraw funds'}
                {dialog.type === 'transfer' && 'Internal transfer'}
                {dialog.type === 'verification' && 'Identity verification'}
                {dialog.type === 'twofa' && 'Two-step verification'}
                {dialog.type === 'privacy' && 'Privacy policy'}
                {dialog.type === 'smartbot' && 'SmartBot'}
                {dialog.type === 'news' && activeNews?.fullTitle}
              </h3>
              <button
                type="button"
                onClick={() => setDialog(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 text-[13.5px] leading-[1.6] text-slate-600">
              {dialog.type === 'deposit' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[#1a65ff] font-semibold text-[13px]">
                    <Clock className="w-4 h-4" />
                    <span>Forex market notice</span>
                  </div>
                  <p>
                    You will be able to deposit once the forex market opens.
                  </p>
                </div>
              )}
              {dialog.type === 'withdraw' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[#1a65ff] font-semibold text-[13px]">
                    <Clock className="w-4 h-4" />
                    <span>Verification under review</span>
                  </div>
                  <p>
                    Your verification is currently being reviewed. Withdrawals will be
                    available once your verification is complete.
                  </p>
                </div>
              )}
              {dialog.type === 'transfer' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[#1a65ff] font-semibold text-[13px]">
                    <Clock className="w-4 h-4" />
                    <span>Forex market notice</span>
                  </div>
                  <p>
                    You will be able to transfer once the forex market opens.
                  </p>
                </div>
              )}
              {dialog.type === 'verification' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[#1a65ff] font-semibold text-[13px]">
                    <Clock className="w-4 h-4" />
                    <span>Already submitted</span>
                  </div>
                  <p>
                    Your verification has already been submitted. Please allow up to{' '}
                    <strong className="text-[#091124]">72 hours</strong> for your
                    verification to be completed.
                  </p>
                </div>
              )}
              {dialog.type === 'twofa' && (
                <div className="space-y-4">
                  <p>
                    {twoFaEnabled
                      ? 'Two-step verification preview is currently enabled for this session.'
                      : 'Add an authenticator step to help safeguard account sign-ins and withdrawals.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFaEnabled((p) => !p);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{twoFaEnabled ? 'Disable preview 2FA' : 'Enable preview 2FA'}</span>
                  </button>
                </div>
              )}
              {dialog.type === 'privacy' && (
                <p>
                  AVO Markets Ltd. shares only the minimum account details necessary (name,
                  email, phone number, language) when you explicitly consent to activating
                  SmartBot integration.
                </p>
              )}
              {dialog.type === 'smartbot' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[#1a65ff] font-semibold text-[13px]">
                    <Clock className="w-4 h-4" />
                    <span>Market schedule</span>
                  </div>
                  <p className="text-[14px] font-semibold text-[#091124]">
                    Forex copy market is open Monday to Friday.
                  </p>
                </div>
              )}
              {dialog.type === 'news' && <p>{activeNews?.fullBody}</p>}
            </div>

            <button
              type="button"
              onClick={() => setDialog(null)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#f1f3f7] hover:bg-[#e5e9f0] text-[#091124] text-[13.5px] font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
