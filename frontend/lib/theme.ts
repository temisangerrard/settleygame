import { Platform } from 'react-native';

// Light/lavender Monopoly aesthetic — matches the existing settleygame web app.
export const COLORS = {
  bgApp: '#EDE9FF',           // light lavender (existing repo's bg.light)
  bgSurface: '#FFFFFF',
  bgElev: '#F8F5FF',
  border: 'rgba(124,58,237,0.15)',
  borderStrong: 'rgba(124,58,237,0.30)',
  textPrimary: '#1F1B2E',
  textSecondary: '#4A4458',
  textMuted: '#8B8696',
  primary: '#7C3AED',         // primary-600 from tailwind config
  primaryDeep: '#6D28D9',     // primary-700
  primaryLight: '#A78BFA',    // primary-400
  accentGold: '#F59E0B',
  profit: '#10B981',
  loss: '#EF4444',
  // Pastel tile colors mirroring the repo's bg-blue-200, bg-yellow-200, etc.
  tilePinkPastel: '#FCE7F3',
  tileBluePastel: '#DBEAFE',
  tileYellowPastel: '#FEF3C7',
  tileGreenPastel: '#DCFCE7',
  tilePurplePastel: '#F3E8FF',
  tileGrayPastel: '#F3F4F6',
  tileRedPastel: '#FEE2E2',
  tileOrangePastel: '#FFEDD5',
};

const sansFallback = Platform.select({
  ios: 'System', android: 'sans-serif',
  default: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
})!;
const monoFallback = Platform.select({
  ios: 'Menlo', android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
})!;

export const FONTS = {
  heading: `Unbounded_700Bold, ${sansFallback}`,
  headingSemi: `Unbounded_500Medium, ${sansFallback}`,
  body: sansFallback,            // body uses sans, not mono — Monopoly is approachable
  bodyBold: sansFallback,
  mono: `IBMPlexMono_400Regular, ${monoFallback}`,
};

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const RADIUS = { sm: 6, md: 10, lg: 14, xl: 20, pill: 999 };

// Pastel for each tier — mimics original Monopoly color groups.
export const tierColor = (tier: number) => {
  switch (tier) {
    case 1: return COLORS.tileBluePastel;
    case 2: return COLORS.tileGreenPastel;
    case 3: return COLORS.tileYellowPastel;
    case 4: return COLORS.tileOrangePastel;
    case 5: return COLORS.tileRedPastel;
    default: return COLORS.tileGrayPastel;
  }
};

export const formatPay = (n: number) =>
  '$' + Math.round(n).toLocaleString('en-US');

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
