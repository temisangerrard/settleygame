/**
 * Native (iOS/Android) auth implementation — dev-mode only for now.
 * When you add a real native dev build, replace this with Privy's @privy-io/expo
 * (different SDK from the web one).
 */
import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import { api, setAuthProvider, type Player } from './api';

type Ctx = {
  player: Player | null;
  loading: boolean;
  privyEnabled: boolean;
  privyReady: boolean;
  devLogin: (handle: string) => Promise<void>;
  privyLogin: () => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);
  const idRef = useRef<string | null>(null);

  useEffect(() => {
    setAuthProvider(async () => idRef.current ? { Authorization: `DevUser ${idRef.current}` } : {});
  }, []);

  const devLogin = useCallback(async (handle: string) => {
    const t = handle.trim(); if (!t) return;
    const p = (await api.createOrFetchMe({ handle: t, dev_mode: true })) as Player;
    idRef.current = p.id;
    setPlayer(p);
  }, []);

  const logout = useCallback(async () => { idRef.current = null; setPlayer(null); }, []);

  const refresh = useCallback(async () => {
    if (!idRef.current) return;
    try { setPlayer((await api.me()) as Player); } catch {}
  }, []);

  const value = useMemo<Ctx>(() => ({
    player, loading, privyEnabled: false, privyReady: true,
    devLogin, privyLogin() {}, logout, refresh,
  }), [player, loading, devLogin, logout, refresh]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}
