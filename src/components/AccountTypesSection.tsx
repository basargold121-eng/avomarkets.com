import { useState, useRef, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { ACCOUNT_TYPES, type AccountType } from '../data/marketsData';

interface AccountTypesSectionProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType: AccountType['id']) => void;
  onCompareAccounts: () => void;
}

export function AccountTypesSection({
  onOpenAccount,
  onCompareAccounts,
}: AccountTypesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(1); // Center on "Raw" matching screenshot
  const scrollRef = useRef<HTMLDivElement>(null);

  // Center the carousel on the Raw card initially on mobile
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || window.innerWidth >= 768) return;
    const rawCard = el.children[1] as HTMLElement | undefined;
    if (rawCard) {
      el.scrollLeft = rawCard.offsetLeft - (el.clientWidth - rawCard.clientWidth) / 2;
    }
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || window.innerWidth >= 768) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDiff = Infinity;
    Array.from(el.children).forEach((child, idx) => {
      const card = child as HTMLElement;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const diff = Math.abs(center - cardCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closest = idx;
      }
    });
    setActiveIndex(closest);
  };

  const scrollToCard = (idx: number) => {
    setActiveIndex(idx);
    const el = scrollRef.current;
    if (!el || window.innerWidth >= 768) return;
    const card = el.children[idx] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({
        left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section id="accounts" className="bg-white pt-6 pb-16 sm:pt-10 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading block */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <div className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
              ACCOUNT TYPES
            </div>
            <h2 className="mt-2.5 text-[32px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#091124]">
              Choose Your
              <br />
              <span className="text-[#1a65ff]">Account Type.</span>
            </h2>
          </div>

          <div>
            <button
              type="button"
              onClick={onCompareAccounts}
              className="px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-[13.5px] font-semibold text-[#091124] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Compare accounts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile horizontal snap carousel with peeking side cards / Desktop 3-col grid */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="mt-8 md:mt-10 flex md:grid md:grid-cols-3 gap-4 sm:gap-5 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar px-[8%] max-w-7xl md:mx-auto md:px-6 lg:px-8 pb-2"
      >
        {ACCOUNT_TYPES.map((acc) => {
          const isPopular = Boolean(acc.popular);
          return (
            <article
              key={acc.id}
              className={`snap-center shrink-0 w-[84vw] max-w-[340px] md:w-auto md:max-w-none rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-all ${
                isPopular
                  ? 'bg-gradient-to-b from-[#f8fbff] to-white border-[1.5px] border-[#84afff] shadow-[0_18px_42px_-16px_rgba(26,101,255,0.22)]'
                  : 'bg-white border border-slate-200 shadow-[0_6px_24px_-14px_rgba(10,18,36,0.08)] hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[20px] font-bold tracking-tight text-[#091124]">
                    {acc.name}
                  </h3>
                  {isPopular && (
                    <span className="px-2.5 py-1 rounded-full bg-[#e6efff] text-[#1a65ff] text-[10px] font-bold tracking-[0.08em] uppercase">
                      POPULAR
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-[13.5px] leading-[1.45] text-slate-500">
                  {acc.tagline}
                </p>

                <div className="mt-6">
                  <div className="text-[11.5px] font-medium text-slate-400">
                    Spreads from
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span
                      className={`text-[42px] sm:text-[46px] font-extrabold leading-none tracking-[-0.03em] tabular-nums ${
                        isPopular ? 'text-[#1a65ff]' : 'text-[#091124]'
                      }`}
                    >
                      {acc.spreadFrom}
                    </span>
                    <span className="text-[13.5px] font-medium text-slate-500">
                      pips
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 divide-y divide-slate-100 text-[13.5px]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500">Min. deposit</span>
                    <span className="font-bold text-[#091124] tabular-nums">
                      {acc.minDeposit}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500">Commission</span>
                    <span className="font-bold text-[#091124] tabular-nums">
                      {acc.commission}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500">Max. leverage</span>
                    <span className="font-bold text-[#091124] tabular-nums">
                      {acc.maxLeverage}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenAccount('live', acc.id)}
                className={`mt-6 w-full py-3.5 px-5 rounded-xl text-[14.5px] font-semibold transition-all active:scale-[0.99] ${
                  isPopular
                    ? 'bg-[#1a65ff] hover:bg-[#1453d9] text-white shadow-[0_8px_20px_rgba(26,101,255,0.28)]'
                    : 'bg-[#091124] hover:bg-[#152242] text-white'
                }`}
              >
                Open account
              </button>
            </article>
          );
        })}
      </div>

      {/* Pagination indicator bar matching screenshot (mobile only) */}
      <div className="mt-6 flex md:hidden items-center justify-center gap-2">
        {ACCOUNT_TYPES.map((acc, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={acc.id}
              type="button"
              onClick={() => scrollToCard(idx)}
              aria-label={`View ${acc.name} account`}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                active ? 'w-6 bg-[#1a65ff]' : 'w-1.5 bg-slate-300'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
