import { useState, useRef, useEffect } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Download,
  Handshake,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Plus,
  Shield,
  Sun,
  TrendingUp,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { AvoLogo } from './AvoLogo';
import { LANGUAGES } from '../data/marketsData';
import { useAuth } from './AuthContext';
import {
  BEP20_ADDRESS_REGEX,
  DEPOSIT_ADDRESS,
  INITIAL_WALLET_BALANCE,
  PRIMARY_INITIAL_WALLET_STATE,
  SECONDARY_APPROVED_DEPOSIT_ID,
  THIRD_APPROVED_DEPOSIT_ID,
  THIRD_DEPOSIT_APPROVAL_CUTOFF_ISO,
  applyApprovedDepositOnce,
  approvePendingDepositsBeforeCutoff,
  formatCountdown,
  formatMoney,
  getDailyCycleStatus,
  getWalletStorageKey,
  loadWalletState,
  roundMoney,
  settlePendingCopyProfits,
  type DepositNetwork,
  type DepositRecord,
  type StoredWalletState,
  type TransferDirection,
  type TransferRecord,
  type WithdrawalRecord,
} from '../data/walletEngine';
import { SmartBotView } from './SmartBotView';
import { IbNetworkView } from './IbNetworkView';
import { InstallAppBanner, InstallGuideModal } from './InstallAppBanner';
import type { PWAInstallState } from '../hooks/usePWAInstall';

interface SyncTxPayload {
  id: string;
  kind: 'deposit' | 'withdrawal' | 'transfer' | 'profit';
  amount: number;
  network?: string;
  address?: string;
  status?: string;
  direction?: string;
  cycleDate?: string;
  dayLabel?: string;
  ratePct?: number;
  baseBalance?: number;
  newBalance?: number;
  createdAt: string;
}

interface DashboardProps {
  language: string;
  onChangeLanguage: (code: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  pwaInstall: PWAInstallState;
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
  | { type: 'deposit' | 'withdraw' | 'transfer' | 'funds' | 'verification' | 'twofa' | 'privacy' | 'news'; newsId?: string };

type ActiveTab = 'home' | 'copy' | 'ib';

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
  theme,
  onToggleTheme,
  pwaInstall,
  onOpenProfile,
  onTriggerOpenAccountError,
}: DashboardProps) {
  const isDay = theme === 'light';
  const { user, token, logout } = useAuth();
  const [installDismissed, setInstallDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('avo_install_banner_dismissed_v1') === '1';
    } catch {
      return false;
    }
  });
  const [installGuideOpen, setInstallGuideOpen] = useState(false);

  const handleDismissInstallBanner = () => {
    setInstallDismissed(true);
    try {
      window.sessionStorage.setItem('avo_install_banner_dismissed_v1', '1');
    } catch {
      // Ignore storage errors in private mode.
    }
  };

  const handleInstallAppClick = async () => {
    setMenuOpen(false);
    if (pwaInstall.isInstallable) {
      const outcome = await pwaInstall.install();
      if (outcome === 'unavailable') {
        setInstallGuideOpen(true);
      }
      return;
    }
    setInstallGuideOpen(true);
  };
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [currency, setCurrency] = useState<'EUR' | 'USD'>('USD');
  const [langOpen, setLangOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newsIdx, setNewsIdx] = useState(0);
  const [showVerification, setShowVerification] = useState(true);
  const [showTwoFa, setShowTwoFa] = useState(true);
  const [showSmartBot, setShowSmartBot] = useState(true);
  const [smartBotConsent, setSmartBotConsent] = useState(false);
  const [dialog, setDialog] = useState<ActionDialog>(null);
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);

  const isPrimaryAccount = !user?.id || user.id === 'admin-primary';
  const walletStorageKey = getWalletStorageKey(user?.id);
  const defaultWalletBalance = isPrimaryAccount ? INITIAL_WALLET_BALANCE : 0;
  const [walletState, setWalletState] = useState<StoredWalletState>(() => {
    const loaded = loadWalletState(
      walletStorageKey,
      defaultWalletBalance,
      isPrimaryAccount ? PRIMARY_INITIAL_WALLET_STATE : undefined
    );
    if (user?.id === 'member-secondary') {
      return applyApprovedDepositOnce(loaded, SECONDARY_APPROVED_DEPOSIT_ID, 100);
    }
    if (user?.id === 'member-third') {
      const approvedExisting = approvePendingDepositsBeforeCutoff(
        loaded,
        THIRD_DEPOSIT_APPROVAL_CUTOFF_ISO
      );
      return applyApprovedDepositOnce(
        approvedExisting,
        THIRD_APPROVED_DEPOSIT_ID,
        200,
        '2026-12-31T19:40:00.000Z'
      );
    }
    return loaded;
  });
  const [greeting, setGreeting] = useState<string>(() => getGreetingByTime());
  const [now, setNow] = useState(() => new Date());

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
  const transferLockRef = useRef(false);
  const supabaseReadyRef = useRef(false);
  const walletStateRef = useRef(walletState);
  const accountId = user?.id || 'admin-primary';

  useEffect(() => {
    walletStateRef.current = walletState;
  }, [walletState]);

  const buildAuthHeaders = (json = false): Record<string, string> => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'AVO-Client',
    };
    if (json) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const withLiveSyncMarker = (state: StoredWalletState): StoredWalletState => {
    const existing = Array.isArray(state.appliedApprovals) ? state.appliedApprovals : [];
    if (existing.includes('LIVE_SYNC_V1')) return state;
    return {
      ...state,
      appliedApprovals: [...existing, 'LIVE_SYNC_V1'],
    };
  };

  const buildTxPayloadsFromState = (cur: StoredWalletState): SyncTxPayload[] => [
    ...cur.deposits.slice(0, 15).map((d) => ({
      id: d.id,
      kind: 'deposit' as const,
      amount: d.amount,
      network: d.network,
      address: d.address,
      status: d.status,
      createdAt: d.createdAt,
    })),
    ...cur.withdrawals.slice(0, 15).map((w) => ({
      id: w.id,
      kind: 'withdrawal' as const,
      amount: w.amount,
      network: w.network,
      address: w.address,
      status: 'Pending',
      createdAt: w.createdAt,
    })),
    ...cur.transfers.slice(0, 15).map((t) => ({
      id: t.id,
      kind: 'transfer' as const,
      amount: t.amount,
      direction: t.direction,
      status: 'Completed',
      createdAt: t.createdAt,
    })),
    ...cur.copySubscription.history.slice(0, 15).map((p) => ({
      id: p.id,
      kind: 'profit' as const,
      amount: p.profit,
      status: 'Compounded',
      cycleDate: p.cycleDate,
      dayLabel: p.dayLabel,
      ratePct: p.ratePct,
      baseBalance: p.baseBalance,
      newBalance: p.newBalance,
      createdAt: p.createdAt,
    })),
  ];

  const shouldPreferLocalOverSeed = (
    local: StoredWalletState,
    remote: StoredWalletState
  ): boolean => {
    const remoteApprovals = Array.isArray(remote.appliedApprovals) ? remote.appliedApprovals : [];
    if (remoteApprovals.includes('LIVE_SYNC_V1')) return false;

    const localTotal = roundMoney(local.walletBalance + local.copyBalance);
    const remoteTotal = roundMoney(remote.walletBalance + remote.copyBalance);

    if (localTotal > remoteTotal) return true;
    if (local.copyBalance > remote.copyBalance) return true;
    if (local.copySubscription.active && !remote.copySubscription.active) return true;
    if (local.copySubscription.history.length > remote.copySubscription.history.length) return true;
    if (local.deposits.length > remote.deposits.length) return true;
    if (local.withdrawals.length > remote.withdrawals.length) return true;
    return false;
  };

  const syncMutationToSupabase = (
    nextState: StoredWalletState,
    transactions: SyncTxPayload[] = []
  ) => {
    if (!supabaseReadyRef.current) return;
    const markedState = withLiveSyncMarker(nextState);
    if (markedState !== nextState) {
      walletStateRef.current = markedState;
    }
    void fetch('/api/wallet/mutate', {
      method: 'POST',
      credentials: 'include',
      headers: buildAuthHeaders(true),
      body: JSON.stringify({ state: markedState, transactions }),
    }).catch(() => {});
  };

  // Automatic Supabase sync (runs transparently via existing session cookie when SUPABASE_URL is set).
  useEffect(() => {
    let active = true;

    const loadFromSupabase = async (initial = false) => {
      try {
        const res = await fetch('/api/wallet/state', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
          headers: buildAuthHeaders(false),
        });
        if (!active || !res.ok) return;
        const data = (await res.json().catch(() => ({}))) as {
          configured?: boolean;
          state?: StoredWalletState | null;
        };
        if (!active || !data.configured) {
          supabaseReadyRef.current = false;
          return;
        }
        supabaseReadyRef.current = true;
        const cur = walletStateRef.current;
        if (!data.state) {
          if (initial) {
            const migrated = withLiveSyncMarker(settlePendingCopyProfits(cur, new Date()).state);
            walletStateRef.current = migrated;
            setWalletState(migrated);
            syncMutationToSupabase(migrated, buildTxPayloadsFromState(migrated));
          }
          return;
        }

        // First-time safe migration: never let an untouched SQL seed overwrite a phone that already traded live.
        if (shouldPreferLocalOverSeed(cur, data.state)) {
          const settledLocal = settlePendingCopyProfits(cur, new Date());
          const migrated = withLiveSyncMarker(settledLocal.state);
          walletStateRef.current = migrated;
          setWalletState(migrated);
          syncMutationToSupabase(migrated, buildTxPayloadsFromState(migrated));
          return;
        }

        const settled = settlePendingCopyProfits(data.state, new Date());
        walletStateRef.current = settled.state;
        setWalletState(settled.state);

        if (settled.newlySettledCount > 0) {
          const newProfits: SyncTxPayload[] = settled.state.copySubscription.history
            .slice(0, settled.newlySettledCount)
            .map((p) => ({
              id: p.id,
              kind: 'profit',
              amount: p.profit,
              status: 'Compounded',
              cycleDate: p.cycleDate,
              dayLabel: p.dayLabel,
              ratePct: p.ratePct,
              baseBalance: p.baseBalance,
              newBalance: p.newBalance,
              createdAt: p.createdAt,
            }));
          syncMutationToSupabase(settled.state, newProfits);
        }
      } catch {
        // Keep working smoothly from local fallback if network is briefly unavailable.
      }
    };

    void loadFromSupabase(true);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && supabaseReadyRef.current) {
        void loadFromSupabase(false);
      }
    };
    const syncTimer = window.setInterval(() => {
      if (supabaseReadyRef.current && document.visibilityState === 'visible') {
        void loadFromSupabase(false);
      }
    }, 15_000);

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      active = false;
      window.clearInterval(syncTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId, token]);

  // Greeting refresh + 1-second clock tick + automatic daily SmartBot profit settlement
  useEffect(() => {
    const updateGreeting = () => setGreeting(getGreetingByTime());
    updateGreeting();
    const clockTimer = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      setGreeting(getGreetingByTime(current));
    }, 1000);
    const settleTimer = window.setInterval(() => {
      const res = settlePendingCopyProfits(walletStateRef.current, new Date());
      if (res.newlySettledCount > 0) {
        walletStateRef.current = res.state;
        setWalletState(res.state);
        const newProfits: SyncTxPayload[] = res.state.copySubscription.history
          .slice(0, res.newlySettledCount)
          .map((p) => ({
            id: p.id,
            kind: 'profit',
            amount: p.profit,
            status: 'Compounded',
            cycleDate: p.cycleDate,
            dayLabel: p.dayLabel,
            ratePct: p.ratePct,
            baseBalance: p.baseBalance,
            newBalance: p.newBalance,
            createdAt: p.createdAt,
          }));
        syncMutationToSupabase(res.state, newProfits);
      }
    }, 30_000);
    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(settleTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(walletStorageKey, JSON.stringify(walletState));
    } catch {
      // Ignore storage write errors.
    }
  }, [walletState, walletStorageKey]);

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
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean);
  const avatarInitials =
    nameParts.length >= 2
      ? `${nameParts[0][0] || ''}${nameParts[1][0] || ''}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase() || 'AB';
  const symbol = currency === 'EUR' ? '€' : '$';
  const totalBalance = roundMoney(walletState.walletBalance + walletState.copyBalance);
  const formattedTotal = formatMoney(symbol, totalBalance);
  const formattedWallet = formatMoney(symbol, walletState.walletBalance);
  const formattedCopy = formatMoney(symbol, walletState.copyBalance);
  const sub = walletState.copySubscription;
  const cycle = getDailyCycleStatus(now, sub.history.length === 0);
  const pnlPct =
    walletState.copyBalance > sub.totalProfitEarned && sub.totalProfitEarned > 0
      ? (sub.totalProfitEarned / (walletState.copyBalance - sub.totalProfitEarned)) * 100
      : 0;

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

  const parsedWithdrawAmount = Number(withdrawAmountInput);
  const trimmedWithdrawAddress = withdrawAddress.trim();
  const isValidWithdrawForm =
    Boolean(withdrawNetwork) &&
    BEP20_ADDRESS_REGEX.test(trimmedWithdrawAddress) &&
    withdrawAmountInput.trim() !== '' &&
    Number.isFinite(parsedWithdrawAmount) &&
    parsedWithdrawAmount > 0 &&
    roundMoney(parsedWithdrawAmount) <= roundMoney(walletState.walletBalance);

  const openCopyTab = () => {
    setActiveTab('copy');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openIbTab = () => {
    if (!isPrimaryAccount) {
      setMenuOpen(false);
      onTriggerOpenAccountError();
      return;
    }
    setActiveTab('ib');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHomeAndScroll = (sectionId?: string) => {
    setActiveTab('home');
    setMenuOpen(false);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openDepositDialog = () => {
    setDepositNetwork(null);
    setDepositAmountInput('');
    setDepositError('');
    setDepositCopied(false);
    setDepositSuccess(null);
    setDialog({ type: 'deposit' });
  };

  const openWithdrawDialog = () => {
    setWithdrawNetwork(null);
    setWithdrawAddress('');
    setWithdrawAmountInput('');
    setWithdrawError('');
    setWithdrawSuccess(null);
    setDialog({ type: 'withdraw' });
  };

  const openTransferDialog = (preferredDirection?: TransferDirection) => {
    transferLockRef.current = false;
    setTransferDirection(
      preferredDirection ??
        (walletState.walletBalance <= 0 && walletState.copyBalance > 0
          ? 'copy-to-wallet'
          : 'wallet-to-copy')
    );
    setTransferAmountInput('');
    setTransferError('');
    setTransferSuccess(null);
    setDialog({ type: 'transfer' });
  };

  const handleStartSmartBotCopy = () => {
    const prev = walletStateRef.current;
    const currentCycle = getDailyCycleStatus(new Date(), prev.copySubscription.history.length === 0);
    if (!currentCycle.canOpenTrade) {
      return;
    }
    if (prev.copyBalance <= 0) {
      openTransferDialog();
      return;
    }
    const nextState: StoredWalletState = {
      ...prev,
      copySubscription: {
        ...prev.copySubscription,
        active: true,
        strategyName: 'Premium Strategy',
        startedAt: new Date().toISOString(),
      },
    };
    walletStateRef.current = nextState;
    setWalletState(nextState);
    syncMutationToSupabase(nextState);
  };

  const handleStopSmartBotCopy = () => {
    const prev = walletStateRef.current;
    const currentCycle = getDailyCycleStatus(
      new Date(),
      prev.copySubscription.history.length === 0
    );
    if (prev.copySubscription.active && currentCycle.phase === 'running') {
      return;
    }
    const nextState: StoredWalletState = {
      ...prev,
      copySubscription: {
        ...prev.copySubscription,
        active: false,
      },
    };
    walletStateRef.current = nextState;
    setWalletState(nextState);
    syncMutationToSupabase(nextState);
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
    const prev = walletStateRef.current;
    const nextState: StoredWalletState = {
      ...prev,
      deposits: [record, ...prev.deposits].slice(0, 20),
    };
    walletStateRef.current = nextState;
    setWalletState(nextState);
    syncMutationToSupabase(nextState, [
      {
        id: record.id,
        kind: 'deposit',
        amount: record.amount,
        network: record.network,
        address: record.address,
        status: record.status,
        createdAt: record.createdAt,
      },
    ]);
    setDepositError('');
    setDepositAmountInput('');
    setDepositSuccess(record);
  };

  const handleSelectWithdrawPercent = (pct: number) => {
    if (walletState.walletBalance <= 0) {
      setWithdrawAmountInput('0.00');
      setWithdrawError('No available balance in your Wallet.');
      return;
    }
    setWithdrawAmountInput(roundMoney(walletState.walletBalance * pct).toFixed(2));
    setWithdrawError('');
  };

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (walletState.walletBalance <= 0) {
      setWithdrawError(
        walletState.copyBalance > 0
          ? 'Please transfer funds from Copy Trading to your Main Wallet before withdrawing.'
          : 'No available balance in your Main Wallet.'
      );
      return;
    }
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

    const prev = walletStateRef.current;
    const nextState: StoredWalletState = {
      ...prev,
      walletBalance: roundMoney(prev.walletBalance - amount),
      withdrawals: [record, ...prev.withdrawals].slice(0, 20),
    };
    walletStateRef.current = nextState;
    setWalletState(nextState);
    syncMutationToSupabase(nextState, [
      {
        id: record.id,
        kind: 'withdrawal',
        amount: record.amount,
        network: record.network,
        address: record.address,
        status: 'Pending',
        createdAt: record.createdAt,
      },
    ]);
    setWithdrawError('');
    setWithdrawAddress('');
    setWithdrawAmountInput('');
    setWithdrawSuccess(record);
  };

  const handleSwapTransferDirection = () => {
    transferLockRef.current = false;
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
    setTransferAmountInput(roundMoney(sourceBalance * pct).toFixed(2));
    setTransferError('');
  };

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferLockRef.current) return;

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

    transferLockRef.current = true;
    const direction = transferDirection;
    const record: TransferRecord = {
      id: `TRF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      direction,
      amount,
      createdAt: new Date().toISOString(),
    };

    const prev = walletStateRef.current;
    const available =
      direction === 'wallet-to-copy' ? prev.walletBalance : prev.copyBalance;
    if (amount > roundMoney(available)) {
      transferLockRef.current = false;
      setTransferError(
        `Insufficient balance. Available: ${formatMoney(symbol, available)}.`
      );
      return;
    }
    const nextWallet =
      direction === 'wallet-to-copy'
        ? roundMoney(prev.walletBalance - amount)
        : roundMoney(prev.walletBalance + amount);
    const nextCopy =
      direction === 'wallet-to-copy'
        ? roundMoney(prev.copyBalance + amount)
        : roundMoney(prev.copyBalance - amount);
    const nextState: StoredWalletState = {
      ...prev,
      walletBalance: nextWallet,
      copyBalance: nextCopy,
      transfers: [record, ...prev.transfers].slice(0, 20),
    };
    walletStateRef.current = nextState;
    setWalletState(nextState);
    syncMutationToSupabase(nextState, [
      {
        id: record.id,
        kind: 'transfer',
        amount: record.amount,
        direction: record.direction,
        status: 'Completed',
        createdAt: record.createdAt,
      },
    ]);
    setTransferError('');
    setTransferAmountInput('');
    setTransferSuccess({ amount, direction });
  };

  const recentActivity = [
    ...sub.history.map((p) => ({
      kind: 'profit' as const,
      id: p.id,
      amount: p.profit,
      createdAt: p.createdAt,
      cycleDate: p.cycleDate,
      ratePct: p.ratePct,
    })),
    ...walletState.deposits.map((d) => ({
      kind: 'deposit' as const,
      id: d.id,
      amount: d.amount,
      createdAt: d.createdAt,
      network: d.network,
      address: d.address,
      status: d.status,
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

  const handleNewsScroll = () => {
    const el = newsRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / Math.max(el.clientWidth * 0.78, 1));
    setNewsIdx(Math.min(Math.max(idx, 0), NEWS_ITEMS.length - 1));
  };

  const activeNews =
    dialog?.type === 'news'
      ? NEWS_ITEMS.find((n) => n.id === dialog.newsId) ?? NEWS_ITEMS[0]
      : null;

  return (
    <div
      className={`min-h-screen bg-[#060e26] text-white flex flex-col transition-colors duration-200 ${
        isDay ? 'avo-day' : ''
      }`}
    >
      {/* Deep Navy Top Bar (or clean light bar in Day Mode) */}
      <header className="sticky top-0 z-40 w-full bg-[#07112c]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => openHomeAndScroll()}
            className="shrink-0"
            aria-label="Go to Dashboard home"
          >
            <AvoLogo inverted={!isDay} />
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language switcher */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => {
                  setLangOpen((p) => !p);
                  setBellOpen(false);
                }}
                className="h-9 px-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white hover:bg-white/10 rounded-lg transition-colors"
                aria-expanded={langOpen}
              >
                <FlagCircle code={language} />
                <span>{language}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-[#8ea2c7] transition-transform ${langOpen ? 'rotate-180' : ''}`} />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-[#111e42] border border-[#24396b] shadow-xl py-1.5 z-50">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        onChangeLanguage(item.code);
                        setLangOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-[13px] font-medium flex items-center gap-2 hover:bg-white/5 ${
                        language === item.code ? 'text-[#22c997] bg-white/[0.04]' : 'text-slate-200'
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
                className="w-9 h-9 rounded-full hover:bg-white/10 inline-flex items-center justify-center text-white transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-2xl bg-[#111e42] border border-[#24396b] shadow-2xl p-4 z-50">
                  <div className="text-[13px] font-bold text-white">Notifications</div>
                  <p className="mt-1.5 text-[12.5px] text-[#8ea2c7]">
                    {sub.active && cycle.phase === 'running'
                      ? `SmartBot Premium Strategy is live. ${cycle.targetLabel} ${formatCountdown(cycle.remainingMs)}.`
                      : `Welcome back, ${displayName}. Your account dashboard is ready.`}
                  </p>
                </div>
              )}
            </div>

            {/* Day / Dark mode toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDay ? 'Switch to dark mode' : 'Switch to day mode'}
              title={isDay ? 'Switch to dark mode' : 'Switch to day mode'}
              className="w-9 h-9 rounded-full hover:bg-white/10 inline-flex items-center justify-center text-white transition-colors shrink-0"
            >
              {isDay ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            </button>

            {/* White Avatar button */}
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Account profile"
              className={`w-9 h-9 rounded-full text-[12px] font-extrabold inline-flex items-center justify-center tracking-wide transition-colors shrink-0 ${
                isDay
                  ? 'bg-[#091124] hover:bg-[#1a294d] text-white border border-slate-200'
                  : 'bg-white hover:bg-slate-100 text-[#07112c]'
              }`}
            >
              {avatarInitials}
            </button>

            {/* Menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-white transition-colors shrink-0"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Slide-down Dashboard Navigation Menu */}
        {menuOpen && (
          <div className="border-t border-white/[0.08] bg-[#0a1533] shadow-2xl">
            <nav className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-1 text-[14.5px] font-semibold">
              <button
                type="button"
                onClick={() => openHomeAndScroll()}
                className="px-3 py-2.5 rounded-xl hover:bg-white/5 text-left text-white"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => openHomeAndScroll('dash-accounts')}
                className="px-3 py-2.5 rounded-xl hover:bg-white/5 text-left text-white"
              >
                Accounts
              </button>
              <button
                type="button"
                onClick={openCopyTab}
                className="px-3 py-2.5 rounded-xl hover:bg-white/5 text-left text-[#22c997]"
              >
                Copy Trading · SmartBot
              </button>
              {isPrimaryAccount && (
                <button
                  type="button"
                  onClick={openIbTab}
                  className="px-3 py-2.5 rounded-xl hover:bg-white/5 text-left text-[#4da3ff]"
                >
                  IB Partner Network
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfile();
                }}
                className="px-3 py-2.5 rounded-xl hover:bg-white/5 text-left text-white"
              >
                Profile ({displayName})
              </button>
              {!pwaInstall.isInstalled && (
                <button
                  type="button"
                  onClick={() => void handleInstallAppClick()}
                  className="px-3 py-2.5 rounded-xl hover:bg-white/5 text-left text-[#4da3ff] inline-flex items-center gap-2.5"
                >
                  <img
                    src="/icons/icon-192.png"
                    alt=""
                    className="w-5 h-5 rounded-md object-cover border border-white/15"
                  />
                  <span>Install App</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void logout();
                }}
                className="mt-1 px-3 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-left text-rose-300 inline-flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 pb-28 space-y-5">
        {activeTab === 'copy' ? (
          <SmartBotView
            symbol={symbol}
            copyBalance={walletState.copyBalance}
            walletBalance={walletState.walletBalance}
            subscription={sub}
            onStartCopy={handleStartSmartBotCopy}
            onStopCopy={handleStopSmartBotCopy}
            onOpenTransfer={() => openTransferDialog()}
          />
        ) : activeTab === 'ib' && isPrimaryAccount ? (
          <IbNetworkView
            symbol={symbol}
            uplineName={displayName}
            uplineEmail={user?.email || 'noobyt84381@gmail.com'}
          />
        ) : (
          <>
            {/* Greeting Title */}
            <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-white">
              {greeting}, {displayName}
            </h1>

            {/* Post-login Install App Prompt (with AVO Markets Logo) */}
            <InstallAppBanner
              pwa={pwaInstall}
              isDay={isDay}
              dismissed={installDismissed}
              onDismiss={handleDismissInstallBanner}
              onInstallClick={() => void handleInstallAppClick()}
            />

            {/* Total Value Card */}
            <section
              id="dash-balance"
              className="rounded-[20px] bg-[#111e42] border border-[#203363] shadow-[0_12px_32px_rgba(2,7,22,0.4)] p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[13px] font-medium text-[#8ea2c7]">Total value</div>
                  <div className="mt-1 text-[34px] sm:text-[38px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-white">
                    {formattedTotal}
                  </div>
                  {walletState.walletBalance <= 0 && walletState.copyBalance > 0 ? (
                    <>
                      <div className="mt-3 text-[12px] text-[#8ea2c7]">Copy Trading (CT-930774)</div>
                      <div className="text-[14px] font-bold tabular-nums text-white">
                        {formattedCopy}
                      </div>
                    </>
                  ) : walletState.walletBalance > 0 && walletState.copyBalance > 0 ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                      <div>
                        <div className="text-[11.5px] text-[#8ea2c7]">Available (Wallet)</div>
                        <div className="text-[14px] font-bold tabular-nums text-white">
                          {formattedWallet}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11.5px] text-[#8ea2c7]">Copy Trading (CT-930774)</div>
                        <div className="text-[14px] font-bold tabular-nums text-[#22c997]">
                          {formattedCopy}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="mt-3 text-[12px] text-[#8ea2c7]">Available</div>
                      <div className="text-[14px] font-bold tabular-nums text-white">
                        {formattedWallet}
                      </div>
                    </>
                  )}
                </div>

                {/* EUR / USD Segmented Switch */}
                <div className="inline-flex items-center p-1 rounded-xl bg-[#0a1533] border border-[#1b2e5b] shrink-0">
                  {(['EUR', 'USD'] as const).map((curr) => {
                    const active = currency === curr;
                    return (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => setCurrency(curr)}
                        className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-all ${
                          active
                            ? 'bg-[#1d6dff] text-white shadow-sm'
                            : 'text-[#8ea2c7] hover:text-white'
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
                  className="w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] active:scale-[0.99] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-[0_8px_20px_rgba(29,109,255,0.3)]"
                >
                  <Download className="w-4 h-4" />
                  <span>Deposit</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={openWithdrawDialog}
                    className="py-2.5 rounded-xl bg-[#0a1533] hover:bg-[#162752] border border-[#1e315c] text-white text-[13.5px] font-semibold transition-colors"
                  >
                    Withdraw
                  </button>
                  <button
                    type="button"
                    onClick={() => openTransferDialog()}
                    className="py-2.5 rounded-xl bg-[#0a1533] hover:bg-[#162752] border border-[#1e315c] text-white text-[13.5px] font-semibold transition-colors"
                  >
                    Transfer
                  </button>
                </div>

                <a
                  href="#dash-accounts"
                  className="w-full py-2.5 rounded-xl bg-[#0a1533] hover:bg-[#162752] border border-[#1e315c] text-white text-[13.5px] font-semibold inline-flex items-center justify-center transition-colors"
                >
                  Accounts
                </a>
              </div>

              <div className="mt-3 text-[12px] text-[#7085ad]">Updated now</div>
            </section>

            {/* News Section */}
            <section>
              <h2 className="text-[16.5px] font-bold text-white mb-3">News</h2>

              <div
                ref={newsRef}
                onScroll={handleNewsScroll}
                className="flex md:grid md:grid-cols-2 gap-3.5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-1"
              >
                {NEWS_ITEMS.map((item) => (
                  <article
                    key={item.id}
                    className="snap-start shrink-0 w-[86%] sm:w-[78%] md:w-auto rounded-[18px] bg-[#111e42] border border-[#203363] overflow-hidden flex flex-col"
                  >
                    {item.variant === 'payments' ? (
                      <div className="relative h-[132px] bg-gradient-to-br from-[#06246f] via-[#0f58dc] to-[#0a2f82] text-white p-4 overflow-hidden flex flex-col justify-between">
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
                      <div className="relative h-[132px] bg-gradient-to-br from-[#051d52] via-[#0d63e5] to-[#0997e6] text-white p-4 overflow-hidden flex flex-col justify-between">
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
                        <h3 className="text-[14.5px] font-bold text-white leading-snug line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[#8ea2c7] line-clamp-3">
                          {item.excerpt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDialog({ type: 'news', newsId: item.id })}
                        className="mt-3 text-left text-[12.5px] font-semibold text-white underline underline-offset-2 hover:text-[#22c997] transition-colors w-fit"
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
                      idx === newsIdx ? 'w-5 bg-[#1d6dff]' : 'w-1.5 bg-[#2a3f6e]'
                    }`}
                  />
                ))}
              </div>
            </section>

            {/* Verification status card */}
            {showVerification && (
              <section className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15.5px] font-bold text-white">
                      Verification status
                    </h2>
                    <p className="text-[12.5px] text-[#22c997] font-semibold mt-0.5">
                      Your level: Verified
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVerification(false)}
                    aria-label="Dismiss verification card"
                    className="p-1 text-[#8ea2c7] hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 rounded-xl bg-[#0b2a29] border border-[#22c997]/35 px-3.5 py-3 flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-[#7ae7c4]">
                  <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5 text-[#22c997]" />
                  <span className="font-semibold">
                    Your account has been successfully verified.
                  </span>
                </div>

                <div className="mt-4 text-[13px] font-semibold text-white">
                  Account level: Verified
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2 text-[12px] font-medium">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0a1533] border border-[#1b2e5b] text-slate-200">
                    <Check className="w-3.5 h-3.5 text-[#22c997]" />
                    Copy Trading
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0a1533] border border-[#1b2e5b] text-slate-200">
                    <Check className="w-3.5 h-3.5 text-[#22c997]" />
                    Crypto Deposits
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0a1533] border border-[#1b2e5b] text-slate-200">
                    <Check className="w-3.5 h-3.5 text-[#22c997]" />
                    Crypto Withdrawals
                  </span>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#1e315c] flex items-center justify-between gap-3 text-[13px]">
                  <span className="inline-flex items-center gap-2 font-medium text-white min-w-0 truncate">
                    <CheckCircle2 className="w-4 h-4 text-[#22c997] shrink-0" />
                    <span className="truncate">Identity verification (ID document + selfie)</span>
                  </span>
                  <span className="text-[12px] font-semibold text-[#22c997] shrink-0">
                    Approved
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDialog({ type: 'verification' })}
                  className="mt-4 w-full py-2.5 rounded-xl border border-[#22c997]/35 bg-[#0b2a29] hover:bg-[#103837] text-[13.5px] font-semibold text-[#22c997] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#22c997]" />
                  <span>Verified</span>
                </button>
              </section>
            )}

            {/* Two-step verification Card */}
            {showTwoFa && (
              <section className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span className="w-9 h-9 rounded-full bg-[#0d2252] text-[#1d6dff] inline-flex items-center justify-center shrink-0">
                    <Shield className="w-4.5 h-4.5" />
                  </span>
                  <div>
                    <h2 className="text-[15.5px] font-bold text-white leading-snug">
                      Protect your account with two-step verification
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-[1.55] text-[#8ea2c7]">
                      Without a second step, your password alone protects your account and
                      withdrawals. It takes about two minutes to set up.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDialog({ type: 'twofa' })}
                  className="mt-4 w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[14px] font-semibold transition-colors"
                >
                  {twoFaEnabled ? 'Manage 2FA' : 'Activate now'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTwoFa(false)}
                  className="mt-2 w-full py-2 text-[13.5px] font-semibold text-[#8ea2c7] hover:text-white transition-colors"
                >
                  Later
                </button>
              </section>
            )}

            {/* Create your SmartBot account Card */}
            {showSmartBot && (
              <section className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-full bg-[#0d2e2d] text-[#22c997] inline-flex items-center justify-center shrink-0">
                      <UserPlus className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h2 className="text-[15.5px] font-bold text-white leading-snug">
                        Create your SmartBot account
                      </h2>
                      <p className="mt-1 text-[13px] leading-[1.5] text-[#8ea2c7]">
                        Trade Mon–Fri from 4:00 PM to 10:00 PM with automatic daily compounding.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSmartBot(false)}
                    aria-label="Dismiss SmartBot card"
                    className="p-1 text-[#8ea2c7] hover:text-white shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <ul className="mt-4 space-y-2.5 text-[13px] text-slate-200 pl-12">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#22c997] shrink-0 mt-0.5" />
                    <span>Opens at 4:00 PM (Mon–Fri) · Closed Saturday &amp; Sunday.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#22c997] shrink-0 mt-0.5" />
                    <span>Profit credited automatically after 6 hours (10:00 PM).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#22c997] shrink-0 mt-0.5" />
                    <span>Auto-compounds your full balance every trading day.</span>
                  </li>
                </ul>

                <label className="mt-5 flex items-start gap-3 text-[12.5px] leading-[1.55] text-[#8ea2c7] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smartBotConsent}
                    onChange={(e) => setSmartBotConsent(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-[#2c4070] bg-[#0a1533] text-[#1d6dff] focus:ring-[#1d6dff]"
                  />
                  <span>
                    I want to activate my SmartBot Copy Trading access. Details are in the{' '}
                    <button
                      type="button"
                      onClick={() => setDialog({ type: 'privacy' })}
                      className="text-[#4da3ff] underline"
                    >
                      AVO Markets Privacy Policy
                    </button>
                    .
                  </span>
                </label>

                <button
                  type="button"
                  onClick={openCopyTab}
                  className="mt-4 w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[14px] font-semibold transition-colors shadow-[0_8px_20px_rgba(29,109,255,0.28)]"
                >
                  {sub.active ? 'Open SmartBot strategies' : 'Create SmartBot account'}
                </button>
              </section>
            )}

            {/* Accounts Card */}
            <section
              id="dash-accounts"
              className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-bold text-white">Accounts</h2>
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="text-[13px] font-semibold text-[#4da3ff] hover:underline inline-flex items-center gap-1"
                >
                  <span>View all</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-4 divide-y divide-[#1e315c]">
                {(walletState.walletBalance > 0 || walletState.copyBalance <= 0) && (
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FlagCircle code="US" size="md" />
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-white">
                          Account balance
                        </div>
                        <div className="text-[12px] text-[#8ea2c7]">Wallet</div>
                      </div>
                    </div>
                    <span className="text-[14.5px] font-bold tabular-nums text-white">
                      {formattedWallet}
                    </span>
                  </div>
                )}

                <div className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FlagCircle code="US" size="md" />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-white">
                        Copy Trading
                      </div>
                      <div className="text-[12px] text-[#8ea2c7] font-mono">CT-930774</div>
                    </div>
                  </div>
                  <span className="text-[14.5px] font-bold tabular-nums text-white">
                    {formattedCopy}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1e315c]">
                <button
                  type="button"
                  onClick={onTriggerOpenAccountError}
                  className="text-[13.5px] font-semibold text-[#4da3ff] hover:underline inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Open account</span>
                </button>
              </div>
            </section>

            {/* My copy trading Card */}
            <section
              id="dash-copy"
              className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-bold text-white">My copy trading</h2>
                <button
                  type="button"
                  onClick={openCopyTab}
                  className="text-[13px] font-semibold text-[#4da3ff] hover:underline inline-flex items-center gap-1"
                >
                  <span>Investor dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-4 rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-4 grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[11.5px] font-medium text-[#8ea2c7]">Equity</div>
                  <div className="mt-1 text-[15px] font-bold tabular-nums text-white">
                    {formattedCopy}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-[#8ea2c7]">PnL</div>
                  <div className="mt-1 text-[15px] font-bold tabular-nums text-[#22c997] leading-tight">
                    +{formatMoney(symbol, sub.totalProfitEarned)}
                    <div className="text-[12px] font-semibold text-[#8ea2c7]">
                      (+{pnlPct.toFixed(2)}%)
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-[#8ea2c7]">Free balance</div>
                  <div className="mt-1 text-[15px] font-bold tabular-nums text-white">
                    {formattedCopy}
                  </div>
                </div>
              </div>

              {sub.active ? (
                <button
                  type="button"
                  onClick={openCopyTab}
                  className="mt-3.5 w-full flex items-center justify-between gap-2 text-[12.5px] text-left hover:opacity-90 transition-opacity"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      cycle.phase === 'running' ? 'text-[#22c997]' : 'text-[#4da3ff]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        cycle.phase === 'running'
                          ? 'bg-[#22c997] animate-pulse'
                          : 'bg-[#4da3ff]'
                      }`}
                    />
                    Premium Strategy ·{' '}
                    {cycle.phase === 'running'
                      ? 'Live position'
                      : cycle.phase === 'weekend'
                      ? 'Weekend pause'
                      : `Opens ${cycle.nextSessionLabel}`}
                  </span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {formatCountdown(cycle.remainingMs)}
                  </span>
                </button>
              ) : (
                <p className="mt-3.5 text-[13px] text-[#8ea2c7]">
                  {walletState.copyBalance > 0
                    ? 'Funds are ready in CT-930774. Open SmartBot to start copying.'
                    : 'You are not copying a strategy yet'}
                </p>
              )}
            </section>

            {/* Recent transactions Card */}
            <section
              id="dash-history"
              className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-bold text-white">Recent transactions</h2>
                {recentActivity.length > 0 && (
                  <button
                    type="button"
                    onClick={openDepositDialog}
                    className="text-[12.5px] font-semibold text-[#4da3ff] hover:underline"
                  >
                    New deposit
                  </button>
                )}
              </div>
              {recentActivity.length === 0 ? (
                <p className="mt-2.5 text-[13px] text-[#8ea2c7]">
                  No transactions yet.{' '}
                  <button
                    type="button"
                    onClick={openDepositDialog}
                    className="font-semibold text-[#4da3ff] hover:underline"
                  >
                    Make your first deposit
                  </button>
                </p>
              ) : (
                <div className="mt-3 divide-y divide-[#1e315c]">
                  {recentActivity.slice(0, 8).map((item) => {
                    const txDate = new Date(item.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    if (item.kind === 'profit') {
                      return (
                        <div key={item.id} className="py-3 flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-[#0b2a29] text-[#22c997] inline-flex items-center justify-center shrink-0">
                              <TrendingUp className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-semibold text-white truncate">
                                SmartBot Profit · +{item.ratePct.toFixed(2)}%
                              </div>
                              <div className="text-[11px] sm:text-[11.5px] text-[#8ea2c7] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <span className="font-mono whitespace-nowrap">CT-930774</span>
                                <span aria-hidden="true">·</span>
                                <span className="whitespace-nowrap">{item.cycleDate}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[13.5px] font-bold tabular-nums text-[#22c997] whitespace-nowrap">
                              +{formatMoney(symbol, item.amount)}
                            </div>
                            <div className="text-[11px] font-semibold text-[#22c997]">
                              Compounded
                            </div>
                          </div>
                        </div>
                      );
                    }
                    if (item.kind === 'deposit') {
                      const shortAddr = `${item.address.slice(0, 6)}...${item.address.slice(-4)}`;
                      return (
                        <div key={item.id} className="py-3 flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-[#0d2252] text-[#4da3ff] inline-flex items-center justify-center shrink-0">
                              <Download className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-semibold text-white truncate">
                                Deposit · {item.network}
                              </div>
                              <div className="text-[11px] sm:text-[11.5px] text-[#8ea2c7] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <span className="font-mono whitespace-nowrap">{shortAddr}</span>
                                <span aria-hidden="true">·</span>
                                <span className="whitespace-nowrap">{txDate}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[13.5px] font-bold tabular-nums text-white whitespace-nowrap">
                              {formatMoney(symbol, item.amount)}
                            </div>
                            <div
                              className={`text-[11px] font-semibold ${
                                item.status === 'Approved' ? 'text-[#22c997]' : 'text-amber-400'
                              }`}
                            >
                              {item.status === 'Approved' ? 'Approved' : 'Pending'}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    if (item.kind === 'withdrawal') {
                      const shortAddr = `${item.address.slice(0, 6)}...${item.address.slice(-4)}`;
                      return (
                        <div key={item.id} className="py-3 flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-400 inline-flex items-center justify-center shrink-0">
                              <ArrowUpRight className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-semibold text-white truncate">
                                Withdraw · {item.network}
                              </div>
                              <div className="text-[11px] sm:text-[11.5px] text-[#8ea2c7] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <span className="font-mono whitespace-nowrap">{shortAddr}</span>
                                <span aria-hidden="true">·</span>
                                <span className="whitespace-nowrap">{txDate}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[13.5px] font-bold tabular-nums text-white whitespace-nowrap">
                              -{formatMoney(symbol, item.amount)}
                            </div>
                            <div className="text-[11px] font-semibold text-amber-400">
                              Pending
                            </div>
                          </div>
                        </div>
                      );
                    }
                    const toCopy = item.direction === 'wallet-to-copy';
                    return (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-[#0b2a29] text-[#22c997] inline-flex items-center justify-center shrink-0">
                            <ArrowDownUp className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold text-white truncate">
                              {toCopy ? 'Wallet → Copy Trading' : 'Copy Trading → Wallet'}
                            </div>
                            <div className="text-[11px] sm:text-[11.5px] text-[#8ea2c7] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span className="font-mono whitespace-nowrap">CT-930774</span>
                              <span aria-hidden="true">·</span>
                              <span className="whitespace-nowrap">{txDate}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[13.5px] font-bold tabular-nums text-white whitespace-nowrap">
                            {formatMoney(symbol, item.amount)}
                          </div>
                          <div className="text-[11px] font-semibold text-[#22c997]">
                            Completed
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* Legal & Risk Disclaimer */}
        <footer className="pt-3 pb-4 text-[11.5px] leading-[1.6] text-[#7085ad] space-y-3">
          <p>
            AVO Markets Ltd. (Company No. 2026-00779, registered in Saint Lucia) offers
            exclusively Contracts for Difference (CFDs). We do not offer bonds, securities,
            physical cryptocurrencies or any other financial instruments. All products,
            including Forex, Cryptocurrencies, Indices and Commodities, are traded solely as
            CFDs. Clients do not acquire ownership of any underlying asset.
          </p>
          <p>
            <strong className="font-bold text-slate-200">Risk Warning:</strong> CFDs are
            complex instruments and come with a high risk of losing money rapidly due to
            leverage. You should consider whether you understand how CFDs work and whether
            you can afford to take the high risk of losing your money.
          </p>
        </footer>
      </main>

      {/* Fixed Bottom Navigation Bar matching screenshot */}
      <nav
        aria-label="Dashboard navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#07112c]/95 backdrop-blur-md border-t border-white/[0.08]"
      >
        <div className="max-w-5xl mx-auto px-1 sm:px-4 h-16 grid grid-cols-6 items-center">
          <button
            type="button"
            onClick={() => openHomeAndScroll()}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
              activeTab === 'home' ? 'text-[#4da3ff]' : 'text-[#8ea2c7] hover:text-white'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10.5px] font-medium leading-none">Home</span>
          </button>
          <button
            type="button"
            onClick={() => openHomeAndScroll('dash-accounts')}
            className="flex flex-col items-center justify-center gap-1 py-1 text-[#8ea2c7] hover:text-white transition-colors"
          >
            <Wallet className="w-5 h-5" />
            <span className="text-[10.5px] font-medium leading-none">Accounts</span>
          </button>
          <button
            type="button"
            onClick={() => setDialog({ type: 'funds' })}
            className="flex flex-col items-center justify-center gap-1 py-1 text-[#8ea2c7] hover:text-white transition-colors"
          >
            <Banknote className="w-5 h-5" />
            <span className="text-[10.5px] font-medium leading-none">Funds</span>
          </button>
          <button
            type="button"
            onClick={openCopyTab}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
              activeTab === 'copy' ? 'text-[#4da3ff]' : 'text-[#8ea2c7] hover:text-white'
            }`}
          >
            <Copy className="w-5 h-5" />
            <span className="text-[10.5px] font-medium leading-none">Copy Trading</span>
          </button>
          <button
            type="button"
            onClick={() => openHomeAndScroll('dash-history')}
            className="flex flex-col items-center justify-center gap-1 py-1 text-[#8ea2c7] hover:text-white transition-colors"
          >
            <History className="w-5 h-5" />
            <span className="text-[10.5px] font-medium leading-none">History</span>
          </button>
          <button
            type="button"
            onClick={openIbTab}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
              activeTab === 'ib' ? 'text-[#4da3ff]' : 'text-[#8ea2c7] hover:text-white'
            }`}
          >
            <Handshake className="w-5 h-5" />
            <span className="text-[10.5px] font-medium leading-none">IB</span>
          </button>
        </div>
      </nav>

      {/* Dark Navy Interactive Dialogs */}
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030817]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDialog(null)}
        >
          <div
            className="w-full max-w-md rounded-[22px] bg-[#111e42] border border-[#24396b] shadow-2xl p-6 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[18px] font-extrabold text-white">
                {dialog.type === 'deposit' && 'Deposit funds'}
                {dialog.type === 'withdraw' && 'Withdraw funds'}
                {dialog.type === 'transfer' && 'Internal transfer'}
                {dialog.type === 'funds' && 'Funds'}
                {dialog.type === 'verification' && 'Identity verification'}
                {dialog.type === 'twofa' && 'Two-step verification'}
                {dialog.type === 'privacy' && 'Privacy policy'}
                {dialog.type === 'news' && activeNews?.fullTitle}
              </h3>
              <button
                type="button"
                onClick={() => setDialog(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 inline-flex items-center justify-center text-slate-200 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 text-[13.5px] leading-[1.6] text-[#9eb2d4]">
              {dialog.type === 'funds' && (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={openDepositDialog}
                    className="w-full py-3 px-4 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white font-semibold flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Download className="w-4 h-4" />
                      Deposit (USDT / BNB)
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={openWithdrawDialog}
                    className="w-full py-3 px-4 rounded-xl bg-[#0a1533] hover:bg-[#162752] border border-[#1e315c] text-white font-semibold flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ArrowUpRight className="w-4 h-4" />
                      Withdraw (USDT / BNB)
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openTransferDialog()}
                    className="w-full py-3 px-4 rounded-xl bg-[#0a1533] hover:bg-[#162752] border border-[#1e315c] text-white font-semibold flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ArrowDownUp className="w-4 h-4" />
                      Internal Transfer
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {dialog.type === 'deposit' && (
                depositSuccess ? (
                  <div className="py-2 space-y-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      <span className="w-12 h-12 rounded-full bg-[#0b2a29] border border-[#22c997]/40 text-[#22c997] inline-flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </span>
                      <div className="text-[16px] font-extrabold text-white">
                        Deposit submitted
                      </div>
                      <p className="text-[13px] text-[#8ea2c7]">
                        Your deposit request for{' '}
                        <strong className="text-white tabular-nums">
                          {formatMoney(symbol, depositSuccess.amount)}
                        </strong>{' '}
                        via <strong className="text-white">{depositSuccess.network}</strong>{' '}
                        has been received.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] p-3.5 space-y-2 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Network</span>
                        <span className="font-bold text-white">
                          {depositSuccess.network} (BEP20)
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Amount</span>
                        <span className="font-bold tabular-nums text-white">
                          {formatMoney(symbol, depositSuccess.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Status</span>
                        <span className="font-semibold text-amber-400">
                          Pending confirmation
                        </span>
                      </div>
                      <div className="pt-2 border-t border-[#1b2e5b]">
                        <div className="text-[11px] text-[#8ea2c7] mb-1">Address</div>
                        <div className="font-mono text-[11px] text-white break-all">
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
                      className="w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[13.5px] font-semibold transition-colors"
                    >
                      Make another deposit
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitDeposit} className="space-y-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-white mb-2">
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
                                  ? 'border-[#1d6dff] bg-[#0d2252] ring-2 ring-[#1d6dff]/25'
                                  : 'border-[#1e315c] bg-[#0a1533] hover:border-[#2c4070]'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-full font-extrabold text-[13px] inline-flex items-center justify-center shrink-0 ${
                                  net === 'USDT'
                                    ? 'bg-[#22c997] text-[#06131a]'
                                    : 'bg-amber-400 text-[#07112c]'
                                }`}
                              >
                                {net === 'USDT' ? 'T' : 'B'}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13.5px] font-bold text-white leading-tight">
                                  {net}
                                </div>
                                <div className="text-[11px] text-[#8ea2c7]">BEP20</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {depositNetwork && (
                      <>
                        <div className="rounded-xl border border-[#1b2e5b] bg-[#0a1533] p-3.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-semibold text-white">
                              {depositNetwork} deposit address
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyDepositAddress}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                                depositCopied
                                  ? 'bg-[#0b2a29] text-[#22c997] border border-[#22c997]/40'
                                  : 'bg-[#111e42] text-[#4da3ff] border border-[#24396b] hover:bg-[#192b59]'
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
                          <div className="rounded-lg bg-[#07112c] border border-[#1b2e5b] px-3 py-2 font-mono text-[11.5px] text-white break-all select-all">
                            {DEPOSIT_ADDRESS}
                          </div>
                          <p className="text-[11px] text-[#8ea2c7]">
                            Send only {depositNetwork} (BEP20) to this address.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="deposit-amount"
                            className="block text-[12.5px] font-semibold text-white mb-1.5"
                          >
                            Amount ({currency})
                          </label>
                          <div className="relative flex items-center">
                            <span className="absolute left-3.5 text-[15px] font-bold text-[#8ea2c7] pointer-events-none">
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
                              className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#24396b] bg-[#0a1533] focus:border-[#1d6dff] focus:ring-2 focus:ring-[#1d6dff]/20 outline-none text-[16px] font-bold tabular-nums text-white transition-all"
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
                                className="py-1.5 rounded-lg border border-[#1e315c] bg-[#0a1533] hover:bg-[#192b59] hover:border-[#1d6dff]/50 text-[11.5px] font-semibold text-[#9eb2d4] hover:text-white transition-colors"
                              >
                                {symbol}{amt}
                              </button>
                            ))}
                          </div>

                          {depositError && (
                            <p className="mt-2 text-[12px] font-medium text-rose-400">
                              {depositError}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={!isValidDepositAmount}
                          className="w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] disabled:opacity-45 disabled:hover:bg-[#1d6dff] text-white text-[14px] font-semibold transition-all shadow-[0_8px_20px_rgba(29,109,255,0.28)]"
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
                      <span className="w-12 h-12 rounded-full bg-[#0b2a29] border border-[#22c997]/40 text-[#22c997] inline-flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </span>
                      <div className="text-[16px] font-extrabold text-white">
                        Withdrawal submitted
                      </div>
                      <p className="text-[13px] text-[#8ea2c7]">
                        Your withdrawal request for{' '}
                        <strong className="text-white tabular-nums">
                          {formatMoney(symbol, withdrawSuccess.amount)}
                        </strong>{' '}
                        via <strong className="text-white">{withdrawSuccess.network}</strong>{' '}
                        is being processed.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] p-3.5 space-y-2 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Network</span>
                        <span className="font-bold text-white">
                          {withdrawSuccess.network} (BEP20)
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Amount</span>
                        <span className="font-bold tabular-nums text-white">
                          {formatMoney(symbol, withdrawSuccess.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Remaining Wallet</span>
                        <span className="font-bold tabular-nums text-white">
                          {formattedWallet}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Status</span>
                        <span className="font-semibold text-amber-400">
                          Pending review
                        </span>
                      </div>
                      <div className="pt-2 border-t border-[#1b2e5b]">
                        <div className="text-[11px] text-[#8ea2c7] mb-1">Destination address</div>
                        <div className="font-mono text-[11px] text-white break-all">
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
                      className="w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[13.5px] font-semibold transition-colors"
                    >
                      Make another withdrawal
                    </button>
                  </div>
                ) : walletState.walletBalance <= 0 ? (
                  <div className="py-2 space-y-4">
                    <div className="rounded-xl bg-[#0a1533] border border-amber-400/35 p-4 space-y-2.5 text-center">
                      <span className="w-11 h-11 rounded-full bg-amber-400/15 text-amber-400 inline-flex items-center justify-center mx-auto">
                        <ArrowDownUp className="w-5 h-5" />
                      </span>
                      <div className="text-[15.5px] font-extrabold text-white">
                        {walletState.copyBalance > 0
                          ? 'Transfer to Main Wallet first'
                          : 'No funds in Main Wallet'}
                      </div>
                      <p className="text-[13px] leading-[1.55] text-[#9eb2d4]">
                        {walletState.copyBalance > 0
                          ? `Your balance (${formattedCopy}) is currently in Copy Trading (CT-930774). Withdrawals are only allowed from your Main Wallet — please transfer your funds first.`
                          : `Your Main Wallet balance is ${formattedWallet}. Deposit or transfer funds into your Main Wallet before withdrawing.`}
                      </p>
                    </div>

                    {walletState.copyBalance > 0 ? (
                      <button
                        type="button"
                        onClick={() => openTransferDialog('copy-to-wallet')}
                        className="w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[14px] font-semibold transition-colors shadow-[0_8px_20px_rgba(29,109,255,0.28)]"
                      >
                        Transfer to Main Wallet
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={openDepositDialog}
                        className="w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[14px] font-semibold transition-colors"
                      >
                        Deposit funds
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDialog(null)}
                      className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold transition-colors"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitWithdraw} className="space-y-4">
                    <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] px-3.5 py-2.5 space-y-1.5 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Available (Main Wallet)</span>
                        <span className="font-bold tabular-nums text-white">
                          {formattedWallet}
                        </span>
                      </div>
                      {walletState.copyBalance > 0 && (
                        <div className="pt-1.5 border-t border-[#1b2e5b] flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="text-[#8ea2c7]">
                            In Copy Trading: <strong className="text-slate-200 tabular-nums">{formattedCopy}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => openTransferDialog('copy-to-wallet')}
                            className="font-semibold text-[#4da3ff] hover:underline shrink-0"
                          >
                            Transfer first
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-white mb-2">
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
                                  ? 'border-[#1d6dff] bg-[#0d2252] ring-2 ring-[#1d6dff]/25'
                                  : 'border-[#1e315c] bg-[#0a1533] hover:border-[#2c4070]'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-full font-extrabold text-[13px] inline-flex items-center justify-center shrink-0 ${
                                  net === 'USDT'
                                    ? 'bg-[#22c997] text-[#06131a]'
                                    : 'bg-amber-400 text-[#07112c]'
                                }`}
                              >
                                {net === 'USDT' ? 'T' : 'B'}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13.5px] font-bold text-white leading-tight">
                                  {net}
                                </div>
                                <div className="text-[11px] text-[#8ea2c7]">BEP20</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {withdrawNetwork && (
                      <>
                        <div>
                          <label
                            htmlFor="withdraw-address"
                            className="block text-[12.5px] font-semibold text-white mb-1.5"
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
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#24396b] bg-[#0a1533] focus:border-[#1d6dff] focus:ring-2 focus:ring-[#1d6dff]/20 outline-none text-[13px] font-mono text-white transition-all"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="withdraw-amount"
                              className="text-[12.5px] font-semibold text-white"
                            >
                              Amount ({currency})
                            </label>
                            <span className="text-[11.5px] text-[#8ea2c7] tabular-nums">
                              Max: {formattedWallet}
                            </span>
                          </div>
                          <div className="relative flex items-center">
                            <span className="absolute left-3.5 text-[15px] font-bold text-[#8ea2c7] pointer-events-none">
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
                              className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#24396b] bg-[#0a1533] focus:border-[#1d6dff] focus:ring-2 focus:ring-[#1d6dff]/20 outline-none text-[16px] font-bold tabular-nums text-white transition-all"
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
                                className="py-1.5 rounded-lg border border-[#1e315c] bg-[#0a1533] hover:bg-[#192b59] hover:border-[#1d6dff]/50 text-[11.5px] font-semibold text-[#9eb2d4] hover:text-white transition-colors"
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          {withdrawError && (
                            <p className="mt-2 text-[12px] font-medium text-rose-400">
                              {withdrawError}
                            </p>
                          )}
                        </div>

                        <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] px-3.5 py-2.5 space-y-1.5 text-[12px]">
                          <div className="flex items-center justify-between">
                            <span className="text-[#8ea2c7]">Network fee</span>
                            <span className="font-semibold text-[#22c997]">
                              {formatMoney(symbol, 0)}
                            </span>
                          </div>
                          {isValidWithdrawForm && (
                            <div className="pt-1.5 mt-1 border-t border-[#1b2e5b] flex items-center justify-between">
                              <span className="text-[#8ea2c7]">Remaining Wallet balance</span>
                              <span className="font-bold tabular-nums text-white">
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
                          className="w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] disabled:opacity-45 disabled:hover:bg-[#1d6dff] text-white text-[14px] font-semibold transition-all shadow-[0_8px_20px_rgba(29,109,255,0.28)]"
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
                      <span className="w-12 h-12 rounded-full bg-[#0b2a29] border border-[#22c997]/40 text-[#22c997] inline-flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </span>
                      <div className="text-[16px] font-extrabold text-white">
                        Transfer completed
                      </div>
                      <p className="text-[13px] text-[#8ea2c7]">
                        <strong className="text-white tabular-nums">
                          {formatMoney(symbol, transferSuccess.amount)}
                        </strong>{' '}
                        moved{' '}
                        {transferSuccess.direction === 'wallet-to-copy'
                          ? 'from Account balance (Wallet) to Copy Trading (CT-930774).'
                          : 'from Copy Trading (CT-930774) to Account balance (Wallet).'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] p-3.5 space-y-2 text-[12.5px]">
                      {walletState.walletBalance > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#8ea2c7]">Account balance (Wallet)</span>
                          <span className="font-bold tabular-nums text-white">
                            {formattedWallet}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Copy Trading (CT-930774)</span>
                        <span className="font-bold tabular-nums text-white">
                          {formattedCopy}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setDialog(null)}
                        className="w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[13.5px] font-semibold transition-colors"
                      >
                        Done
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          transferLockRef.current = false;
                          setTransferSuccess(null);
                          setTransferAmountInput('');
                          setTransferDirection(
                            walletState.walletBalance <= 0 && walletState.copyBalance > 0
                              ? 'copy-to-wallet'
                              : 'wallet-to-copy'
                          );
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#0a1533] hover:bg-[#162752] border border-[#1e315c] text-[#9eb2d4] hover:text-white text-[13px] font-semibold transition-colors"
                      >
                        Make another transfer
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitTransfer} className="space-y-4">
                    <p className="text-[12.5px] text-[#8ea2c7] -mt-2">
                      Instant internal transfer · Zero fee
                    </p>

                    <div className="relative rounded-2xl border border-[#1b2e5b] bg-[#0a1533] overflow-hidden">
                      <div className="p-3.5 pr-12 flex items-center justify-between gap-3 border-b border-[#1b2e5b]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FlagCircle code="US" size="md" />
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#7085ad]">
                              From
                            </div>
                            <div className="text-[13.5px] font-bold text-white truncate">
                              {transferDirection === 'wallet-to-copy'
                                ? 'Account balance'
                                : 'Copy Trading'}
                            </div>
                            <div className="text-[11.5px] text-[#8ea2c7] font-mono">
                              {transferDirection === 'wallet-to-copy' ? 'Wallet' : 'CT-930774'}
                            </div>
                          </div>
                        </div>
                        {!(transferDirection === 'wallet-to-copy' && walletState.walletBalance <= 0) && (
                          <div className="text-right shrink-0">
                            <div className="text-[10.5px] text-[#7085ad]">Available</div>
                            <div className="text-[13px] font-bold tabular-nums text-white">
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
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#111e42] border border-[#2c4070] shadow-sm hover:border-[#1d6dff] hover:text-[#4da3ff] text-white inline-flex items-center justify-center transition-colors z-10"
                      >
                        <ArrowDownUp className="w-3.5 h-3.5" />
                      </button>

                      <div className="p-3.5 pr-12 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FlagCircle code="US" size="md" />
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#7085ad]">
                              To
                            </div>
                            <div className="text-[13.5px] font-bold text-white truncate">
                              {transferDirection === 'wallet-to-copy'
                                ? 'Copy Trading'
                                : 'Account balance'}
                            </div>
                            <div className="text-[11.5px] text-[#8ea2c7] font-mono">
                              {transferDirection === 'wallet-to-copy' ? 'CT-930774' : 'Wallet'}
                            </div>
                          </div>
                        </div>
                        {!(transferDirection === 'copy-to-wallet' && walletState.walletBalance <= 0) && (
                          <div className="text-right shrink-0">
                            <div className="text-[10.5px] text-[#7085ad]">Balance</div>
                            <div className="text-[13px] font-bold tabular-nums text-white">
                              {transferDirection === 'wallet-to-copy'
                                ? formattedCopy
                                : formattedWallet}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="transfer-amount"
                          className="text-[12.5px] font-semibold text-white"
                        >
                          Amount ({currency})
                        </label>
                        <span className="text-[11.5px] text-[#8ea2c7] tabular-nums">
                          Max: {formatMoney(symbol, sourceBalance)}
                        </span>
                      </div>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-[15px] font-bold text-[#8ea2c7] pointer-events-none">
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
                          className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#24396b] bg-[#0a1533] focus:border-[#1d6dff] focus:ring-2 focus:ring-[#1d6dff]/20 outline-none text-[16px] font-bold tabular-nums text-white transition-all"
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
                            onClick={() => handleSelectTransferPercent(opt.pct)}
                            className="py-1.5 rounded-lg border border-[#1e315c] bg-[#0a1533] hover:bg-[#192b59] hover:border-[#1d6dff]/50 text-[11.5px] font-semibold text-[#9eb2d4] hover:text-white transition-colors"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {transferError && (
                        <p className="mt-2 text-[12px] font-medium text-rose-400">
                          {transferError}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#0a1533] border border-[#1b2e5b] px-3.5 py-2.5 space-y-1.5 text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Transfer fee</span>
                        <span className="font-semibold text-[#22c997]">
                          {formatMoney(symbol, 0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#8ea2c7]">Processing time</span>
                        <span className="font-semibold text-white">Instant</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!isValidTransferAmount}
                      className="w-full py-3 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] disabled:opacity-45 disabled:hover:bg-[#1d6dff] text-white text-[14px] font-semibold transition-all shadow-[0_8px_20px_rgba(29,109,255,0.28)]"
                    >
                      {isValidTransferAmount
                        ? transferDirection === 'wallet-to-copy'
                          ? `Move ${formatMoney(symbol, roundMoney(parsedTransferAmount))} to Copy Trading`
                          : `Move ${formatMoney(symbol, roundMoney(parsedTransferAmount))} to Main Wallet`
                        : 'Confirm transfer'}
                    </button>
                  </form>
                )
              )}

              {dialog.type === 'verification' && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[#22c997] font-semibold text-[13px]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verified · Approved</span>
                  </div>
                  <p className="text-[14.5px] font-semibold text-white">
                    Your account has been successfully verified.
                  </p>
                </div>
              )}

              {dialog.type === 'twofa' && (
                <div className="space-y-4">
                  <p className="text-[#8ea2c7]">
                    {twoFaEnabled
                      ? 'Two-step verification preview is currently enabled for this session.'
                      : 'Add an authenticator step to help safeguard account sign-ins and withdrawals.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTwoFaEnabled((p) => !p)}
                    className="w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{twoFaEnabled ? 'Disable preview 2FA' : 'Enable preview 2FA'}</span>
                  </button>
                </div>
              )}

              {dialog.type === 'privacy' && (
                <p className="text-[#8ea2c7]">
                  AVO Markets Ltd. shares only the minimum account details necessary (name,
                  email, phone number, language) when you explicitly consent to activating
                  SmartBot integration.
                </p>
              )}

              {dialog.type === 'news' && <p className="text-[#9eb2d4]">{activeNews?.fullBody}</p>}
            </div>

            <button
              type="button"
              onClick={() => setDialog(null)}
              className="mt-5 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[13.5px] font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <InstallGuideModal
        open={installGuideOpen}
        isIOS={pwaInstall.isIOS}
        isDay={isDay}
        onClose={() => setInstallGuideOpen(false)}
      />
    </div>
  );
}
