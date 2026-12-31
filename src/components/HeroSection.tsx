import { useState } from 'react';
import { ArrowRight, Check, ChevronLeft, Info, Signal, Wifi } from 'lucide-react';
import { HERO_CANDLES } from '../data/marketsData';

interface HeroSectionProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: 'standard' | 'raw' | 'pro') => void;
  onTryDemo: () => void;
}

const TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', '1D'] as const;

export function HeroSection({ onOpenAccount, onTryDemo }: HeroSectionProps) {
  const [timeframe, setTimeframe] = useState<(typeof TIMEFRAMES)[number]>('15m');
  const [orderNotice, setOrderNotice] = useState<{ side: 'BUY' | 'SELL'; price: string; key: number }>({
    side: 'BUY',
    price: '2,384.40',
    key: 0,
  });

  const data = HERO_CANDLES[timeframe];

  // Compute chart scaling cleanly inside SVG viewBox
  const minVal = Math.min(...data.candles.map((c) => c.low));
  const maxVal = Math.max(...data.candles.map((c) => c.high));
  const range = Math.max(maxVal - minVal, 0.5);
  const padMin = minVal - range * 0.14;
  const padMax = maxVal + range * 0.14;
  const totalRange = padMax - padMin;

  const chartWidth = 228;
  const chartHeight = 148;
  const plotRight = 186;
  const candleStep = plotRight / data.candles.length;

  const yForPrice = (val: number) =>
    chartHeight - ((val - padMin) / totalRange) * chartHeight;

  const handleSimulatedOrder = (side: 'BUY' | 'SELL') => {
    setOrderNotice({
      side,
      price: side === 'BUY' ? data.buy : data.sell,
      key: Date.now(),
    });
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-white pt-8 pb-10 sm:pt-12 sm:pb-14 lg:pt-16 lg:pb-20"
    >
      {/* Signature diagonal geometric blue stripes matching screenshot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Top-right soft blue diagonal ribbon */}
        <div
          className="absolute -top-24 right-[-18%] sm:right-[-6%] lg:right-[6%] w-[72px] sm:w-[110px] lg:w-[140px] h-[160%] bg-[#e6eeff]/85 origin-top-right rotate-[20deg]"
        />
        {/* Mid-right softer pale ribbon */}
        <div
          className="absolute top-[18%] right-[8%] sm:right-[16%] lg:right-[22%] w-[52px] sm:w-[86px] lg:w-[112px] h-[140%] bg-[#edf3ff]/80 origin-top-right rotate-[20deg]"
        />
        {/* Vibrant royal-blue diagonal beam behind phone lower-right */}
        <div
          className="absolute top-[42%] sm:top-[30%] right-[-14%] sm:right-[-4%] lg:right-[2%] w-[96px] sm:w-[140px] lg:w-[180px] h-[120%] bg-gradient-to-b from-[#3478ff] to-[#1a65ff] origin-top-right rotate-[20deg]"
        />
        {/* Subtle bottom-left pale wash */}
        <div
          className="absolute bottom-[-10%] left-[12%] w-[44px] h-[75%] bg-[#f0f5ff]/75 rotate-[20deg] hidden sm:block"
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left column: Copy & Actions */}
          <div className="lg:col-span-6 z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eef4ff] border border-[#dbe7ff] mb-5">
              <span className="w-2 h-2 rounded-full bg-[#4d8bff]" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#1a65ff]">
                GLOBAL CFD BROKER
              </span>
            </div>

            <h1 className="text-[40px] sm:text-[52px] lg:text-[62px] leading-[1.06] font-extrabold tracking-[-0.03em] text-[#091124] [text-wrap:balance]">
              Where Traders
              <br />
              <span className="text-[#1a65ff]">Come To Grow.</span>
            </h1>

            <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.6] text-[#4b5870] max-w-[490px]">
              Competitive spreads, fast execution and transparent trading conditions,
              combined with Copy Trading and powerful trading solutions, all in one place.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:gap-3.5">
              <button
                type="button"
                onClick={() => onOpenAccount('live', 'raw')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.99] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-[0_8px_24px_rgba(26,101,255,0.28)] whitespace-nowrap"
              >
                <span>Open live account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTryDemo}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#091124] text-[15px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                Open demo account
              </button>
            </div>

            <div className="mt-5 flex items-center gap-2 text-[13px] font-medium text-slate-500">
              <span>MetaTrader 5</span>
              <span aria-hidden="true" className="text-slate-300">•</span>
              <span>CFDs on 5 markets</span>
            </div>
          </div>

          {/* Right column: Tilted iPhone mockup + floating cards */}
          <div className="lg:col-span-6 relative flex justify-center items-center py-6 sm:py-8 lg:py-4">
            <div className="relative w-[300px] sm:w-[330px] lg:w-[350px] flex justify-center">
              {/* Soft ground shadow underneath tilted phone */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[78%] h-8 bg-[#0a1a3d]/20 blur-2xl rounded-full"
              />

              {/* Phone outer bezel tilted -6deg exactly like screenshot */}
              <div className="relative w-[252px] sm:w-[274px] rounded-[42px] bg-[#0b101b] p-[9px] shadow-[0_28px_60px_-14px_rgba(6,16,41,0.48),0_0_0_1px_rgba(255,255,255,0.12)_inset] -rotate-[6deg] hover:-rotate-[3deg] transition-transform duration-300 ease-out">
                {/* Side hardware button hints */}
                <span aria-hidden="true" className="absolute -left-[2.5px] top-24 w-[2.5px] h-7 rounded-l bg-slate-700" />
                <span aria-hidden="true" className="absolute -left-[2.5px] top-36 w-[2.5px] h-11 rounded-l bg-slate-700" />
                <span aria-hidden="true" className="absolute -right-[2.5px] top-28 w-[2.5px] h-14 rounded-r bg-slate-700" />

                {/* Inner OLED dark trading screen */}
                <div className="relative rounded-[33px] bg-gradient-to-b from-[#070e1f] via-[#060d1d] to-[#040812] text-white overflow-hidden px-3.5 pt-2.5 pb-3.5">
                  {/* iOS Status Bar + Dynamic Island */}
                  <div className="flex items-center justify-between text-[10px] font-semibold text-white/90 mb-2.5 px-1">
                    <span className="tabular-nums">9:41</span>
                    <div className="w-[62px] h-[18px] bg-black rounded-full border border-white/5" />
                    <div className="flex items-center gap-1">
                      <Signal className="w-2.5 h-2.5" />
                      <Wifi className="w-2.5 h-2.5" />
                      <span className="w-4 h-2 border border-white/70 rounded-[2px] inline-flex items-center p-[1px]">
                        <span className="w-full h-full bg-white rounded-[1px]" />
                      </span>
                    </div>
                  </div>

                  {/* Instrument header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                      <div>
                        <div className="text-[12px] font-bold leading-tight tracking-tight">XAU/USD</div>
                        <div className="text-[9px] text-slate-400 leading-tight">Gold / US Dollar</div>
                      </div>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-white/5 border border-white/10 inline-flex items-center justify-center text-[9px] text-slate-300">
                      5m
                    </span>
                  </div>

                  {/* Illustration pill inside phone */}
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 border border-white/10 text-[9px] font-semibold text-slate-200 mb-1.5">
                    <Info className="w-2.5 h-2.5 text-slate-300" />
                    <span>Illustration</span>
                  </div>

                  {/* Hero price & percentage */}
                  <div className="text-[28px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-white">
                    {data.price}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 mb-2.5">
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-bold tabular-nums">
                      {data.change}
                    </span>
                    <span className="text-[9px] text-slate-400 font-medium">Today</span>
                  </div>

                  {/* Interactive Timeframe selector */}
                  <div className="flex items-center justify-between gap-0.5 mb-2 border-b border-white/10 pb-1.5">
                    {TIMEFRAMES.map((tf) => {
                      const active = tf === timeframe;
                      return (
                        <button
                          key={tf}
                          type="button"
                          onClick={() => setTimeframe(tf)}
                          className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold transition-colors ${
                            active
                              ? 'bg-[#1a65ff]/25 text-[#5c98ff] border border-[#1a65ff]/45'
                              : 'text-slate-400 hover:text-white border border-transparent'
                          }`}
                        >
                          {tf}
                        </button>
                      );
                    })}
                  </div>

                  {/* Candlestick Chart SVG */}
                  <div className="relative h-[148px] w-full mb-2.5">
                    <svg
                      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                      className="w-full h-full overflow-visible"
                      aria-label="XAU/USD illustrative candlestick chart"
                    >
                      {/* Horizontal dashed gridlines & labels */}
                      {data.levels.map((lvl, idx) => {
                        const y = 10 + (idx / (data.levels.length - 1)) * (chartHeight - 20);
                        return (
                          <g key={lvl}>
                            <line
                              x1="0"
                              y1={y}
                              x2={plotRight}
                              y2={y}
                              stroke="rgba(148,163,184,0.16)"
                              strokeDasharray="2 3"
                              strokeWidth="0.7"
                            />
                            <text
                              x={plotRight + 5}
                              y={y + 3}
                              fill="#64748b"
                              fontSize="7.5"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {lvl}
                            </text>
                          </g>
                        );
                      })}

                      {/* Current price dashed line & blue label tag */}
                      {(() => {
                        const lastClose = data.candles[data.candles.length - 1].close;
                        const y = yForPrice(lastClose);
                        return (
                          <g>
                            <line
                              x1="0"
                              y1={y}
                              x2={plotRight}
                              y2={y}
                              stroke="#2563eb"
                              strokeDasharray="2 2"
                              strokeWidth="0.9"
                            />
                            <rect
                              x={plotRight + 2}
                              y={y - 6.5}
                              width="38"
                              height="13"
                              rx="3"
                              fill="#1a65ff"
                            />
                            <text
                              x={plotRight + 21}
                              y={y + 2.5}
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="7"
                              fontWeight="600"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {data.sell}
                            </text>
                          </g>
                        );
                      })()}

                      {/* Candlesticks */}
                      {data.candles.map((c, idx) => {
                        const bullish = c.close >= c.open;
                        const cx = idx * candleStep + candleStep * 0.5;
                        const bodyTop = yForPrice(Math.max(c.open, c.close));
                        const bodyBottom = yForPrice(Math.min(c.open, c.close));
                        const bodyHeight = Math.max(bodyBottom - bodyTop, 2.5);
                        const wickTop = yForPrice(c.high);
                        const wickBottom = yForPrice(c.low);
                        const color = bullish ? '#2b7fff' : '#d8e4ff';

                        return (
                          <g key={idx}>
                            <line
                              x1={cx}
                              y1={wickTop}
                              x2={cx}
                              y2={wickBottom}
                              stroke={color}
                              strokeWidth="1"
                              strokeLinecap="round"
                            />
                            <rect
                              x={cx - candleStep * 0.28}
                              y={bodyTop}
                              width={candleStep * 0.56}
                              height={bodyHeight}
                              rx="1"
                              fill={color}
                            />
                            {c.marker && (
                              <g transform={`translate(${cx - 18}, ${wickTop - 16})`}>
                                <rect
                                  width="36"
                                  height="11"
                                  rx="2.5"
                                  fill="#1a65ff"
                                />
                                <text
                                  x="18"
                                  y="7.8"
                                  textAnchor="middle"
                                  fill="#ffffff"
                                  fontSize="6.2"
                                  fontWeight="700"
                                >
                                  {c.markerLabel}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Sell / Buy interactive buttons inside phone */}
                  <div className="grid grid-cols-2 gap-2 mb-2.5">
                    <button
                      type="button"
                      onClick={() => handleSimulatedOrder('SELL')}
                      className="rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.97] border border-white/10 px-2.5 py-2 text-left transition-all"
                    >
                      <div className="text-[8.5px] text-slate-300 font-medium">Sell</div>
                      <div className="text-[12px] font-bold tabular-nums text-white leading-tight mt-0.5">
                        {data.sell}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulatedOrder('BUY')}
                      className="rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.97] px-2.5 py-2 text-left transition-all shadow-[0_4px_12px_rgba(26,101,255,0.45)]"
                    >
                      <div className="text-[8.5px] text-blue-100 font-medium">Buy</div>
                      <div className="text-[12px] font-bold tabular-nums text-white leading-tight mt-0.5">
                        {data.buy}
                      </div>
                    </button>
                  </div>

                  {/* High / Low / Spread summary strip */}
                  <div className="grid grid-cols-3 pt-2 border-t border-white/10 text-[8.5px]">
                    <div>
                      <div className="text-slate-400">High</div>
                      <div className="font-bold tabular-nums text-white">{data.high}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-slate-400">Low</div>
                      <div className="font-bold tabular-nums text-white">{data.low}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-slate-400">Spread</div>
                      <div className="font-bold tabular-nums text-white">{data.spread}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Card Right: Spreads from 0.0 pips RAW account */}
              <div className="absolute -right-2 sm:-right-6 top-6 sm:top-8 z-20 bg-white rounded-2xl border border-slate-100 shadow-[0_14px_34px_rgba(10,20,45,0.12)] px-3.5 py-2.5 sm:px-4 sm:py-3">
                <div className="text-[10.5px] font-medium text-slate-500 leading-tight">
                  Spreads from
                </div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-[22px] sm:text-[25px] font-extrabold leading-none tracking-tight text-[#1a65ff] tabular-nums">
                    0.0
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600">pips</span>
                </div>
                <div className="mt-0.5 text-[10px] font-semibold text-slate-400 leading-tight">
                  RAW account
                </div>
              </div>

              {/* Floating Card Left: Order executed toast */}
              <div
                key={orderNotice.key}
                className="absolute -left-2 sm:-left-8 bottom-[26%] z-20 bg-white rounded-2xl border border-slate-100 shadow-[0_14px_34px_rgba(10,20,45,0.14)] px-3 py-2.5 sm:px-3.5 sm:py-3 flex items-center gap-2.5 max-w-[205px] sm:max-w-[225px]"
              >
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#1a65ff] text-white inline-flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.8]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11.5px] font-bold text-[#091124] leading-tight">
                    Order executed
                  </div>
                  <div className="mt-0.5 text-[9.5px] font-medium text-slate-500 tabular-nums truncate">
                    {orderNotice.side} 1.00 XAU/USD @ {orderNotice.price}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
