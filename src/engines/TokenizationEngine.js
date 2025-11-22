import {
  calculateOracleTokenPrice,
  validateTokenPurchase,
  calculatePortfolioValue,
  calculateRentDistribution,
  createTokenPurchaseTransaction,
  createRentTransaction,
  updatePropertyOracleTokenPrice,
  generateTransactionId
} from '../utils/tokenization';

/**
 * TokenizationEngine handles all core tokenization mechanics including
 * token purchases, ownership tracking, price calculations, and rent distribution
 */
export class TokenizationEngine {
  constructor(properties = [], players = []) {
    this.properties = new Map(properties.map(p => [p.id, p]));
    this.players = new Map(players.map(p => [p.id.toString(), p]));
  }

  /**
   * Calculate the oracle token price for a property based on current value divided by total tokens
   */
  calculateOracleTokenPrice(propertyId) {
    const property = this.properties.get(propertyId);
    if (!property) {
      throw new Error(`Property ${propertyId} not found`);
    }
    return calculateOracleTokenPrice(property);
  }

  /**
   * Purchase tokens for a property with full validation and state updates
   */
  purchaseTokens(request) {
    const { playerId, propertyId, tokenCount } = request;
    
    const player = this.players.get(playerId);
    const property = this.properties.get(propertyId);

    if (!player) {
      return {
        success: false,
        message: `Player ${playerId} not found`
      };
    }

    if (!property) {
      return {
        success: false,
        message: `Property ${propertyId} not found`
      };
    }

    // Validate the purchase
    const validation = validateTokenPurchase(player, property, tokenCount);
    if (!validation.valid) {
      return {
        success: false,
        message: validation.message
      };
    }

    // Calculate costs and update state
    const tokenPrice = this.calculateOracleTokenPrice(propertyId);
    const totalCost = tokenPrice * tokenCount;

    // Update player state
    const updatedPlayer = {
      ...player,
      cashBalance: player.cashBalance - totalCost,
      tokenHoldings: {
        ...player.tokenHoldings,
        [propertyId]: (player.tokenHoldings[propertyId] || 0) + tokenCount
      }
    };

    // Update property state
    const updatedProperty = {
      ...property,
      availableTokens: property.availableTokens - tokenCount,
      ownedBy: {
        ...property.ownedBy,
        [playerId]: (property.ownedBy[playerId] || 0) + tokenCount
      }
    };

    // Update oracle token price based on current value
    updatedProperty.oracleTokenPrice = calculateOracleTokenPrice(updatedProperty);
    updatedProperty.lastUpdated = Date.now();

    // Create transaction record
    const transaction = createTokenPurchaseTransaction(
      playerId,
      propertyId,
      tokenCount,
      totalCost,
      property.name
    );

    // Add transaction to player history
    updatedPlayer.transactionHistory = [...updatedPlayer.transactionHistory, transaction];

    // Update portfolio value after storing the updated property
    this.properties.set(propertyId, updatedProperty);
    updatedPlayer.portfolioValue = this.calculatePlayerPortfolioValue(updatedPlayer);

    // Store updated state
    this.players.set(playerId, updatedPlayer);
    this.properties.set(propertyId, updatedProperty);

    return {
      success: true,
      message: `Successfully purchased ${tokenCount} tokens of ${property.name}`,
      transaction,
      updatedPlayer,
      updatedProperty
    };
  }

  /**
   * Distribute rent to token holders based on their ownership percentage
   */
  distributeRent(propertyId, totalRent) {
    const property = this.properties.get(propertyId);
    if (!property) {
      throw new Error(`Property ${propertyId} not found`);
    }

    const rentDistribution = calculateRentDistribution(property, totalRent);
    const transactions = {};

    // Distribute rent to each token holder
    Object.entries(rentDistribution).forEach(([playerId, rentAmount]) => {
      if (rentAmount > 0) {
        const player = this.players.get(playerId);
        if (player) {
          // Update player balance and rent income
          const updatedPlayer = {
            ...player,
            cashBalance: player.cashBalance + rentAmount,
            totalRentIncome: player.totalRentIncome + rentAmount
          };

          // Create rent transaction
          const transaction = createRentTransaction(
            playerId,
            propertyId,
            rentAmount,
            property.name
          );

          // Add transaction to player history
          updatedPlayer.transactionHistory = [...updatedPlayer.transactionHistory, transaction];

          // Store updated player
          this.players.set(playerId, updatedPlayer);
          transactions[playerId] = transaction;
        }
      }
    });

    return transactions;
  }

  /**
   * Calculate a player's total portfolio value across all token holdings
   */
  calculatePlayerPortfolioValue(player) {
    return calculatePortfolioValue(player, Array.from(this.properties.values()));
  }

  /**
   * Update property values and recalculate token prices
   */
  updatePropertyValues(cryptoPrices) {
    // Convert to array to avoid iteration issues
    const propertiesArray = Array.from(this.properties.entries());
    
    propertiesArray.forEach(([propertyId, property]) => {
      const cryptoPrice = cryptoPrices[property.cryptoMapping];
      if (cryptoPrice !== undefined) {
        // Apply volatility based on crypto price changes
        const priceChangeRatio = cryptoPrice / (cryptoPrices[property.cryptoMapping + '_previous'] || cryptoPrice);
        const volatilityAdjustment = (priceChangeRatio - 1) * property.volatilityMultiplier;
        
        const updatedProperty = {
          ...property,
          currentValue: Math.max(
            property.baseValue * 0.1, // Minimum 10% of base value
            property.currentValue * (1 + volatilityAdjustment)
          ),
          lastUpdated: Date.now()
        };

        // Recalculate oracle token price
        updatedProperty.oracleTokenPrice = calculateOracleTokenPrice(updatedProperty);
        
        this.properties.set(propertyId, updatedProperty);
      }
    });

    // Update all players' portfolio values
    const playersArray = Array.from(this.players.entries());
    playersArray.forEach(([playerId, player]) => {
      const updatedPlayer = {
        ...player,
        portfolioValue: this.calculatePlayerPortfolioValue(player)
      };
      this.players.set(playerId, updatedPlayer);
    });
  }

  /**
   * Get ownership percentage for a player in a specific property
   */
  getOwnershipPercentage(playerId, propertyId) {
    const property = this.properties.get(propertyId);
    if (!property) return 0;

    const playerTokens = property.ownedBy[playerId] || 0;
    const totalOwnedTokens = Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0);
    
    if (totalOwnedTokens === 0) return 0;
    
    return Math.round((playerTokens / totalOwnedTokens) * 10000) / 100; // Round to 2 decimal places
  }

  /**
   * Check if a property is fully tokenized (all tokens sold)
   */
  isPropertyFullyTokenized(propertyId) {
    const property = this.properties.get(propertyId);
    return property ? property.availableTokens === 0 : false;
  }

  /**
   * Get current state of a property
   */
  getProperty(propertyId) {
    return this.properties.get(propertyId);
  }

  /**
   * Get current state of a player
   */
  getPlayer(playerId) {
    return this.players.get(playerId);
  }

  /**
   * Get all properties
   */
  getAllProperties() {
    return Array.from(this.properties.values());
  }

  /**
   * Get all players
   */
  getAllPlayers() {
    return Array.from(this.players.values());
  }

  /**
   * Update a property's state
   */
  updateProperty(property) {
    this.properties.set(property.id, property);
  }

  /**
   * Update a player's state
   */
  updatePlayer(player) {
    this.players.set(player.id.toString(), player);
  }

  /**
   * Calculate maximum tokens a player can afford for a property
   */
  calculateMaxAffordableTokens(playerId, propertyId) {
    const player = this.players.get(playerId);
    const property = this.properties.get(propertyId);
    
    if (!player || !property) return 0;
    
    const tokenPrice = this.calculateOracleTokenPrice(propertyId);
    const maxByBalance = Math.floor(player.cashBalance / tokenPrice);
    return Math.min(maxByBalance, property.availableTokens);
  }

  /**
   * Get total rent income for all token holders of a property
   */
  calculateTotalRentIncome(propertyId, rentAmount) {
    const property = this.properties.get(propertyId);
    if (!property) return 0;

    const totalOwnedTokens = Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0);
    return totalOwnedTokens > 0 ? rentAmount : 0;
  }
}