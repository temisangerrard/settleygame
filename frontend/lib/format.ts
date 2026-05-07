// Currency / number formatters used across screens.
export const formatPay = (n: number) =>
  Math.round(n).toLocaleString('en-US') + ' PAY';

export const formatPayShort = (n: number) => {
  const v = Math.round(n);
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(2) + 'M PAY';
  if (v >= 10_000) return (v / 1000).toFixed(1) + 'K PAY';
  return v.toLocaleString('en-US') + ' PAY';
};

export const formatUSD = (n: number | null | undefined) => {
  if (n == null) return '—';
  if (n >= 1000) return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (n >= 1) return '$' + n.toFixed(2);
  return '$' + n.toFixed(4);
};

export const formatPct = (n: number | null | undefined) => {
  if (n == null) return '—';
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
};

export const truncAddress = (addr?: string | null) =>
  addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : '—';
