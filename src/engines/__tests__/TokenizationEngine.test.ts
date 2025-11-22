import { TokenizationEngine } from '../TokenizationEngine.js';
import { TokenizedProperty, Player, TokenPurchaseRequest } from '../../types/tokenization';

describe('TokenizationEngine', () => {
  let engine: TokenizationEngine;
  let testProperty: TokenizedProperty;
  let testPlayer: Player;

  beforeEach(() => {
    // Create test property
    testProperty = {
      id: 'test-property-1',
      name: 'Test Property',
      baseValue: 1000000,
      currentValue: 1000000,
      totalTokens: 1000,
      availableTokens: 1000,
      oracleTokenPrice: 1000, // currentValue / totalTokens
      cryptoMapping: 'BTC',
      volatilityMultiplier: 0.8,
      ownedBy: {},
      rentYield: 0.06,
      lastUpdated: Date.now(),
      type: 'property'
    };

    // Create test player
    testPlayer = {
      id: 'test-player-1',
      name: 'Test Player',
      position: 0,
      cashBalance: 50000,
      tokenHoldings: {},
      portfolioValue: 0,
      totalRentIncome: 0,
      transactionHistory: []
    };

    // Initialize engine with test data
    engine = new TokenizationEngine([testProperty], [testPlayer]);
  });

  describe('calculateOracleTokenPrice', () => {
    it('should calculate oracle token price correctly based on current value divided by total tokens', () => {
      const price = engine.calculateOracleTokenPrice('test-property-1');
      expect(price).toBe(1000); // currentValue / totalTokens = 1000000 / 1000
    });

    it('should maintain same oracle price regardless of token scarcity', () => {
      // Simulate some tokens being sold
      const updatedProperty = {
        ...testProperty,
        availableTokens: 500 // Half sold
      };
      engine.updateProperty(updatedProperty);

      const price = engine.calculateOracleTokenPrice('test-property-1');
      expect(price).toBe(1000); // Oracle price should remain the same
    });

    it('should throw error for non-existent property', () => {
      expect(() => {
        engine.calculateOracleTokenPrice('non-existent');
      }).toThrow('Property non-existent not found');
    });
  });

  describe('purchaseTokens', () => {
    it('should successfully purchase tokens with valid request', () => {
      const request: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 10
      };

      const result = engine.purchaseTokens(request);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Successfully purchased');
      expect(result.transaction).toBeDefined();
      expect(result.updatedPlayer).toBeDefined();
      expect(result.updatedProperty).toBeDefined();

      // Check player state updates
      const updatedPlayer = engine.getPlayer('test-player-1');
      expect(updatedPlayer?.cashBalance).toBe(40000); // 50000 - (10 * 1000)
      expect(updatedPlayer?.tokenHoldings['test-property-1']).toBe(10);
      expect(updatedPlayer?.transactionHistory).toHaveLength(1);

      // Check property state updates
      const updatedProperty = engine.getProperty('test-property-1');
      expect(updatedProperty?.availableTokens).toBe(990);
      expect(updatedProperty?.ownedBy['test-player-1']).toBe(10);
    });

    it('should fail when player has insufficient funds', () => {
      const request: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 100 // Would cost 100,000, player only has 50,000
      };

      const result = engine.purchaseTokens(request);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Insufficient funds');
    });

    it('should fail when requesting more tokens than available', () => {
      const request: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 1500 // More than the 1000 available
      };

      const result = engine.purchaseTokens(request);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Only 1000 tokens available');
    });

    it('should fail for non-existent player', () => {
      const request: TokenPurchaseRequest = {
        playerId: 'non-existent-player',
        propertyId: 'test-property-1',
        tokenCount: 10
      };

      const result = engine.purchaseTokens(request);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Player non-existent-player not found');
    });

    it('should fail for non-existent property', () => {
      const request: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'non-existent-property',
        tokenCount: 10
      };

      const result = engine.purchaseTokens(request);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Property non-existent-property not found');
    });

    it('should maintain same oracle price after purchase (no scarcity pricing)', () => {
      const initialPrice = engine.calculateOracleTokenPrice('test-property-1');
      
      const request: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 500 // Buy half the tokens
      };

      engine.purchaseTokens(request);
      const newPrice = engine.calculateOracleTokenPrice('test-property-1');

      expect(newPrice).toBe(initialPrice); // Oracle price should remain the same
    });

    it('should handle multiple purchases by same player', () => {
      // First purchase
      const request1: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 10
      };
      engine.purchaseTokens(request1);

      // Second purchase
      const request2: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 5
      };
      engine.purchaseTokens(request2);

      const player = engine.getPlayer('test-player-1');
      expect(player?.tokenHoldings['test-property-1']).toBe(15);
      expect(player?.transactionHistory).toHaveLength(2);
    });
  });

  describe('distributeRent', () => {
    beforeEach(() => {
      // Set up property with multiple owners
      const propertyWithOwners = {
        ...testProperty,
        availableTokens: 700,
        ownedBy: {
          'test-player-1': 200, // 200/300 = 66.67%
          'test-player-2': 100  // 100/300 = 33.33%
        }
      };
      
      const player2: Player = {
        id: 'test-player-2',
        name: 'Test Player 2',
        position: 0,
        cashBalance: 30000,
        tokenHoldings: { 'test-property-1': 100 },
        portfolioValue: 0,
        totalRentIncome: 0,
        transactionHistory: []
      };

      engine.updateProperty(propertyWithOwners);
      engine.updatePlayer(player2);
    });

    it('should distribute rent proportionally to token holders', () => {
      const totalRent = 3000;
      const transactions = engine.distributeRent('test-property-1', totalRent);

      expect(Object.keys(transactions)).toHaveLength(2);
      
      // Player 1 should get 2000 (200/300 * 3000)
      // Player 2 should get 1000 (100/300 * 3000)
      const player1 = engine.getPlayer('test-player-1');
      const player2 = engine.getPlayer('test-player-2');

      expect(player1?.cashBalance).toBe(52000); // 50000 + 2000
      expect(player2?.cashBalance).toBe(31000); // 30000 + 1000
      expect(player1?.totalRentIncome).toBe(2000);
      expect(player2?.totalRentIncome).toBe(1000);
    });

    it('should create rent transactions for each recipient', () => {
      const totalRent = 3000;
      const transactions = engine.distributeRent('test-property-1', totalRent);

      expect(transactions['test-player-1']).toBeDefined();
      expect(transactions['test-player-2']).toBeDefined();
      expect(transactions['test-player-1'].type).toBe('rent');
      expect(transactions['test-player-1'].amount).toBe(2000);
      expect(transactions['test-player-2'].amount).toBe(1000);
    });

    it('should handle property with no owners', () => {
      const emptyProperty = {
        ...testProperty,
        id: 'empty-property',
        ownedBy: {}
      };
      engine.updateProperty(emptyProperty);

      const transactions = engine.distributeRent('empty-property', 1000);
      expect(Object.keys(transactions)).toHaveLength(0);
    });

    it('should throw error for non-existent property', () => {
      expect(() => {
        engine.distributeRent('non-existent', 1000);
      }).toThrow('Property non-existent not found');
    });

    it('should handle fractional rent amounts correctly', () => {
      // Set up property with ownership that would create fractional rent
      const propertyWithFractionalRent = {
        ...testProperty,
        availableTokens: 700,
        ownedBy: {
          'test-player-1': 333, // 333/1000 = 33.3%
          'test-player-2': 333, // 333/1000 = 33.3%
          'test-player-3': 334  // 334/1000 = 33.4%
        }
      };

      const player2: Player = {
        id: 'test-player-2',
        name: 'Test Player 2',
        position: 0,
        cashBalance: 30000,
        tokenHoldings: { 'test-property-1': 333 },
        portfolioValue: 0,
        totalRentIncome: 0,
        transactionHistory: []
      };

      const player3: Player = {
        id: 'test-player-3',
        name: 'Test Player 3',
        position: 0,
        cashBalance: 25000,
        tokenHoldings: { 'test-property-1': 334 },
        portfolioValue: 0,
        totalRentIncome: 0,
        transactionHistory: []
      };

      engine.updateProperty(propertyWithFractionalRent);
      engine.updatePlayer(player2);
      engine.updatePlayer(player3);

      const totalRent = 1000;
      const transactions = engine.distributeRent('test-property-1', totalRent);

      expect(Object.keys(transactions)).toHaveLength(3);

      // Check that rent is distributed proportionally and rounded down
      const player1 = engine.getPlayer('test-player-1');
      const player2Updated = engine.getPlayer('test-player-2');
      const player3Updated = engine.getPlayer('test-player-3');

      // 333/1000 * 1000 = 333, 333/1000 * 1000 = 333, 334/1000 * 1000 = 334
      expect(player1?.totalRentIncome).toBe(333);
      expect(player2Updated?.totalRentIncome).toBe(333);
      expect(player3Updated?.totalRentIncome).toBe(334);

      // Verify total distributed rent doesn't exceed original amount
      const totalDistributed = (player1?.totalRentIncome || 0) + 
                              (player2Updated?.totalRentIncome || 0) + 
                              (player3Updated?.totalRentIncome || 0);
      expect(totalDistributed).toBeLessThanOrEqual(totalRent);
    });

    it('should handle single token holder correctly', () => {
      const singleOwnerProperty = {
        ...testProperty,
        availableTokens: 500,
        ownedBy: {
          'test-player-1': 500 // 100% ownership
        }
      };

      engine.updateProperty(singleOwnerProperty);

      const totalRent = 5000;
      const transactions = engine.distributeRent('test-property-1', totalRent);

      expect(Object.keys(transactions)).toHaveLength(1);
      expect(transactions['test-player-1']).toBeDefined();
      expect(transactions['test-player-1'].amount).toBe(5000);

      const player1 = engine.getPlayer('test-player-1');
      expect(player1?.totalRentIncome).toBe(5000);
      expect(player1?.cashBalance).toBe(55000); // 50000 + 5000
    });

    it('should add rent transactions to player transaction history', () => {
      const totalRent = 3000;
      const transactions = engine.distributeRent('test-property-1', totalRent);

      const player1 = engine.getPlayer('test-player-1');
      const player2 = engine.getPlayer('test-player-2');

      expect(player1?.transactionHistory).toHaveLength(1);
      expect(player2?.transactionHistory).toHaveLength(1);

      expect(player1?.transactionHistory[0].type).toBe('rent');
      expect(player1?.transactionHistory[0].amount).toBe(2000);
      expect(player1?.transactionHistory[0].details).toContain('rent from Test Property');

      expect(player2?.transactionHistory[0].type).toBe('rent');
      expect(player2?.transactionHistory[0].amount).toBe(1000);
      expect(player2?.transactionHistory[0].details).toContain('rent from Test Property');
    });

    it('should handle zero rent amount', () => {
      const totalRent = 0;
      const transactions = engine.distributeRent('test-property-1', totalRent);

      expect(Object.keys(transactions)).toHaveLength(0);

      const player1 = engine.getPlayer('test-player-1');
      const player2 = engine.getPlayer('test-player-2');

      // Balances should remain unchanged
      expect(player1?.cashBalance).toBe(50000);
      expect(player2?.cashBalance).toBe(30000);
      expect(player1?.totalRentIncome).toBe(0);
      expect(player2?.totalRentIncome).toBe(0);
    });

    it('should handle very small rent amounts', () => {
      const totalRent = 1; // Very small rent
      const transactions = engine.distributeRent('test-property-1', totalRent);

      // With 200/300 and 100/300 ownership, player1 gets 0.67 (rounded down to 0)
      // and player2 gets 0.33 (rounded down to 0)
      // So no transactions should be created for amounts less than 1
      expect(Object.keys(transactions)).toHaveLength(0);

      const player1 = engine.getPlayer('test-player-1');
      const player2 = engine.getPlayer('test-player-2');

      expect(player1?.totalRentIncome).toBe(0);
      expect(player2?.totalRentIncome).toBe(0);
    });

    it('should handle large rent amounts accurately', () => {
      const totalRent = 1000000; // Large rent amount
      const transactions = engine.distributeRent('test-property-1', totalRent);

      expect(Object.keys(transactions)).toHaveLength(2);

      const player1 = engine.getPlayer('test-player-1');
      const player2 = engine.getPlayer('test-player-2');

      // 200/300 * 1000000 = 666666.67 -> 666666 (rounded down)
      // 100/300 * 1000000 = 333333.33 -> 333333 (rounded down)
      expect(player1?.totalRentIncome).toBe(666666);
      expect(player2?.totalRentIncome).toBe(333333);
      expect(player1?.cashBalance).toBe(50000 + 666666);
      expect(player2?.cashBalance).toBe(30000 + 333333);
    });
  });

  describe('calculatePlayerPortfolioValue', () => {
    it('should calculate portfolio value correctly', () => {
      // Give player some tokens
      const playerWithTokens: Player = {
        ...testPlayer,
        tokenHoldings: {
          'test-property-1': 100 // 100 tokens worth 1000 each = 100,000
        }
      };

      const portfolioValue = engine.calculatePlayerPortfolioValue(playerWithTokens);
      expect(portfolioValue).toBe(100000);
    });

    it('should return 0 for player with no tokens', () => {
      const portfolioValue = engine.calculatePlayerPortfolioValue(testPlayer);
      expect(portfolioValue).toBe(0);
    });

    it('should handle multiple properties in portfolio', () => {
      // Add second property
      const property2: TokenizedProperty = {
        ...testProperty,
        id: 'test-property-2',
        name: 'Test Property 2',
        currentValue: 500000,
        totalTokens: 500,
        oracleTokenPrice: 1000
      };
      engine.updateProperty(property2);

      const playerWithMultipleTokens: Player = {
        ...testPlayer,
        tokenHoldings: {
          'test-property-1': 50,  // 50,000 value
          'test-property-2': 25   // 25,000 value
        }
      };

      const portfolioValue = engine.calculatePlayerPortfolioValue(playerWithMultipleTokens);
      expect(portfolioValue).toBe(75000);
    });
  });

  describe('getOwnershipPercentage', () => {
    it('should calculate ownership percentage correctly', () => {
      const propertyWithOwners = {
        ...testProperty,
        ownedBy: {
          'test-player-1': 300, // 300/400 = 75%
          'test-player-2': 100  // 100/400 = 25%
        }
      };
      engine.updateProperty(propertyWithOwners);

      const percentage1 = engine.getOwnershipPercentage('test-player-1', 'test-property-1');
      const percentage2 = engine.getOwnershipPercentage('test-player-2', 'test-property-1');

      expect(percentage1).toBe(75);
      expect(percentage2).toBe(25);
    });

    it('should return 0 for player with no tokens', () => {
      const percentage = engine.getOwnershipPercentage('test-player-1', 'test-property-1');
      expect(percentage).toBe(0);
    });

    it('should return 0 for non-existent property', () => {
      const percentage = engine.getOwnershipPercentage('test-player-1', 'non-existent');
      expect(percentage).toBe(0);
    });
  });

  describe('calculateMaxAffordableTokens', () => {
    it('should calculate max affordable tokens correctly', () => {
      const maxTokens = engine.calculateMaxAffordableTokens('test-player-1', 'test-property-1');
      expect(maxTokens).toBe(50); // 50000 cash / 1000 per token = 50, limited by available tokens
    });

    it('should be limited by available tokens', () => {
      // Player with lots of cash
      const richPlayer: Player = {
        ...testPlayer,
        cashBalance: 2000000 // Enough for all tokens
      };
      engine.updatePlayer(richPlayer);

      const maxTokens = engine.calculateMaxAffordableTokens('test-player-1', 'test-property-1');
      expect(maxTokens).toBe(1000); // Limited by available tokens, not cash
    });

    it('should return 0 for non-existent player or property', () => {
      const maxTokens1 = engine.calculateMaxAffordableTokens('non-existent', 'test-property-1');
      const maxTokens2 = engine.calculateMaxAffordableTokens('test-player-1', 'non-existent');
      
      expect(maxTokens1).toBe(0);
      expect(maxTokens2).toBe(0);
    });
  });

  describe('isPropertyFullyTokenized', () => {
    it('should return false for property with available tokens', () => {
      const isFullyTokenized = engine.isPropertyFullyTokenized('test-property-1');
      expect(isFullyTokenized).toBe(false);
    });

    it('should return true for property with no available tokens', () => {
      const fullyTokenizedProperty = {
        ...testProperty,
        availableTokens: 0
      };
      engine.updateProperty(fullyTokenizedProperty);

      const isFullyTokenized = engine.isPropertyFullyTokenized('test-property-1');
      expect(isFullyTokenized).toBe(true);
    });

    it('should return false for non-existent property', () => {
      const isFullyTokenized = engine.isPropertyFullyTokenized('non-existent');
      expect(isFullyTokenized).toBe(false);
    });
  });

  describe('updatePropertyValues', () => {
    it('should update property values based on crypto prices', () => {
      const initialValue = testProperty.currentValue;
      
      // Simulate BTC price increase of 10%
      const cryptoPrices = {
        'BTC': 50000,
        'BTC_previous': 45000 // 10% increase
      };

      engine.updatePropertyValues(cryptoPrices);

      const updatedProperty = engine.getProperty('test-property-1');
      expect(updatedProperty?.currentValue).toBeGreaterThan(initialValue);
    });

    it('should update player portfolio values after property value changes', () => {
      // Give player some tokens first (player has $50,000, tokens cost $1,000 each)
      const request: TokenPurchaseRequest = {
        playerId: 'test-player-1',
        propertyId: 'test-property-1',
        tokenCount: 50 // 50 tokens * $1,000 = $50,000 (exactly what player can afford)
      };
      const purchaseResult = engine.purchaseTokens(request);
      expect(purchaseResult.success).toBe(true);

      const initialPlayer = engine.getPlayer('test-player-1');
      const initialPortfolioValue = initialPlayer?.portfolioValue || 0;
      const initialPropertyValue = engine.getProperty('test-property-1')?.currentValue || 0;

      // Simulate crypto price increase
      const cryptoPrices = {
        'BTC': 55000,
        'BTC_previous': 50000 // 10% increase
      };

      engine.updatePropertyValues(cryptoPrices);

      const updatedPlayer = engine.getPlayer('test-player-1');
      const updatedProperty = engine.getProperty('test-property-1');
      
      // Property value should have increased
      expect(updatedProperty?.currentValue).toBeGreaterThan(initialPropertyValue);
      
      // Portfolio value should have increased proportionally
      expect(updatedPlayer?.portfolioValue).toBeGreaterThan(initialPortfolioValue);
    });

    it('should not allow property value to go below 10% of base value', () => {
      // Simulate massive crypto crash
      const cryptoPrices = {
        'BTC': 1000,
        'BTC_previous': 50000 // 98% decrease
      };

      engine.updatePropertyValues(cryptoPrices);

      const updatedProperty = engine.getProperty('test-property-1');
      expect(updatedProperty?.currentValue).toBeGreaterThanOrEqual(testProperty.baseValue * 0.1);
    });
  });
});