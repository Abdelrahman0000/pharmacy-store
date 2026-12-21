import { beforeEach, describe, expect, it } from 'vitest';

import {
  checkoutFingerprint,
  checkoutKeyFor,
  clearCheckoutKey,
  isIdempotencyConflict,
} from './idempotency';
import { ApiError } from '../../lib/http';
import type { CheckoutPayload } from '../../types/api';

const payload: CheckoutPayload = {
  addressId: 7,
  service: 'STANDARD',
  recipientName: 'Customer',
  recipientPhone: '+201000000000',
};

beforeEach(() => {
  clearCheckoutKey();
});

describe('checkout idempotency key', () => {
  it('reuses the key when the same checkout is retried', () => {
    const fingerprint = checkoutFingerprint(payload);

    const first = checkoutKeyFor(fingerprint);
    const retry = checkoutKeyFor(fingerprint);

    expect(retry).toBe(first);
  });

  it('keeps the key across a page reload in the same tab', () => {
    const fingerprint = checkoutFingerprint(payload);
    const first = checkoutKeyFor(fingerprint);

    const stored = sessionStorage.getItem('pharmora.checkout-idempotency');
    expect(stored).toContain(first);

    expect(checkoutKeyFor(checkoutFingerprint({ ...payload }))).toBe(first);
  });

  it('uses a new key when the payload changes', () => {
    const first = checkoutKeyFor(checkoutFingerprint(payload));
    const changed = checkoutKeyFor(
      checkoutFingerprint({ ...payload, addressId: 8 }),
    );

    expect(changed).not.toBe(first);
  });

  it('uses a new key after a successful checkout clears it', () => {
    const fingerprint = checkoutFingerprint(payload);
    const first = checkoutKeyFor(fingerprint);

    clearCheckoutKey();

    expect(checkoutKeyFor(fingerprint)).not.toBe(first);
  });

  it('ignores a corrupted stored value', () => {
    sessionStorage.setItem('pharmora.checkout-idempotency', 'not-json');

    const key = checkoutKeyFor(checkoutFingerprint(payload));

    expect(key.length).toBeGreaterThan(0);
    expect(checkoutKeyFor(checkoutFingerprint(payload))).toBe(key);
  });

  it('treats surrounding whitespace as the same checkout', () => {
    expect(
      checkoutFingerprint({ ...payload, recipientName: ' Customer ' }),
    ).toBe(checkoutFingerprint(payload));
  });

  it('recognises a server side idempotency conflict', () => {
    expect(isIdempotencyConflict(new ApiError('conflict', 409))).toBe(true);
    expect(isIdempotencyConflict(new ApiError('server error', 500))).toBe(false);
  });
});
