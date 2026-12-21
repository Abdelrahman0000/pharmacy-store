import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckoutPage } from './CheckoutPage';
import { ApiError } from '../../lib/http';
import { accountApi, catalogApi, checkoutApi } from '../../lib/endpoints';

const navigate = vi.fn();

vi.mock('react-router-dom', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => navigate,
}));

vi.mock('../auth/AuthProvider', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Customer', phone: '+201000000000' },
  }),
}));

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
      unitPrice: 10 as number | null,
      quantity: 2,
    },
  ],
  count: 2,
  subtotal: 20,
  hasUnpriced: false,
  pricesUnavailable: false,
  isLoading: false,
};

vi.mock('../cart/useCart', () => ({
  useCart: () => ({
    view: cartView,
  }),
}));


vi.mock('../orders/orderArchive', () => ({ archiveOrder: vi.fn() }));

vi.mock('../../lib/endpoints', () => ({
  accountApi: { addresses: vi.fn() },
  catalogApi: { zoneRates: vi.fn() },
  checkoutApi: { place: vi.fn() },
}));

const addresses = vi.mocked(accountApi.addresses);
const zoneRates = vi.mocked(catalogApi.zoneRates);
const place = vi.mocked(checkoutApi.place);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <CheckoutPage />
    </QueryClientProvider>,
  );
}

async function submitButton() {
  const button = await screen.findByRole('button', { name: /تأكيد الطلب/ });

  await waitFor(() => expect(button.hasAttribute('disabled')).toBe(false));

  return button;
}

beforeEach(() => {
  cartView.hasUnpriced = false;
  cartView.pricesUnavailable = false;
  sessionStorage.clear();
  addresses.mockResolvedValue([
    {
      id: 5,
      label: 'HOME',
      isPrimary: true,
      zoneId: 3,
      street: 'Street',
      buildingNumber: '1',
      floor: null,
      apartment: null,
      zone: { governorate: 'Giza', city: 'Giza', name: 'Zone' },
    },
  ] as never);
  zoneRates.mockResolvedValue([
    {
      service: 'STANDARD',
      fee: '10',
      minMinutes: 30,
      maxMinutes: 45,
    },
  ] as never);
});

describe('CheckoutPage idempotency', () => {
  it('submits once when the button is pressed twice', async () => {
    place.mockResolvedValue({ id: 99, orderNumber: 'ORD-1' } as never);

    renderPage();

    const button = await submitButton();
    fireEvent.click(button);
    fireEvent.click(button);

    await waitFor(() => expect(place).toHaveBeenCalledTimes(1));
  });

  it('reuses the same key when the checkout is retried after a network failure', async () => {
    place.mockRejectedValueOnce(new ApiError('network error', 0));
    place.mockResolvedValueOnce({ id: 100, orderNumber: 'ORD-2' } as never);

    renderPage();

    fireEvent.click(await submitButton());

    await waitFor(() => expect(place).toHaveBeenCalledTimes(1));

    const retryButton = await submitButton();
    fireEvent.click(retryButton);

    await waitFor(() => expect(place).toHaveBeenCalledTimes(2));

    const firstKey = place.mock.calls[0][1];
    const secondKey = place.mock.calls[1][1];

    expect(secondKey).toBe(firstKey);
  });

  it('blocks the submit when a line has no price for the branch', async () => {
    cartView.hasUnpriced = true;

    renderPage();

    const button = await screen.findByRole('button', { name: /تأكيد الطلب/ });

    await waitFor(() => expect(button.hasAttribute('disabled')).toBe(true));
    expect(place).not.toHaveBeenCalled();
  });

  it('clears the key after a successful checkout', async () => {
    place.mockResolvedValue({ id: 101, orderNumber: 'ORD-3' } as never);

    renderPage();
    fireEvent.click(await submitButton());

    await waitFor(() => expect(navigate).toHaveBeenCalled());

    expect(sessionStorage.getItem('pharmora.checkout-idempotency')).toBeNull();
  });
});
