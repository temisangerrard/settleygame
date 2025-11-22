// TypeScript interfaces for tokenization game mechanics

export interface TokenizedProperty {
  id: string;
  name: string;
  twoLiner?: string;
  baseValue: number;
  currentValue: number;
  totalTokens: number;
  availableTokens: number;
  oracleTokenPrice: number;
  cryptoMapping: string; // e.g., 'BTC', 'ETH'
  volatilityMultiplier: number;
  ownedBy: Record<string, number>; // playerId -> tokenCount
  rentYield: number; // annual percentage
  lastUpdated: number; // timestamp
  type: string;
  icon?: React.ReactNode;
  color?: string;
  lore?: string;
  rent?: number; // legacy field for compatibility
  price?: number; // legacy field for compatibility
  unitCost?: number; // legacy field for compatibility
  unitsAvailable?: number; // legacy field for compatibility
}

export interface Player {
  id: number | string;
  name: string;
  position: number;
  cashBalance: number;
  debtBalance?: number;
  tokenHoldings: Record<string, number>; // propertyId -> tokenCount
  portfolioValue: number;
  totalRentIncome: number;
  transactionHistory: Transaction[];
  ownedAssets?: Record<string, number>; // legacy field for compatibility
}

export interface MarketListing {
  id: string;
  sellerId: string;
  propertyId: string;
  tokenCount: number;
  pricePerToken: number;
  totalPrice: number;
  createdAt: number; // timestamp
  expiresAt: number; // timestamp
}

export interface Transaction {
  id: string;
  type: 'purchase' | 'sale' | 'rent' | 'market_trade';
  playerId: string;
  propertyId: string;
  tokenCount?: number;
  amount: number;
  timestamp: number;
  details: string;
}

export interface GameState {
  players: Player[];
  properties: TokenizedProperty[];
  marketListings: MarketListing[];
  cryptoPrices: Record<string, number>;
  gameEvents: GameEvent[];
  educationalProgress: Record<string, string[]>;
  volatilitySettings: VolatilitySettings;
}

export interface GameEvent {
  id: string;
  type: 'market' | 'educational' | 'system';
  message: string;
  timestamp: number;
  playerId?: string;
  propertyId?: string;
}

export interface VolatilitySettings {
  updateInterval: number; // milliseconds
  maxVolatility: number; // percentage (0.1 = 10%)
  enabled: boolean;
}

export interface TokenPurchaseRequest {
  playerId: string;
  propertyId: string;
  tokenCount: number;
}

export interface TokenPurchaseResult {
  success: boolean;
  message: string;
  transaction?: Transaction;
  updatedPlayer?: Player;
  updatedProperty?: TokenizedProperty;
}