import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';

export type LeaderRow = {
  player_id: string;
  handle: string;
  is_bot: boolean;
  is_me: boolean;
  pay_balance: number;
  holdings_value_pay: number;
  net_worth_pay: number;
  rank: number;
};

export function useLeaderboard(pollMs = 15000) {
  const [rows, setRows] = useState<LeaderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setRows(await api.leaderboard());
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (pollMs <= 0) return;
    const t = setInterval(refresh, pollMs);
    return () => clearInterval(t);
  }, [refresh, pollMs]);

  return { rows, loading, refresh };
}
