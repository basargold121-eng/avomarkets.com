import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Info, Search, X } from 'lucide-react';
import {
  ACCOUNT_TYPES,
  MARKET_CATEGORIES,
  type AccountType,
} from '../data/marketsData';

interface AccountModalProps {
  open: boolean;
  initialMode: 'live' | 'demo';
  initialType: AccountType['id'];
  onClose: () => void;
}

export function AccountModal({
  open,
  initialMode,
  initialType,
  onClose,
}: AccountModalProps) {
  const [mode, setMode] = useState<'live' | 'demo'>(initialMode);
  const [accountType, setAccountType] = useState<AccountType['id']>(initialType);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setAccountType(initialType);
      setError('');
      setSubmitted(false);
    }
  }, [open, initialMode, initialType]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Open trading account"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[24px] bg-white border border-slate-200 shadow-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
              AVO Markets
            </div>
            <h3 className="mt-1 text-[22px] font-extrabold text-[#091124]">
              {mode === 'live' ? 'Open live account' : 'Open demo account'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 inline-flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="mt-4 text-[18px] font-bold text-[#091124]">
              Registration request received
            </h4>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-slate-500">
              Your {mode === 'live' ? 'Live' : 'Demo'}{' '}
              <span className="font-semibold text-[#091124] uppercase">
                {accountType}
              </span>{' '}
              account preview has been prepared for{' '}
              <span className="font-semibold text-[#091124]">{email}</span>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[14.5px] font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Live / Demo toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setMode('live')}
                className={`py-2 rounded-lg text-[13px] font-semibold transition-all ${
                  mode === 'live'
                    ? 'bg-white text-[#091124] shadow-sm'
                    : 'text-slate-500 hover:text-[#091124]'
                }`}
              >
                Live account
              </button>
              <button
                type="button"
                onClick={() => setMode('demo')}
                className={`py-2 rounded-lg text-[13px] font-semibold transition-all ${
                  mode === 'demo'
                    ? 'bg-white text-[#091124] shadow-sm'
                    : 'text-slate-500 hover:text-[#091124]'
                }`}
              >
                Demo account
              </button>
            </div>

            {/* Account Type Selector */}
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
                          ? 'bg-[#eef4ff] border-[#1a65ff] text-[#1a65ff]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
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
                htmlFor="avo-full-name"
                className="block text-[12px] font-semibold text-slate-600 mb-1"
              >
                Full name
              </label>
              <input
                id="avo-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

            <div>
              <label
                htmlFor="avo-country"
                className="block text-[12px] font-semibold text-slate-600 mb-1"
              >
                Country of residence
              </label>
              <select
                id="avo-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[14px] text-[#091124] bg-white focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              >
                <option value="Bangladesh">Bangladesh</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="Malaysia">Malaysia</option>
                <option value="Singapore">Singapore</option>
                <option value="Germany">Germany</option>
              </select>
            </div>

            {error && (
              <div className="text-[12.5px] font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[14.5px] font-semibold transition-colors shadow-[0_8px_20px_rgba(26,101,255,0.24)]"
            >
              Continue to {mode === 'live' ? 'Live' : 'Demo'} account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface CompareModalProps {
  open: boolean;
  onClose: () => void;
  onSelectAccount: (type: AccountType['id']) => void;
}

export function CompareAccountsModal({
  open,
  onClose,
  onSelectAccount,
}: CompareModalProps) {
  if (!open) return null;

  const rows: { label: string; key: keyof AccountType; suffix?: string }[] = [
    { label: 'Spreads from', key: 'spreadFrom', suffix: ' pips' },
    { label: 'Min. deposit', key: 'minDeposit' },
    { label: 'Commission', key: 'commission' },
    { label: 'Max. leverage', key: 'maxLeverage' },
    { label: 'Execution', key: 'execution' },
    { label: 'Stop out level', key: 'stopOut' },
    { label: 'Swap-free option', key: 'swapFree' },
    { label: 'Platform', key: 'platforms' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Compare account types"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] overflow-auto rounded-[24px] bg-white border border-slate-200 shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
              ACCOUNT COMPARISON
            </div>
            <h3 className="mt-1 text-[22px] sm:text-[26px] font-extrabold text-[#091124]">
              Standard vs Raw vs Pro
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 pr-4 text-[12.5px] font-semibold text-slate-500">
                  Specification
                </th>
                {ACCOUNT_TYPES.map((acc) => (
                  <th key={acc.id} className="py-3 px-4 text-[15px] font-extrabold text-[#091124]">
                    <div className="flex items-center gap-2">
                      <span>{acc.name}</span>
                      {acc.popular && (
                        <span className="px-2 py-0.5 rounded-full bg-[#e6efff] text-[#1a65ff] text-[9.5px] font-bold uppercase">
                          Popular
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13.5px]">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-3.5 pr-4 text-slate-500 font-medium">
                    {row.label}
                  </td>
                  {ACCOUNT_TYPES.map((acc) => (
                    <td
                      key={acc.id}
                      className={`py-3.5 px-4 font-bold tabular-nums ${
                        acc.popular ? 'text-[#1a65ff]' : 'text-[#091124]'
                      }`}
                    >
                      {String(acc[row.key])}
                      {row.suffix ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="pt-5 pr-4" />
                {ACCOUNT_TYPES.map((acc) => (
                  <td key={acc.id} className="pt-5 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectAccount(acc.id);
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl text-[13px] font-semibold transition-colors ${
                        acc.popular
                          ? 'bg-[#1a65ff] hover:bg-[#1453d9] text-white'
                          : 'bg-[#091124] hover:bg-[#162344] text-white'
                      }`}
                    >
                      Open {acc.name}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface AllMarketsModalProps {
  open: boolean;
  onClose: () => void;
  onOpenAccount: () => void;
}

export function AllMarketsModal({
  open,
  onClose,
  onOpenAccount,
}: AllMarketsModalProps) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');

  const allRows = useMemo(() => {
    return MARKET_CATEGORIES.flatMap((cat) =>
      cat.instruments.map((inst) => ({
        ...inst,
        categoryId: cat.id,
        categoryLabel: cat.label,
      }))
    );
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter((row) => {
      const matchCat = selectedCat === 'all' || row.categoryId === selectedCat;
      const matchQ =
        !q ||
        row.symbol.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.categoryLabel.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [allRows, query, selectedCat]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="All markets directory"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-[24px] bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-7 border-b border-slate-100">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
                ILLUSTRATION
              </div>
              <h3 className="mt-1 text-[22px] sm:text-[26px] font-extrabold text-[#091124]">
                All CFD Markets
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close markets modal"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search symbol or instrument (e.g. XAU, EUR, US30)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1a65ff]/30 focus:border-[#1a65ff]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCat('all')}
                className={`px-3 py-2 rounded-xl text-[12.5px] font-semibold whitespace-nowrap border transition-colors ${
                  selectedCat === 'all'
                    ? 'bg-[#091124] border-[#091124] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                All
              </button>
              {MARKET_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-3 py-2 rounded-xl text-[12.5px] font-semibold whitespace-nowrap border transition-colors ${
                    selectedCat === cat.id
                      ? 'bg-[#091124] border-[#091124] text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat.label.replace(' CFDs', '')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 pt-3">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-200 text-[12px] font-semibold text-slate-500">
                <th className="py-3 pr-4">Instrument</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-right">Price</th>
                <th className="py-3 px-3 text-right">24h Change</th>
                <th className="py-3 px-3 text-right">Spread</th>
                <th className="py-3 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13.5px]">
              {filtered.map((row) => {
                const pos = row.changePct >= 0;
                return (
                  <tr key={row.compactSymbol} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="font-bold text-[#091124]">{row.symbol}</div>
                      <div className="text-[12px] text-slate-500">{row.name}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{row.categoryLabel}</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#091124]">
                      {row.price.toLocaleString('en-US', {
                        minimumFractionDigits: row.decimals,
                        maximumFractionDigits: row.decimals,
                      })}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-semibold tabular-nums ${
                        pos ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {pos ? '+' : ''}
                      {row.changePct.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                      {row.spreadLabel}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAccount();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#eef4ff] hover:bg-[#1a65ff] text-[#1a65ff] hover:text-white text-[12px] font-semibold transition-colors"
                      >
                        Trade
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No instruments match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface DemoUnavailableModalProps {
  open: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
}

export function DemoUnavailableModal({
  open,
  onClose,
  onOpenLogin,
}: DemoUnavailableModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Demo account not available"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[24px] bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end -mt-1 -mr-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-[#eef4ff] text-[#1a65ff] inline-flex items-center justify-center mx-auto">
          <Info className="w-6 h-6" />
        </div>

        <h3 className="mt-4 text-[21px] font-extrabold tracking-tight text-[#091124]">
          Not available
        </h3>
        <p className="mt-2 text-[14px] leading-[1.6] text-slate-500">
          Demo account is currently not available. Please log in to an existing live
          account or contact your upline.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[14px] font-semibold transition-colors"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#091124] text-[14px] font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
