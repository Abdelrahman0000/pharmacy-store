import { describe, expect, it } from 'vitest';

import { formatMoney, formatWindow } from './format';

describe('formatMoney', () => {
  it('formats a whole amount', () => {
    expect(formatMoney(1250)).toContain('1');
    expect(formatMoney('1250.50')).toContain('250');
  });

  it('handles an unparsable value', () => {
    expect(formatMoney('not-a-number')).toBeTruthy();
  });
});

describe('formatWindow', () => {
  it('renders a range when both bounds are present', () => {
    expect(formatWindow(30, 45)).toContain('30');
  });

  it('returns null when there is no window', () => {
    expect(formatWindow(null, null)).toBeNull();
  });
});
