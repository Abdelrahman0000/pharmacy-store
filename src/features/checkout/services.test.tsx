import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckoutPage } from './CheckoutPage';
import { accountApi, catalogApi } from '../../lib/endpoints';

vi.mock('react-router-dom', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => vi.fn(),
}));

vi.mock('../auth/AuthProvider', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Customer', phone: '+201000000000' },
  }),
}));

vi.mock('../cart/useCart', () => ({
  useCart: () => ({
    view: {
      branchId: 1,
      branchName: 'Branch',
      lines: [
        {
          lineId: 1,
          productId: 1,
          name: 'Paracetamol',
          dosageForm: 'tablet',
          image: '',
          unitPrice: 10,
          quantity: 1,
        },
      ],
      count: 1,
      subtotal: 10,
      hasUnpriced: false,
      isLoading: false,
    },
  }),
}));

vi.mock('../../lib/endpoints', () => ({
  accountApi: { addresses: vi.fn() },
  catalogApi: { zoneRates: vi.fn() },
  checkoutApi: { place: vi.fn() },
}));

const addresses = vi.mocked(accountApi.addresses);
const zoneRates = vi.mocked(catalogApi.zoneRates);

beforeEach(() => {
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
    { service: 'STANDARD', fee: '10', minMinutes: 30, maxMinutes: 45 },
    { service: 'EXPRESS', fee: '20', minMinutes: 15, maxMinutes: 25 },
    { service: 'SUPER_EXPRESS', fee: '30', minMinutes: 10, maxMinutes: 15 },
    { service: 'SCHEDULED', fee: '12', minMinutes: 30, maxMinutes: 45 },
  ] as never);
});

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

describe('checkout service options', () => {
  it('offers only the services the backend can process', async () => {
    renderPage();

    await waitFor(() => expect(screen.queryByText('توصيل قياسي')).not.toBeNull());

    expect(screen.queryByText('توصيل سريع')).not.toBeNull();
    expect(screen.queryByText('توصيل سريع جدًا')).toBeNull();
    expect(screen.queryByText('توصيل مجدول')).toBeNull();
  });
});
