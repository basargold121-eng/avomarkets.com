import { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ACCOUNT_TYPES, LANGUAGES, type AccountType } from '../data/marketsData';
import { AvoLogo } from './AvoLogo';
import { useAuth } from './AuthContext';

interface AuthModalProps {
  open: boolean;
  initialTab: 'login' | 'register';
  initialMode: 'live' | 'demo';
  initialType: AccountType['id'];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  language: string;
  onChangeLanguage: (code: string) => void;
  onClose: () => void;
  onAuthenticated: () => void;
}

function FlagIcon({ code }: { code: string }) {
  if (code === 'BN') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
        <rect width="24" height="24" fill="#006A4E" />
        <circle cx="11" cy="12" r="5.5" fill="#F42A41" />
      </svg>
    );
  }
  if (code === 'ES') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
        <rect width="24" height="24" fill="#AA151B" />
        <rect y="6" width="24" height="12" fill="#F1BF00" />
      </svg>
    );
  }
  if (code === 'DE') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
        <rect width="24" height="8" fill="#111111" />
        <rect y="8" width="24" height="8" fill="#DD0000" />
        <rect y="16" width="24" height="8" fill="#FFCE00" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2" />
      <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.2" />
    </svg>
  );
}

export function AuthModal({
  open,
  initialTab,
  initialMode,
  initialType,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const { login, attemptRegister } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [mode, setMode] = useState<'live' | 'demo'>(initialMode);
  const [accountType, setAccountType] = useState<AccountType['id']>(initialType);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [registerNotice, setRegisterNotice] = useState('');
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const isDay = theme === 'light';

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setMode(initialMode);
      setAccountType(initialType);
      setError('');
      setInfoNotice('');
      setPassword('');
      setShowPassword(false);
      setLangOpen(false);
      setRegisterNotice(initialTab === 'register' ? 'your upline missing' : '');
    }
  }, [open, initialTab, initialMode, initialType]);

  useEffect(() => {
    if (!langOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [langOpen]);

  if (!open) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(normalizedEmail, password);
      onClose();
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const msg = await attemptRegister();
      setRegisterNotice(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto transition-colors duration-200 ${
        isDay ? 'bg-[#f4f7fc] text-[#091124]' : 'bg-[#060e26] text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={tab === 'login' ? 'Sign in to AVO Markets' : 'Open an AVO Markets account'}
    >
      {/* Top Bar matching screenshot */}
      <div className="max-w-lg mx-auto px-5 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Return to home page"
          className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d6dff] rounded-md"
        >
          <AvoLogo inverted={!isDay} />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {/* Language dropdown */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((p) => !p)}
              aria-expanded={langOpen}
              className={`h-9 px-2 inline-flex items-center gap-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                isDay
                  ? 'text-[#091124] hover:bg-slate-200/70'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <FlagIcon code={language} />
              <span>{language}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  isDay ? 'text-slate-500' : 'text-[#8ea2c7]'
                } ${langOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {langOpen && (
              <div
                className={`absolute right-0 mt-1.5 w-36 rounded-xl border shadow-xl py-1.5 z-50 ${
                  isDay
                    ? 'bg-white border-slate-200 text-[#091124]'
                    : 'bg-[#111e42] border-[#24396b] text-slate-200'
                }`}
              >
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      onChangeLanguage(item.code);
                      setLangOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-[13px] font-medium flex items-center gap-2 ${
                      isDay ? 'hover:bg-slate-50' : 'hover:bg-white/5'
                    } ${language === item.code ? 'text-[#1d6dff] font-semibold' : ''}`}
                  >
                    <FlagIcon code={item.code} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Day / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDay ? 'Switch to dark mode' : 'Switch to day mode'}
            title={isDay ? 'Switch to dark mode' : 'Switch to day mode'}
            className={`w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors ${
              isDay
                ? 'text-[#091124] hover:bg-slate-200/70'
                : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            {isDay ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>

          {/* Subtle close button back to landing page */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className={`w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors ${
              isDay
                ? 'text-slate-600 hover:bg-slate-200/70'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <X className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Main centered Sign in card */}
      <div className="max-w-lg mx-auto px-5 sm:px-6 pt-5 pb-12">
        <div
          className={`rounded-[22px] border p-6 sm:p-7 transition-colors ${
            isDay
              ? 'bg-white border-slate-200 shadow-[0_18px_45px_-24px_rgba(9,17,36,0.16)]'
              : 'bg-[#0b1738] border-[#1f3261] shadow-[0_24px_56px_-24px_rgba(0,0,0,0.65)]'
          }`}
        >
          {tab === 'login' ? (
            <>
              <h1 className="text-[26px] sm:text-[28px] font-extrabold tracking-tight leading-tight">
                Sign in
              </h1>
              <p
                className={`mt-1.5 text-[14px] leading-[1.5] ${
                  isDay ? 'text-slate-500' : 'text-[#8ea2c7]'
                }`}
              >
                Welcome back. Enter your details to access your accounts.
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="avo-email"
                    className={`block text-[13px] font-semibold mb-1.5 ${
                      isDay ? 'text-[#091124]' : 'text-slate-100'
                    }`}
                  >
                    Email address
                  </label>
                  <input
                    id="avo-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`w-full px-3.5 py-3 rounded-xl border text-[14.5px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1d6dff]/35 focus:border-[#1d6dff] ${
                      isDay
                        ? 'bg-[#f8faff] border-slate-200 text-[#091124] placeholder:text-slate-400'
                        : 'bg-[#0d1c42] border-[#263c73] text-white placeholder:text-slate-500'
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="avo-password"
                      className={`text-[13px] font-semibold ${
                        isDay ? 'text-[#091124]' : 'text-slate-100'
                      }`}
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setInfoNotice(
                          'Please contact your upline or support@avomarkets.com to reset your password.'
                        );
                      }}
                      className="text-[12.5px] font-semibold text-[#3b82f6] hover:text-[#1d6dff] transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="avo-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`w-full pl-3.5 pr-11 py-3 rounded-xl border text-[14.5px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1d6dff]/35 focus:border-[#1d6dff] ${
                        isDay
                          ? 'bg-[#f8faff] border-slate-200 text-[#091124] placeholder:text-slate-400'
                          : 'bg-[#0d1c42] border-[#263c73] text-white placeholder:text-slate-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 transition-colors ${
                        isDay
                          ? 'text-slate-400 hover:text-slate-700'
                          : 'text-[#8ea2c7] hover:text-white'
                      }`}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {infoNotice && (
                  <div
                    className={`text-[12.5px] font-medium rounded-xl px-3.5 py-2.5 border ${
                      isDay
                        ? 'bg-[#eef4ff] border-[#cddfff] text-[#1453d9]'
                        : 'bg-[#102556] border-[#264b9e] text-[#9ec0ff]'
                    }`}
                  >
                    {infoNotice}
                  </div>
                )}

                {error && (
                  <div className="text-[12.5px] font-medium text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 w-full py-3.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] disabled:opacity-70 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_10px_24px_-8px_rgba(29,109,255,0.6)]"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Sign in</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight leading-tight">
                Open an account
              </h1>

              <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-4">
                <div
                  role="alert"
                  className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-rose-400 flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="text-[14px] font-bold">
                    {registerNotice || 'your upline missing'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(['live', 'demo'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`py-2 px-3 rounded-xl border text-[12.5px] font-semibold transition-all ${
                        mode === m
                          ? 'bg-[#1d6dff]/15 border-[#1d6dff] text-[#3b82f6]'
                          : isDay
                          ? 'bg-white border-slate-200 text-slate-600'
                          : 'bg-[#0d1c42] border-[#263c73] text-slate-300'
                      }`}
                    >
                      {m === 'live' ? 'Live account' : 'Demo account'}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    className={`block text-[12px] font-semibold mb-1.5 ${
                      isDay ? 'text-slate-600' : 'text-[#8ea2c7]'
                    }`}
                  >
                    Account tier
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {ACCOUNT_TYPES.map((t) => {
                      const active = t.id === accountType;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setAccountType(t.id)}
                          className={`py-2 px-2 rounded-xl border text-[12.5px] font-semibold transition-all ${
                            active
                              ? 'bg-[#1d6dff] border-[#1d6dff] text-white'
                              : isDay
                              ? 'bg-white border-slate-200 text-slate-700'
                              : 'bg-[#0d1c42] border-[#263c73] text-slate-300'
                          }`}
                        >
                          {t.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="avo-reg-name"
                    className={`block text-[12.5px] font-semibold mb-1 ${
                      isDay ? 'text-slate-700' : 'text-slate-200'
                    }`}
                  >
                    Full name
                  </label>
                  <input
                    id="avo-reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1d6dff]/30 focus:border-[#1d6dff] ${
                      isDay
                        ? 'bg-[#f8faff] border-slate-200 text-[#091124] placeholder:text-slate-400'
                        : 'bg-[#0d1c42] border-[#263c73] text-white placeholder:text-slate-500'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="avo-reg-email"
                    className={`block text-[12.5px] font-semibold mb-1 ${
                      isDay ? 'text-slate-700' : 'text-slate-200'
                    }`}
                  >
                    Email address
                  </label>
                  <input
                    id="avo-reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1d6dff]/30 focus:border-[#1d6dff] ${
                      isDay
                        ? 'bg-[#f8faff] border-slate-200 text-[#091124] placeholder:text-slate-400'
                        : 'bg-[#0d1c42] border-[#263c73] text-white placeholder:text-slate-500'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="avo-reg-password"
                    className={`block text-[12.5px] font-semibold mb-1 ${
                      isDay ? 'text-slate-700' : 'text-slate-200'
                    }`}
                  >
                    Password
                  </label>
                  <input
                    id="avo-reg-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1d6dff]/30 focus:border-[#1d6dff] ${
                      isDay
                        ? 'bg-[#f8faff] border-slate-200 text-[#091124] placeholder:text-slate-400'
                        : 'bg-[#0d1c42] border-[#263c73] text-white placeholder:text-slate-500'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] disabled:opacity-70 text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Create account</span>
                </button>
              </form>
            </>
          )}
        </div>

        {/* Footer switch link matching screenshot */}
        <p
          className={`mt-5 text-center text-[13.5px] ${
            isDay ? 'text-slate-500' : 'text-[#8ea2c7]'
          }`}
        >
          {tab === 'login' ? (
            <>
              New to AVO Markets?{' '}
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError('');
                  setInfoNotice('');
                  setRegisterNotice('your upline missing');
                }}
                className="font-semibold text-[#3b82f6] hover:text-[#1d6dff] transition-colors"
              >
                Open an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError('');
                }}
                className="font-semibold text-[#3b82f6] hover:text-[#1d6dff] transition-colors"
              >
                Sign in
              </button>
            </>
          )}
        </p>

        {/* Corporate & Risk Warning disclaimer matching screenshot */}
        <div
          className={`mt-7 space-y-3 text-center text-[12px] leading-[1.6] ${
            isDay ? 'text-slate-500' : 'text-[#8ea2c7]/90'
          }`}
        >
          <p>
            AVO Markets Ltd. (Company No. 2026-00779, registered in Saint Lucia) offers
            exclusively Contracts for Difference (CFDs). We do not offer bonds, securities,
            physical cryptocurrencies or any other financial instruments. All products, including
            Forex, Cryptocurrencies, Indices and Commodities, are traded solely as CFDs. Clients
            do not acquire ownership of any underlying asset.
          </p>
          <p>
            <strong className={isDay ? 'text-[#091124] font-semibold' : 'text-white font-semibold'}>
              Risk Warning:
            </strong>{' '}
            CFDs are complex instruments and come with a high risk of losing money rapidly due to
            leverage. You should consider whether you understand how CFDs work and whether you
            can afford to take the high risk of losing your money. Our services are not available
            to residents of certain jurisdictions.
          </p>
        </div>
      </div>
    </div>
  );
}
