import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TOKEN_KEY, api, setSessionExpiredHandler } from './http';

const defaultAdapter = api.defaults.adapter;

function adapterReturning(status: number): AxiosAdapter {
  return async (config) => {
    const response = {
      data: { message: 'error' },
      status,
      statusText: 'error',
      headers: {},
      config,
    } as unknown as AxiosResponse;

    if (status >= 400) {
      throw new AxiosError('request failed', 'ERR_BAD_REQUEST', config, null, response);
    }

    return response;
  };
}

afterEach(() => {
  api.defaults.adapter = defaultAdapter;
  setSessionExpiredHandler(null);
});

describe('api session expiry', () => {
  it('clears the stored token and notifies once for concurrent rejections', async () => {
    localStorage.setItem(TOKEN_KEY, 'stored-token');
    api.defaults.adapter = adapterReturning(401);
    const handler = vi.fn();
    setSessionExpiredHandler(handler);

    const results = await Promise.allSettled([api.get('/users/me'), api.get('/cart')]);

    expect(results.every((result) => result.status === 'rejected')).toBe(true);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('keeps the session when the server fails', async () => {
    localStorage.setItem(TOKEN_KEY, 'stored-token');
    api.defaults.adapter = adapterReturning(500);
    const handler = vi.fn();
    setSessionExpiredHandler(handler);

    await expect(api.get('/users/me')).rejects.toBeInstanceOf(AxiosError);

    expect(localStorage.getItem(TOKEN_KEY)).toBe('stored-token');
    expect(handler).not.toHaveBeenCalled();
  });

  it('does nothing when no token is stored', async () => {
    api.defaults.adapter = adapterReturning(401);
    const handler = vi.fn();
    setSessionExpiredHandler(handler);

    await expect(api.get('/users/me')).rejects.toBeInstanceOf(AxiosError);

    expect(handler).not.toHaveBeenCalled();
  });
});
