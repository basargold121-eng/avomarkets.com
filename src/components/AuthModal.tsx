import { useState, useEffect } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { ACCOUNT_TYPES, type AccountType } from '../data/marketsData';
import { useAuth } from './AuthContext';

interface AuthModalProps {
  open: boolean;
  initialTab: 'login' | 'register';
  initialMode: 'live' | 'demo';
  initialType: AccountType['id'];
  onClose: () => void;
  onAuthenticated: () => void;
}

export function AuthModal({
  open,
  initialTab,
  initialMode,
  initialType,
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
  const [registerNotice, setRegisterNotice] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setMode(initialMode);
      setAccountType(initialType);
      setError('');
      setPassword('');
      setShowPassword(false);
      setRegisterNotice(initialTab === 'register' ? 'your upline missing' : '');
    }
  }, [open, initialTab, initialMode, initialType]);

  if (!open) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={tab === 'login' ? 'Log in to AVO Markets' : 'Create AVO Markets account'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-[24px] bg-white border border-slate-200 shadow-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
              AVO Markets
            </div>
            <h3 className="mt-1 text-[22px] font-extrabold text-[#091124]">
              {tab === 'login' ? 'Welcome back' : 'Create your account'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Log in / Create account switcher */}
        <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-[13px] font-semibold transition-all ${
              tab === 'login'
                ? 'bg-white text-[#091124] shadow-sm'
                : 'text-slate-500 hover:text-[#091124]'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
              setRegisterNotice('your upline missing');
            }}
            className={`py-2 rounded-lg text-[13px] font-semibold transition-all ${
              tab === 'register'
                ? 'bg-white text-[#091124] shadow-sm'
                : 'text-slate-500 hover:text-[#091124]'
            }`}
          >
            Create account
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="avo-email"
                className="block text-[12px] font-semibold text-slate-600 mb-1"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

            <div>
              <label
                htmlFor="avo-password"
                className="block text-[12px] font-semibold text-slate-600 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="avo-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-[12.5px] font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] disabled:opacity-70 text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_8px_20px_rgba(26,101,255,0.24)]"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Log in to AVO Markets</span>
            </button>

            <p className="text-center text-[12.5px] text-slate-500 pt-1">
              Need a new account?{' '}
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError('');
                  setRegisterNotice('your upline missing');
                }}
                className="font-semibold text-[#1a65ff] hover:underline"
              >
                Create account
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-rose-700 flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="text-[14px] font-bold">
                {registerNotice || 'your upline missing'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('live')}
                className={`py-2 px-3 rounded-xl border text-[12.5px] font-semibold transition-all ${
                  mode === 'live'
                    ? 'bg-[#eef4ff] border-[#1a65ff] text-[#1a65ff]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Live account
              </button>
              <button
                type="button"
                onClick={() => setMode('demo')}
                className={`py-2 px-3 rounded-xl border text-[12.5px] font-semibold transition-all ${
                  mode === 'demo'
                    ? 'bg-[#eef4ff] border-[#1a65ff] text-[#1a65ff]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Demo account
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-slate-600 mb-1.5">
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
                          ? 'bg-[#091124] border-[#091124] text-white'
                          : 'bg-white border-slate-200 text-slate-700'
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
                className="block text-[12px] font-semibold text-slate-600 mb-1"
              >
                Full name
              </label>
              <input
                id="avo-reg-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

            <div>
              <label
                htmlFor="avo-reg-email"
                className="block text-[12px] font-semibold text-slate-600 mb-1"
              >
                Email address
              </label>
              <input
                id="avo-reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

            <div>
              <label
                htmlFor="avo-reg-password"
                className="block text-[12px] font-semibold text-slate-600 mb-1"
              >
                Password
              </label>
              <input
                id="avo-reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] disabled:opacity-70 text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_8px_20px_rgba(26,101,255,0.24)]"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Create account</span>
            </button>

            <p className="text-center text-[12.5px] text-slate-500 pt-1">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError('');
                }}
                className="font-semibold text-[#1a65ff] hover:underline"
              >
                Log in
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
