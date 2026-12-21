import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CartPage } from './CartPage';

const cartView = {
  branchId: 1,
  branchName: 'Branch',
  lines: [
    {
      lineId: 1,
      productId: 1,
      name: 'Paracetamol',
      dosageForm: 'tablet',
      image: '',
      unitPrice: null as number | null,
      quantity: 2,
    },
  ],
  count: 2,
  subtotal: 0,
  hasUnpriced: false,
  pricesUnavailable: false,
  isLoading: false,
};

vi.mock('react-router-dom', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock('../branch/BranchProvider', () => ({
  useBranch: () => ({ branches: [{ id: 1, name: 'Branch' }] }),
}));

vi.mock('../auth/AuthProvider', () => ({
  useAuth: () => ({ isAuthenticated: true }),
}));

vi.mock('./useCart', () => ({
  useCart: () => ({
    view: cartView,
    setQuantity: vi.fn(),
    remove: vi.fn(),
    clear: vi.fn(),
  }),
}));

describe('CartPage totals', () => {
  it('shows the computed subtotal when every line has a price', () => {
    cartView.lines[0].unitPrice = 10;
    cartView.subtotal = 20;
    cartView.hasUnpriced = false;
    cartView.pricesUnavailable = false;

    render(<CartPage />);

    expect(screen.queryByText('غير متاح دلوقتي')).toBeNull();
  });

  it('refuses to show a total when the catalogue failed', () => {
    cartView.lines[0].unitPrice = 10;
    cartView.subtotal = 20;
    cartView.hasUnpriced = false;
    cartView.pricesUnavailable = true;

    render(<CartPage />);

    expect(screen.queryByText('غير متاح دلوقتي')).not.toBeNull();
    expect(
      screen.queryByText(/تعذر تحميل أسعار المنتجات من الفرع/),
    ).not.toBeNull();
  });

  it('refuses to show a total when a line has no branch price', () => {
    cartView.lines[0].unitPrice = null;
    cartView.subtotal = 0;
    cartView.hasUnpriced = true;
    cartView.pricesUnavailable = false;

    render(<CartPage />);

    expect(screen.queryByText('غير متاح دلوقتي')).not.toBeNull();
    expect(
      screen.queryByText(/فيه منتجات في سلتك مش متاحة في الفرع المختار/),
    ).not.toBeNull();
  });
});
