import { AvoLogo } from './AvoLogo';

interface FooterProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: 'standard' | 'raw' | 'pro') => void;
  onCompareAccounts: () => void;
  onOpenAllMarkets: () => void;
}

export function Footer({
  onOpenAccount,
  onCompareAccounts,
  onOpenAllMarkets,
}: FooterProps) {
  return (
    <footer className="bg-[#061029] text-white pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-4">
            <AvoLogo inverted />
            <p className="mt-4 text-[13.5px] leading-[1.6] text-slate-300/80 max-w-xs">
              Global CFD broker offering competitive spreads, fast execution,
              MetaTrader 5 access, and transparent Copy Trading.
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 text-[13.5px]">
            <div>
              <h4 className="font-bold text-white mb-3">Markets</h4>
              <ul className="space-y-2.5 text-slate-300/80">
                <li>
                  <a href="#markets" className="hover:text-white transition-colors">
                    Metal CFDs
                  </a>
                </li>
                <li>
                  <a href="#markets" className="hover:text-white transition-colors">
                    Forex CFDs
                  </a>
                </li>
                <li>
                  <a href="#markets" className="hover:text-white transition-colors">
                    Index &amp; Energy CFDs
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAllMarkets}
                    className="hover:text-white transition-colors"
                  >
                    All Markets
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-3">Accounts</h4>
              <ul className="space-y-2.5 text-slate-300/80">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAccount('live', 'standard')}
                    className="hover:text-white transition-colors"
                  >
                    Standard Account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAccount('live', 'raw')}
                    className="hover:text-white transition-colors"
                  >
                    Raw Account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAccount('live', 'pro')}
                    className="hover:text-white transition-colors"
                  >
                    Pro Account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onCompareAccounts}
                    className="hover:text-white transition-colors"
                  >
                    Compare Accounts
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-3">Trading</h4>
              <ul className="space-y-2.5 text-slate-300/80">
                <li>
                  <a href="#copy-trading" className="hover:text-white transition-colors">
                    AVO Copy
                  </a>
                </li>
                <li>
                  <a href="#hero" className="hover:text-white transition-colors">
                    MetaTrader 5
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAccount('demo', 'standard')}
                    className="hover:text-white transition-colors"
                  >
                    Open Demo Account
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 space-y-4 text-[12px] leading-[1.6] text-slate-400">
          <p>
            <strong className="text-slate-300 font-semibold">Risk Warning:</strong>{' '}
            CFDs are complex instruments and come with a high risk of losing money
            rapidly due to leverage. Market prices, charts, and execution notices shown
            on this page are for illustrative demonstration purposes only.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/5 text-slate-400/90">
            <span>© 2026 AVO Markets. All rights reserved.</span>
            <span>MetaTrader 5 · Multi-Asset CFD Trading</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
