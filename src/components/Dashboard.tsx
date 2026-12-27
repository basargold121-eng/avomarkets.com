import { useState, useRef, useEffect } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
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

type TransferDirection = 'wallet-to-copy' | 'copy-to-wallet';
type DepositNetwork = 'USDT' | 'BNB';

interface TransferRecord {
  id: string;
  direction: TransferDirection;
  amount: number;
  createdAt: string;
}

interface DepositRecord {
  id: string;
  network: DepositNetwork;
  address: string;
  amount: number;
  status: 'Pending';
  createdAt: string;
}

interface WithdrawalRecord {
  id: string;
  network: DepositNetwork;
  address: string;
  amount: number;
  status: 'Pending';
  createdAt: string;
}

interface StoredWalletState {
  walletBalance: number;
  copyBalance: number;
  transfers: TransferRecord[];
  deposits: DepositRecord[];
  withdrawals: WithdrawalRecord[];
}

const WALLET_STORAGE_KEY = 'avo_dashboard_wallet_v1';
const INITIAL_WALLET_BALANCE = 100;
const DEPOSIT_ADDRESS = '0x7935e750b14a1dc42e6613962c45920c5762c998';
const BEP20_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;

function loadWalletState(): StoredWalletState {
  try {
    const raw = window.localStorage.getItem(WALLET_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredWalletState>;
      const w = typeof parsed.walletBalance === 'number' && Number.isFinite(parsed.walletBalance) && parsed.walletBalance >= 0
        ? parsed.walletBalance
        : INITIAL_WALLET_BALANCE;
      const c = typeof parsed.copyBalance === 'number' && Number.isFinite(parsed.copyBalance) && parsed.copyBalance >= 0
        ? parsed.copyBalance
        : 0;
      const t = Array.isArray(parsed.transfers)
        ? parsed.transfers.filter(
            (item): item is TransferRecord =>
              Boolean(
                item &&
                  typeof item.id === 'string' &&
                  (item.direction === 'wallet-to-copy' || item.direction === 'copy-to-wallet') &&
                  typeof item.amount === 'number' &&
                  Number.isFinite(item.amount) &&
                  item.amount > 0 &&
                  typeof item.createdAt === 'string'
              )
          )
        : [];
      const d = Array.isArray(parsed.deposits)
        ? parsed.deposits.filter(
            (item): item is DepositRecord =>
              Boolean(
                item &&
                  typeof item.id === 'string' &&
                  (item.network === 'USDT' || item.network === 'BNB') &&
                  typeof item.address === 'string' &&
                  typeof item.amount === 'number' &&
                  Number.isFinite(item.amount) &&
                  item.amount > 0 &&
                  typeof item.createdAt === 'string'
              )
          )
        : [];
      const wd = Array.isArray(parsed.withdrawals)
        ? parsed.withdrawals.filter(
            (item): item is WithdrawalRecord =>
              Boolean(
                item &&
                  typeof item.id === 'string' &&
                  (item.network === 'USDT' || item.network === 'BNB') &&
                  typeof item.address === 'string' &&
                  typeof item.amount === 'number' &&
                  Number.isFinite(item.amount) &&
                  item.amount > 0 &&
                  typeof item.createdAt === 'string'
              )
          )
        : [];
      return { walletBalance: w, copyBalance: c, transfers: t, deposits: d, withdrawals: wd };
    }
  } catch {
    // Ignore storage read errors and use defaults.
  }
  return {
    walletBalance: INITIAL_WALLET_BALANCE,
    copyBalance: 0,
    transfers: [],
    deposits: [],
    withdrawals: [],
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatMoney(symbol: string, value: number): string {
  return `${symbol}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getGreetingByTime(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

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

  const [walletState, setWalletState] = useState<StoredWalletState>(() => loadWalletState());
  const [greeting, setGreeting] = useState<string>(() => getGreetingByTime());
  const [transferDirection, setTransferDirection] = useState<TransferDirection>('wallet-to-copy');
  const [transferAmountInput, setTransferAmountInput] = useState('');
  const [transferError, setTransferError] = useState('');
  const [transferSuccess, setTransferSuccess] = useState<{
    amount: number;
    direction: TransferDirection;
  } | null>(null);

  const [depositNetwork, setDepositNetwork] = useState<DepositNetwork | null>(null);
  const [depositAmountInput, setDepositAmountInput] = useState('');
  const [depositError, setDepositError] = useState('');
  const [depositCopied, setDepositCopied] = useState(false);
  const [depositSuccess, setDepositSuccess] = useState<DepositRecord | null>(null);

  const [withdrawNetwork, setWithdrawNetwork] = useState<DepositNetwork | null>(null);
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawAmountInput, setWithdrawAmountInput] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawSuccess, setWithdrawSuccess] = useState<WithdrawalRecord | null>(null);

  const langRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const newsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateGreeting = () => setGreeting(getGreetingByTime());
    updateGreeting();
    const timer = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(walletState));
    } catch {
      // Ignore storage write errors.
    }
  }, [walletState]);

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
  const totalBalance = roundMoney(walletState.walletBalance + walletState.copyBalance);
  const formattedTotal = formatMoney(symbol, totalBalance);
  const formattedWallet = formatMoney(symbol, walletState.walletBalance);
  const formattedCopy = formatMoney(symbol, walletState.copyBalance);

  const sourceBalance =
    transferDirection === 'wallet-to-copy' ? walletState.walletBalance : walletState.copyBalance;
  const parsedTransferAmount = Number(transferAmountInput);
  const isValidTransferAmount =
    transferAmountInput.trim() !== '' &&
    Number.isFinite(parsedTransferAmount) &&
    parsedTransferAmount > 0 &&
    roundMoney(parsedTransferAmount) <= roundMoney(sourceBalance);

  const parsedDepositAmount = Number(depositAmountInput);
  const isValidDepositAmount =
    depositAmountInput.trim() !== '' &&
    Number.isFinite(parsedDepositAmount) &&
    parsedDepositAmount > 0;

  const openDepositDialog = () => {
    setDepositNetwork(null);
    setDepositAmountInput('');
    setDepositError('');
    setDepositCopied(false);
    setDepositSuccess(null);
    setDialog({ type: 'deposit' });
  };

  const handleCopyDepositAddress = () => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(DEPOSIT_ADDRESS).catch(() => {});
    }
    setDepositCopied(true);
    window.setTimeout(() => setDepositCopied(false), 2000);
  };

  const handleSubmitDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositNetwork) {
      setDepositError('Please select a network (USDT or BNB).');
      return;
    }
    const amount = roundMoney(Number(depositAmountInput));
    if (!Number.isFinite(amount) || amount <= 0) {
      setDepositError('Please enter a valid deposit amount greater than 0.');
      return;
    }
    const record: DepositRecord = {
      id: `DEP-${Date.now().toString(36).toUpperCase()}`,
      network: depositNetwork,
      address: DEPOSIT_ADDRESS,
      amount,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setWalletState((prev) => ({
      ...prev,
      deposits: [record, ...prev.deposits].slice(0, 20),
    }));
    setDepositError('');
    setDepositAmountInput('');
    setDepositSuccess(record);
  };

  const parsedWithdrawAmount = Number(withdrawAmountInput);
  const trimmedWithdrawAddress = withdrawAddress.trim();
  const isValidWithdrawForm =
    Boolean(withdrawNetwork) &&
    BEP20_ADDRESS_REGEX.test(trimmedWithdrawAddress) &&
    withdrawAmountInput.trim() !== '' &&
    Number.isFinite(parsedWithdrawAmount) &&
    parsedWithdrawAmount > 0 &&
    roundMoney(parsedWithdrawAmount) <= roundMoney(walletState.walletBalance);

  const openWithdrawDialog = () => {
    setWithdrawNetwork(null);
    setWithdrawAddress('');
    setWithdrawAmountInput('');
    setWithdrawError('');
    setWithdrawSuccess(null);
    setDialog({ type: 'withdraw' });
  };

  const handleSelectWithdrawPercent = (pct: number) => {
    if (walletState.walletBalance <= 0) {
      setWithdrawAmountInput('0.00');
      setWithdrawError('No available balance in your Wallet.');
      return;
    }
    const amt = roundMoney(walletState.walletBalance * pct);
    setWithdrawAmountInput(amt.toFixed(2));
    setWithdrawError('');
  };

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawNetwork) {
      setWithdrawError('Please select a network (USDT or BNB).');
      return;
    }
    if (!BEP20_ADDRESS_REGEX.test(trimmedWithdrawAddress)) {
      setWithdrawError('Please enter a valid BEP20 wallet address (0x... 42 characters).');
      return;
    }
    const amount = roundMoney(Number(withdrawAmountInput));
    if (!Number.isFinite(amount) || amount <= 0) {
      setWithdrawError('Please enter a valid withdrawal amount greater than 0.');
      return;
    }
    if (amount > roundMoney(walletState.walletBalance)) {
      setWithdrawError(
        `Insufficient balance. Available: ${formatMoney(symbol, walletState.walletBalance)}.`
      );
      return;
    }

    const record: WithdrawalRecord = {
      id: `WDR-${Date.now().toString(36).toUpperCase()}`,
      network: withdrawNetwork,
      address: trimmedWithdrawAddress,
      amount,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setWalletState((prev) => ({
      ...prev,
      walletBalance: roundMoney(prev.walletBalance - amount),
      withdrawals: [record, ...prev.withdrawals].slice(0, 20),
    }));
    setWithdrawError('');
    setWithdrawAddress('');
    setWithdrawAmountInput('');
    setWithdrawSuccess(record);
  };

  const recentActivity = [
    ...walletState.deposits.map((d) => ({
      kind: 'deposit' as const,
      id: d.id,
      amount: d.amount,
      createdAt: d.createdAt,
      network: d.network,
      address: d.address,
    })),
    ...walletState.withdrawals.map((w) => ({
      kind: 'withdrawal' as const,
      id: w.id,
      amount: w.amount,
      createdAt: w.createdAt,
      network: w.network,
      address: w.address,
    })),
    ...walletState.transfers.map((t) => ({
      kind: 'transfer' as const,
      id: t.id,
      amount: t.amount,
      createdAt: t.createdAt,
      direction: t.direction,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const openTransferDialog = () => {
    setTransferDirection(
      walletState.walletBalance <= 0 && walletState.copyBalance > 0
        ? 'copy-to-wallet'
        : 'wallet-to-copy'
    );
    setTransferAmountInput('');
    setTransferError('');
    setTransferSuccess(null);
    setDialog({ type: 'transfer' });
  };

  const handleSwapTransferDirection = () => {
    setTransferDirection((prev) =>
      prev === 'wallet-to-copy' ? 'copy-to-wallet' : 'wallet-to-copy'
    );
    setTransferAmountInput('');
    setTransferError('');
    setTransferSuccess(null);
  };

  const handleSelectTransferPercent = (pct: number) => {
    if (sourceBalance <= 0) {
      setTransferAmountInput('0.00');
      setTransferError('No available balance in the selected source account.');
      return;
    }
    const amt = roundMoney(sourceBalance * pct);
    setTransferAmountInput(amt.toFixed(2));
    setTransferError('');
  };

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = roundMoney(Number(transferAmountInput));
    if (!Number.isFinite(amount) || amount <= 0) {
      setTransferError('Please enter a valid amount greater than 0.');
      return;
    }
    if (amount > roundMoney(sourceBalance)) {
      setTransferError(
        `Insufficient balance. Available: ${formatMoney(symbol, sourceBalance)}.`
      );
      return;
    }

    const nextWallet =
      transferDirection === 'wallet-to-copy'
        ? roundMoney(walletState.walletBalance - amount)
        : roundMoney(walletState.walletBalance + amount);
    const nextCopy =
      transferDirection === 'wallet-to-copy'
        ? roundMoney(walletState.copyBalance + amount)
        : roundMoney(walletState.copyBalance - amount);

    const record: TransferRecord = {
      id: `TRF-${Date.now().toString(36).toUpperCase()}`,
      direction: transferDirection,
      amount,
      createdAt: new Date().toISOString(),
    };

    setWalletState((prev) => ({
      ...prev,
      walletBalance: nextWallet,
      copyBalance: nextCopy,
      transfers: [record, ...prev.transfers].slice(0, 20),
    }));
    setTransferError('');
    setTransferAmountInput('');
    setTransferSuccess({ amount, direction: transferDirection });
  };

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
          {greeting}, {displayName}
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
                {formattedTotal}
              </div>
              <div className="mt-3 text-[12px] text-slate-500">
                {walletState.walletBalance <= 0 && walletState.copyBalance > 0
                  ? 'Copy Trading (CT-930774)'
                  : 'Available'}
              </div>
              <div className="text-[14px] font-bold tabular-nums text-[#091124]">
                {walletState.walletBalance <= 0 && walletState.copyBalance > 0
                  ? formattedCopy
                  : formattedWallet}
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
              onClick={openDepositDialog}
              className="w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.99] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-[0_6px_16px_rgba(26,101,255,0.22)]"
            >
              <Download className="w-4 h-4" />
              <span>Deposit</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={openWithdrawDialog}
                className="py-2.5 rounded-xl bg-[#f2f4f8] hover:bg-[#e7ebf2] text-[#091124] text-[13.5px] font-semibold transition-colors"
              >
                Withdraw
              </button>
              <button
                type="button"
                onClick={openTransferDialog}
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
                <p className="text-[12.5px] text-emerald-600 font-semibold mt-0.5">
                  Your level: Verified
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

            <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-emerald-800">
              <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5 text-emerald-600" />
              <span className="font-semibold">
                Your account has been successfully verified.
              </span>
            </div>

            <div className="mt-4 text-[13px] font-semibold text-[#091124]">
              Account level: Verified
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
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">Identity verification (ID document + selfie)</span>
              </span>
              <span className="text-[12px] font-semibold text-emerald-600 shrink-0">
                Approved
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDialog({ type: 'verification' })}
              className="mt-4 w-full py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[13.5px] font-semibold text-emerald-700 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Verified</span>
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
            {(walletState.walletBalance > 0 || walletState.copyBalance <= 0) && (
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
                  {formattedWallet}
                </span>
              </div>
            )}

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
                {formattedCopy}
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
              onClick={openTransferDialog}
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
                {formattedCopy}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-slate-500">PnL</div>
              <div className="mt-1 text-[15px] font-bold tabular-nums text-[#091124] leading-tight">
                {formatMoney(symbol, 0)}
                <div className="text-[12px] font-semibold text-slate-500">(0.00%)</div>
              </div>
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-slate-500">Free balance</div>
              <div className="mt-1 text-[15px] font-bold tabular-nums text-[#091124]">
                {formattedCopy}
              </div>
            </div>
          </div>

          <p className="mt-3.5 text-[13px] text-slate-500">
            {walletState.copyBalance > 0
              ? 'Funds are available in CT-930774 and ready for Copy Trading.'
              : 'You are not copying a strategy yet'}
          </p>
        </section>

        {/* Recent transactions Card */}
        <section className="rounded-[20px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(9,17,36,0.03)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold text-[#091124]">Recent transactions</h2>
            {recentActivity.length > 0 && (
              <button
                type="button"
                onClick={openDepositDialog}
                className="text-[12.5px] font-semibold text-[#1a65ff] hover:underline"
              >
                New deposit
              </button>
            )}
          </div>
          {recentActivity.length === 0 ? (
            <p className="mt-2.5 text-[13px] text-slate-500">
              No transactions yet.{' '}
              <button
                type="button"
                onClick={openDepositDialog}
                className="font-semibold text-[#1a65ff] hover:underline"
              >
                Make your first deposit
              </button>
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentActivity.slice(0, 6).map((item) => {
                const txDate = new Date(item.createdAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                if (item.kind === 'deposit') {
                  const shortAddr = `${item.address.slice(0, 6)}...${item.address.slice(-4)}`;
                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[#eef4ff] text-[#1a65ff] inline-flex items-center justify-center shrink-0">
                          <Download className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-[#091124] truncate">
                            Deposit · {item.network}
                          </div>
                          <div className="text-[11.5px] text-slate-500 flex items-center gap-1.5">
                            <span className="font-mono">{shortAddr}</span>
                            <span>·</span>
                            <span>{txDate}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[13.5px] font-bold tabular-nums text-[#091124]">
                          {formatMoney(symbol, item.amount)}
                        </div>
                        <div className="text-[11px] font-semibold text-amber-600">
                          Pending
                        </div>
                      </div>
                    </div>
                  );
                }
                if (item.kind === 'withdrawal') {
                  const shortAddr = `${item.address.slice(0, 6)}...${item.address.slice(-4)}`;
                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 inline-flex items-center justify-center shrink-0">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-[#091124] truncate">
                            Withdraw · {item.network}
                          </div>
                          <div className="text-[11.5px] text-slate-500 flex items-center gap-1.5">
                            <span className="font-mono">{shortAddr}</span>
                            <span>·</span>
                            <span>{txDate}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[13.5px] font-bold tabular-nums text-[#091124]">
                          -{formatMoney(symbol, item.amount)}
                        </div>
                        <div className="text-[11px] font-semibold text-amber-600">
                          Pending
                        </div>
                      </div>
                    </div>
                  );
                }
                const toCopy = item.direction === 'wallet-to-copy';
                return (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shrink-0">
                        <ArrowDownUp className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#091124] truncate">
                          {toCopy ? 'Wallet → Copy Trading' : 'Copy Trading → Wallet'}
                        </div>
                        <div className="text-[11.5px] text-slate-500 flex items-center gap-1.5">
                          <span className="font-mono">CT-930774</span>
                          <span>·</span>
                          <span>{txDate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[13.5px] font-bold tabular-nums text-[#091124]">
                        {formatMoney(symbol, item.amount)}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-600">
                        Completed
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
                depositSuccess ? (
                  <div className="py-2 space-y-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      <span className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 inline-flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </span>
                      <div className="text-[16px] font-extrabold text-[#091124]">
                        Deposit submitted
                      </div>
                      <p className="text-[13px] text-slate-500">
                        Your deposit request for{' '}
                        <strong className="text-[#091124] tabular-nums">
                          {formatMoney(symbol, depositSuccess.amount)}
                        </strong>{' '}
                        via <strong className="text-[#091124]">{depositSuccess.network}</strong>{' '}
                        has been received.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f4f6fa] border border-slate-200/80 p-3.5 space-y-2 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Network</span>
                        <span className="font-bold text-[#091124]">
                          {depositSuccess.network} (BEP20)
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Amount</span>
                        <span className="font-bold tabular-nums text-[#091124]">
                          {formatMoney(symbol, depositSuccess.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Status</span>
                        <span className="font-semibold text-amber-600">
                          Pending confirmation
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200/80">
                        <div className="text-[11px] text-slate-500 mb-1">Address</div>
                        <div className="font-mono text-[11px] text-[#091124] break-all">
                          {depositSuccess.address}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setDepositSuccess(null);
                        setDepositNetwork(null);
                        setDepositAmountInput('');
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[13.5px] font-semibold transition-colors"
                    >
                      Make another deposit
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitDeposit} className="space-y-4">
                    {/* Step 1: Select Network */}
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#091124] mb-2">
                        Select network
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(['USDT', 'BNB'] as const).map((net) => {
                          const selected = depositNetwork === net;
                          return (
                            <button
                              key={net}
                              type="button"
                              onClick={() => {
                                setDepositNetwork(net);
                                setDepositError('');
                              }}
                              className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                                selected
                                  ? 'border-[#1a65ff] bg-[#eef4ff] ring-2 ring-[#1a65ff]/15'
                                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-full font-extrabold text-[13px] inline-flex items-center justify-center shrink-0 ${
                                  net === 'USDT'
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-amber-400 text-[#091124]'
                                }`}
                              >
                                {net === 'USDT' ? 'T' : 'B'}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13.5px] font-bold text-[#091124] leading-tight">
                                  {net}
                                </div>
                                <div className="text-[11px] text-slate-500">BEP20</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 2 & 3: Address & Amount appear after selecting a network */}
                    {depositNetwork && (
                      <>
                        <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-3.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-semibold text-[#091124]">
                              {depositNetwork} deposit address
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyDepositAddress}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                                depositCopied
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-white text-[#1a65ff] border border-slate-200 hover:bg-[#eef4ff]'
                              }`}
                            >
                              {depositCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="rounded-lg bg-white border border-slate-200/80 px-3 py-2 font-mono text-[11.5px] text-[#091124] break-all select-all">
                            {DEPOSIT_ADDRESS}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Send only {depositNetwork} (BEP20) to this address.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="deposit-amount"
                            className="block text-[12.5px] font-semibold text-[#091124] mb-1.5"
                          >
                            Amount ({currency})
                          </label>
                          <div className="relative flex items-center">
                            <span className="absolute left-3.5 text-[15px] font-bold text-slate-400 pointer-events-none">
                              {symbol}
                            </span>
                            <input
                              id="deposit-amount"
                              type="number"
                              inputMode="decimal"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              value={depositAmountInput}
                              onChange={(e) => {
                                setDepositAmountInput(e.target.value);
                                setDepositError('');
                              }}
                              className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#1a65ff] focus:ring-2 focus:ring-[#1a65ff]/15 outline-none text-[16px] font-bold tabular-nums text-[#091124] transition-all"
                            />
                          </div>

                          <div className="mt-2 grid grid-cols-4 gap-1.5">
                            {[50, 100, 250, 500].map((amt) => (
                              <button
                                key={amt}
                                type="button"
                                onClick={() => {
                                  setDepositAmountInput(amt.toFixed(2));
                                  setDepositError('');
                                }}
                                className="py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#eef4ff] hover:border-[#1a65ff]/40 hover:text-[#1a65ff] text-[11.5px] font-semibold text-slate-600 transition-colors"
                              >
                                {symbol}{amt}
                              </button>
                            ))}
                          </div>

                          {depositError && (
                            <p className="mt-2 text-[12px] font-medium text-rose-600">
                              {depositError}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={!isValidDepositAmount}
                          className="w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] disabled:opacity-45 disabled:hover:bg-[#1a65ff] text-white text-[14px] font-semibold transition-all shadow-[0_6px_16px_rgba(26,101,255,0.2)]"
                        >
                          Submit
                        </button>
                      </>
                    )}
                  </form>
                )
              )}
              {dialog.type === 'withdraw' && (
                withdrawSuccess ? (
                  <div className="py-2 space-y-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      <span className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 inline-flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </span>
                      <div className="text-[16px] font-extrabold text-[#091124]">
                        Withdrawal submitted
                      </div>
                      <p className="text-[13px] text-slate-500">
                        Your withdrawal request for{' '}
                        <strong className="text-[#091124] tabular-nums">
                          {formatMoney(symbol, withdrawSuccess.amount)}
                        </strong>{' '}
                        via <strong className="text-[#091124]">{withdrawSuccess.network}</strong>{' '}
                        is being processed.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f4f6fa] border border-slate-200/80 p-3.5 space-y-2 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Network</span>
                        <span className="font-bold text-[#091124]">
                          {withdrawSuccess.network} (BEP20)
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Amount</span>
                        <span className="font-bold tabular-nums text-[#091124]">
                          {formatMoney(symbol, withdrawSuccess.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Remaining Wallet</span>
                        <span className="font-bold tabular-nums text-[#091124]">
                          {formattedWallet}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Status</span>
                        <span className="font-semibold text-amber-600">
                          Pending review
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200/80">
                        <div className="text-[11px] text-slate-500 mb-1">Destination address</div>
                        <div className="font-mono text-[11px] text-[#091124] break-all">
                          {withdrawSuccess.address}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setWithdrawSuccess(null);
                        setWithdrawNetwork(null);
                        setWithdrawAddress('');
                        setWithdrawAmountInput('');
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[13.5px] font-semibold transition-colors"
                    >
                      Make another withdrawal
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitWithdraw} className="space-y-4">
                    {/* Available Wallet balance strip */}
                    <div className="rounded-xl bg-[#f4f6fa] border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between text-[12.5px]">
                      <span className="text-slate-500">Available (Wallet)</span>
                      <span className="font-bold tabular-nums text-[#091124]">
                        {formattedWallet}
                      </span>
                    </div>

                    {/* Step 1: Select Network */}
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#091124] mb-2">
                        Select network
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(['USDT', 'BNB'] as const).map((net) => {
                          const selected = withdrawNetwork === net;
                          return (
                            <button
                              key={net}
                              type="button"
                              onClick={() => {
                                setWithdrawNetwork(net);
                                setWithdrawError('');
                              }}
                              className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                                selected
                                  ? 'border-[#1a65ff] bg-[#eef4ff] ring-2 ring-[#1a65ff]/15'
                                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-full font-extrabold text-[13px] inline-flex items-center justify-center shrink-0 ${
                                  net === 'USDT'
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-amber-400 text-[#091124]'
                                }`}
                              >
                                {net === 'USDT' ? 'T' : 'B'}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13.5px] font-bold text-[#091124] leading-tight">
                                  {net}
                                </div>
                                <div className="text-[11px] text-slate-500">BEP20</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {withdrawNetwork && (
                      <>
                        {/* Step 2: Destination Wallet Address */}
                        <div>
                          <label
                            htmlFor="withdraw-address"
                            className="block text-[12.5px] font-semibold text-[#091124] mb-1.5"
                          >
                            {withdrawNetwork} wallet address (BEP20)
                          </label>
                          <input
                            id="withdraw-address"
                            type="text"
                            autoComplete="off"
                            spellCheck={false}
                            placeholder="0x..."
                            value={withdrawAddress}
                            onChange={(e) => {
                              setWithdrawAddress(e.target.value);
                              setWithdrawError('');
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#1a65ff] focus:ring-2 focus:ring-[#1a65ff]/15 outline-none text-[13px] font-mono text-[#091124] transition-all"
                          />
                        </div>

                        {/* Step 3: Amount */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="withdraw-amount"
                              className="text-[12.5px] font-semibold text-[#091124]"
                            >
                              Amount ({currency})
                            </label>
                            <span className="text-[11.5px] text-slate-500 tabular-nums">
                              Max: {formattedWallet}
                            </span>
                          </div>
                          <div className="relative flex items-center">
                            <span className="absolute left-3.5 text-[15px] font-bold text-slate-400 pointer-events-none">
                              {symbol}
                            </span>
                            <input
                              id="withdraw-amount"
                              type="number"
                              inputMode="decimal"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              value={withdrawAmountInput}
                              onChange={(e) => {
                                setWithdrawAmountInput(e.target.value);
                                setWithdrawError('');
                              }}
                              className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#1a65ff] focus:ring-2 focus:ring-[#1a65ff]/15 outline-none text-[16px] font-bold tabular-nums text-[#091124] transition-all"
                            />
                          </div>

                          <div className="mt-2 grid grid-cols-4 gap-1.5">
                            {[
                              { label: '25%', pct: 0.25 },
                              { label: '50%', pct: 0.5 },
                              { label: '75%', pct: 0.75 },
                              { label: 'MAX', pct: 1 },
                            ].map((opt) => (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => handleSelectWithdrawPercent(opt.pct)}
                                className="py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#eef4ff] hover:border-[#1a65ff]/40 hover:text-[#1a65ff] text-[11.5px] font-semibold text-slate-600 transition-colors"
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          {withdrawError && (
                            <p className="mt-2 text-[12px] font-medium text-rose-600">
                              {withdrawError}
                            </p>
                          )}
                        </div>

                        {/* Summary */}
                        <div className="rounded-xl bg-[#f4f6fa] px-3.5 py-2.5 space-y-1.5 text-[12px]">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Network fee</span>
                            <span className="font-semibold text-emerald-600">
                              {formatMoney(symbol, 0)}
                            </span>
                          </div>
                          {isValidWithdrawForm && (
                            <div className="pt-1.5 mt-1 border-t border-slate-200/80 flex items-center justify-between">
                              <span className="text-slate-500">Remaining Wallet balance</span>
                              <span className="font-bold tabular-nums text-[#091124]">
                                {formatMoney(
                                  symbol,
                                  roundMoney(walletState.walletBalance - parsedWithdrawAmount)
                                )}
                              </span>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={!isValidWithdrawForm}
                          className="w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] disabled:opacity-45 disabled:hover:bg-[#1a65ff] text-white text-[14px] font-semibold transition-all shadow-[0_6px_16px_rgba(26,101,255,0.2)]"
                        >
                          {isValidWithdrawForm
                            ? `Withdraw ${formatMoney(symbol, roundMoney(parsedWithdrawAmount))}`
                            : 'Submit withdrawal'}
                        </button>
                      </>
                    )}
                  </form>
                )
              )}
              {dialog.type === 'transfer' && (
                transferSuccess ? (
                  <div className="py-2 space-y-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      <span className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 inline-flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </span>
                      <div className="text-[16px] font-extrabold text-[#091124]">
                        Transfer completed
                      </div>
                      <p className="text-[13px] text-slate-500">
                        <strong className="text-[#091124] tabular-nums">
                          {formatMoney(symbol, transferSuccess.amount)}
                        </strong>{' '}
                        moved{' '}
                        {transferSuccess.direction === 'wallet-to-copy'
                          ? 'from Account balance (Wallet) to Copy Trading (CT-930774).'
                          : 'from Copy Trading (CT-930774) to Account balance (Wallet).'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f4f6fa] border border-slate-200/80 p-3.5 space-y-2 text-[12.5px]">
                      {walletState.walletBalance > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Account balance (Wallet)</span>
                          <span className="font-bold tabular-nums text-[#091124]">
                            {formattedWallet}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Copy Trading (CT-930774)</span>
                        <span className="font-bold tabular-nums text-[#091124]">
                          {formattedCopy}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setTransferSuccess(null);
                        setTransferAmountInput('');
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] text-white text-[13.5px] font-semibold transition-colors"
                    >
                      Make another transfer
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitTransfer} className="space-y-4">
                    <p className="text-[12.5px] text-slate-500 -mt-2">
                      Instant internal transfer · Zero fee
                    </p>

                    {/* From / To Accounts Card with Swap */}
                    <div className="relative rounded-2xl border border-slate-200 bg-[#f8faff] overflow-hidden">
                      <div className="p-3.5 pr-12 flex items-center justify-between gap-3 border-b border-slate-200/80">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FlagCircle code="US" size="md" />
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              From
                            </div>
                            <div className="text-[13.5px] font-bold text-[#091124] truncate">
                              {transferDirection === 'wallet-to-copy'
                                ? 'Account balance'
                                : 'Copy Trading'}
                            </div>
                            <div className="text-[11.5px] text-slate-500 font-mono">
                              {transferDirection === 'wallet-to-copy' ? 'Wallet' : 'CT-930774'}
                            </div>
                          </div>
                        </div>
                        {!(transferDirection === 'wallet-to-copy' && walletState.walletBalance <= 0) && (
                          <div className="text-right shrink-0">
                            <div className="text-[10.5px] text-slate-400">Available</div>
                            <div className="text-[13px] font-bold tabular-nums text-[#091124]">
                              {transferDirection === 'wallet-to-copy'
                                ? formattedWallet
                                : formattedCopy}
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleSwapTransferDirection}
                        aria-label="Swap source and destination accounts"
                        title="Swap accounts"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm hover:border-[#1a65ff] hover:text-[#1a65ff] text-slate-600 inline-flex items-center justify-center transition-colors z-10"
                      >
                        <ArrowDownUp className="w-3.5 h-3.5" />
                      </button>

                      <div className="p-3.5 pr-12 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FlagCircle code="US" size="md" />
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              To
                            </div>
                            <div className="text-[13.5px] font-bold text-[#091124] truncate">
                              {transferDirection === 'wallet-to-copy'
                                ? 'Copy Trading'
                                : 'Account balance'}
                            </div>
                            <div className="text-[11.5px] text-slate-500 font-mono">
                              {transferDirection === 'wallet-to-copy' ? 'CT-930774' : 'Wallet'}
                            </div>
                          </div>
                        </div>
                        {!(transferDirection === 'copy-to-wallet' && walletState.walletBalance <= 0) && (
                          <div className="text-right shrink-0">
                            <div className="text-[10.5px] text-slate-400">Balance</div>
                            <div className="text-[13px] font-bold tabular-nums text-[#091124]">
                              {transferDirection === 'wallet-to-copy'
                                ? formattedCopy
                                : formattedWallet}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Amount Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="transfer-amount"
                          className="text-[12.5px] font-semibold text-[#091124]"
                        >
                          Amount ({currency})
                        </label>
                        <span className="text-[11.5px] text-slate-500 tabular-nums">
                          Max: {formatMoney(symbol, sourceBalance)}
                        </span>
                      </div>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-[15px] font-bold text-slate-400 pointer-events-none">
                          {symbol}
                        </span>
                        <input
                          id="transfer-amount"
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={transferAmountInput}
                          onChange={(e) => {
                            setTransferAmountInput(e.target.value);
                            setTransferError('');
                          }}
                          className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#1a65ff] focus:ring-2 focus:ring-[#1a65ff]/15 outline-none text-[16px] font-bold tabular-nums text-[#091124] transition-all"
                        />
                      </div>

                      {/* Quick Select Percentage Chips */}
                      <div className="mt-2 grid grid-cols-4 gap-1.5">
                        {[
                          { label: '25%', pct: 0.25 },
                          { label: '50%', pct: 0.5 },
                          { label: '75%', pct: 0.75 },
                          { label: 'MAX', pct: 1 },
                        ].map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => handleSelectTransferPercent(opt.pct)}
                            className="py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#eef4ff] hover:border-[#1a65ff]/40 hover:text-[#1a65ff] text-[11.5px] font-semibold text-slate-600 transition-colors"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {transferError && (
                        <p className="mt-2 text-[12px] font-medium text-rose-600">
                          {transferError}
                        </p>
                      )}
                    </div>

                    {/* Transfer Summary */}
                    <div className="rounded-xl bg-[#f4f6fa] px-3.5 py-2.5 space-y-1.5 text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Transfer fee</span>
                        <span className="font-semibold text-emerald-600">
                          {formatMoney(symbol, 0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Processing time</span>
                        <span className="font-semibold text-[#091124]">Instant</span>
                      </div>
                      {isValidTransferAmount && (
                        <div className="pt-1.5 mt-1 border-t border-slate-200/80 flex items-center justify-between">
                          <span className="text-slate-500">
                            {transferDirection === 'wallet-to-copy'
                              ? 'New CT-930774 balance'
                              : 'New Wallet balance'}
                          </span>
                          <span className="font-bold tabular-nums text-[#091124]">
                            {formatMoney(
                              symbol,
                              roundMoney(
                                (transferDirection === 'wallet-to-copy'
                                  ? walletState.copyBalance
                                  : walletState.walletBalance) + parsedTransferAmount
                              )
                            )}
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={!isValidTransferAmount}
                      className="w-full py-3 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] disabled:opacity-45 disabled:hover:bg-[#1a65ff] text-white text-[14px] font-semibold transition-all shadow-[0_6px_16px_rgba(26,101,255,0.2)]"
                    >
                      {isValidTransferAmount
                        ? `Transfer ${formatMoney(symbol, roundMoney(parsedTransferAmount))}`
                        : 'Confirm transfer'}
                    </button>
                  </form>
                )
              )}
              {dialog.type === 'verification' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold text-[13px]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verified · Approved</span>
                  </div>
                  <p className="text-[14.5px] font-semibold text-[#091124]">
                    Your account has been successfully verified.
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
