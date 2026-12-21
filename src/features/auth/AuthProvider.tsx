import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi, accountApi, cartApi } from '../../lib/endpoints';
import {
  TOKEN_KEY,
  clearStoredToken,
  expireSession,
  isUnauthorizedError,
  setSessionExpiredHandler,
} from '../../lib/http';
import type { AuthUser, Profile } from '../../types/api';
import { clearPendingCartItem, readPendingCartItem } from '../cart/useAddToCart';

type AuthContextValue = {
  token: string | null;
  user: Profile | AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => void;
};

function readSelectedBranch(): number | null {
  try {
    const raw = localStorage.getItem('pharmora.branch');
    if (!raw) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));

  const meQuery = useQuery({
    queryKey: ['me', token],
    queryFn: async () => {
      try {
        return await accountApi.me();
      } catch (error) {
        if (isUnauthorizedError(error)) {
          expireSession();
        }
        throw error;
      }
    },
    enabled: Boolean(token),
    retry: false,
    staleTime: 60_000,
  });

  const clearSession = useCallback(() => {
    clearStoredToken();
    setToken(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);

    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  useEffect(() => {
    if (token === null) {
      queryClient.clear();
    }
  }, [token, queryClient]);

  const activeToken = token;

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await authApi.login(email, password);
      localStorage.setItem(TOKEN_KEY, result.accessToken);
      setToken(result.accessToken);
      queryClient.setQueryData(['me', result.accessToken], {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        phone: result.user.phone,
        isActive: result.user.isActive,
        isPhoneVerified: result.user.isPhoneVerified,
      } satisfies Profile);
      const pending = readPendingCartItem();
      if (pending) {
        clearPendingCartItem();
        const branchId = readSelectedBranch();
        if (branchId !== null) {
          try {
            await cartApi.addItem(branchId, pending.productId, pending.quantity);
          } catch {
            queryClient.setQueryData(['pending-cart-error'], true);
          }
          await queryClient.invalidateQueries({ queryKey: ['cart'] });
        }
      }
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['me'] });
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: activeToken,
      user: meQuery.data ?? null,
      isAuthenticated: Boolean(activeToken),
      isLoading: Boolean(activeToken) && meQuery.isLoading,
      login,
      logout,
      refreshUser,
    }),
    [activeToken, meQuery.data, meQuery.isLoading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
