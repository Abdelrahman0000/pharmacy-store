import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AuthProvider, useAuth } from './AuthProvider';
import { ApiError, TOKEN_KEY } from '../../lib/http';
import { accountApi } from '../../lib/endpoints';

vi.mock('../../lib/endpoints', () => ({
  accountApi: { me: vi.fn() },
  authApi: { login: vi.fn() },
  cartApi: { addItem: vi.fn(), get: vi.fn() },
}));

const me = vi.mocked(accountApi.me);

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
