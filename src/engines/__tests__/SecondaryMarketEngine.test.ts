import { SecondaryMarketEngine } from '../SecondaryMarketEngine.js';
import { Player, TokenizedProperty, MarketListing, Transaction } from '../../types/tokenization';

// Mock the tokenization utils
jest.mock('../../utils/tokenization', () => ({
  generateTransactionId: jest.fn(() => 'mock-transaction-id-' + Math.random().toString(36).substr(2, 9))
}));

describe('SecondaryMarketEngine', () => {
  let engine: SecondaryMarketEngine;
  let mockPlayers: Player[];
  let mockProperties: TokenizedProperty[];

  beforeEach(() => {
    mockPlayers = [
      {
        id: 'player1',
        name: 'Alice',
        position: 0,
        cashBalance: 10000,
        tokenHoldings: { 'prop1': 50, 'prop2': 25 },
        portfolioValue: 15000,
        totalRentIncome: 500,
        transactionHistory: []
      },
      {
        id: 'player2',
        name: 'Bob',
        position: 1,
        cashBalance: 8000,
        tokenHoldings: { 'prop1': 30 },
        portfolioValue: 12000,
        totalRentIncome: 300,
        transactionHistory: []
      }
    ];

    mockProperties = [
      {
        id: 'prop1',
        name: 'Downtown Office',
        baseValue: 100000,
        currentValue: 110000,
        totalTokens: 1000,
        availableTokens: 920,
        oracleTokenPrice: 110,
        cryptoMapping: 'BTC',
        volatilityMultiplier: 0.5,
        ownedBy: { 'player1': 50, 'player2': 30 },
        rentYield: 0.05,
        lastUpdated: Date.now(),
        type: 'commercial'
      },
      {
        id: 'prop2',
        name: 'Residential Complex',
        baseValue: 80000,
        currentValue: 85000,
        totalTokens: 800,
        availableTokens: 775,
        oracleTokenPrice: 106.25,
        cryptoMapping: 'ETH',
        volatilityMultiplier: 0.3,
        ownedBy: { 'player1': 25 },
        rentYield: 0.04,
        lastUpdated: Date.now(),
        type: 'residential'
      }
    ];

    engine = new SecondaryMarketEngine(mockPlayers, mockProperties);
  });

  describe('createListing', () => {
    it('should create a valid listing successfully', () => {
      const result = engine.createListing('player1', 'prop1', 10, 115);
      
      expect(result.success).toBe(true);
      expect(result.message).toContain('Successfully created listing');
      expect(result.listing).toBeDefined();
      expect(result.listing!.sellerId).toBe('player1');
      expect(result.listing!.propertyId).toBe('prop1');
      expect(result.listing!.tokenCount).toBe(10);
      expect(result.listing!.pricePerToken).toBe(115);
      expect(result.listing!.totalPrice).toBe(1150);
    });

    it('should fail when seller does not exist', () => {
      const result = engine.createListing('nonexistent', 'prop1', 10, 115);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Seller nonexistent not found');
    });

    it('should fail when property does not exist', () => {
      const result = engine.createListing('player1', 'nonexistent', 10, 115);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Property nonexistent not found');
    });

    it('should fail when seller has insufficient tokens', () => {
      const result = engine.createListing('player1', 'prop1', 100, 115);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Insufficient tokens');
    });

    it('should fail with invalid token count', () => {
      const result = engine.createListing('player1', 'prop1', 0, 115);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Token count must be greater than 0');
    });

    it('should fail with invalid price', () => {
      const result = engine.createListing('player1', 'prop1', 10, 0);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Price per token must be greater than 0');
    });
  });

  describe('executeTrade', () => {
    let listingId: string;

    beforeEach(() => {
      const result = engine.createListing('player1', 'prop1', 10, 115);
      listingId = result.listing!.id;
    });

    it('should execute a valid trade successfully', () => {
      const result = engine.executeTrade('player2', listingId);
      
      expect(result.success).toBe(true);
      expect(result.message).toContain('Successfully purchased');
      expect(result.transaction).toBeDefined();
      expect(result.updatedBuyer).toBeDefined();
      expect(result.updatedSeller).toBeDefined();
      expect(result.updatedProperty).toBeDefined();

      // Check buyer state
      expect(result.updatedBuyer!.cashBalance).toBe(8000 - 1150);
      expect(result.updatedBuyer!.tokenHoldings['prop1']).toBe(30 + 10);

      // Check seller state
      expect(result.updatedSeller!.cashBalance).toBe(10000 + 1150);
      expect(result.updatedSeller!.tokenHoldings['prop1']).toBe(50 - 10);

      // Check property ownership
      expect(result.updatedProperty!.ownedBy['player2']).toBe(40);
      expect(result.updatedProperty!.ownedBy['player1']).toBe(40);
    });

    it('should fail when listing does not exist', () => {
      const result = engine.executeTrade('player2', 'nonexistent');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Listing not found');
    });

    it('should fail when buyer does not exist', () => {
      const result = engine.executeTrade('nonexistent', listingId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Buyer nonexistent not found');
    });

    it('should fail when buyer tries to buy their own listing', () => {
      const result = engine.executeTrade('player1', listingId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Cannot buy your own listing');
    });

    it('should fail when buyer has insufficient funds', () => {
      // Create expensive listing
      const expensiveResult = engine.createListing('player1', 'prop1', 10, 1000);
      const expensiveListingId = expensiveResult.listing!.id;
      
      const result = engine.executeTrade('player2', expensiveListingId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Insufficient funds');
    });

    it('should handle expired listings', () => {
      // Create listing with very short expiration
      const shortResult = engine.createListing('player1', 'prop1', 5, 115, 0.001); // 0.001 hours = 3.6 seconds
      const shortListingId = shortResult.listing!.id;
      
      // Wait for expiration (simulate by manually setting past time)
      const listings = engine.getListings();
      const listing = listings.find(l => l.id === shortListingId);
      if (listing) {
        listing.expiresAt = Date.now() - 1000; // Set to past
      }
      
      const result = engine.executeTrade('player2', shortListingId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('expired');
    });
  });

  describe('getPropertyListings', () => {
    beforeEach(() => {
      engine.createListing('player1', 'prop1', 10, 120);
      engine.createListing('player1', 'prop1', 5, 115);
      engine.createListing('player1', 'prop2', 8, 110);
    });

    it('should return listings for specific property sorted by price', () => {
      const listings = engine.getPropertyListings('prop1');
      
      expect(listings).toHaveLength(2);
      expect(listings[0].pricePerToken).toBe(115); // Lower price first
      expect(listings[1].pricePerToken).toBe(120);
      expect(listings.every(l => l.propertyId === 'prop1')).toBe(true);
    });

    it('should return empty array for property with no listings', () => {
      const listings = engine.getPropertyListings('nonexistent');
      
      expect(listings).toHaveLength(0);
    });
  });

  describe('getSellerListings', () => {
    beforeEach(() => {
      engine.createListing('player1', 'prop1', 10, 120);
      engine.createListing('player1', 'prop2', 5, 115);
      engine.createListing('player2', 'prop1', 8, 110);
    });

    it('should return listings for specific seller', () => {
      const listings = engine.getSellerListings('player1');
      
      expect(listings).toHaveLength(2);
      expect(listings.every(l => l.sellerId === 'player1')).toBe(true);
    });

    it('should return empty array for seller with no listings', () => {
      const listings = engine.getSellerListings('nonexistent');
      
      expect(listings).toHaveLength(0);
    });
  });

  describe('calculatePriceComparison', () => {
    it('should identify discount pricing', () => {
      const comparison = engine.calculatePriceComparison(90, 100);
      expect(comparison).toBe('discount');
    });

    it('should identify premium pricing', () => {
      const comparison = engine.calculatePriceComparison(110, 100);
      expect(comparison).toBe('premium');
    });

    it('should identify par pricing', () => {
      const comparison = engine.calculatePriceComparison(102, 100);
      expect(comparison).toBe('par');
    });
  });

  describe('getMarketPrice', () => {
    beforeEach(() => {
      // Add some mock trade history
      const mockTrades: Transaction[] = [
        {
          id: 'trade1',
          type: 'market_trade',
          playerId: 'player2',
          propertyId: 'prop1',
          tokenCount: 10,
          amount: 1100,
          timestamp: Date.now() - 86400000, // 1 day ago
          details: 'Mock trade'
        },
        {
          id: 'trade2',
          type: 'market_trade',
          playerId: 'player2',
          propertyId: 'prop1',
          tokenCount: 5,
          amount: 575,
          timestamp: Date.now() - 172800000, // 2 days ago
          details: 'Mock trade'
        }
      ];
      
      engine = new SecondaryMarketEngine(mockPlayers, mockProperties, [], mockTrades);
    });

    it('should calculate market price from trade history', () => {
      const marketPrice = engine.getMarketPrice('prop1');
      
      expect(marketPrice.recentTrades).toBe(2);
      expect(marketPrice.averagePrice).toBe(112.5); // (110 + 115) / 2
      expect(marketPrice.medianPrice).toBe(112.5);
      expect(marketPrice.priceRange.min).toBe(110);
      expect(marketPrice.priceRange.max).toBe(115);
    });

    it('should return zeros for property with no trades', () => {
      const marketPrice = engine.getMarketPrice('prop2');
      
      expect(marketPrice.recentTrades).toBe(0);
      expect(marketPrice.averagePrice).toBe(0);
      expect(marketPrice.medianPrice).toBe(0);
    });
  });

  describe('cancelListing', () => {
    let listingId: string;

    beforeEach(() => {
      const result = engine.createListing('player1', 'prop1', 10, 115);
      listingId = result.listing!.id;
    });

    it('should allow seller to cancel their listing', () => {
      const result = engine.cancelListing('player1', listingId);
      
      expect(result.success).toBe(true);
      expect(result.message).toContain('cancelled successfully');
      
      // Verify listing is removed
      const listings = engine.getAllActiveListings();
      expect(listings.find(l => l.id === listingId)).toBeUndefined();
    });

    it('should fail when non-seller tries to cancel', () => {
      const result = engine.cancelListing('player2', listingId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Only the seller can cancel');
    });

    it('should fail for nonexistent listing', () => {
      const result = engine.cancelListing('player1', 'nonexistent');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Listing not found');
    });
  });

  describe('getTradingVolume', () => {
    beforeEach(() => {
      const mockTrades: Transaction[] = [
        {
          id: 'trade1',
          type: 'market_trade',
          playerId: 'player2',
          propertyId: 'prop1',
          tokenCount: 10,
          amount: 1100,
          timestamp: Date.now() - 86400000,
          details: 'Mock trade'
        },
        {
          id: 'trade2',
          type: 'market_trade',
          playerId: 'player2',
          propertyId: 'prop1',
          tokenCount: 5,
          amount: 575,
          timestamp: Date.now() - 172800000,
          details: 'Mock trade'
        }
      ];
      
      engine = new SecondaryMarketEngine(mockPlayers, mockProperties, [], mockTrades);
    });

    it('should calculate trading volume correctly', () => {
      const volume = engine.getTradingVolume('prop1');
      
      expect(volume.totalVolume).toBe(1675);
      expect(volume.totalTokensTraded).toBe(15);
      expect(volume.numberOfTrades).toBe(2);
    });

    it('should return zeros for property with no trades', () => {
      const volume = engine.getTradingVolume('prop2');
      
      expect(volume.totalVolume).toBe(0);
      expect(volume.totalTokensTraded).toBe(0);
      expect(volume.numberOfTrades).toBe(0);
    });
  });

  describe('cleanupExpiredListings', () => {
    it('should remove expired listings', () => {
      // Create listings with different expiration times
      const validResult = engine.createListing('player1', 'prop1', 10, 115, 24); // Valid
      const shortResult = engine.createListing('player1', 'prop1', 5, 120, 24); // Will be expired manually
      
      // Verify we have 2 listings before cleanup
      expect(engine.getListings()).toHaveLength(2);
      
      // Manually expire the short listing using the test helper method
      (engine as any).expireListing(shortResult.listing!.id);
      
      // Verify the listing was expired
      const expiredListing = engine.getListings().find(l => l.id === shortResult.listing!.id);
      expect(expiredListing!.expiresAt).toBeLessThan(Date.now());
      
      const removedCount = engine.cleanupExpiredListings();
      
      expect(removedCount).toBe(1);
      expect(engine.getAllActiveListings()).toHaveLength(1);
      expect(engine.getListings()).toHaveLength(1); // Total listings should be 1 after cleanup
    });
  });
});