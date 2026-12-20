import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'pharmora.token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type ErrorBody = { message?: string | string[]; error?: string };

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof AxiosError) {
    const body = error.response?.data as ErrorBody | undefined;
    const raw = body?.message ?? body?.error ?? error.message;
    const message = Array.isArray(raw) ? raw.join('، ') : raw;
    return new ApiError(message || 'تعذر إتمام الطلب', error.response?.status ?? 0);
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0);
  }

  return new ApiError('تعذر إتمام الطلب', 0);
}

export function errorMessage(error: unknown): string {
  return toApiError(error).message;
}
