import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import type { AccountType } from '../data/marketsData';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  accountType: AccountType['id'];
  mode: 'live' | 'demo';
  country: string;
  createdAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  attemptRegister: () => Promise<string>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Keep bearer token only in React memory; persistent sign-in uses the server's HttpOnly cookie.
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setUser(null);
          return;
        }
        const data = (await res.json().catch(() => ({}))) as { user?: AuthUser };
        if (active && data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {
        // Keep user signed out on network failure during initial check.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'AVO-Client',
      },
      body: JSON.stringify({ email, password }),
    });
    const rawText = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      data = {};
    }
    if (!res.ok) {
      const serverMsg = typeof data.error === 'string' && data.error ? data.error : '';
      throw new Error(serverMsg || `Server error (${res.status}). Please redeploy and try again.`);
    }
    setToken(String(data.token));
    setUser(data.user as AuthUser);
  }, []);

  const attemptRegister = useCallback(async (): Promise<string> => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'AVO-Client',
      },
      body: JSON.stringify({}),
    });
    const data = await res.json().catch(() => ({}));
    return typeof data.error === 'string' && data.error
      ? data.error
      : 'your upline missing';
  }, []);

  const logout = useCallback(async () => {
    const currentToken = token;
    setToken(null);
    setUser(null);
    const headers: Record<string, string> = {
      'X-Requested-With': 'AVO-Client',
    };
    if (currentToken) {
      headers.Authorization = `Bearer ${currentToken}`;
    }
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers,
    }).catch(() => {});
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        attemptRegister,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
