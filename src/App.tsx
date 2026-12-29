import { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { TickerBar } from './components/TickerBar';
import { MarketsSection } from './components/MarketsSection';
import { AccountTypesSection } from './components/AccountTypesSection';
import { CopyTradingSection } from './components/CopyTradingSection';
import { Footer } from './components/Footer';
import { AllMarketsModal, CompareAccountsModal } from './components/Modals';
import { AuthProvider, useAuth } from './components/AuthContext';
import { AuthModal } from './components/AuthModal';
import { AccountProfileModal } from './components/AccountProfileModal';
import { Dashboard } from './components/Dashboard';
import type { AccountType } from './data/marketsData';

function AppShell() {
  const { user, loading } = useAuth();
  const [language, setLanguage] = useState('EN');
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    tab: 'login' | 'register';
    mode: 'live' | 'demo';
    type: AccountType['id'];
  }>({ open: false, tab: 'login', mode: 'live', type: 'raw' });
  const [profileOpen, setProfileOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [allMarketsOpen, setAllMarketsOpen] = useState(false);

  const openAccount = (
    mode: 'live' | 'demo',
    type: AccountType['id'] = 'raw'
  ) => {
    setAuthModal({ open: true, tab: 'register', mode, type });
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
          onOpenProfile={() => setProfileOpen(true)}
          onTriggerOpenAccountError={() => openAccount('live', 'raw')}
        />

        <AuthModal
          open={authModal.open}
          initialTab={authModal.tab}
          initialMode={authModal.mode}
          initialType={authModal.type}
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
        <HeroSection onOpenAccount={openAccount} />
        <TickerBar />
        <MarketsSection onOpenAllMarkets={() => setAllMarketsOpen(true)} />
        <AccountTypesSection
          onOpenAccount={openAccount}
          onCompareAccounts={() => setCompareOpen(true)}
        />
        <CopyTradingSection onOpenAccount={openAccount} />
      </main>

      <Footer
        onOpenAccount={openAccount}
        onCompareAccounts={() => setCompareOpen(true)}
        onOpenAllMarkets={() => setAllMarketsOpen(true)}
      />

      <AuthModal
        open={authModal.open}
        initialTab={authModal.tab}
        initialMode={authModal.mode}
        initialType={authModal.type}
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
