export interface CandlePoint {
  open: number;
  high: number;
  low: number;
  close: number;
  marker?: 'BUY' | 'SELL';
  markerLabel?: string;
}

export interface InstrumentData {
  symbol: string;
  compactSymbol: string;
  name: string;
  price: number;
  decimals: number;
  changePct: number;
  spreadLabel: string;
  leverage: string;
  hours: string;
  series: number[];
}

export interface MarketCategory {
  id: 'metals' | 'forex' | 'indices' | 'energy' | 'crypto';
  label: string;
  cardLabel: string;
  changePct: number;
  description: string;
  maxLeverage: string;
  tradingHours: string;
  spreadsFrom: string;
  instrumentsCount: number;
  instruments: InstrumentData[];
}

export interface TickerItem {
  symbol: string;
  price: string;
  changePct: number;
}

export interface AccountType {
  id: 'standard' | 'raw' | 'pro';
  name: string;
  popular?: boolean;
  tagline: string;
  spreadFrom: string;
  minDeposit: string;
  commission: string;
  maxLeverage: string;
  execution: string;
  stopOut: string;
  swapFree: string;
  platforms: string;
  orderTypes: string;
}

export interface CopyStrategy {
  id: string;
  name: string;
  trader: string;
  returnPct: string;
  winRate: string;
  drawdown: string;
  followers: string;
  minAmount: string;
  focus: string;
}

export const LANGUAGES = [
  { code: 'EN', label: 'English' },
  { code: 'BN', label: 'বাংলা' },
  { code: 'ES', label: 'Español' },
  { code: 'DE', label: 'Deutsch' },
] as const;

export const TICKER_ITEMS: TickerItem[] = [
  { symbol: 'EUR/USD', price: '1.08452', changePct: 0.15 },
  { symbol: 'GBP/USD', price: '1.27378', changePct: -0.38 },
  { symbol: 'XAU/USD', price: '2,386.42', changePct: 0.16 },
  { symbol: 'US30', price: '39,482.5', changePct: 0.42 },
  { symbol: 'NAS100', price: '18,640.2', changePct: 0.61 },
  { symbol: 'BTC/USD', price: '67,245.0', changePct: 1.24 },
  { symbol: 'USOIL', price: '78.34', changePct: -0.27 },
  { symbol: 'XAG/USD', price: '29.845', changePct: 0.31 },
  { symbol: 'USD/JPY', price: '155.82', changePct: 0.14 },
];

export const HERO_CANDLES: Record<string, { price: string; change: string; sell: string; buy: string; high: string; low: string; spread: string; levels: string[]; candles: CandlePoint[] }> = {
  '1m': {
    price: '2,384.61',
    change: '+0.18%',
    sell: '2,384.55',
    buy: '2,384.67',
    high: '2,385.10',
    low: '2,383.80',
    spread: '0.12',
    levels: ['2,385.10', '2,384.72', '2,384.35', '2,383.98', '2,383.60'],
    candles: [
      { open: 2383.95, high: 2384.20, low: 2383.82, close: 2384.12 },
      { open: 2384.12, high: 2384.26, low: 2383.95, close: 2384.02 },
      { open: 2384.02, high: 2384.34, low: 2383.96, close: 2384.28 },
      { open: 2384.28, high: 2384.55, low: 2384.18, close: 2384.48, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2384.48, high: 2384.56, low: 2384.30, close: 2384.36 },
      { open: 2384.36, high: 2384.68, low: 2384.31, close: 2384.62 },
      { open: 2384.62, high: 2384.85, low: 2384.48, close: 2384.54 },
      { open: 2384.54, high: 2384.90, low: 2384.45, close: 2384.79 },
      { open: 2384.79, high: 2385.02, low: 2384.65, close: 2384.68 },
      { open: 2384.68, high: 2384.82, low: 2384.48, close: 2384.58 },
      { open: 2384.58, high: 2384.76, low: 2384.42, close: 2384.66 },
      { open: 2384.66, high: 2384.78, low: 2384.48, close: 2384.61 },
    ],
  },
  '5m': {
    price: '2,384.24',
    change: '+0.24%',
    sell: '2,384.18',
    buy: '2,384.30',
    high: '2,385.85',
    low: '2,382.90',
    spread: '0.12',
    levels: ['2,385.85', '2,385.10', '2,384.35', '2,383.60', '2,382.85'],
    candles: [
      { open: 2383.20, high: 2383.68, low: 2383.00, close: 2383.52 },
      { open: 2383.52, high: 2383.85, low: 2383.35, close: 2383.42 },
      { open: 2383.42, high: 2384.15, low: 2383.38, close: 2384.02 },
      { open: 2384.02, high: 2384.62, low: 2383.92, close: 2384.50 },
      { open: 2384.50, high: 2384.75, low: 2384.12, close: 2384.25 },
      { open: 2384.25, high: 2384.95, low: 2384.10, close: 2384.82, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2384.82, high: 2385.32, low: 2384.68, close: 2385.15 },
      { open: 2385.15, high: 2385.48, low: 2384.65, close: 2384.78 },
      { open: 2384.78, high: 2385.05, low: 2384.30, close: 2384.42 },
      { open: 2384.42, high: 2384.72, low: 2384.15, close: 2384.64 },
      { open: 2384.64, high: 2384.80, low: 2384.10, close: 2384.32 },
      { open: 2384.32, high: 2384.58, low: 2384.05, close: 2384.24 },
    ],
  },
  '15m': {
    price: '2,383.92',
    change: '+0.29%',
    sell: '2,384.61',
    buy: '2,384.73',
    high: '2,386.20',
    low: '2,382.94',
    spread: '0.12',
    levels: ['2,386.72', '2,385.65', '2,384.61', '2,383.49', '2,382.38'],
    candles: [
      { open: 2383.10, high: 2383.75, low: 2382.80, close: 2383.50 },
      { open: 2383.50, high: 2383.90, low: 2383.10, close: 2383.25 },
      { open: 2383.25, high: 2384.10, low: 2383.10, close: 2383.98 },
      { open: 2383.98, high: 2384.25, low: 2383.62, close: 2383.72 },
      { open: 2383.72, high: 2384.95, low: 2383.60, close: 2384.78, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2384.78, high: 2385.55, low: 2384.58, close: 2385.38 },
      { open: 2385.38, high: 2385.75, low: 2384.92, close: 2385.08 },
      { open: 2385.08, high: 2385.40, low: 2384.42, close: 2384.52 },
      { open: 2384.52, high: 2385.12, low: 2384.35, close: 2384.95, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2384.95, high: 2385.95, low: 2384.82, close: 2385.62 },
      { open: 2385.62, high: 2385.90, low: 2384.55, close: 2384.72 },
      { open: 2384.72, high: 2385.18, low: 2384.38, close: 2384.61 },
    ],
  },
  '1H': {
    price: '2,385.18',
    change: '+0.41%',
    sell: '2,385.12',
    buy: '2,385.24',
    high: '2,388.40',
    low: '2,379.50',
    spread: '0.12',
    levels: ['2,388.40', '2,386.10', '2,383.80', '2,381.50', '2,379.20'],
    candles: [
      { open: 2380.20, high: 2382.10, low: 2379.60, close: 2381.70 },
      { open: 2381.70, high: 2382.80, low: 2380.90, close: 2381.20 },
      { open: 2381.20, high: 2383.40, low: 2381.00, close: 2383.10 },
      { open: 2383.10, high: 2384.50, low: 2382.70, close: 2384.10 },
      { open: 2384.10, high: 2384.90, low: 2382.80, close: 2383.30 },
      { open: 2383.30, high: 2385.60, low: 2383.10, close: 2385.20, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2385.20, high: 2386.80, low: 2384.90, close: 2386.40 },
      { open: 2386.40, high: 2387.90, low: 2385.80, close: 2387.10 },
      { open: 2387.10, high: 2388.20, low: 2385.40, close: 2385.90 },
      { open: 2385.90, high: 2386.70, low: 2384.60, close: 2386.20 },
      { open: 2386.20, high: 2386.60, low: 2384.80, close: 2385.40 },
      { open: 2385.40, high: 2385.90, low: 2384.50, close: 2385.18 },
    ],
  },
  '4H': {
    price: '2,386.42',
    change: '+0.64%',
    sell: '2,386.36',
    buy: '2,386.48',
    high: '2,394.20',
    low: '2,368.80',
    spread: '0.12',
    levels: ['2,394.00', '2,387.50', '2,381.00', '2,374.50', '2,368.00'],
    candles: [
      { open: 2370.50, high: 2375.20, low: 2369.00, close: 2374.20 },
      { open: 2374.20, high: 2376.80, low: 2372.10, close: 2373.40 },
      { open: 2373.40, high: 2379.50, low: 2372.80, close: 2378.80 },
      { open: 2378.80, high: 2382.40, low: 2377.20, close: 2381.50 },
      { open: 2381.50, high: 2384.00, low: 2378.40, close: 2379.80 },
      { open: 2379.80, high: 2386.10, low: 2378.90, close: 2385.20, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2385.20, high: 2390.40, low: 2384.10, close: 2389.00 },
      { open: 2389.00, high: 2393.50, low: 2387.40, close: 2391.20 },
      { open: 2391.20, high: 2392.80, low: 2386.50, close: 2387.60 },
      { open: 2387.60, high: 2389.40, low: 2384.90, close: 2388.30 },
      { open: 2388.30, high: 2389.00, low: 2385.20, close: 2386.90 },
      { open: 2386.90, high: 2388.10, low: 2385.40, close: 2386.42 },
    ],
  },
  '1D': {
    price: '2,386.42',
    change: '+1.18%',
    sell: '2,386.36',
    buy: '2,386.48',
    high: '2,412.60',
    low: '2,332.00',
    spread: '0.12',
    levels: ['2,412.00', '2,392.00', '2,372.00', '2,352.00', '2,332.00'],
    candles: [
      { open: 2338.00, high: 2352.00, low: 2334.00, close: 2349.00 },
      { open: 2349.00, high: 2359.00, low: 2342.00, close: 2345.00 },
      { open: 2345.00, high: 2368.00, low: 2343.00, close: 2364.00 },
      { open: 2364.00, high: 2376.00, low: 2358.00, close: 2372.00 },
      { open: 2372.00, high: 2381.00, low: 2361.00, close: 2365.00 },
      { open: 2365.00, high: 2386.00, low: 2363.00, close: 2382.00, marker: 'BUY', markerLabel: 'BUY 1.00' },
      { open: 2382.00, high: 2398.00, low: 2378.00, close: 2394.00 },
      { open: 2394.00, high: 2409.00, low: 2389.00, close: 2404.00 },
      { open: 2404.00, high: 2411.00, low: 2391.00, close: 2395.00 },
      { open: 2395.00, high: 2402.00, low: 2384.00, close: 2398.00 },
      { open: 2398.00, high: 2401.00, low: 2382.00, close: 2389.00 },
      { open: 2389.00, high: 2394.00, low: 2381.00, close: 2386.42 },
    ],
  },
};

export const MARKET_CATEGORIES: MarketCategory[] = [
  {
    id: 'metals',
    label: 'Metal CFDs',
    cardLabel: 'METAL CFDS',
    changePct: 0.16,
    description: 'Trade CFDs on gold, silver and platinum on competitive terms.',
    maxLeverage: '1:500',
    tradingHours: '24/5',
    spreadsFrom: '0.12 USD',
    instrumentsCount: 6,
    instruments: [
      {
        symbol: 'XAU/USD',
        compactSymbol: 'XAUUSD',
        name: 'Gold / US Dollar',
        price: 2386.42,
        decimals: 2,
        changePct: 0.16,
        spreadLabel: '0.12 USD',
        leverage: '1:500',
        hours: '24/5',
        series: [2383.15, 2383.62, 2383.34, 2384.05, 2384.42, 2383.90, 2383.78, 2384.65, 2385.18, 2384.92, 2384.22, 2384.78, 2385.44, 2385.08, 2385.76, 2386.12, 2385.94, 2386.42],
      },
      {
        symbol: 'XAG/USD',
        compactSymbol: 'XAGUSD',
        name: 'Silver / US Dollar',
        price: 29.845,
        decimals: 3,
        changePct: 0.31,
        spreadLabel: '0.018 USD',
        leverage: '1:200',
        hours: '24/5',
        series: [29.62, 29.66, 29.64, 29.70, 29.68, 29.74, 29.79, 29.75, 29.77, 29.81, 29.78, 29.82, 29.80, 29.84, 29.81, 29.85, 29.83, 29.845],
      },
      {
        symbol: 'XPT/USD',
        compactSymbol: 'XPTUSD',
        name: 'Platinum / US Dollar',
        price: 984.60,
        decimals: 2,
        changePct: -0.22,
        spreadLabel: '1.80 USD',
        leverage: '1:100',
        hours: '24/5',
        series: [988.20, 987.40, 987.90, 986.80, 986.40, 987.10, 986.20, 985.50, 985.90, 985.20, 985.60, 984.90, 985.30, 984.70, 985.10, 984.40, 984.90, 984.60],
      },
    ],
  },
  {
    id: 'forex',
    label: 'Forex CFDs',
    cardLabel: 'FOREX CFDS',
    changePct: 0.14,
    description: 'Access major, minor and exotic currency pairs with deep institutional liquidity.',
    maxLeverage: '1:500',
    tradingHours: '24/5',
    spreadsFrom: '0.0 pips',
    instrumentsCount: 54,
    instruments: [
      {
        symbol: 'EUR/USD',
        compactSymbol: 'EURUSD',
        name: 'Euro / US Dollar',
        price: 1.08452,
        decimals: 5,
        changePct: 0.15,
        spreadLabel: '0.0 pips',
        leverage: '1:500',
        hours: '24/5',
        series: [1.0828, 1.0831, 1.0829, 1.0833, 1.0836, 1.0834, 1.0838, 1.0837, 1.0841, 1.0839, 1.0842, 1.0840, 1.0844, 1.0842, 1.0846, 1.0844, 1.0847, 1.08452],
      },
      {
        symbol: 'GBP/USD',
        compactSymbol: 'GBPUSD',
        name: 'British Pound / US Dollar',
        price: 1.27378,
        decimals: 5,
        changePct: -0.38,
        spreadLabel: '0.2 pips',
        leverage: '1:500',
        hours: '24/5',
        series: [1.2788, 1.2782, 1.2785, 1.2776, 1.2772, 1.2774, 1.2768, 1.2763, 1.2766, 1.2759, 1.2754, 1.2758, 1.2750, 1.2746, 1.2749, 1.2741, 1.2742, 1.27378],
      },
      {
        symbol: 'USD/JPY',
        compactSymbol: 'USDJPY',
        name: 'US Dollar / Japanese Yen',
        price: 155.824,
        decimals: 3,
        changePct: 0.14,
        spreadLabel: '0.1 pips',
        leverage: '1:500',
        hours: '24/5',
        series: [155.42, 155.48, 155.45, 155.52, 155.58, 155.54, 155.61, 155.65, 155.62, 155.68, 155.72, 155.70, 155.76, 155.73, 155.79, 155.81, 155.78, 155.824],
      },
    ],
  },
  {
    id: 'indices',
    label: 'Index CFDs',
    cardLabel: 'INDEX CFDS',
    changePct: 0.42,
    description: 'Trade leading global equity benchmarks with flexible sizing and tight spreads.',
    maxLeverage: '1:200',
    tradingHours: '23/5',
    spreadsFrom: '0.5 pts',
    instrumentsCount: 14,
    instruments: [
      {
        symbol: 'US30',
        compactSymbol: 'US30',
        name: 'Wall Street 30 Index',
        price: 39482.5,
        decimals: 1,
        changePct: 0.42,
        spreadLabel: '1.2 pts',
        leverage: '1:200',
        hours: '23/5',
        series: [39310, 39340, 39325, 39360, 39385, 39370, 39402, 39418, 39405, 39435, 39450, 39440, 39462, 39455, 39478, 39470, 39489, 39482.5],
      },
      {
        symbol: 'NAS100',
        compactSymbol: 'NAS100',
        name: 'US Tech 100 Index',
        price: 18640.2,
        decimals: 1,
        changePct: 0.61,
        spreadLabel: '0.8 pts',
        leverage: '1:200',
        hours: '23/5',
        series: [18520, 18542, 18530, 18558, 18570, 18565, 18588, 18602, 18595, 18612, 18625, 18618, 18634, 18628, 18645, 18636, 18648, 18640.2],
      },
      {
        symbol: 'SPX500',
        compactSymbol: 'SPX500',
        name: 'US 500 Index',
        price: 5312.8,
        decimals: 1,
        changePct: 0.34,
        spreadLabel: '0.5 pts',
        leverage: '1:200',
        hours: '23/5',
        series: [5294, 5297, 5295, 5299, 5301, 5300, 5303, 5305, 5304, 5307, 5309, 5308, 5311, 5309, 5312, 5310, 5313, 5312.8],
      },
    ],
  },
  {
    id: 'energy',
    label: 'Energy CFDs',
    cardLabel: 'ENERGY CFDS',
    changePct: -0.27,
    description: 'Speculate on global oil and natural gas price swings without physical delivery.',
    maxLeverage: '1:100',
    tradingHours: '23/5',
    spreadsFrom: '0.03 USD',
    instrumentsCount: 5,
    instruments: [
      {
        symbol: 'USOIL',
        compactSymbol: 'USOIL',
        name: 'WTI Crude Oil',
        price: 78.34,
        decimals: 2,
        changePct: -0.27,
        spreadLabel: '0.03 USD',
        leverage: '1:100',
        hours: '23/5',
        series: [78.62, 78.58, 78.60, 78.52, 78.49, 78.54, 78.46, 78.42, 78.45, 78.39, 78.36, 78.41, 78.35, 78.32, 78.38, 78.33, 78.36, 78.34],
      },
      {
        symbol: 'UKOIL',
        compactSymbol: 'UKOIL',
        name: 'Brent Crude Oil',
        price: 82.68,
        decimals: 2,
        changePct: -0.19,
        spreadLabel: '0.04 USD',
        leverage: '1:100',
        hours: '23/5',
        series: [82.88, 82.84, 82.86, 82.80, 82.76, 82.79, 82.74, 82.72, 82.75, 82.70, 82.68, 82.72, 82.69, 82.65, 82.70, 82.66, 82.70, 82.68],
      },
      {
        symbol: 'NGAS',
        compactSymbol: 'NGAS',
        name: 'Henry Hub Natural Gas',
        price: 2.548,
        decimals: 3,
        changePct: 0.48,
        spreadLabel: '0.005 USD',
        leverage: '1:50',
        hours: '23/5',
        series: [2.521, 2.524, 2.520, 2.528, 2.532, 2.529, 2.535, 2.539, 2.536, 2.541, 2.544, 2.540, 2.545, 2.542, 2.547, 2.544, 2.549, 2.548],
      },
    ],
  },
  {
    id: 'crypto',
    label: 'Crypto CFDs',
    cardLabel: 'CRYPTO CFDS',
    changePct: 1.24,
    description: 'Trade major digital assets around the clock with no external wallet required.',
    maxLeverage: '1:50',
    tradingHours: '24/7',
    spreadsFrom: '12.0 USD',
    instrumentsCount: 18,
    instruments: [
      {
        symbol: 'BTC/USD',
        compactSymbol: 'BTCUSD',
        name: 'Bitcoin / US Dollar',
        price: 67245.0,
        decimals: 1,
        changePct: 1.24,
        spreadLabel: '12.0 USD',
        leverage: '1:50',
        hours: '24/7',
        series: [66420, 66510, 66480, 66620, 66710, 66680, 66840, 66920, 66880, 67010, 67120, 67040, 67180, 67110, 67220, 67190, 67280, 67245.0],
      },
      {
        symbol: 'ETH/USD',
        compactSymbol: 'ETHUSD',
        name: 'Ethereum / US Dollar',
        price: 3542.6,
        decimals: 1,
        changePct: 0.92,
        spreadLabel: '1.8 USD',
        leverage: '1:50',
        hours: '24/7',
        series: [3508, 3512, 3510, 3518, 3522, 3519, 3526, 3530, 3527, 3533, 3538, 3535, 3540, 3536, 3544, 3539, 3545, 3542.6],
      },
      {
        symbol: 'SOL/USD',
        compactSymbol: 'SOLUSD',
        name: 'Solana / US Dollar',
        price: 168.45,
        decimals: 2,
        changePct: 2.14,
        spreadLabel: '0.25 USD',
        leverage: '1:20',
        hours: '24/7',
        series: [164.8, 165.1, 164.9, 165.6, 166.1, 165.8, 166.5, 167.0, 166.8, 167.4, 167.9, 167.5, 168.1, 167.8, 168.3, 168.0, 168.6, 168.45],
      },
    ],
  },
];

export const ACCOUNT_TYPES: AccountType[] = [
  {
    id: 'standard',
    name: 'Standard',
    tagline: 'Simple spread pricing with zero commission.',
    spreadFrom: '1.2',
    minDeposit: '$0',
    commission: '$0',
    maxLeverage: '1:500',
    execution: 'Market',
    stopOut: '20%',
    swapFree: 'Available',
    platforms: 'MetaTrader 5',
    orderTypes: 'All orders',
  },
  {
    id: 'raw',
    name: 'Raw',
    popular: true,
    tagline: 'Raw interbank spreads plus commission.',
    spreadFrom: '0.0',
    minDeposit: '$0',
    commission: '$3.50 / lot',
    maxLeverage: '1:500',
    execution: 'Market',
    stopOut: '20%',
    swapFree: 'Available',
    platforms: 'MetaTrader 5',
    orderTypes: 'All orders',
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Low commission-free spreads for active traders.',
    spreadFrom: '0.6',
    minDeposit: '$500',
    commission: '$0',
    maxLeverage: '1:500',
    execution: 'Instant / Market',
    stopOut: '20%',
    swapFree: 'Available',
    platforms: 'MetaTrader 5',
    orderTypes: 'All orders',
  },
];

export const COPY_STRATEGIES: CopyStrategy[] = [
  {
    id: 'gold-momentum',
    name: 'XAU Momentum Core',
    trader: 'A. Lindholm',
    returnPct: '+28.4%',
    winRate: '68%',
    drawdown: '6.2%',
    followers: '1,248',
    minAmount: '$100',
    focus: 'Metals · Intraday',
  },
  {
    id: 'fx-macro',
    name: 'Major FX Balanced',
    trader: 'R. Takahashi',
    returnPct: '+19.7%',
    winRate: '71%',
    drawdown: '4.5%',
    followers: '892',
    minAmount: '$50',
    focus: 'Forex · Swing',
  },
  {
    id: 'index-pulse',
    name: 'US Index Trend',
    trader: 'M. Kovacs',
    returnPct: '+34.1%',
    winRate: '64%',
    drawdown: '8.9%',
    followers: '640',
    minAmount: '$250',
    focus: 'Indices · Momentum',
  },
];
