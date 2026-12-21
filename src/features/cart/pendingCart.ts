import { cartApi } from '../../lib/endpoints';
import { toApiError } from '../../lib/http';

const PENDING_KEY = 'pharmora.pending-cart-item';
const BRANCH_KEY = 'pharmora.branch';
const MAX_QUANTITY = 99;

export type PendingCartItem = { productId: number; quantity: number };

export type PendingCartRecovery = 'recovered' | 'kept' | 'none' | 'busy';

let recovering = false;

function isValidItem(value: unknown): value is PendingCartItem {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Partial<PendingCartItem>;
  const validId =
    typeof item.productId === 'number' &&
    Number.isInteger(item.productId) &&
    item.productId > 0;
  const validQuantity =
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    item.quantity <= MAX_QUANTITY;

  return validId && validQuantity;
}

export function readPendingCartItem(): PendingCartItem | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidItem(parsed)) {
      sessionStorage.removeItem(PENDING_KEY);
      return null;
    }

    return { productId: parsed.productId, quantity: parsed.quantity };
  } catch {
    sessionStorage.removeItem(PENDING_KEY);
    return null;
  }
}

export function storePendingCartItem(item: PendingCartItem): void {
  if (!isValidItem(item)) {
    return;
  }

  sessionStorage.setItem(PENDING_KEY, JSON.stringify(item));
}

export function clearPendingCartItem(): void {
  sessionStorage.removeItem(PENDING_KEY);
}

export function readSelectedBranch(): number | null {
  try {
    const raw = localStorage.getItem(BRANCH_KEY);
    if (!raw) {
      return null;
    }

    const parsed = Number(raw);

    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export async function recoverPendingCartItem(): Promise<PendingCartRecovery> {
  if (recovering) {
    return 'busy';
  }

  const pending = readPendingCartItem();

  if (!pending) {
    return 'none';
  }

  const branchId = readSelectedBranch();

  if (branchId === null) {
    return 'kept';
  }

  recovering = true;

  try {
    await cartApi.addItem(branchId, pending.productId, pending.quantity);
    clearPendingCartItem();

    return 'recovered';
  } catch (error) {
    const status = toApiError(error).status;

    if (status === 400 || status === 404) {
      clearPendingCartItem();

      return 'none';
    }

    return 'kept';
  } finally {
    recovering = false;
  }
}
