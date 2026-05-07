import { Platform } from 'react-native';

export const COLORS = {
  bgApp: '#0A0A0A',
  bgSurface: '#121216',
  bgElev: '#1A1A20',
  bgGlass: 'rgba(255,255,255,0.04)',
  border: 'rgba(255,255,255,0.10)',
  borderStrong: 'rgba(255,255,255,0.18)',
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#52525B',
  accentProfit: '#00FF66',
  accentProfitDim: 'rgba(0,255,102,0.18)',
  accentLoss: '#FF3333',
  accentLossDim: 'rgba(255,51,51,0.18)',
  accentFounder: '#FF6B00',
  accentFounderDim: 'rgba(255,107,0,0.20)',
  // Tier colors (crypto market cap rank, not Monopoly)
  tier1: '#7AC4FF', // starter (cool blue)
  tier2: '#9B51E0', // lower-mid (purple)
  tier3: '#CD7F32', // mid (bronze)
  tier4: '#C0C0C0', // premium (silver)
  tier5: '#FFD700', // luxury (gold)
};

// Custom fonts loaded async at the root; we list the custom name first
// and a system stack as fallback so UI never blocks on font fetch.
const sansFallback = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
})!;
const monoFallback = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
})!;

export const FONTS = {
  heading: `Unbounded_700Bold, ${sansFallback}`,
  headingSemi: `Unbounded_500Medium, ${sansFallback}`,
  body: `IBMPlexMono_400Regular, ${monoFallback}`,
  bodyBold: `IBMPlexMono_700Bold, ${monoFallback}`,
};

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const RADIUS = { sm: 6, md: 10, lg: 14, xl: 20, pill: 999 };

export const tierColor = (tier: number) => {
  switch (tier) {
    case 1: return COLORS.tier1;
    case 2: return COLORS.tier2;
    case 3: return COLORS.tier3;
    case 4: return COLORS.tier4;
    case 5: return COLORS.tier5;
    default: return COLORS.textSecondary;
  }
};

export const formatPay = (n: number) =>
  Math.round(n).toLocaleString('en-US') + ' PAY';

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
