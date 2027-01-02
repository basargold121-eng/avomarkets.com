export type TransferDirection = 'wallet-to-copy' | 'copy-to-wallet';
export type DepositNetwork = 'USDT' | 'BNB';

export interface TransferRecord {
  id: string;
  direction: TransferDirection;
  amount: number;
  createdAt: string;
}

export interface DepositRecord {
  id: string;
  network: DepositNetwork;
  address: string;
  amount: number;
  status: 'Pending' | 'Approved';
  createdAt: string;
}

export interface WithdrawalRecord {
  id: string;
  network: DepositNetwork;
  address: string;
  amount: number;
  status: 'Pending';
  createdAt: string;
}

export interface CopyProfitRecord {
  id: string;
  cycleDate: string; // YYYY-MM-DD
  dayLabel: string; // Mon..Fri
  ratePct: number; // e.g. 1.00, 0.80, 1.15
  baseBalance: number;
  profit: number;
  newBalance: number;
  createdAt: string;
}

export interface CopySubscription {
  active: boolean;
  strategyName: string;
  startedAt: string;
  lastSettledCycleKey: string | null;
  totalProfitEarned: number;
  history: CopyProfitRecord[];
}

export interface StoredWalletState {
  walletBalance: number;
  copyBalance: number;
  transfers: TransferRecord[];
  deposits: DepositRecord[];
  withdrawals: WithdrawalRecord[];
  copySubscription: CopySubscription;
  appliedApprovals?: string[];
}

export const WALLET_STORAGE_KEY = 'avo_dashboard_wallet_v1';
export const INITIAL_WALLET_BALANCE = 100;
export const DEPOSIT_ADDRESS = '0x7935e750b14a1dc42e6613962c45920c5762c998';
export const BEP20_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;

// Daily SmartBot cycle schedule (Mon-Fri local time): starts 4:00 PM (16:00), runs 6h, pays profit at 10:00 PM (22:00).
export const CYCLE_START_HOUR = 16; // 4:00 PM
export const CYCLE_END_HOUR = 22; // 10:00 PM
export const CYCLE_DURATION_MS = (CYCLE_END_HOUR - CYCLE_START_HOUR) * 60 * 60 * 1000;

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

// Rotating Mon-Fri weekly patterns that produce ~3.2%-5.4%/week and ~21%-26%/month compounded.
const WEEKLY_RATE_PATTERNS: number[][] = [
  [1.0, 1.0, 1.1, 0.9, 1.0],   // ~5.10% week
  [0.8, 0.6, 0.7, 0.5, 0.6],   // ~3.24% week
  [1.2, 1.1, 1.0, 1.0, 1.1],   // ~5.52% week
  [0.9, 1.1, 1.0, 1.1, 1.0],   // ~5.20% week
];

export const DEFAULT_SUBSCRIPTION: CopySubscription = {
  active: false,
  strategyName: 'Premium Strategy',
  startedAt: '',
  lastSettledCycleKey: null,
  totalProfitEarned: 0,
  history: [],
};

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatMoney(symbol: string, value: number): string {
  return `${symbol}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Fixed Bangladesh market clock (Asia/Dhaka, UTC+6, no DST) so Sat/Sun & 4-10 PM rules never drift across devices.
const MARKET_UTC_OFFSET_MS = 6 * 60 * 60 * 1000;

function getMarketParts(date: Date) {
  const shifted = new Date(date.getTime() + MARKET_UTC_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    dow: shifted.getUTCDay(), // 0=Sun..6=Sat
    hour: shifted.getUTCHours(),
  };
}

function makeMarketTime(year: number, month: number, day: number, hour: number): Date {
  return new Date(Date.UTC(year, month, day, hour, 0, 0, 0) - MARKET_UTC_OFFSET_MS);
}

export function toLocalDateKey(date: Date): string {
  const { year, month, day } = getMarketParts(date);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getLocalCycleTime(dateKey: string, hour: number): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return makeMarketTime(y, m - 1, d, hour);
}

export function isTradingWeekday(date: Date): boolean {
  const { dow } = getMarketParts(date);
  return dow >= 1 && dow <= 5; // Mon-Fri only (Sat=6 & Sun=0 excluded)
}

const DATE_RATE_OVERRIDES: Record<string, number> = {
  '2026-12-29': 0.7,
};

/**
 * Deterministic daily profit percentage (%) for a given trading date.
 * - Explicit date overrides apply to all accounts for that trading date.
 * - First completed cycle for a new subscriber otherwise uses 1.00% ($100 -> $101).
 * - Subsequent Mon-Fri days follow rotating weekly patterns.
 * - Weekends return 0.
 */
export function getDailyRatePct(dateKey: string, isFirstCycle = false): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  if (dow === 0 || dow === 6) return 0;
  if (Object.prototype.hasOwnProperty.call(DATE_RATE_OVERRIDES, dateKey)) {
    return DATE_RATE_OVERRIDES[dateKey];
  }
  if (isFirstCycle) return 1.0;

  // Deterministic week index from epoch Monday
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  const weekIndex = Math.floor((dayNumber + 3) / 7);
  const pattern = WEEKLY_RATE_PATTERNS[Math.abs(weekIndex) % WEEKLY_RATE_PATTERNS.length];
  return pattern[dow - 1] ?? 1.0;
}

export function getNextTradingSessionStart(from: Date): Date {
  const p = getMarketParts(from);
  let candidateDayOffset = 0;
  const todayStart = makeMarketTime(p.year, p.month, p.day, CYCLE_START_HOUR);

  // If already past 4:00 PM today or today is weekend, advance to the next valid Mon-Fri 4:00 PM.
  if (from.getTime() >= todayStart.getTime() || p.dow === 0 || p.dow === 6) {
    candidateDayOffset = 1;
    while (true) {
      const candidate = makeMarketTime(p.year, p.month, p.day + candidateDayOffset, CYCLE_START_HOUR);
      if (isTradingWeekday(candidate)) return candidate;
      candidateDayOffset += 1;
    }
  }
  return todayStart;
}

/**
 * Settles any completed Mon-Fri SmartBot profit cycles (after 10:00 PM local time)
 * using full compounded balance, strictly deduplicated per YYYY-MM-DD cycle key.
 * Weekends (Sat/Sun) are always skipped.
 */
export function settlePendingCopyProfits(
  state: StoredWalletState,
  now: Date = new Date()
): { state: StoredWalletState; newlySettledCount: number } {
  const sub = state.copySubscription;
  if (!sub.active || !sub.startedAt || state.copyBalance <= 0) {
    return { state, newlySettledCount: 0 };
  }

  const startedAtMs = new Date(sub.startedAt).getTime();
  if (!Number.isFinite(startedAtMs)) {
    return { state, newlySettledCount: 0 };
  }

  const startParts = getMarketParts(new Date(startedAtMs));
  let cursorMs = Date.UTC(startParts.year, startParts.month, startParts.day);

  if (sub.lastSettledCycleKey) {
    const [ly, lm, ld] = sub.lastSettledCycleKey.split('-').map(Number);
    const afterLastMs = Date.UTC(ly, lm - 1, ld + 1);
    if (afterLastMs > cursorMs) {
      cursorMs = afterLastMs;
    }
  }

  const nowParts = getMarketParts(now);
  const todayEndMs = Date.UTC(nowParts.year, nowParts.month, nowParts.day);

  let copyBalance = state.copyBalance;
  let totalProfitEarned = sub.totalProfitEarned;
  let lastSettledCycleKey = sub.lastSettledCycleKey;
  const newRecords: CopyProfitRecord[] = [];
  let totalExistingHistory = sub.history.length;

  let guard = 0;
  while (cursorMs <= todayEndMs && guard < 90) {
    guard += 1;
    const cDate = new Date(cursorMs);
    const dow = cDate.getUTCDay();
    if (dow >= 1 && dow <= 5) {
      const key = `${cDate.getUTCFullYear()}-${String(cDate.getUTCMonth() + 1).padStart(2, '0')}-${String(cDate.getUTCDate()).padStart(2, '0')}`;
      const payoutTime = getLocalCycleTime(key, CYCLE_END_HOUR);
      const alreadySettled = lastSettledCycleKey !== null && key <= lastSettledCycleKey;
      const joinedBeforePayout = startedAtMs < payoutTime.getTime();
      const payoutReached = now.getTime() >= payoutTime.getTime();

      if (!alreadySettled && joinedBeforePayout && payoutReached) {
        const isFirst = totalExistingHistory === 0 && newRecords.length === 0;
        const ratePct = getDailyRatePct(key, isFirst);
        const baseBalance = roundMoney(copyBalance);
        const profit = roundMoney(baseBalance * (ratePct / 100));
        if (profit > 0) {
          copyBalance = roundMoney(baseBalance + profit);
          totalProfitEarned = roundMoney(totalProfitEarned + profit);
          newRecords.unshift({
            id: `PRF-${key}`,
            cycleDate: key,
            dayLabel: DAY_NAMES[dow],
            ratePct,
            baseBalance,
            profit,
            newBalance: copyBalance,
            createdAt: payoutTime.toISOString(),
          });
          totalExistingHistory += 1;
        }
        lastSettledCycleKey = key;
      }
    }
    cursorMs += 86_400_000;
  }

  if (newRecords.length === 0 && lastSettledCycleKey === sub.lastSettledCycleKey) {
    return { state, newlySettledCount: 0 };
  }

  return {
    newlySettledCount: newRecords.length,
    state: {
      ...state,
      copyBalance,
      copySubscription: {
        ...sub,
        lastSettledCycleKey,
        totalProfitEarned,
        history: [...newRecords, ...sub.history].slice(0, 60),
      },
    },
  };
}

export interface CycleStatus {
  phase: 'running' | 'before-open' | 'after-close' | 'weekend';
  canOpenTrade: boolean;
  remainingMs: number;
  progressPct: number;
  todayKey: string;
  todayRatePct: number;
  label: string;
  targetLabel: string;
  nextSessionLabel: string;
}

export function getDailyCycleStatus(
  now: Date = new Date(),
  isFirstCycle = false
): CycleStatus {
  const todayKey = toLocalDateKey(now);
  const nowParts = getMarketParts(now);
  const weekday = nowParts.dow >= 1 && nowParts.dow <= 5;
  const startToday = makeMarketTime(nowParts.year, nowParts.month, nowParts.day, CYCLE_START_HOUR);
  const endToday = makeMarketTime(nowParts.year, nowParts.month, nowParts.day, CYCLE_END_HOUR);

  if (!weekday) {
    const nextStart = getNextTradingSessionStart(now);
    const nextKey = toLocalDateKey(nextStart);
    return {
      phase: 'weekend',
      canOpenTrade: false,
      remainingMs: Math.max(0, nextStart.getTime() - now.getTime()),
      progressPct: 0,
      todayKey: nextKey,
      todayRatePct: getDailyRatePct(nextKey, isFirstCycle),
      label: 'Closed · Sat & Sun',
      targetLabel: 'Next session (Mon 4:00 PM) in',
      nextSessionLabel: 'Mon, 4:00 PM',
    };
  }

  if (now.getTime() >= startToday.getTime() && now.getTime() < endToday.getTime()) {
    const elapsed = now.getTime() - startToday.getTime();
    const remaining = Math.max(0, endToday.getTime() - now.getTime());
    return {
      phase: 'running',
      canOpenTrade: true,
      remainingMs: remaining,
      progressPct: Math.min(100, Math.max(0, (elapsed / CYCLE_DURATION_MS) * 100)),
      todayKey,
      todayRatePct: getDailyRatePct(todayKey, isFirstCycle),
      label: 'Live · 4:00 PM – 10:00 PM',
      targetLabel: 'Profit payout in',
      nextSessionLabel: 'Today, 10:00 PM',
    };
  }

  if (now.getTime() < startToday.getTime()) {
    return {
      phase: 'before-open',
      canOpenTrade: false,
      remainingMs: Math.max(0, startToday.getTime() - now.getTime()),
      progressPct: 0,
      todayKey,
      todayRatePct: getDailyRatePct(todayKey, isFirstCycle),
      label: 'Opens at 4:00 PM',
      targetLabel: 'Trade window opens in',
      nextSessionLabel: 'Today, 4:00 PM',
    };
  }

  // After 10:00 PM on a weekday
  const nextStart = getNextTradingSessionStart(now);
  const nextKey = toLocalDateKey(nextStart);
  const dayLabel = DAY_NAMES[getMarketParts(nextStart).dow];
  return {
    phase: 'after-close',
    canOpenTrade: false,
    remainingMs: Math.max(0, nextStart.getTime() - now.getTime()),
    progressPct: 100,
    todayKey: nextKey,
    todayRatePct: getDailyRatePct(nextKey, isFirstCycle),
    label: 'Session completed',
    targetLabel: `Next session (${dayLabel} 4:00 PM) in`,
    nextSessionLabel: `${dayLabel}, 4:00 PM`,
  };
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getWalletStorageKey(userId?: string): string {
  if (!userId || userId === 'admin-primary') return WALLET_STORAGE_KEY;
  const safeId = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  return `${WALLET_STORAGE_KEY}_${safeId}`;
}

export const PRIMARY_INITIAL_WALLET_STATE: StoredWalletState = {
  walletBalance: 0,
  copyBalance: 101,
  transfers: [
    {
      id: 'TRF-INIT-100',
      direction: 'wallet-to-copy',
      amount: 100,
      createdAt: '2026-12-28T10:00:00.000Z',
    },
  ],
  deposits: [],
  withdrawals: [],
  copySubscription: {
    active: true,
    strategyName: 'Premium Strategy',
    startedAt: '2026-12-28T10:05:00.000Z',
    lastSettledCycleKey: '2026-12-28',
    totalProfitEarned: 1,
    history: [
      {
        id: 'PRF-2026-12-28',
        cycleDate: '2026-12-28',
        dayLabel: 'Mon',
        ratePct: 1.0,
        baseBalance: 100,
        profit: 1,
        newBalance: 101,
        createdAt: '2026-12-28T16:00:00.000Z',
      },
    ],
  },
};

export const SECONDARY_APPROVED_DEPOSIT_ID = 'USER2-DEP-100-2026-12-29';
export const THIRD_APPROVED_DEPOSIT_ID = 'USER3-DEP-200-2026-12-31';

/**
 * Credits a one-time approved deposit exactly once (idempotent via appliedApprovals).
 * If a matching Approved deposit already exists, it only records the approval ID (no double credit).
 * If a matching Pending deposit exists, it is upgraded to Approved; otherwise an Approved record is added.
 */
export function applyApprovedDepositOnce(
  state: StoredWalletState,
  approvalId: string,
  amount: number,
  createdAtIso: string = '2026-12-29T08:57:00.000Z'
): StoredWalletState {
  const existingApprovals = Array.isArray(state.appliedApprovals) ? state.appliedApprovals : [];
  if (existingApprovals.includes(approvalId)) {
    return state;
  }

  const normalizedAmount = roundMoney(amount);
  const alreadyApproved = state.deposits.some(
    (dep) => dep.status === 'Approved' && roundMoney(dep.amount) === normalizedAmount
  );
  if (alreadyApproved) {
    return {
      ...state,
      appliedApprovals: [...existingApprovals, approvalId],
    };
  }

  let matched = false;
  const nextDeposits: DepositRecord[] = state.deposits.map((dep) => {
    if (!matched && dep.status === 'Pending' && roundMoney(dep.amount) === normalizedAmount) {
      matched = true;
      return { ...dep, status: 'Approved' };
    }
    return dep;
  });

  if (!matched) {
    nextDeposits.unshift({
      id: `DEP-APPROVED-${approvalId}`,
      network: 'USDT',
      address: DEPOSIT_ADDRESS,
      amount: normalizedAmount,
      status: 'Approved',
      createdAt: createdAtIso,
    });
  }

  return {
    ...state,
    walletBalance: roundMoney(state.walletBalance + normalizedAmount),
    deposits: nextDeposits.slice(0, 20),
    appliedApprovals: [...existingApprovals, approvalId],
  };
}

export const THIRD_DEPOSIT_APPROVAL_CUTOFF_ISO = '2026-12-31T23:59:59.999Z';

/**
 * Upgrades any Pending deposits created on or before cutoffIso to Approved
 * and credits their exact amounts to walletBalance once (idempotent via appliedApprovals).
 */
export function approvePendingDepositsBeforeCutoff(
  state: StoredWalletState,
  cutoffIso: string
): StoredWalletState {
  const cutoffMs = new Date(cutoffIso).getTime();
  if (!Number.isFinite(cutoffMs)) return state;

  const existingApprovals = Array.isArray(state.appliedApprovals) ? state.appliedApprovals : [];
  const nextApprovals = [...existingApprovals];
  let creditTotal = 0;
  let changed = false;

  const nextDeposits: DepositRecord[] = state.deposits.map((dep) => {
    const depMs = new Date(dep.createdAt).getTime();
    const approvalKey = `DEP-OK:${dep.id}`;
    if (
      dep.status === 'Pending' &&
      Number.isFinite(depMs) &&
      depMs <= cutoffMs &&
      !nextApprovals.includes(approvalKey)
    ) {
      changed = true;
      creditTotal = roundMoney(creditTotal + roundMoney(dep.amount));
      nextApprovals.push(approvalKey);
      return { ...dep, status: 'Approved' };
    }
    return dep;
  });

  if (!changed) return state;

  return {
    ...state,
    walletBalance: roundMoney(state.walletBalance + creditTotal),
    deposits: nextDeposits,
    appliedApprovals: nextApprovals,
  };
}

export function loadWalletState(
  storageKey: string = WALLET_STORAGE_KEY,
  defaultWalletBalance: number = INITIAL_WALLET_BALANCE,
  primarySeedState?: StoredWalletState
): StoredWalletState {
  const fallback: StoredWalletState = primarySeedState
    ? structuredClone(primarySeedState)
    : {
        walletBalance: defaultWalletBalance,
        copyBalance: 0,
        transfers: [],
        deposits: [],
        withdrawals: [],
        copySubscription: DEFAULT_SUBSCRIPTION,
        appliedApprovals: [],
      };

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return settlePendingCopyProfits(fallback).state;
    const parsed = JSON.parse(raw) as Partial<StoredWalletState>;
    const w =
      typeof parsed.walletBalance === 'number' &&
      Number.isFinite(parsed.walletBalance) &&
      parsed.walletBalance >= 0
        ? parsed.walletBalance
        : defaultWalletBalance;
    const c =
      typeof parsed.copyBalance === 'number' &&
      Number.isFinite(parsed.copyBalance) &&
      parsed.copyBalance >= 0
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
    const d: DepositRecord[] = Array.isArray(parsed.deposits)
      ? parsed.deposits
          .filter(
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
          .map((item) => ({
            ...item,
            status: item.status === 'Approved' ? 'Approved' : 'Pending',
          }))
      : [];
    const appliedApprovals = Array.isArray(parsed.appliedApprovals)
      ? parsed.appliedApprovals.filter((x): x is string => typeof x === 'string')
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

    const rawSub = parsed.copySubscription;
    const copySubscription: CopySubscription =
      rawSub && typeof rawSub === 'object'
        ? {
            active: Boolean(rawSub.active),
            strategyName:
              typeof rawSub.strategyName === 'string' && rawSub.strategyName
                ? rawSub.strategyName
                : 'Premium Strategy',
            startedAt: typeof rawSub.startedAt === 'string' ? rawSub.startedAt : '',
            lastSettledCycleKey:
              typeof rawSub.lastSettledCycleKey === 'string' ? rawSub.lastSettledCycleKey : null,
            totalProfitEarned:
              typeof rawSub.totalProfitEarned === 'number' &&
              Number.isFinite(rawSub.totalProfitEarned) &&
              rawSub.totalProfitEarned >= 0
                ? rawSub.totalProfitEarned
                : 0,
            history: Array.isArray(rawSub.history)
              ? (rawSub.history as unknown[])
                  .filter(
                    (h): h is Partial<CopyProfitRecord> & {
                      id: string;
                      cycleDate: string;
                      profit: number;
                      newBalance: number;
                      baseBalance: number;
                      createdAt: string;
                    } => {
                      if (!h || typeof h !== 'object') return false;
                      const rec = h as Record<string, unknown>;
                      return (
                        typeof rec.id === 'string' &&
                        typeof rec.cycleDate === 'string' &&
                        typeof rec.profit === 'number' &&
                        Number.isFinite(rec.profit) &&
                        typeof rec.newBalance === 'number' &&
                        typeof rec.baseBalance === 'number' &&
                        typeof rec.createdAt === 'string'
                      );
                    }
                  )
                  .map((h): CopyProfitRecord => ({
                    id: h.id,
                    cycleDate: h.cycleDate,
                    baseBalance: h.baseBalance,
                    profit: h.profit,
                    newBalance: h.newBalance,
                    createdAt: h.createdAt,
                    dayLabel:
                      typeof h.dayLabel === 'string' && h.dayLabel
                        ? h.dayLabel
                        : DAY_NAMES[new Date(h.createdAt).getDay()] || 'Day',
                    ratePct:
                      typeof h.ratePct === 'number' && Number.isFinite(h.ratePct)
                        ? h.ratePct
                        : h.baseBalance > 0
                        ? roundMoney((h.profit / h.baseBalance) * 100)
                        : 1.0,
                  }))
              : [],
          }
        : DEFAULT_SUBSCRIPTION;

    const loaded: StoredWalletState = {
      walletBalance: w,
      copyBalance: c,
      transfers: t,
      deposits: d,
      withdrawals: wd,
      copySubscription,
      appliedApprovals,
    };

    if (primarySeedState) {
      const totalSaved = roundMoney(w + c);
      const isUntouchedBlank =
        w === INITIAL_WALLET_BALANCE &&
        c === 0 &&
        t.length === 0 &&
        d.length === 0 &&
        wd.length === 0 &&
        copySubscription.history.length === 0;
      const isMissingPrincipal =
        totalSaved <= 1 && d.length === 0 && wd.length === 0;
      if (isUntouchedBlank || isMissingPrincipal) {
        return settlePendingCopyProfits(structuredClone(primarySeedState)).state;
      }
    }

    return settlePendingCopyProfits(loaded).state;
  } catch {
    return fallback;
  }
}
