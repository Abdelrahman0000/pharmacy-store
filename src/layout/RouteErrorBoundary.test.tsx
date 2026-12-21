import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RouteErrorBoundary } from './RouteErrorBoundary';

function Boom(): never {
  throw new Error('render failed');
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('RouteErrorBoundary', () => {
  it('renders its children when nothing fails', () => {
    render(
      <RouteErrorBoundary resetKey="/cart">
        <p>cart</p>
      </RouteErrorBoundary>,
    );

    expect(screen.queryByText('cart')).not.toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows a recoverable message instead of a blank page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(
      <RouteErrorBoundary resetKey="/cart">
        <Boom />
      </RouteErrorBoundary>,
    );

    expect(screen.queryByRole('alert')).not.toBeNull();
    expect(screen.queryByText(/حصلت مشكلة في تحميل الصفحة/)).not.toBeNull();
    expect(screen.queryByText('الصفحة الرئيسية')).not.toBeNull();
  });

  it('clears the failure when the route changes', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { rerender } = render(
      <RouteErrorBoundary resetKey="/cart">
        <Boom />
      </RouteErrorBoundary>,
    );

    expect(screen.queryByRole('alert')).not.toBeNull();

    rerender(
      <RouteErrorBoundary resetKey="/products">
        <p>products</p>
      </RouteErrorBoundary>,
    );

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('products')).not.toBeNull();
  });
});
