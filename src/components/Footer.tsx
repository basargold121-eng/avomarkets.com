import { AvoLogo } from './AvoLogo';

interface FooterProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: 'standard' | 'raw' | 'pro') => void;
  onTryDemo: () => void;
  onCompareAccounts: () => void;
  onOpenAllMarkets: () => void;
}

export function Footer({
  onOpenAccount,
  onTryDemo,
  onCompareAccounts,
  onOpenAllMarkets,
}: FooterProps) {
  return (
    <footer className="bg-[#061029] text-white pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="lg:col-span-6 space-y-4">
            <AvoLogo inverted />
            <p className="text-[12.5px] leading-[1.65] text-slate-300/80 max-w-xl">
              AVO Markets Ltd. (Company No. 2026-00779, registered in Saint Lucia) offers
              exclusively Contracts for Difference (CFDs). We do not offer bonds, securities,
              physical cryptocurrencies or any other financial instruments. All products,
              including Forex, Cryptocurrencies, Indices and Commodities, are traded solely
              as CFDs. Clients do not acquire ownership of any underlying asset.
            </p>
            <p className="text-[12.5px] leading-[1.65] text-slate-300/75 max-w-xl">
              <strong className="text-white font-semibold">Risk Warning:</strong> CFDs are
              complex instruments and come with a high risk of losing money rapidly due to
              leverage. You should consider whether you understand how CFDs work and whether
              you can afford to take the high risk of losing your money. Our services are not
              available to residents of certain jurisdictions.
            </p>
            <div className="space-y-2 text-[12px] leading-[1.6] text-slate-400 max-w-xl">
              <p>
                <strong className="text-slate-200 font-semibold">Regional Restrictions:</strong>{' '}
                AVO Markets Ltd does not solicit, target, or actively market its services in
                jurisdictions where such activities are prohibited or restricted under applicable
                laws and regulations.
              </p>
              <p>
                <strong className="text-slate-200 font-semibold">Compliance &amp; Security:</strong>{' '}
                AVO Markets Ltd maintains internal compliance policies covering Know Your Customer
                (KYC), Anti-Money Laundering (AML), Counter-Terrorist Financing (CTF), customer
                due diligence, and sanctions screening.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8 text-[13.5px]">
            <div>
              <h4 className="text-[11.5px] font-bold tracking-[0.1em] uppercase text-slate-400 mb-3.5">
                Trading
              </h4>
              <ul className="space-y-2.5 text-slate-200/85">
                <li>
                  <button
                    type="button"
                    onClick={onOpenAllMarkets}
                    className="hover:text-white transition-colors"
                  >
                    Markets
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onCompareAccounts}
                    className="hover:text-white transition-colors"
                  >
                    Account types
                  </button>
                </li>
                <li>
                  <a href="#platforms" className="hover:text-white transition-colors">
                    Platforms
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onTryDemo}
                    className="hover:text-white transition-colors"
                  >
                    Try a demo
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11.5px] font-bold tracking-[0.1em] uppercase text-slate-400 mb-3.5">
                Accounts
              </h4>
              <ul className="space-y-2.5 text-slate-200/85">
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
                  <a href="#copy-trading" className="hover:text-white transition-colors">
                    AVO Copy
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11.5px] font-bold tracking-[0.1em] uppercase text-slate-400 mb-3.5">
                Legal
              </h4>
              <ul className="space-y-2.5 text-slate-200/85">
                <li>Client Agreement</li>
                <li>Risk Disclosure</li>
                <li>AML &amp; KYC Policy</li>
                <li>Privacy Policy</li>
                <li>Restricted Jurisdictions</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 space-y-3 text-[12px] leading-[1.6] text-slate-400">
          <p>
            AVO Markets Ltd. · International Business Company (IBC) · IBC No. 2026-00779 · Saint
            Lucia · Registered office: Unit 1, La Place Creole Building, Rodney Village, Rodney
            Bay, Gros-Islet, Saint Lucia · Operating office: Unit C63, SOHO Central, Anexartisias
            187, 3040 Limassol, Cyprus · Support: support@avomarkets.com
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-white/10 text-slate-400/90">
            <span>© 2027 AVO Markets Ltd. All rights reserved.</span>
            <span>MetaTrader 5 · Multi-Asset CFD Trading</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
