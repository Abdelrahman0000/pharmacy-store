import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AuthProvider, useAuth } from './AuthProvider';
import { ApiError, TOKEN_KEY } from '../../lib/http';
import { accountApi, authApi, cartApi } from '../../lib/endpoints';
import { storePendingCartItem } from '../cart/pendingCart';

vi.mock('../../lib/endpoints', () => ({
  accountApi: { me: vi.fn() },
  authApi: { login: vi.fn() },
  cartApi: { addItem: vi.fn(), get: vi.fn() },
}));

const me = vi.mocked(accountApi.me);
const loginRequest = vi.mocked(authApi.login);
const addItem = vi.mocked(cartApi.addItem);

function Probe() {
  const { isAuthenticated, isLoading, user } = useAuth();

  return (
    <div data-testid="state">
      {`${isAuthenticated}|${isLoading}|${user ? 'user' : 'no-user'}`}
    </div>
  );
}

function renderWithSession() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  localStorage.setItem(TOKEN_KEY, 'stored-token');

  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Probe />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('AuthProvider session handling', () => {
  it('keeps the session when the profile request fails with a server error', async () => {
    me.mockRejectedValue(new ApiError('server error', 500));

    renderWithSession();

    await waitFor(() => {
      expect(screen.getByTestId('state').textContent).toBe('true|false|no-user');
    });

    expect(localStorage.getItem(TOKEN_KEY)).toBe('stored-token');
  });

  it('keeps the session on a network failure', async () => {
    me.mockRejectedValue(new ApiError('network error', 0));

    renderWithSession();

    await waitFor(() => {
      expect(screen.getByTestId('state').textContent).toBe('true|false|no-user');
    });

    expect(localStorage.getItem(TOKEN_KEY)).toBe('stored-token');
  });

  it('clears the session when the token is rejected', async () => {
    me.mockRejectedValue(new ApiError('unauthorized', 401));

    renderWithSession();

    await waitFor(() => {
      expect(screen.getByTestId('state').textContent).toBe('false|false|no-user');
    });

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('requests the profile once for a rejected token', async () => {
    me.mockRejectedValue(new ApiError('unauthorized', 401));

    renderWithSession();

    await waitFor(() => {
      expect(screen.getByTestId('state').textContent).toBe('false|false|no-user');
    });

    expect(me).toHaveBeenCalledTimes(1);
  });

  it('exposes the profile once it loads', async () => {
    me.mockResolvedValue({
      id: 1,
      name: 'Customer',
      email: 'customer@example.com',
      phone: '+201000000000',
      isActive: true,
      isPhoneVerified: true,
    } as never);

    renderWithSession();

    await waitFor(() => {
      expect(screen.getByTestId('state').textContent).toBe('true|false|user');
    });
  });
});

function LoginProbe() {
  const { login } = useAuth();

  return (
    <button type="button" onClick={() => void login('customer@example.com', 'Password123!')}>
      sign-in
    </button>
  );
}

function renderLogin() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LoginProbe />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('AuthProvider pending cart recovery', () => {
  it('adds the pending item after login and clears it', async () => {
    loginRequest.mockResolvedValue({
      accessToken: 'fresh-token',
      user: {
        id: 1,
        name: 'Customer',
        email: 'customer@example.com',
        phone: '+201000000000',
        isActive: true,
        isPhoneVerified: true,
      },
    } as never);
    addItem.mockResolvedValue({} as never);
    localStorage.setItem('pharmora.branch', '4');
    storePendingCartItem({ productId: 9, quantity: 2 });
    me.mockResolvedValue({
      id: 1,
      name: 'Customer',
      email: 'customer@example.com',
      phone: '+201000000000',
      isActive: true,
      isPhoneVerified: true,
    } as never);

    renderLogin();
    screen.getByRole('button', { name: 'sign-in' }).click();

    await waitFor(() => expect(addItem).toHaveBeenCalledWith(4, 9, 2));
    expect(sessionStorage.getItem('pharmora.pending-cart-item')).toBeNull();
  });

  it('keeps the pending item when the add fails', async () => {
    loginRequest.mockResolvedValue({
      accessToken: 'fresh-token',
      user: {
        id: 1,
        name: 'Customer',
        email: 'customer@example.com',
        phone: '+201000000000',
        isActive: true,
        isPhoneVerified: true,
      },
    } as never);
    addItem.mockRejectedValue(new ApiError('network error', 0));
    localStorage.setItem('pharmora.branch', '4');
    storePendingCartItem({ productId: 9, quantity: 2 });
    me.mockResolvedValue({
      id: 1,
      name: 'Customer',
      email: 'customer@example.com',
      phone: '+201000000000',
      isActive: true,
      isPhoneVerified: true,
    } as never);

    renderLogin();
    screen.getByRole('button', { name: 'sign-in' }).click();

    await waitFor(() => expect(addItem).toHaveBeenCalled());
    expect(sessionStorage.getItem('pharmora.pending-cart-item')).not.toBeNull();
  });
});
