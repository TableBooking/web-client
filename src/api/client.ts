import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiError, AuthTokens } from '../types';

export const TOKEN_STORAGE_KEY = 'restaurant_access_token';
export const USER_STORAGE_KEY = 'restaurant_user_data';

const config = {
  baseURL: import.meta.env?.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: 15000,
};
export const apiClient = axios.create(config);
const sessionClient = axios.create(config);

export function generateIdempotencyKey(): string {
  return crypto.randomUUID();
}

export function saveSession(session: AuthTokens): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, session.accessToken);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
  window.dispatchEvent(new CustomEvent('auth:session', { detail: session }));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  window.dispatchEvent(new Event('auth:unauthorized'));
}

function normalizeError(error: AxiosError<ApiError>): ApiError {
  return {
    code: error.response?.data?.code || 'HTTP_' + (error.response?.status || 'UNKNOWN'),
    message: error.response?.data?.message || error.message || "Unable to connect. Check your connection and try again.",
    correlationId: error.response?.data?.correlationId || error.response?.headers['x-request-id'],
    details: error.response?.data?.details,
  };
}

// A rotating refresh cookie can be consumed only once. Concurrent 401s and
// explicit refresh calls share one request, so they cannot revoke each other.
let refreshInFlight: Promise<AuthTokens> | undefined;
export function refreshSession(): Promise<AuthTokens> {
  refreshInFlight ??= sessionClient.post<AuthTokens>('/auth/refresh', {}).then(({ data }) => {
    saveSession(data);
    return data;
  }).catch((error: AxiosError<ApiError>) => {
    clearSession();
    throw normalizeError(error);
  }).finally(() => { refreshInFlight = undefined; });
  return refreshInFlight;
}

apiClient.interceptors.request.use((request: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token && !request.headers.Authorization) request.headers.Authorization = 'Bearer ' + token;
  return request;
});

apiClient.interceptors.response.use(response => response, async (error: AxiosError<ApiError>) => {
  const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
  if (error.response?.status === 401 && request && !request._retry
    && !request.url?.startsWith('/auth/') && localStorage.getItem(TOKEN_STORAGE_KEY)) {
    request._retry = true;
    const session = await refreshSession();
    request.headers.Authorization = 'Bearer ' + session.accessToken;
    return apiClient(request);
  }
  return Promise.reject(normalizeError(error));
});
