import axios, { type AxiosRequestConfig } from 'axios';
import type MockAdapter from 'axios-mock-adapter';
import type { User } from '../domain';

const ACCESS_TOKEN_TTL_MS = 60_000;
const REFRESH_TOKEN_TTL_MS = 5 * 60_000;
const MIN_LATENCY_MS = 180;
const MAX_LATENCY_MS = 420;

export type Reply = [number, unknown];

interface Account {
  password: string;
  user: User;
}

const ACCOUNTS = new Map<string, Account>([
  ['parmes', { password: 'agent123', user: { id: 'usr-agent-01', name: 'Parmes', role: 'agent', branch: 'Chennai' } }],
  ['arvind', { password: 'underwriter123', user: { id: 'usr-uw-01', name: 'Arvind Rao', role: 'underwriter', branch: 'Mumbai' } }],
]);

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export function delay(config: AxiosRequestConfig): Promise<void> {
  const signal = config.signal as AbortSignal | undefined;
  const ms = MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS);
  return new Promise((resolve, reject) => {
    const cancel = (): void => reject(new axios.CanceledError());
    if (signal?.aborted) return cancel();
    const timer = setTimeout(resolve, ms);
    const onAbort = (): void => {
      clearTimeout(timer);
      cancel();
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function body(config: AxiosRequestConfig): Record<string, unknown> {
  try {
    return typeof config.data === 'string' ? JSON.parse(config.data) : {};
  } catch {
    return {};
  }
}

function bearer(config: AxiosRequestConfig): string {
  const header = config.headers?.Authorization ?? config.headers?.authorization;
  return String(header ?? '').replace(/^Bearer\s+/i, '');
}

export function installSession(mock: MockAdapter): (config: AxiosRequestConfig) => Reply | null {
  const refreshIssuedAt = new Map<string, number>();
  let issued = 0;

  function issueAccessToken(role: string): string {
    issued += 1;
    return `at-${issued}-${role}-${Date.now()}`;
  }

  function issueTokens(role: string): TokenPair {
    const accessToken = issueAccessToken(role);
    const refreshToken = `rt-${issued}-${role}`;
    refreshIssuedAt.set(refreshToken, Date.now());
    return { accessToken, refreshToken };
  }

  mock.onPost('/auth/login').reply(async (config) => {
    await delay(config);
    const { username, password } = body(config);
    const account = ACCOUNTS.get(String(username ?? '').trim().toLowerCase());
    if (!account || account.password !== password) {
      return [401, { message: 'Incorrect username or password.' }];
    }
    return [200, { ...issueTokens(account.user.role), user: account.user }];
  });

  mock.onPost('/auth/refresh').reply(async (config) => {
    await delay(config);
    const presented = String(body(config).refreshToken ?? '');
    const issuedAt = refreshIssuedAt.get(presented);
    if (issuedAt === undefined || Date.now() - issuedAt >= REFRESH_TOKEN_TTL_MS) {
      return [401, { message: 'Your session has ended. Sign in again.' }];
    }
    return [200, { accessToken: issueAccessToken('refreshed') }];
  });

  return (config) => {
    const token = bearer(config);
    if (!token) return [401, { message: 'Missing bearer token.' }];
    const issuedAt = Number(token.split('-').pop() ?? 0);
    if (Date.now() - issuedAt > ACCESS_TOKEN_TTL_MS) {
      return [401, { message: 'Access token expired.' }];
    }
    return null;
  };
}
