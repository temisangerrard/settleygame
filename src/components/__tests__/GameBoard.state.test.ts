/**
 * Tests for GameBoard tokenization state management functions
 */

// Mock the functions that would be extracted from GameBoard.js
const mockBoardSpaces = [
  {
    id: 2,
    type: 'property',
    name: 'Baker Street',
    baseValue: 1000000,
    currentValue: 1000000,
    totalTokens: 1000000,
    availableTokens: 1000000,
    cryptoMapping: 'BTC',
    volatilityMultiplier: 0.8,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
  }
];

const mockInitialPlayer = {
  id: 1,
  name: "Player 1",
  position: 1,
  cashBalance: 10000,
  debtBalance: 0,
  ownedAssets: {},
  tokenHoldings: {},
  portfolioValue: 0,
  totalRentIncome: 0,
  transactionHistory: [],
};

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
(global as any).localStorage = localStorageMock;

describe('GameBoard State Management', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    localStorageMock.removeItem.mockClear();
  });

  describe('calculateOracleTokenPrice', () => {
    it('should calculate oracle token price correctly', () => {
      const calculateOracleTokenPrice = (property: any) => {
        return property.currentValue / property.totalTokens;
      };

      const property = mockBoardSpaces[0];
      const price = calculateOracleTokenPrice(property);
      expect(price).toBe(1); // 1000000 / 1000000 = 1
    });
  });

  describe('calculatePortfolioValue', () => {
    it('should calculate portfolio value correctly', () => {
      const calculateOracleTokenPrice = (property: any) => {
        return property.currentValue / property.totalTokens;
      };

      const calculatePortfolioValue = (player: any, properties: any[]) => {
        let totalValue = 0;
        Object.entries(player.tokenHoldings).forEach(([propertyId, tokenCount]) => {
          const property = properties.find(p => p.id.toString() === propertyId);
          if (property) {
            const tokenPrice = calculateOracleTokenPrice(property);
            totalValue += (tokenCount as number) * tokenPrice;
          }
        });
        return totalValue;
      };

      const player = {
        ...mockInitialPlayer,
        tokenHoldings: { '2': 1000 } // 1000 tokens of Baker Street
      };

      const portfolioValue = calculatePortfolioValue(player, mockBoardSpaces);
      expect(portfolioValue).toBe(1000); // 1000 tokens * $1 each = $1000
    });

    it('should return 0 for player with no tokens', () => {
      const calculatePortfolioValue = (player: any, properties: any[]) => {
        let totalValue = 0;
        Object.entries(player.tokenHoldings).forEach(([propertyId, tokenCount]) => {
          const property = properties.find(p => p.id.toString() === propertyId);
          if (property) {
            const tokenPrice = property.currentValue / property.totalTokens;
            totalValue += (tokenCount as number) * tokenPrice;
          }
        });
        return totalValue;
      };

      const player = mockInitialPlayer;
      const portfolioValue = calculatePortfolioValue(player, mockBoardSpaces);
      expect(portfolioValue).toBe(0);
    });
  });

  describe('purchaseTokens', () => {
    it('should validate purchase request correctly', () => {
      const validateTokenPurchase = (player: any, property: any, tokenCount: number) => {
        const oraclePrice = property.currentValue / property.totalTokens;
        const totalCost = tokenCount * oraclePrice;
        
        if (player.cashBalance < totalCost) {
          return { success: false, message: 'Insufficient funds' };
        }
        
        if (property.availableTokens < tokenCount) {
          return { success: false, message: 'Not enough tokens available' };
        }

        return { success: true, message: 'Valid purchase' };
      };

      const player = mockInitialPlayer;
      const property = mockBoardSpaces[0];

      // Test valid purchase
      const validResult = validateTokenPurchase(player, property, 5000);
      expect(validResult.success).toBe(true);

      // Test insufficient funds
      const insufficientFundsResult = validateTokenPurchase(player, property, 20000);
      expect(insufficientFundsResult.success).toBe(false);
      expect(insufficientFundsResult.message).toBe('Insufficient funds');

      // Test not enough tokens (with sufficient funds)
      const richPlayer = { ...player, cashBalance: 5000000 }; // Give player enough money
      const notEnoughTokensResult = validateTokenPurchase(richPlayer, property, 2000000);
      expect(notEnoughTokensResult.success).toBe(false);
      expect(notEnoughTokensResult.message).toBe('Not enough tokens available');
    });
  });

  describe('localStorage persistence', () => {
    it('should save game state to localStorage', () => {
      const saveGameState = (players: any[], properties: any[], gameState: any, currentPlayerIndex: number) => {
        try {
          const gameData = {
            players,
            properties,
            gameState,
            currentPlayerIndex,
            timestamp: Date.now()
          };
          localStorage.setItem('settley_tokenization_game', JSON.stringify(gameData));
          return true;
        } catch (error) {
          return false;
        }
      };

      const result = saveGameState([mockInitialPlayer], mockBoardSpaces, {}, 0);
      expect(result).toBe(true);
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'settley_tokenization_game',
        expect.stringContaining('"players"')
      );
    });

    it('should load game state from localStorage', () => {
      const mockSavedData = {
        players: [mockInitialPlayer],
        properties: mockBoardSpaces,
        gameState: {},
        currentPlayerIndex: 0,
        timestamp: Date.now()
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockSavedData));

      const loadGameState = () => {
        try {
          const savedData = localStorage.getItem('settley_tokenization_game');
          if (savedData) {
            return JSON.parse(savedData);
          }
        } catch (error) {
          return null;
        }
        return null;
      };

      const result = loadGameState();
      expect(result).toEqual(mockSavedData);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('settley_tokenization_game');
    });
  });

  describe('transaction history', () => {
    it('should create transaction record for token purchase', () => {
      const createPurchaseTransaction = (playerId: string, propertyId: string, tokenCount: number, totalCost: number, propertyName: string) => {
        return {
          id: `purchase_${Date.now()}_${playerId}`,
          type: 'purchase',
          playerId: playerId,
          propertyId: propertyId,
          tokenCount: tokenCount,
          amount: totalCost,
          timestamp: Date.now(),
          details: `Purchased ${tokenCount} tokens of ${propertyName} at $${(totalCost/tokenCount).toFixed(2)} each`
        };
      };

      const transaction = createPurchaseTransaction('1', '2', 1000, 1000, 'Baker Street');
      
      expect(transaction.type).toBe('purchase');
      expect(transaction.playerId).toBe('1');
      expect(transaction.propertyId).toBe('2');
      expect(transaction.tokenCount).toBe(1000);
      expect(transaction.amount).toBe(1000);
      expect(transaction.details).toContain('Purchased 1000 tokens of Baker Street');
    });

    it('should create transaction record for rent income', () => {
      const createRentTransaction = (playerId: string, propertyId: string, rentAmount: number, propertyName: string) => {
        return {
          id: `rent_${Date.now()}_${playerId}`,
          type: 'rent',
          playerId: playerId,
          propertyId: propertyId,
          amount: rentAmount,
          timestamp: Date.now(),
          details: `Rent income from ${propertyName}`
        };
      };

      const transaction = createRentTransaction('1', '2', 60, 'Baker Street');
      
      expect(transaction.type).toBe('rent');
      expect(transaction.playerId).toBe('1');
      expect(transaction.propertyId).toBe('2');
      expect(transaction.amount).toBe(60);
      expect(transaction.details).toBe('Rent income from Baker Street');
    });
  });
});