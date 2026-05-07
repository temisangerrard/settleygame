import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';

export type Holding = {
  property_pos: number;
  name: string;
  symbol: string;
  tier: number;
  shares: number;
  avg_buy_pay: number;
  current_per_share_pay: number;
  current_value_pay: number;
  pl_pay: number;
  current_price_usd: number;
};

export type Portfolio = {
  pay_balance: number;
  total_holdings_value_pay: number;
  net_worth_pay: number;
  holdings: Holding[];
};

export function usePortfolio() {
  const [data, setData] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setData(await api.portfolio());
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, refresh };
}
