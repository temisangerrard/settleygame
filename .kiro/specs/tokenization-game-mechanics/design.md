# Design Document

## Overview

The Settley Tokenization Game extends the existing React-based board game to implement sophisticated tokenization mechanics that teach users about fractional ownership, secondary markets, and crypto volatility. The system transforms traditional property ownership into a tokenized asset model where players can purchase fractional shares of high-value properties, trade tokens on secondary markets, and earn proportional rent based on their ownership stakes.

The design leverages the existing game board architecture while introducing new data models, state management patterns, and user interfaces to support tokenization concepts. The system integrates real-time crypto price feeds to simulate market volatility and provides educational context throughout the gameplay experience.

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React Components]
        State[Game State Management]
        Router[React Router]
    end
    
    subgraph "Game Engine"
        GameLogic[Game Logic Controller]
        TokenEngine[Tokenization Engine]
        MarketEngine[Secondary Market Engine]
        VolatilityEngine[Volatility Engine]
    end
    
    subgraph "Data Layer"
        GameState[Game State Store]
        PropertyData[Property Registry]
        TokenRegistry[Token Registry]
        MarketData[Market Data Store]
    end
    
    subgraph "External Services"
        CryptoAPI[Crypto Price API]
        PersistenceAPI[Local Storage API]
    end
    
    UI --> GameLogic
    GameLogic --> TokenEngine
    GameLogic --> MarketEngine
    GameLogic --> VolatilityEngine
    
    TokenEngine --> GameState
    MarketEngine --> GameState
    VolatilityEngine --> PropertyData
    
    VolatilityEngine --> CryptoAPI
    GameState --> PersistenceAPI
```

### Component Architecture

The system extends the existing React component structure with new tokenization-specific components:

- **TokenizationModal**: Handles property token purchases and displays ownership information
- **SecondaryMarketPanel**: Manages token trading between players
- **PortfolioTracker**: Shows player's token holdings and performance
- **VolatilityIndicator**: Displays real-time property value changes
- **EducationalTooltips**: Provides contextual learning content

## Components and Interfaces

### Core Data Models

#### TokenizedProperty Interface
```typescript
interface TokenizedProperty {
  id: string;
  name: string;
  baseValue: number;
  currentValue: number; // Updated by oracle/volatility
  totalTokens: number;
  availableTokens: number;
  oracleTokenPrice: number; // Fixed price for primary market based on currentValue/totalTokens
  cryptoMapping: string; // e.g., 'BTC', 'ETH'
  volatilityMultiplier: number;
  ownedBy: Record<string, number>; // playerId -> tokenCount
  rentYield: number; // annual percentage
  lastUpdated: timestamp;
}
```

#### Player Interface (Extended)
```typescript
interface Player {
  id: string;
  name: string;
  position: number;
  cashBalance: number;
  tokenHoldings: Record<string, number>; // propertyId -> tokenCount
  portfolioValue: number;
  totalRentIncome: number;
  transactionHistory: Transaction[];
}
```

#### MarketListing Interface
```typescript
interface MarketListing {
  id: string;
  sellerId: string;
  propertyId: string;
  tokenCount: number;
  pricePerToken: number;
  totalPrice: number;
  createdAt: timestamp;
  expiresAt: timestamp;
}
```

#### Transaction Interface
```typescript
interface Transaction {
  id: string;
  type: 'purchase' | 'sale' | 'rent' | 'market_trade';
  playerId: string;
  propertyId: string;
  tokenCount?: number;
  amount: number;
  timestamp: timestamp;
  details: string;
}
```

### Tokenization Engine

The TokenizationEngine manages all aspects of property tokenization:

```typescript
class TokenizationEngine {
  // Calculate oracle token price based on current property value (currentValue / totalTokens)
  calculateOracleTokenPrice(property: TokenizedProperty): number;
  
  // Process token purchase transaction at oracle price
  purchaseTokens(playerId: string, propertyId: string, tokenCount: number): boolean;
  
  // Calculate and distribute rent to token holders
  distributeRent(propertyId: string, totalRent: number): void;
  
  // Update property values based on crypto volatility, which updates oracle prices
  updatePropertyValues(cryptoPrices: Record<string, number>): void;
  
  // Calculate player's portfolio value based on current oracle prices
  calculatePortfolioValue(playerId: string): number;
}
```

### Secondary Market Engine

The SecondaryMarketEngine handles peer-to-peer token trading:

```typescript
class SecondaryMarketEngine {
  // Create a new market listing at user-specified price
  createListing(sellerId: string, propertyId: string, tokenCount: number, pricePerToken: number): MarketListing;
  
  // Execute a market trade at the listed price
  executeTrade(buyerId: string, listingId: string): boolean;
  
  // Get active listings for a property sorted by price
  getPropertyListings(propertyId: string): MarketListing[];
  
  // Calculate price comparison to oracle (discount/par/premium)
  calculatePriceComparison(listingPrice: number, oraclePrice: number): 'discount' | 'par' | 'premium';
  
  // Remove expired listings
  cleanupExpiredListings(): void;
}
```

### Volatility Engine

The VolatilityEngine simulates real-world market dynamics:

```typescript
class VolatilityEngine {
  // Fetch current crypto prices
  fetchCryptoPrices(): Promise<Record<string, number>>;
  
  // Apply volatility to property values
  applyVolatility(properties: TokenizedProperty[], cryptoPrices: Record<string, number>): void;
  
  // Generate market events based on volatility
  generateMarketEvents(volatilityLevel: number): MarketEvent[];
  
  // Calculate volatility-adjusted rent yields
  adjustRentYields(property: TokenizedProperty): number;
}
```

## Data Models

### Property Registry Structure

Properties are enhanced with tokenization metadata:

```javascript
const tokenizedProperties = {
  'baker-street': {
    ...existingPropertyData,
    totalTokens: 1000000,
    availableTokens: 1000000,
    tokenPrice: 1, // $1 per token initially
    cryptoMapping: 'BTC',
    volatilityMultiplier: 0.8,
    ownedBy: {},
    rentYield: 0.06,
    marketCap: 1000000
  }
  // ... other properties
};
```

### Game State Structure

The game state is extended to support tokenization:

```javascript
const gameState = {
  players: [...], // Enhanced player objects
  properties: [...], // Tokenized property objects
  marketListings: [...], // Active secondary market listings
  cryptoPrices: {}, // Current crypto price data
  gameEvents: [...], // Market events and notifications
  educationalProgress: {}, // Player learning milestones
  volatilitySettings: {
    updateInterval: 30000, // 30 seconds
    maxVolatility: 0.1, // 10% max change
    enabled: true
  }
};
```

## Error Handling

### Tokenization Error Scenarios

1. **Insufficient Funds**: When players attempt to purchase more tokens than they can afford
2. **Token Unavailability**: When requested tokens exceed available supply
3. **Market Failures**: When secondary market trades fail due to timing or availability
4. **Volatility Extremes**: When crypto volatility would break game balance
5. **Data Synchronization**: When multiple players interact with the same property simultaneously

### Error Handling Strategy

```typescript
class ErrorHandler {
  // Handle tokenization errors with user-friendly messages
  handleTokenizationError(error: TokenizationError): void;
  
  // Provide recovery suggestions for failed transactions
  suggestRecoveryActions(error: Error): string[];
  
  // Log errors for debugging while maintaining game flow
  logAndContinue(error: Error, context: string): void;
  
  // Validate transactions before execution
  validateTransaction(transaction: Transaction): ValidationResult;
}
```

## Testing Strategy

### Unit Testing Focus Areas

1. **Tokenization Logic**: Token price calculations, ownership tracking, rent distribution
2. **Market Mechanics**: Secondary market pricing, trade execution, listing management
3. **Volatility Simulation**: Crypto price integration, property value updates
4. **Game State Management**: State persistence, synchronization, rollback scenarios

### Integration Testing Scenarios

1. **End-to-End Token Purchase**: From property selection to ownership confirmation
2. **Secondary Market Trading**: Complete trade lifecycle between players
3. **Rent Distribution**: Multi-player rent collection and distribution
4. **Volatility Impact**: Property value changes affecting player portfolios
5. **Educational Flow**: Learning content delivery during gameplay

### Test Data Strategy

```javascript
const testScenarios = {
  tokenPurchase: {
    player: { id: 'test-player', cashBalance: 50000 },
    property: { id: 'test-property', availableTokens: 1000, tokenPrice: 10 },
    purchaseAmount: 100
  },
  marketTrade: {
    seller: { id: 'seller', tokenHoldings: { 'property-1': 500 } },
    buyer: { id: 'buyer', cashBalance: 10000 },
    listing: { tokenCount: 100, pricePerToken: 15 }
  },
  volatilityEvent: {
    cryptoPrice: { BTC: 45000, ETH: 3000 },
    properties: [{ cryptoMapping: 'BTC', baseValue: 1000000 }],
    expectedChange: 0.05
  }
};
```

### Performance Testing

1. **Real-time Updates**: Ensure smooth property value updates during volatility events
2. **Market Scalability**: Test secondary market performance with multiple concurrent trades
3. **State Management**: Validate game state performance with complex token ownership structures
4. **Memory Usage**: Monitor memory consumption during extended gameplay sessions

## Implementation Phases

### Phase 1: Core Tokenization (Foundation)
- Implement basic token purchase mechanics
- Add token ownership tracking to game state
- Create TokenizationModal component
- Integrate with existing property interaction system

### Phase 2: Rent Distribution System
- Implement proportional rent calculation
- Add rent distribution to existing game flow
- Create portfolio tracking components
- Add transaction history tracking

### Phase 3: Secondary Market
- Build SecondaryMarketPanel component
- Implement market listing creation and management
- Add peer-to-peer trading functionality
- Create market price discovery mechanisms

### Phase 4: Volatility Integration
- Integrate crypto price API
- Implement property value volatility
- Add VolatilityIndicator components
- Create market event generation system

### Phase 5: Educational Enhancement
- Add contextual educational tooltips
- Implement learning milestone tracking
- Create guided tutorial system
- Link to Settley.co educational content

### Phase 6: Advanced Features
- Add portfolio analytics and charts
- Implement advanced trading features
- Create leaderboard enhancements
- Add social features for learning

Each phase builds incrementally on the previous phase, ensuring the game remains playable throughout development while progressively adding tokenization sophistication.