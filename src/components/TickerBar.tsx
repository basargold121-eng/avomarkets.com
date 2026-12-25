import { TICKER_ITEMS } from '../data/marketsData';

export function TickerBar() {
  return (
    <div
      className="relative w-full bg-[#061029] text-white border-y border-white/5 overflow-hidden h-11 flex items-center"
      aria-label="Illustrative market prices ticker"
    >
      {/* Fixed left label matching screenshot */}
      <div className="relative z-10 h-full px-4 sm:px-6 flex items-center bg-[#061029] border-r border-white/10 shrink-0">
        <span className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-slate-300">
          ILLUSTRATION
        </span>
      </div>

      {/* Smooth scrolling dual marquee */}
      <div className="relative flex-1 overflow-hidden">
        <div className="animate-avo-marquee items-center">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => {
            const isPositive = item.changePct >= 0;
            return (
              <div
                key={`${item.symbol}-${idx}`}
                className="inline-flex items-center gap-2.5 px-5 sm:px-7 border-r border-white/10 whitespace-nowrap"
              >
                <span className="text-[12px] font-bold tracking-tight text-white">
                  {item.symbol}
                </span>
                <span className="text-[12px] font-mono tabular-nums text-slate-300">
                  {item.price}
                </span>
                <span
                  className={`text-[12px] font-mono font-semibold tabular-nums ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {item.changePct.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Right subtle fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#061029] to-transparent"
        />
      </div>
    </div>
  );
}
