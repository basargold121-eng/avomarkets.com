import { useState, useEffect, useMemo } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { MARKET_CATEGORIES } from '../data/marketsData';

interface MarketsSectionProps {
  onOpenAllMarkets: () => void;
}

export function MarketsSection({ onOpenAllMarkets }: MarketsSectionProps) {
  const [categoryId, setCategoryId] = useState(MARKET_CATEGORIES[0].id);
  const [instrumentIdx, setInstrumentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [tickOffset, setTickOffset] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const category = useMemo(
    () => MARKET_CATEGORIES.find((c) => c.id === categoryId) ?? MARKET_CATEGORIES[0],
    [categoryId]
  );

  const instrument = category.instruments[instrumentIdx] ?? category.instruments[0];

  // Gentle illustrative micro-tick when play state is active
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTickOffset((prev) => {
        const next = prev + (Math.random() - 0.48) * 0.16;
        return Math.max(-0.55, Math.min(0.55, next));
      });
    }, 2200);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const handleSelectCategory = (id: typeof categoryId) => {
    setCategoryId(id);
    setInstrumentIdx(0);
    setHoverIdx(null);
    setTickOffset(0);
  };

  const scaleFactor =
    instrument.decimals === 5 ? 0.0005 : instrument.decimals === 3 ? 0.02 : 0.4;
  const activeSeries = useMemo(() => {
    return instrument.series.map((v, i) =>
      i === instrument.series.length - 1 ? v + tickOffset * scaleFactor : v
    );
  }, [instrument.series, tickOffset, scaleFactor]);

  const currentPrice = activeSeries[activeSeries.length - 1];
  const minVal = Math.min(...activeSeries);
  const maxVal = Math.max(...activeSeries);
  const range = Math.max(maxVal - minVal, 0.0001);
  const padMin = minVal - range * 0.18;
  const padMax = maxVal + range * 0.18;
  const totalRange = padMax - padMin;

  // Responsive SVG chart coordinate system
  const svgW = 540;
  const svgH = 190;
  const rightPad = 76;
  const plotW = svgW - rightPad;
  const topPad = 0;
  const bottomPad = 0;
  const plotH = svgH - topPad - bottomPad;

  const points = activeSeries.map((val, idx) => {
    const x = (idx / (activeSeries.length - 1)) * plotW;
    const y = topPad + (1 - (val - padMin) / totalRange) * plotH;
    return { x, y, val };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${plotW.toFixed(1)} ${(topPad + plotH).toFixed(1)} L 0 ${(topPad + plotH).toFixed(1)} Z`;

  const yLabels = [
    padMax - totalRange * 0.2,
    padMin + totalRange * 0.5,
    padMin + totalRange * 0.15,
  ];

  const displayPoint = hoverIdx !== null ? points[hoverIdx] : null;
  const displayPrice = displayPoint ? displayPoint.val : currentPrice;
  const isPositive = instrument.changePct >= 0;

  return (
    <section id="markets" className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <div className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#1a65ff]">
            MARKETS
          </div>
          <h2 className="mt-2.5 text-[32px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#091124] [text-wrap:balance]">
            Global markets.
            <br />
            One account.
          </h2>
          <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.6] text-[#4b5870] max-w-[540px]">
            Access the world&apos;s key markets with just one account. Trade a wide range of
            CFDs, flexibly long or short.
          </p>
        </div>

        {/* Category Filter Tabs (scrollable on mobile, crisp row on desktop) */}
        <div className="mt-8 flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {MARKET_CATEGORIES.map((cat) => {
            const active = cat.id === categoryId;
            const positive = cat.changePct >= 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`px-4 py-2.5 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-2 border transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a65ff] ${
                  active
                    ? 'bg-[#071330] border-[#071330] text-white shadow-[0_6px_18px_rgba(7,19,48,0.18)]'
                    : 'bg-white border-slate-200 text-[#091124] hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[12.5px] font-semibold tabular-nums ${
                    positive
                      ? active
                        ? 'text-emerald-400'
                        : 'text-emerald-600'
                      : active
                      ? 'text-rose-400'
                      : 'text-rose-600'
                  }`}
                >
                  {positive ? '+' : ''}
                  {cat.changePct.toFixed(2)}%
                </span>
              </button>
            );
          })}
        </div>

        {/* Deep Navy Featured Market Showcase Card */}
        <div className="mt-5 relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#061334] via-[#0a2159] to-[#040c24] text-white p-5 sm:p-8 lg:p-10 shadow-[0_24px_60px_-20px_rgba(6,16,41,0.45)] border border-white/10">
          {/* Subtle atmospheric blue radial glow inside card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 w-[380px] h-[300px] bg-[#1e6bff]/20 blur-[90px] rounded-full"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left/Main Chart Column */}
            <div className="lg:col-span-7 flex flex-col">
              {/* Top row: Category label + Illustration pill + Play/Pause button */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#7aa8ff]">
                  {category.cardLabel}
                </span>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/12 text-[11px] font-semibold text-blue-100">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPlaying ? 'bg-[#4f8dff]' : 'bg-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Illustration</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause chart simulation' : 'Play chart simulation'}
                    className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 border border-white/12 inline-flex items-center justify-center text-white transition-colors"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                  </button>
                </div>
              </div>

              {/* Instrument Title */}
              <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                <h3 className="text-[18px] sm:text-[20px] font-bold tracking-tight text-white">
                  {instrument.symbol}
                </h3>
                <span className="text-[13.5px] font-medium text-blue-200/75">
                  {instrument.name}
                </span>
              </div>

              {/* Large Tabular Price + Change */}
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <span className="text-[36px] sm:text-[44px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-white">
                  {displayPrice.toLocaleString('en-US', {
                    minimumFractionDigits: instrument.decimals,
                    maximumFractionDigits: instrument.decimals,
                  })}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[12px] font-bold tabular-nums ${
                    isPositive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/25'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {instrument.changePct.toFixed(2)}%
                </span>
                <span className="text-[12.5px] font-medium text-blue-200/70">
                  {hoverIdx !== null ? 'Selected point' : 'Today'}
                </span>
              </div>

              {/* Smooth Area Chart SVG */}
              <div className="mt-6 relative h-[175px] sm:h-[210px] w-full select-none flex">
                {/* Main plot area */}
                <div
                  className="relative flex-1 h-full cursor-crosshair"
                  onMouseLeave={() => setHoverIdx(null)}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    const idx = Math.round(relX * (points.length - 1));
                    setHoverIdx(idx);
                  }}
                >
                  {/* Subtle horizontal gridlines */}
                  {yLabels.map((lbl, idx) => {
                    const topPct = (1 - (lbl - padMin) / totalRange) * 100;
                    return (
                      <div
                        key={idx}
                        aria-hidden="true"
                        className="absolute left-0 right-0 border-t border-slate-400/15"
                        style={{ top: `${topPct}%` }}
                      />
                    );
                  })}

                  {/* Vertical subtle grid */}
                  {[25, 50, 75].map((pct) => (
                    <div
                      key={pct}
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 border-l border-slate-400/10"
                      style={{ left: `${pct}%` }}
                    />
                  ))}

                  <svg
                    viewBox={`0 0 ${plotW} ${svgH}`}
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="avoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.44" />
                        <stop offset="100%" stopColor="#0a1f56" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path d={areaPath} fill="url(#avoAreaGrad)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#4f8dff"
                      strokeWidth="2.5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Perfectly circular HTML active indicator dot */}
                  {(() => {
                    const activeIdx = hoverIdx !== null ? hoverIdx : points.length - 1;
                    const leftPct = (activeIdx / (points.length - 1)) * 100;
                    const val = activeSeries[activeIdx];
                    const topPct = (1 - (val - padMin) / totalRange) * 100;
                    return (
                      <>
                        {hoverIdx !== null && (
                          <div
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 border-l border-dashed border-[#7dacff]/50 pointer-events-none"
                            style={{ left: `${leftPct}%` }}
                          />
                        )}
                        <div
                          aria-hidden="true"
                          className="absolute w-3.5 h-3.5 -ml-[7px] -mt-[7px] rounded-full bg-[#4f8dff]/30 flex items-center justify-center pointer-events-none"
                          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        >
                          <span className="w-2 h-2 rounded-full bg-white ring-2 ring-[#1a65ff]" />
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Crisp undistorted HTML right price axis */}
                <div className="relative w-[68px] sm:w-[76px] h-full pl-2.5 shrink-0 pointer-events-none">
                  {yLabels.map((lbl, idx) => {
                    const topPct = (1 - (lbl - padMin) / totalRange) * 100;
                    return (
                      <span
                        key={idx}
                        className="absolute left-2.5 -translate-y-1/2 text-[10.5px] font-mono tabular-nums text-blue-200/55"
                        style={{ top: `${topPct}%` }}
                      >
                        {lbl.toLocaleString('en-US', {
                          minimumFractionDigits: instrument.decimals,
                          maximumFractionDigits: instrument.decimals,
                        })}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Specs, Description, Instrument Pills & CTA */}
            <div className="lg:col-span-5 flex flex-col justify-between h-full lg:border-l lg:border-white/10 lg:pl-8">
              {/* 2×2 Specs Grid */}
              <div className="grid grid-cols-2 border-t border-white/10">
                <div className="pt-4 pb-4 pr-4 border-b border-r border-white/10">
                  <div className="text-[11.5px] font-medium text-blue-200/65">
                    Max. leverage
                  </div>
                  <div className="mt-1 text-[20px] sm:text-[22px] font-bold tabular-nums text-white">
                    {instrument.leverage}
                  </div>
                </div>
                <div className="pt-4 pb-4 pl-4 border-b border-white/10">
                  <div className="text-[11.5px] font-medium text-blue-200/65">
                    Trading hours
                  </div>
                  <div className="mt-1 text-[20px] sm:text-[22px] font-bold tabular-nums text-white">
                    {instrument.hours}
                  </div>
                </div>
                <div className="pt-4 pb-4 pr-4 border-b lg:border-b-0 border-r border-white/10">
                  <div className="text-[11.5px] font-medium text-blue-200/65">
                    Spreads from
                  </div>
                  <div className="mt-1 text-[20px] sm:text-[22px] font-bold tabular-nums text-white">
                    {instrument.spreadLabel}
                  </div>
                </div>
                <div className="pt-4 pb-4 pl-4 border-b lg:border-b-0 border-white/10">
                  <div className="text-[11.5px] font-medium text-blue-200/65">
                    Instruments
                  </div>
                  <div className="mt-1 text-[20px] sm:text-[22px] font-bold tabular-nums text-white">
                    {category.instrumentsCount}
                  </div>
                </div>
              </div>

              <div className="mt-5 lg:mt-8">
                <p className="text-[14px] leading-[1.6] text-blue-100/80">
                  {category.description}
                </p>

                {/* Interactive Instrument Symbol Selector Chips */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {category.instruments.map((inst, idx) => {
                    const active = idx === instrumentIdx;
                    return (
                      <button
                        key={inst.compactSymbol}
                        type="button"
                        onClick={() => {
                          setInstrumentIdx(idx);
                          setHoverIdx(null);
                          setTickOffset(0);
                        }}
                        className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold border transition-colors ${
                          active
                            ? 'bg-white/18 border-[#5b98ff] text-white'
                            : 'bg-white/5 border-white/14 text-blue-100/80 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {inst.compactSymbol}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onOpenAllMarkets}
                  className="mt-6 w-full py-3.5 px-6 rounded-xl bg-[#1e6bff] hover:bg-[#1453d9] active:scale-[0.99] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-[0_10px_24px_rgba(30,107,255,0.34)]"
                >
                  <span>All markets</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
