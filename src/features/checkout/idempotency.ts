import { toApiError } from '../../lib/http';
import type { CheckoutPayload } from '../../types/api';

const STORAGE_KEY = 'pharmora.checkout-idempotency';

type StoredKey = { fingerprint: string; key: string };

export function checkoutFingerprint(payload: CheckoutPayload): string {
  return JSON.stringify({
    addressId: payload.addressId,
    service: payload.service,
    recipientName: payload.recipientName.trim(),
    recipientPhone: payload.recipientPhone.trim(),
    customerNotes: payload.customerNotes?.trim() ?? null,
  });
}

function randomKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `checkout-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readStored(): StoredKey | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<StoredKey>;
    if (typeof parsed.fingerprint !== 'string' || typeof parsed.key !== 'string') {
      return null;
    }
    if (parsed.key.length === 0 || parsed.key.length > 255) {
      return null;
    }

    return { fingerprint: parsed.fingerprint, key: parsed.key };
  } catch {
    return null;
  }
}

function store(value: StoredKey): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    return;
  }
}

export function checkoutKeyFor(fingerprint: string): string {
  const stored = readStored();

  if (stored && stored.fingerprint === fingerprint) {
    return stored.key;
  }

  const key = randomKey();
  store({ fingerprint, key });

  return key;
}

export function clearCheckoutKey(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}

export function isIdempotencyConflict(error: unknown): boolean {
  return toApiError(error).status === 409;
}
