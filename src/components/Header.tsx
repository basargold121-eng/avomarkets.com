import { useState, useRef, useEffect } from 'react';
import { ChevronDown, User, X } from 'lucide-react';
import { AvoLogo } from './AvoLogo';
import { LANGUAGES } from '../data/marketsData';
import { useAuth } from './AuthContext';

interface HeaderProps {
  onOpenAccount: (mode: 'live' | 'demo', accountType?: 'standard' | 'raw' | 'pro') => void;
  onOpenLogin: () => void;
  onOpenProfile: () => void;
  language: string;
  onChangeLanguage: (code: string) => void;
}

function FlagIcon({ code }: { code: string }) {
  if (code === 'BN') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
        <rect width="24" height="24" fill="#006A4E" />
        <circle cx="11" cy="12" r="5.5" fill="#F42A41" />
      </svg>
    );
  }
  if (code === 'ES') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
        <rect width="24" height="24" fill="#AA151B" />
        <rect y="6" width="24" height="12" fill="#F1BF00" />
      </svg>
    );
  }
  if (code === 'DE') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
        <rect width="24" height="8" fill="#111111" />
        <rect y="8" width="24" height="8" fill="#DD0000" />
        <rect y="16" width="24" height="8" fill="#FFCE00" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2" />
      <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.2" />
    </svg>
  );
}

const NAV_LINKS = [
  { label: 'Markets', href: '#markets' },
  { label: 'Accounts', href: '#accounts' },
  { label: 'Copy Trading', href: '#copy-trading' },
  { label: 'Platforms', href: '#platforms' },
];

export function Header({
  onOpenAccount,
  onOpenLogin,
  onOpenProfile,
  language,
  onChangeLanguage,
}: HeaderProps) {
  const { user } = useAuth();
  const [langOpen, setLangOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const firstName = user?.fullName.split(/\s+/)[0] || '';

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(10,18,36,0.04)]'
          : 'bg-white/95 backdrop-blur-sm border-b border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#hero"
          aria-label="AVO Markets Home"
          className="shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a65ff] rounded-md"
        >
          <AvoLogo />
        </a>

        {/* Zone 2: Desktop navigation links */}
        <nav className="hidden lg:flex items-center gap-8 text-[14px] font-semibold text-slate-600">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-[#0a1224] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language dropdown + Log in / Profile + Primary CTA + Mobile menu */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              className="h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white text-[13px] font-semibold text-[#0a1224] hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a65ff]"
            >
              <FlagIcon code={language} />
              <span className="hidden sm:inline">{language}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>

            {langOpen && (
              <div
                role="listbox"
                className="absolute right-0 mt-2 w-36 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-50"
              >
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={language === item.code}
                    onClick={() => {
                      onChangeLanguage(item.code);
                      setLangOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-[13px] font-medium flex items-center gap-2.5 hover:bg-slate-50 transition-colors ${
                      language === item.code ? 'text-[#1a65ff] bg-[#f4f8ff]' : 'text-slate-700'
                    }`}
                  >
                    <FlagIcon code={item.code} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f4f7fc] hover:bg-[#eaf0fb] text-[#091124] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 text-[#1a65ff]" />
              <span className="max-w-[96px] truncate">{firstName}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="hidden sm:inline-flex h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0a1224] text-[13px] font-semibold items-center justify-center transition-colors whitespace-nowrap shrink-0"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => onOpenAccount('live', 'raw')}
                className="h-9 px-3.5 sm:px-4 rounded-xl bg-[#1a65ff] hover:bg-[#1453d9] active:scale-[0.98] text-white text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 shadow-[0_2px_8px_rgba(26,101,255,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1a65ff]"
              >
                Open account
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0a1224] hover:border-slate-300 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a65ff]"
          >
            {menuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <span className="flex flex-col gap-[4px] w-3.5" aria-hidden="true">
                <span className="block h-[1.8px] w-full rounded-full bg-[#0a1224]" />
                <span className="block h-[1.8px] w-full rounded-full bg-[#0a1224]" />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white shadow-lg">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 rounded-xl text-[15px] font-semibold text-[#0a1224] hover:bg-slate-50 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenProfile();
                  }}
                  className="w-full py-3 rounded-xl bg-[#091124] text-white text-[14px] font-semibold"
                >
                  My account ({user.email})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenLogin();
                    }}
                    className="w-full py-3 rounded-xl border border-slate-200 bg-white text-[#0a1224] text-[14px] font-semibold"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAccount('live', 'raw');
                    }}
                    className="w-full py-3 rounded-xl bg-[#1a65ff] text-white text-[14px] font-semibold"
                  >
                    Open live account
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
