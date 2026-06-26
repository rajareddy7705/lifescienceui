export type AppEnvironment = 'local' | 'qa' | 'production';

/** Base API URLs per deployment — endpoints are appended separately and never change these values. */
const API_BASE_URL_BY_ENV: Record<AppEnvironment, string> = {
  local: 'https://localhost:7117/api',
  qa: 'https://qa-lifescience-api.example.com/api',
  production: '/api',
};

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0']);

export function resolveAppEnvironment(): AppEnvironment {
  const hostname = window.location.hostname.toLowerCase();

  if (LOCAL_HOSTNAMES.has(hostname)) {
    return 'local';
  }

  if (hostname.includes('qa') || hostname.includes('staging')) {
    return 'qa';
  }

  return 'production';
}

/**
 * Resolves the API base URL from the app host (local vs QA vs production).
 * `VITE_API_BASE_URL` always wins when set.
 * In local Vite dev, uses `/api` so the dev-server proxy can forward to localhost:7117.
 */
export function getApiBaseUrl(): string {
  const envOverride = import.meta.env.VITE_API_BASE_URL;
  if (envOverride) {
    return envOverride.replace(/\/$/, '');
  }

  const environment = resolveAppEnvironment();

  if (environment === 'local' && import.meta.env.DEV) {
    return '/api';
  }
console.log('Environment', environment);
console.log('API_BASE_URL_BY_ENV', API_BASE_URL_BY_ENV[environment]);
  return API_BASE_URL_BY_ENV[environment];
}

export const API_DEFAULTS = {
  TIMEOUT_MS: 30_000,
  CONTENT_TYPE: 'application/json',
} as const;

/** Default business unit — replace with auth/session BUID when available. */
export const DEFAULT_BUID = 1;
