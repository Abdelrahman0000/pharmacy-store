import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useMyOrder, useMyOrders } from './useMyOrders';
import { archiveOrder } from './orderArchive';
import { customerOrdersApi } from '../../lib/endpoints';
import { ApiError } from '../../lib/http';

vi.mock('../auth/AuthProvider', () => ({
  useAuth: () => ({ isAuthenticated: true }),
}));

vi.mock('../../lib/endpoints', () => ({
  customerOrdersApi: { list: vi.fn(), get: vi.fn() },
}));

const list = vi.mocked(customerOrdersApi.list);
const get = vi.mocked(customerOrdersApi.get);

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function archived(id: number) {
  archiveOrder({
    id,
    orderNumber: `LOCAL-${id}`,
    status: 'DELIVERED',
    totalAmount: '50',
    placedAt: '2026-12-01T10:00:00.000Z',
    items: [],
    addressSnapshot: { zone: { city: 'Giza' } },
  } as never);
}

beforeEach(() => {
  localStorage.clear();
});

describe('useMyOrders', () => {
  it('lists only server orders even when the device holds older ones', async () => {
    archived(1);
    list.mockResolvedValue({
      data: [
        {
          id: 2,
          orderNumber: 'ORD-2',
          status: 'PREPARING',
          totalAmount: '75',
          placedAt: '2026-12-20T10:00:00.000Z',
          _count: { items: 2 },
          addressSnapshot: { zone: { city: 'Cairo' } },
        },
      ],
    } as never);

    const { result } = renderHook(() => useMyOrders(), { wrapper });

    await waitFor(() => expect(result.current.orders).toHaveLength(1));

    expect(result.current.orders[0].orderNumber).toBe('ORD-2');
    expect(result.current.isError).toBe(false);
  });

  it('reports the failure instead of showing the local archive', async () => {
    archived(1);
    list.mockRejectedValue(new ApiError('server error', 500));

    const { result } = renderHook(() => useMyOrders(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.orders).toHaveLength(0);
  });
});

describe('useMyOrder', () => {
  it('returns the server order when it loads', async () => {
    get.mockResolvedValue({
      id: 7,
      orderNumber: 'ORD-7',
      status: 'DELIVERED',
      totalAmount: '90',
      items: [],
      branch: { id: 3, name: 'Branch' },
      addressSnapshot: { zone: { city: 'Giza' } },
    } as never);

    const { result } = renderHook(() => useMyOrder(7), { wrapper });

    await waitFor(() => expect(result.current.order).not.toBeNull());
    expect(result.current.source).toBe('server');
    expect(result.current.order?.orderNumber).toBe('ORD-7');
  });

  it('labels the local copy when the server cannot be reached', async () => {
    archived(7);
    get.mockRejectedValue(new ApiError('network error', 0));

    const { result } = renderHook(() => useMyOrder(7), { wrapper });

    await waitFor(() => expect(result.current.source).toBe('local'));
    expect(result.current.order?.orderNumber).toBe('LOCAL-7');
  });

  it('returns nothing when the order exists neither on the server nor locally', async () => {
    get.mockRejectedValue(new ApiError('not found', 404));

    const { result } = renderHook(() => useMyOrder(404), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.order).toBeNull();
  });
});
