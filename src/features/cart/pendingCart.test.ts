import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  clearPendingCartItem,
  readPendingCartItem,
  recoverPendingCartItem,
  storePendingCartItem,
} from './pendingCart';
import { cartApi } from '../../lib/endpoints';
import { ApiError } from '../../lib/http';

vi.mock('../../lib/endpoints', () => ({
  cartApi: { addItem: vi.fn() },
}));

const addItem = vi.mocked(cartApi.addItem);
const STORAGE_KEY = 'pharmora.pending-cart-item';

beforeEach(() => {
  localStorage.setItem('pharmora.branch', '4');
  addItem.mockReset();
});

describe('pending cart storage', () => {
  it('round trips a valid item', () => {
    storePendingCartItem({ productId: 3, quantity: 2 });

    expect(readPendingCartItem()).toEqual({ productId: 3, quantity: 2 });
  });

  it('rejects and removes an invalid item', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ productId: '3', quantity: 2 }));

    expect(readPendingCartItem()).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('rejects a non positive quantity', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ productId: 3, quantity: 0 }));

    expect(readPendingCartItem()).toBeNull();
  });

  it('rejects an absurd quantity', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ productId: 3, quantity: 1000 }));

    expect(readPendingCartItem()).toBeNull();
  });

  it('rejects malformed json', () => {
    sessionStorage.setItem(STORAGE_KEY, '{not json');

    expect(readPendingCartItem()).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('recoverPendingCartItem', () => {
  it('adds the item and clears it once the backend confirms', async () => {
    storePendingCartItem({ productId: 3, quantity: 2 });
    addItem.mockResolvedValue({} as never);

    await expect(recoverPendingCartItem()).resolves.toBe('recovered');

    expect(addItem).toHaveBeenCalledWith(4, 3, 2);
    expect(readPendingCartItem()).toBeNull();
  });

  it('keeps the item when the request fails at the network level', async () => {
    storePendingCartItem({ productId: 3, quantity: 2 });
    addItem.mockRejectedValue(new ApiError('network error', 0));

    await expect(recoverPendingCartItem()).resolves.toBe('kept');

    expect(readPendingCartItem()).toEqual({ productId: 3, quantity: 2 });
  });

  it('keeps the item when the server fails', async () => {
    storePendingCartItem({ productId: 3, quantity: 2 });
    addItem.mockRejectedValue(new ApiError('server error', 500));

    await expect(recoverPendingCartItem()).resolves.toBe('kept');
    expect(readPendingCartItem()).not.toBeNull();
  });

  it('drops an item the backend rejects as unavailable', async () => {
    storePendingCartItem({ productId: 3, quantity: 2 });
    addItem.mockRejectedValue(new ApiError('not found', 404));

    await expect(recoverPendingCartItem()).resolves.toBe('none');
    expect(readPendingCartItem()).toBeNull();
  });

  it('keeps the item when no branch is selected', async () => {
    localStorage.removeItem('pharmora.branch');
    storePendingCartItem({ productId: 3, quantity: 2 });

    await expect(recoverPendingCartItem()).resolves.toBe('kept');

    expect(addItem).not.toHaveBeenCalled();
    expect(readPendingCartItem()).not.toBeNull();
  });

  it('adds the item only once when recovery runs twice', async () => {
    storePendingCartItem({ productId: 3, quantity: 2 });
    let resolveAdd: (value: unknown) => void = () => undefined;
    addItem.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAdd = resolve;
        }) as never,
    );

    const first = recoverPendingCartItem();
    const second = recoverPendingCartItem();

    await expect(second).resolves.toBe('busy');

    resolveAdd({});
    await expect(first).resolves.toBe('recovered');

    expect(addItem).toHaveBeenCalledTimes(1);
    expect(readPendingCartItem()).toBeNull();
  });

  it('does nothing when no item is pending', async () => {
    clearPendingCartItem();

    await expect(recoverPendingCartItem()).resolves.toBe('none');
    expect(addItem).not.toHaveBeenCalled();
  });
});
