/**
 * Auth context for Settley.
 *
 * Two paths:
 * - Dev mode (default): pick a handle, get a backend Player record. No wallet.
 * - Privy mode: requires you to (a) install the actual integration in the
 *   right place AND (b) set EXPO_PUBLIC_PRIVY_APP_ID. Privy is intentionally
 *   NOT statically imported here so it doesn't get bundled in dev — it's a
 *   heavy SDK and adding it in dev runs Metro out of memory. When you're ready
 *   to wire Privy, swap `DevAuthProvider` for the Privy bridge.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import { api, setAuthProvider, type Player } from './api';

const PRIVY_APP_ID = process.env.EXPO_PUBLIC_PRIVY_APP_ID || '';
export const PRIVY_ENABLED = !!PRIVY_APP_ID && Platform.OS === 'web';

type Ctx = {
  player: Player | null;
  loading: boolean;
  privyEnabled: boolean;
  devLogin: (handle: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthCtx = createContext<Ctx | null>(null);

const STORAGE_KEY = 'settley:dev-player-id';

const safeStorage = {
  get(k: string) {
    if (Platform.OS === 'web') {
      try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; }
    }
    return null;
  },
  set(k: string, v: string) {
    if (Platform.OS === 'web') {
      try { globalThis.localStorage?.setItem(k, v); } catch {}
    }
  },
  del(k: string) {
    if (Platform.OS === 'web') {
      try { globalThis.localStorage?.removeItem(k); } catch {}
    }
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null);
  // Start NOT loading — Landing renders immediately. Then if we find a stored
  // session, we briefly flip loading back on while we hydrate the player.
  const [loading, setLoading] = useState(false);
  const playerIdRef = useRef<string | null>(null);

  useEffect(() => {
    setAuthProvider(async () => {
      const id = playerIdRef.current;
      return id ? { Authorization: `DevUser ${id}` } : {};
    });
  }, []);

  const refresh = useCallback(async () => {
    const id = safeStorage.get(STORAGE_KEY);
    if (!id) {
      setPlayer(null);
      setLoading(false);
      return;
    }
    playerIdRef.current = id;
    setLoading(true);
    try {
      const p = await api.me();
      setPlayer(p as Player);
    } catch {
      safeStorage.del(STORAGE_KEY);
      playerIdRef.current = null;
      setPlayer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const devLogin = useCallback(async (handle: string) => {
    const trimmed = handle.trim();
    if (!trimmed) return;
    const p = (await api.createOrFetchMe({ handle: trimmed, dev_mode: true })) as Player;
    safeStorage.set(STORAGE_KEY, p.id);
    playerIdRef.current = p.id;
    setPlayer(p);
  }, []);

  const logout = useCallback(async () => {
    safeStorage.del(STORAGE_KEY);
    playerIdRef.current = null;
    setPlayer(null);
  }, []);

  const value = useMemo<Ctx>(
    () => ({ player, loading, privyEnabled: false, devLogin, logout, refresh }),
    [player, loading, devLogin, logout, refresh]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}
