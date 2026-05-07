import { useCallback, useEffect, useState } from 'react';
import { api, type BoardSquare, type Pawn, type Player } from '../lib/api';

export type BoardState = {
  squares: BoardSquare[];
  pawns: Pawn[];
  me: Player;
};

export function useBoard(pollMs = 12000) {
  const [board, setBoard] = useState<BoardState | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const b = await api.board();
      setBoard(b);
    } catch (e) {
      console.warn('board load failed', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (pollMs <= 0) return;
    const t = setInterval(() => {
      api.tick().catch(() => {});
      refresh();
    }, pollMs);
    return () => clearInterval(t);
  }, [refresh, pollMs]);

  return { board, loading, refresh };
}
