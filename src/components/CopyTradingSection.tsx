import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { COPY_STRATEGIES } from '../data/marketsData';

interface CopyTradingSectionProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: 'standard' | 'raw' | 'pro') => void;
}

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
    title: 'Full transparency',
    description: 'Verified performance stats, win rate and trade history before you follow.',
  },
];

export function CopyTradingSection({ onOpenAccount }: CopyTradingSectionProps) {
  const [selectedStrategyId, setSelectedStrategyId] = useState(COPY_STRATEGIES[0].id);

  return (
    <section id="copy-trading" className="bg-white pb-16 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[28px] bg-[#f4f7fc] border border-[#e2e9f5] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left copy column matching screenshot */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#4d8bff]" aria-hidden="true" />
                <span className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
                  AVO COPY
                </span>
              </div>

              <h2 className="mt-3 text-[32px] sm:text-[40px] lg:text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#091124]">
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
                    <div className="text-[15px] font-bold text-[#091124]">
                      {feat.title}
                    </div>
                    <div className="mt-0.5 text-[13.5px] text-[#5c6b84]">
                      {feat.description}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenAccount('live', 'raw')}
                className="mt-7 px-6 py-3.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.99] text-white text-[14.5px] font-semibold inline-flex items-center gap-2 transition-all shadow-[0_8px_20px_rgba(26,101,255,0.24)]"
              >
                <span>Start copy trading</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right interactive illustrative strategy preview */}
            <div className="lg:col-span-6">
              <div className="rounded-[22px] bg-white border border-[#e2e9f5] p-5 sm:p-6 shadow-[0_14px_34px_-18px_rgba(10,20,45,0.12)]">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <div className="text-[15px] font-bold text-[#091124]">
                      Featured Strategies
                    </div>
                    <div className="text-[12px] text-slate-500">
                      Illustration · Past performance does not guarantee future results
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#1a65ff] bg-[#eef4ff] px-2.5 py-1 rounded-full shrink-0">
                    Live Feed
                  </span>
                </div>

                <div className="mt-3 flex flex-col gap-2.5">
                  {COPY_STRATEGIES.map((strategy) => {
                    const selected = strategy.id === selectedStrategyId;
                    return (
                      <button
                        key={strategy.id}
                        type="button"
                        onClick={() => setSelectedStrategyId(strategy.id)}
                        className={`w-full text-left rounded-2xl p-4 border transition-all ${
                          selected
                            ? 'bg-[#f6f9ff] border-[#78a7ff]'
                            : 'bg-white border-slate-150 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-bold text-[#091124] truncate">
                              {strategy.name}
                            </div>
                            <div className="mt-0.5 text-[12px] text-slate-500">
                              {strategy.trader} · {strategy.focus}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[16px] font-extrabold text-emerald-600 tabular-nums">
                              {strategy.returnPct}
                            </div>
                            <div className="text-[11px] text-slate-400">6M Return</div>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-[12px]">
                          <div>
                            <div className="text-slate-400">Win rate</div>
                            <div className="font-bold text-[#091124] tabular-nums">
                              {strategy.winRate}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400">Max DD</div>
                            <div className="font-bold text-[#091124] tabular-nums">
                              {strategy.drawdown}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-slate-400">Followers</div>
                            <div className="font-bold text-[#091124] tabular-nums">
                              {strategy.followers}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
