/**
 * Calculate the oracle token price based on current property value divided by total tokens
 * This is a fixed price for primary market sales, not affected by scarcity
 */
export const calculateOracleTokenPrice = (property) => {
  const oraclePrice = property.currentValue / property.totalTokens;
  return Math.round(oraclePrice * 100) / 100; // Round to 2 decimal places
};

/**
 * Validate if a player can purchase the requested number of tokens
 */
export const validateTokenPurchase = (player, property, tokenCount) => {
  if (tokenCount <= 0) {
    return { valid: false, message: 'Token count must be greater than 0' };
  }

  if (tokenCount > property.availableTokens) {
    return { 
      valid: false, 
      message: `Only ${property.availableTokens} tokens available for ${property.name}` 
    };
  }

  const totalCost = calculateOracleTokenPrice(property) * tokenCount;
  if (totalCost > player.cashBalance) {
    return { 
      valid: false, 
      message: `Insufficient funds. Need ${totalCost.toLocaleString()}, have ${player.cashBalance.toLocaleString()}` 
    };
  }

  return { valid: true, message: 'Purchase valid' };
};

/**
 * Calculate the total value of a player's token portfolio
 */
export const calculatePortfolioValue = (player, properties) => {
  let totalValue = 0;
  
  Object.entries(player.tokenHoldings).forEach(([propertyId, tokenCount]) => {
    const property = properties.find(p => p.id === propertyId);
    if (property && tokenCount > 0) {
      const tokenValue = property.currentValue / property.totalTokens;
      totalValue += tokenValue * tokenCount;
    }
  });

  return Math.round(totalValue * 100) / 100; // Round to 2 decimal places
};

/**
 * Calculate ownership percentage for a player in a specific property
 */
export const calculateOwnershipPercentage = (playerId, property) => {
  // Try both string and numeric keys to handle inconsistency in the codebase
  const playerTokens = property.ownedBy[playerId] || property.ownedBy[Number(playerId)] || 0;

  console.log(`🔍 Ownership check - Player: ${playerId}, Tokens: ${playerTokens}, OwnedBy:`, property.ownedBy);

  if (property.totalTokens === 0) return 0;

  return Math.round((playerTokens / property.totalTokens) * 10000) / 100; // Round to 2 decimal places
};

/**
 * Calculate rent distribution for a property based on token ownership
 */
export const calculateRentDistribution = (property, totalRentAmount) => {
  const distribution = {};
  const totalOwnedTokens = Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0);
  
  if (totalOwnedTokens === 0) return distribution;

  Object.entries(property.ownedBy).forEach(([playerId, tokenCount]) => {
    if (tokenCount > 0) {
      const share = (tokenCount / totalOwnedTokens) * totalRentAmount;
      distribution[playerId] = Math.floor(share); // Round down to avoid fractional cents
    }
  });

  return distribution;
};

/**
 * Generate a unique transaction ID
 */
export const generateTransactionId = () => {
  return `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Create a transaction record for token purchase
 */
export const createTokenPurchaseTransaction = (
  playerId,
  propertyId,
  tokenCount,
  totalAmount,
  propertyName
) => {
  return {
    id: generateTransactionId(),
    type: 'purchase',
    playerId,
    propertyId,
    tokenCount,
    amount: totalAmount,
    timestamp: Date.now(),
    details: `Purchased ${tokenCount} tokens of ${propertyName} for ${totalAmount.toLocaleString()}`
  };
};

/**
 * Create a transaction record for rent income
 */
export const createRentTransaction = (
  playerId,
  propertyId,
  rentAmount,
  propertyName
) => {
  return {
    id: generateTransactionId(),
    type: 'rent',
    playerId,
    propertyId,
    amount: rentAmount,
    timestamp: Date.now(),
    details: `Received ${rentAmount.toLocaleString()} rent from ${propertyName}`
  };
};

/**
 * Update property oracle token price based on current property value
 */
export const updatePropertyOracleTokenPrice = (property) => {
  return {
    ...property,
    oracleTokenPrice: calculateOracleTokenPrice(property),
    lastUpdated: Date.now()
  };
};

/**
 * Check if a property is fully tokenized (all tokens sold)
 */
export const isPropertyFullyTokenized = (property) => {
  return property.availableTokens === 0;
};

/**
 * Get the total number of tokens owned by all players for a property
 */
export const getTotalOwnedTokens = (property) => {
  return Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0);
};

/**
 * Calculate the maximum number of tokens a player can afford
 */
export const calculateMaxAffordableTokens = (player, property) => {
  const tokenPrice = calculateOracleTokenPrice(property);
  const maxByBalance = Math.floor(player.cashBalance / tokenPrice);
  return Math.min(maxByBalance, property.availableTokens);
};

/**
 * Format currency values for display
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

/**
 * Format token count for display
 */
export const formatTokenCount = (count) => {
  return new Intl.NumberFormat('en-US').format(count);
};