/**
 * GameMechanics - Refactored game engine from expo-work branch
 * 
 * Key mechanics:
 * - Daily roll limits (10 rolls per day, resets at UTC midnight)
 * - Founder discount (10% off before 25% activation threshold)
 * - Activation threshold (property activated at 25% collective ownership = 20 shares)
 * - Rent calculation (0.5% of co-owned share value per landing)
 * - Real coin pricing with 24h volatility
 * - Bankruptcy system with forced liquidation
 */

// Constants
export const CONSTANTS = {
  STARTING_PAY: 10000, // $100 USD equivalent
  PASS_START_BONUS: 200,
  DAILY_ROLLS: 10,
  RENT_RATE_PER_LANDING: 0.005, // 0.5% of co-owned share value
  FOUNDER_DISCOUNT: 0.10, // 10% off
  ACTIVATION_THRESHOLD: 0.25, // 25% ownership (20 out of 80 shares)
  PLAYER_SHARES_PER_PROPERTY: 80,
  PLATFORM_SHARES_PER_PROPERTY: 20,
  TAX_AMOUNT: 400,
  PRICE_MULTIPLIER_MIN: 0.5,
  PRICE_MULTIPLIER_MAX: 2.0,
};

/**
 * Check if a property is activated (25% of total shares held by players)
 */
export const isActivated = (totalPlayerShares) => {
  const threshold = CONSTANTS.PLAYER_SHARES_PER_PROPERTY * CONSTANTS.ACTIVATION_THRESHOLD;
  return totalPlayerShares >= threshold;
};

/**
 * Convert USD to PAY (1 USD = 100 PAY)
 */
export const usdToPay = (usd) => {
  return Math.round(usd * 100);
};

/**
 * Calculate share price in PAY based on property USD value and founder status
 */
export const sharePrice = (propValueUsd, isFounder = false) => {
  let perShareUsd = propValueUsd / CONSTANTS.PLAYER_SHARES_PER_PROPERTY;
  let payPrice = usdToPay(perShareUsd);
  
  if (isFounder) {
    payPrice = Math.round(payPrice * (1 - CONSTANTS.FOUNDER_DISCOUNT));
  }
  
  return Math.max(1, payPrice);
};

/**
 * Calculate property current price based on 24h volatility
 * multiplier = 1 + (24h_change% / 100), clamped to [0.5, 2.0]
 */
export const propertyCurrentPrice = (basePriceUsd, volatilityPercent = 0) => {
  const multiplier = Math.max(
    CONSTANTS.PRICE_MULTIPLIER_MIN,
    Math.min(
      CONSTANTS.PRICE_MULTIPLIER_MAX,
      1.0 + (volatilityPercent / 100.0)
    )
  );
  return Math.round(basePriceUsd * multiplier * 100) / 100;
};

/**
 * Reset rolls if new day (UTC midnight)
 */
export const resetRollsIfNewDay = (player) => {
  const lastRollDate = player.lastRollDate || '';
  const todayStr = new Date().toISOString().split('T')[0];
  
  if (lastRollDate !== todayStr) {
    return {
      ...player,
      rollsToday: 0,
      lastRollDate: todayStr,
    };
  }
  return player;
};

/**
 * Check if player can roll based on daily limit
 */
export const canPlayerRoll = (player) => {
  const resetPlayer = resetRollsIfNewDay(player);
  return resetPlayer.rollsToday < CONSTANTS.DAILY_ROLLS;
};

/**
 * Get remaining rolls for player
 */
export const getRemainingRolls = (player) => {
  const resetPlayer = resetRollsIfNewDay(player);
  return CONSTANTS.DAILY_ROLLS - resetPlayer.rollsToday;
};

/**
 * Calculate rent owed when landing on a property
 * Rent = 0.5% of total co-owned share value, distributed among other owners
 */
export const calculateRentOwed = (currentPropertyPrice, totalCoOwnedShares, playerShares) => {
  const coOwnedValue = currentPropertyPrice * totalCoOwnedShares;
  const rentPerShare = coOwnedValue * CONSTANTS.RENT_RATE_PER_LANDING;
  return Math.round(rentPerShare);
};

/**
 * Get other owners and their share counts for a property
 */
export const getCoOwnersInfo = (property, currentPlayerId) => {
  const coOwners = [];
  
  if (!property.ownedBy) return coOwners;
  
  Object.entries(property.ownedBy).forEach(([ownerId, shares]) => {
    if (shares > 0 && ownerId !== currentPlayerId.toString()) {
      coOwners.push({
        playerId: ownerId,
        shares: shares,
      });
    }
  });
  
  return coOwners;
};

/**
 * Settle rent on landing - calculate who owes what
 */
export const settleRentOnLanding = (player, property, currentPrice) => {
  const coOwners = getCoOwnersInfo(property, player.id);
  
  if (coOwners.length === 0) {
    return {
      rentPaid: 0,
      splits: [],
    };
  }
  
  const totalCoOwnedShares = coOwners.reduce((sum, owner) => sum + owner.shares, 0);
  const totalRent = calculateRentOwed(currentPrice, totalCoOwnedShares, 0);
  
  const splits = coOwners.map(owner => ({
    playerId: owner.playerId,
    shares: owner.shares,
    rentShare: Math.round((owner.shares / totalCoOwnedShares) * totalRent),
  }));
  
  return {
    rentPaid: totalRent,
    splits: splits,
  };
};

/**
 * Execute a property purchase with founder discount if applicable
 */
export const buyPropertyShare = (player, property, shareCount, currentPrice) => {
  const totalPlayerShares = Object.values(property.ownedBy || {}).reduce((sum, shares) => sum + shares, 0);
  const isFounder = !isActivated(totalPlayerShares);
  const pricePerShare = sharePrice(currentPrice, isFounder);
  const totalCost = pricePerShare * shareCount;
  
  if (totalCost > player.cashBalance) {
    return {
      success: false,
      error: `Insufficient funds. Need ${totalCost.toLocaleString()}, have ${player.cashBalance.toLocaleString()}`,
    };
  }
  
  if ((property.ownedBy[player.id] || 0) + shareCount > CONSTANTS.PLAYER_SHARES_PER_PROPERTY) {
    return {
      success: false,
      error: `Cannot buy more than ${CONSTANTS.PLAYER_SHARES_PER_PROPERTY} shares per property`,
    };
  }
  
  return {
    success: true,
    costPerShare: pricePerShare,
    totalCost: totalCost,
    wasFounder: isFounder,
    newTotal: (property.ownedBy[player.id] || 0) + shareCount,
  };
};

/**
 * Check if player is bankrupt (insufficient funds to cover debts)
 */
export const isBankrupt = (player) => {
  return player.cashBalance < 0 || player.bankrupted === true;
};

/**
 * Calculate player's total net worth (cash + portfolio value)
 */
export const calculateNetWorth = (player, properties) => {
  let portfolioValue = 0;
  
  properties.forEach(prop => {
    const playerShares = prop.ownedBy?.[player.id] || 0;
    if (playerShares > 0) {
      const shareValue = (prop.currentPrice / CONSTANTS.PLAYER_SHARES_PER_PROPERTY) * playerShares;
      portfolioValue += shareValue;
    }
  });
  
  return {
    cash: player.cashBalance,
    portfolio: Math.round(portfolioValue),
    total: player.cashBalance + Math.round(portfolioValue),
  };
};

/**
 * Forced liquidation - sell shares in order of highest value to cover debt
 */
export const forcedLiquidate = (player, amountNeeded, properties) => {
  const liquidations = [];
  let remaining = amountNeeded;
  
  const playerProperties = properties
    .filter(p => (p.ownedBy?.[player.id] || 0) > 0)
    .sort((a, b) => b.currentPrice - a.currentPrice); // Sell high-value first
  
  for (const property of playerProperties) {
    if (remaining <= 0) break;
    
    const sharesOwned = property.ownedBy[player.id];
    const shareValue = Math.round((property.currentPrice / CONSTANTS.PLAYER_SHARES_PER_PROPERTY) * 100) / 100;
    const sharesToSell = Math.min(sharesOwned, Math.ceil(remaining / shareValue));
    const saleProceeds = Math.round(sharesToSell * shareValue);
    
    liquidations.push({
      propertyId: property.id,
      propertyName: property.name,
      sharesSold: sharesToSell,
      proceedsPerShare: shareValue,
      totalProceeds: saleProceeds,
    });
    
    remaining -= saleProceeds;
  }
  
  return {
    liquidations: liquidations,
    totalRecovered: amountNeeded - remaining,
    stillShort: Math.max(0, remaining),
  };
};

export default {
  CONSTANTS,
  isActivated,
  usdToPay,
  sharePrice,
  propertyCurrentPrice,
  resetRollsIfNewDay,
  canPlayerRoll,
  getRemainingRolls,
  calculateRentOwed,
  getCoOwnersInfo,
  settleRentOnLanding,
  buyPropertyShare,
  isBankrupt,
  calculateNetWorth,
  forcedLiquidate,
};
