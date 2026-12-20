import type { QueryClient } from '@tanstack/react-query';
import { cartApi } from '../../lib/endpoints';

export type GuestCartItem = { productId: number; quantity: number };
export type GuestCart = { branchId: number | null; items: GuestCartItem[] };

const KEY = 'pharmora.guest-cart';
const listeners = new Set<() => void>();
let cache: GuestCart = read();

function read(): GuestCart {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return { branchId: null, items: [] };
    }
    const parsed = JSON.parse(raw) as GuestCart;
    if (!Array.isArray(parsed.items)) {
      return { branchId: null, items: [] };
    }
    return { branchId: parsed.branchId ?? null, items: parsed.items };
  } catch {
    return { branchId: null, items: [] };
  }
}

function commit(next: GuestCart) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

export function subscribeGuestCart(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getGuestCart(): GuestCart {
  return cache;
}

export function addGuestItem(branchId: number, productId: number, quantity: number): void {
  const base = cache.branchId === branchId ? cache : { branchId, items: [] };
  const existing = base.items.find((item) => item.productId === productId);
  const items = existing
    ? base.items.map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item))
    : [...base.items, { productId, quantity }];
  commit({ branchId, items });
}

export function setGuestQuantity(productId: number, quantity: number): void {
  if (quantity <= 0) {
    removeGuestItem(productId);
    return;
  }
  commit({
    branchId: cache.branchId,
    items: cache.items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
  });
}

export function removeGuestItem(productId: number): void {
  const items = cache.items.filter((item) => item.productId !== productId);
  commit({ branchId: items.length > 0 ? cache.branchId : null, items });
}

export function clearGuestCart(): void {
  commit({ branchId: null, items: [] });
}

export async function flushGuestCart(queryClient: QueryClient): Promise<void> {
  const pending = cache;
  if (!pending.branchId || pending.items.length === 0) {
    return;
  }

  const failed: GuestCartItem[] = [];

  for (const item of pending.items) {
    try {
      await cartApi.addItem(pending.branchId, item.productId, item.quantity);
    } catch {
      failed.push(item);
    }
  }

  commit({ branchId: failed.length > 0 ? pending.branchId : null, items: failed });
  await queryClient.invalidateQueries({ queryKey: ['cart'] });
}
