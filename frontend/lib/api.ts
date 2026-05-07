const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

type AuthHeader = { Authorization?: string };

let _authProvider: () => Promise<AuthHeader> = async () => ({});

export const setAuthProvider = (fn: () => Promise<AuthHeader>) => {
  _authProvider = fn;
};

async function req<T = any>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const auth = await _authProvider();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
    ...(auth.Authorization ? { Authorization: auth.Authorization } : {}),
  };
  const res = await fetch(`${BASE}/api${path}`, { ...init, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status}: ${text || res.statusText}`);
  }
  if (res.status === 204) return null as unknown as T;
  return (await res.json()) as T;
}

export const api = {
  health: () => req('/health'),
  createOrFetchMe: (body: any) =>
    req('/me', { method: 'POST', body: JSON.stringify(body) }),
  me: () => req('/me'),
  board: () => req('/board'),
  prices: () => req('/prices'),
  roll: (auto = false) =>
    req('/roll', { method: 'POST', body: JSON.stringify({ auto_remaining: auto }) }),
  buyShare: (pos: number, shares: number) =>
    req('/buy-share', { method: 'POST', body: JSON.stringify({ pos, shares }) }),
  portfolio: () => req('/portfolio'),
  coOwners: (pos: number) => req(`/co-owners/${pos}`),
  leaderboard: () => req('/leaderboard'),
  tick: () => req('/tick', { method: 'POST' }),
};

export type BoardSquare = {
  pos: number;
  type: 'PROPERTY' | 'EVENT' | 'START' | 'QUARANTINE' | 'TAX';
  name?: string;
  symbol?: string;
  tier?: number;
  base_price_usd?: number;
  current_price_usd?: number;
  spot_usd?: number;
  change_24h?: number;
  player_shares_held?: number;
  activated?: boolean;
  share_price_pay?: number;
  founder?: boolean;
};

export type Pawn = {
  id: string;
  handle: string;
  position: number;
  is_bot: boolean;
  is_me: boolean;
};

export type Player = {
  id: string;
  handle: string;
  email?: string | null;
  wallet_address?: string | null;
  privy_did?: string | null;
  pay_balance: number;
  position: number;
  rolls_today: number;
  rolls_date: string;
  bankrupted: boolean;
  is_bot: boolean;
};
