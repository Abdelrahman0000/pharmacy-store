import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RequireAuth } from './RequireAuth';

const authState = { isAuthenticated: true, isLoading: false };

vi.mock('./AuthProvider', () => ({
  useAuth: () => authState,
}));

vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/orders', search: '' }),
  Navigate: ({ to }: { to: string }) => <div data-testid="navigate">{to}</div>,
}));

describe('RequireAuth', () => {
  it('renders the protected content for a signed in customer', () => {
    authState.isAuthenticated = true;
    authState.isLoading = false;

    render(
      <RequireAuth>
        <p>protected</p>
      </RequireAuth>,
    );

    expect(screen.queryByText('protected')).not.toBeNull();
  });

  it('sends a signed out visitor to the login page with the original path', () => {
    authState.isAuthenticated = false;
    authState.isLoading = false;

    render(
      <RequireAuth>
        <p>protected</p>
      </RequireAuth>,
    );

    expect(screen.queryByText('protected')).toBeNull();
    expect(screen.getByTestId('navigate').textContent).toBe(
      '/login?redirect=%2Forders',
    );
  });

  it('waits while the session is still loading', () => {
    authState.isAuthenticated = false;
    authState.isLoading = true;

    render(
      <RequireAuth>
        <p>protected</p>
      </RequireAuth>,
    );

    expect(screen.queryByTestId('navigate')).toBeNull();
    expect(screen.queryByText('protected')).toBeNull();
  });
});
