import { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { TickerBar } from './components/TickerBar';
import { MarketsSection } from './components/MarketsSection';
import { AccountTypesSection } from './components/AccountTypesSection';
import { CopyTradingSection } from './components/CopyTradingSection';
import { PortalAndPlatformSection } from './components/PortalAndPlatformSection';
import { Footer } from './components/Footer';
import {
  AllMarketsModal,
  CompareAccountsModal,
  DemoUnavailableModal,
} from './components/Modals';
import { AuthProvider, useAuth } from './components/AuthContext';
import { AuthModal } from './components/AuthModal';
import { AccountProfileModal } from './components/AccountProfileModal';
import { Dashboard } from './components/Dashboard';
import { usePWAInstall } from './hooks/usePWAInstall';
import type { AccountType } from './data/marketsData';

function AppShell() {
  const { user, loading } = useAuth();
  const pwaInstall = usePWAInstall();
  const [language, setLanguage] = useState('EN');
  const [dashboardTheme, setDashboardTheme] = useState<'dark' | 'light'>(() => {
    try {
      return window.localStorage.getItem('avo_dashboard_theme_v1') === 'light'
        ? 'light'
        : 'dark';
    } catch {
      return 'dark';
    }
  });
  const toggleDashboardTheme = () => {
    setDashboardTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('avo_dashboard_theme_v1', next);
      } catch {
        // Ignore storage errors in private mode.
      }
      return next;
    });
  };
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    tab: 'login' | 'register';
    mode: 'live' | 'demo';
    type: AccountType['id'];
  }>({ open: false, tab: 'login', mode: 'live', type: 'raw' });
  const [profileOpen, setProfileOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [allMarketsOpen, setAllMarketsOpen] = useState(false);
  const [demoNoticeOpen, setDemoNoticeOpen] = useState(false);

  const openAccount = (
    mode: 'live' | 'demo',
    type: AccountType['id'] = 'raw'
  ) => {
    if (mode === 'demo') {
      setDemoNoticeOpen(true);
      return;
    }
    setAuthModal({ open: true, tab: 'register', mode, type });
  };

  const openDemoNotice = () => {
    setDemoNoticeOpen(true);
  };

  const openLogin = () => {
    setAuthModal((prev) => ({ ...prev, open: true, tab: 'login' }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060e26] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-white/15 border-t-[#1d6dff] animate-spin" />
      </div>
    );
  }

  if (user) {
    return (
      <>
        <Dashboard
          key={user.id}
          language={language}
          onChangeLanguage={setLanguage}
          theme={dashboardTheme}
          onToggleTheme={toggleDashboardTheme}
          pwaInstall={pwaInstall}
          onOpenProfile={() => setProfileOpen(true)}
          onTriggerOpenAccountError={() => openAccount('live', 'raw')}
        />

        <AuthModal
          open={authModal.open}
          initialTab={authModal.tab}
          initialMode={authModal.mode}
          initialType={authModal.type}
          theme={dashboardTheme}
          onToggleTheme={toggleDashboardTheme}
          language={language}
          onChangeLanguage={setLanguage}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onAuthenticated={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        />

        <AccountProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#0a1224] flex flex-col">
      <Header
        onOpenAccount={openAccount}
        onOpenLogin={openLogin}
        onOpenProfile={() => setProfileOpen(true)}
        language={language}
        onChangeLanguage={setLanguage}
      />

      <main className="flex-1">
        <HeroSection onOpenAccount={openAccount} onTryDemo={openDemoNotice} />
        <TickerBar />
        <MarketsSection onOpenAllMarkets={() => setAllMarketsOpen(true)} />
        <AccountTypesSection
          onOpenAccount={openAccount}
          onCompareAccounts={() => setCompareOpen(true)}
        />
        <CopyTradingSection onOpenAccount={openAccount} />
        <PortalAndPlatformSection
          onOpenAccount={openAccount}
          onTryDemo={openDemoNotice}
        />
      </main>

      <Footer
        onOpenAccount={openAccount}
        onTryDemo={openDemoNotice}
        onCompareAccounts={() => setCompareOpen(true)}
        onOpenAllMarkets={() => setAllMarketsOpen(true)}
      />

      <AuthModal
        open={authModal.open}
        initialTab={authModal.tab}
        initialMode={authModal.mode}
        initialType={authModal.type}
        theme={dashboardTheme}
        onToggleTheme={toggleDashboardTheme}
        language={language}
        onChangeLanguage={setLanguage}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onAuthenticated={() => setAuthModal((prev) => ({ ...prev, open: false }))}
      />

      <AccountProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />

      <CompareAccountsModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onSelectAccount={(type) => openAccount('live', type)}
      />

      <AllMarketsModal
        open={allMarketsOpen}
        onClose={() => setAllMarketsOpen(false)}
        onOpenAccount={() => openAccount('live', 'raw')}
      />

      <DemoUnavailableModal
        open={demoNoticeOpen}
        onClose={() => setDemoNoticeOpen(false)}
        onOpenLogin={() => {
          setDemoNoticeOpen(false);
          openLogin();
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
