import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export type PriceItem = {
  symbol: string;
  name: string;
  spot_usd: number | null;
  change_24h: number | null;
};

export function usePrices(pollMs = 60000) {
  const [items, setItems] = useState<PriceItem[]>([]);
  useEffect(() => {
    let active = true;
    const fn = async () => {
      try {
        const d = await api.prices();
        if (active) setItems(d);
      } catch {}
    };
    fn();
    const t = setInterval(fn, pollMs);
    return () => { active = false; clearInterval(t); };
  }, [pollMs]);
  return items;
}
