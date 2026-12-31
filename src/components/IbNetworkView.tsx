import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Handshake,
  Users,
  Wallet,
} from 'lucide-react';
import {
  SECONDARY_APPROVED_DEPOSIT_ID,
  applyApprovedDepositOnce,
  formatMoney,
  getWalletStorageKey,
  loadWalletState,
  roundMoney,
} from '../data/walletEngine';
import { useAuth } from './AuthContext';

interface IbNetworkViewProps {
  symbol: string;
  uplineName: string;
  uplineEmail: string;
}

export function IbNetworkView({ symbol, uplineName, uplineEmail }: IbNetworkViewProps) {
  const { token } = useAuth();

  // Immediate local fallback for downline account (member-secondary).
  const localDownlineState = applyApprovedDepositOnce(
    loadWalletState(getWalletStorageKey('member-secondary'), 0),
    SECONDARY_APPROVED_DEPOSIT_ID,
    100
  );
  const localBalance = roundMoney(localDownlineState.walletBalance + localDownlineState.copyBalance);
  const localDepositTotal = roundMoney(
    localDownlineState.deposits
      .filter((d) => d.status === 'Approved')
      .reduce((sum, d) => sum + d.amount, 0)
  );

  const [cloudSummary, setCloudSummary] = useState<{
    walletBalance: number;
    copyBalance: number;
    depositTotal: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch('/api/wallet/downline', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers,
    })
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json().catch(() => ({}))) as {
          configured?: boolean;
          downline?: { walletBalance: number; copyBalance: number; depositTotal: number } | null;
        };
        if (active && data.configured && data.downline) {
          setCloudSummary(data.downline);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [token]);

  const downlineBalance = cloudSummary
    ? roundMoney(cloudSummary.walletBalance + cloudSummary.copyBalance)
    : localBalance;
  const downlineDepositTotal = cloudSummary ? cloudSummary.depositTotal : localDepositTotal;
  const displayTeamDeposit = downlineDepositTotal > 0 ? downlineDepositTotal : 100;

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div>
        <h1 className="text-[24px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-white">
          IB Partner Network
        </h1>
        <p className="mt-1 text-[14px] text-[#8ea2c7]">
          Clients registered directly under your partner account.
        </p>
      </div>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-[18px] bg-[#111e42] border border-[#203363] p-4">
          <div className="inline-flex items-center gap-1.5 text-[12px] text-[#8ea2c7]">
            <Users className="w-3.5 h-3.5 text-[#4da3ff]" />
            <span>Total clients</span>
          </div>
          <div className="mt-1.5 text-[24px] font-extrabold text-white tabular-nums">1</div>
        </div>
        <div className="rounded-[18px] bg-[#111e42] border border-[#203363] p-4">
          <div className="inline-flex items-center gap-1.5 text-[12px] text-[#8ea2c7]">
            <Handshake className="w-3.5 h-3.5 text-[#22c997]" />
            <span>Active clients</span>
          </div>
          <div className="mt-1.5 text-[24px] font-extrabold text-[#22c997] tabular-nums">1</div>
        </div>
        <div className="rounded-[18px] bg-[#111e42] border border-[#203363] p-4">
          <div className="inline-flex items-center gap-1.5 text-[12px] text-[#8ea2c7]">
            <Wallet className="w-3.5 h-3.5 text-[#4da3ff]" />
            <span>Team deposits</span>
          </div>
          <div className="mt-1.5 text-[20px] font-extrabold text-white tabular-nums">
            {formatMoney(symbol, displayTeamDeposit)}
          </div>
        </div>
        <div className="rounded-[18px] bg-[#111e42] border border-[#203363] p-4">
          <div className="text-[12px] text-[#8ea2c7]">Team balance</div>
          <div className="mt-1.5 text-[20px] font-extrabold text-[#22c997] tabular-nums">
            {formatMoney(symbol, downlineBalance)}
          </div>
        </div>
      </section>

      {/* Network Structure (Upline -> Level 1 Downline) */}
      <section className="rounded-[20px] bg-[#111e42] border border-[#203363] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-bold text-white">Downline clients</h2>
          <span className="text-[12px] text-[#8ea2c7]">Level 1 · 1 account</span>
        </div>

        {/* Upline (Primary Account) */}
        <div className="rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-white text-[#07112c] font-extrabold text-[13px] inline-flex items-center justify-center shrink-0">
              AB
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white truncate">
                {uplineName}
              </div>
              <div className="text-[12px] text-[#8ea2c7] truncate">{uplineEmail}</div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#0d2252] border border-[#1d6dff]/40 text-[#4da3ff] text-[11px] font-bold shrink-0">
            Upline (You)
          </span>
        </div>

        {/* Visual Connector + Downline Account */}
        <div className="pl-5 relative">
          <div
            aria-hidden="true"
            className="absolute left-5 top-[-16px] w-[2px] h-7 bg-[#2c4070]"
          />
          <div
            aria-hidden="true"
            className="absolute left-5 top-3 w-4 h-[2px] bg-[#2c4070]"
          />

          <div className="ml-4 rounded-2xl bg-[#0a1533] border border-[#22c997]/40 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-[#0b2a29] border border-[#22c997]/50 text-[#22c997] font-extrabold text-[13px] inline-flex items-center justify-center shrink-0">
                  AS
                </span>
                <div className="min-w-0">
                  <div className="text-[14.5px] font-extrabold text-white truncate">
                    ASIDIDK
                  </div>
                  <div className="text-[12px] text-[#8ea2c7] truncate">
                    asididk76@gmail.com
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0b2a29] border border-[#22c997]/40 text-[#22c997] text-[11px] font-bold shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </span>
            </div>

            <div className="pt-3 border-t border-[#1b2e5b] grid grid-cols-3 gap-2 text-[12px]">
              <div>
                <div className="text-[#8ea2c7] text-[11px]">Level</div>
                <div className="font-bold text-white mt-0.5">Level 1</div>
              </div>
              <div>
                <div className="text-[#8ea2c7] text-[11px]">Deposit</div>
                <div className="font-bold text-white tabular-nums mt-0.5">
                  {formatMoney(symbol, displayTeamDeposit)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[#8ea2c7] text-[11px]">Balance</div>
                <div className="font-bold text-[#22c997] tabular-nums mt-0.5">
                  {formatMoney(symbol, downlineBalance)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11.5px] text-[#8ea2c7]">
              <span>Joined: Dec 29, 2026</span>
              <span className="font-semibold text-[#7ae7c4]">Under {uplineName}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
