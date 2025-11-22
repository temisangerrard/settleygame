import { generateTransactionId } from '../utils/tokenization';

/**
 * SecondaryMarketEngine handles peer-to-peer token trading between players
 * Manages market listings, trade execution, and price discovery
 */
export class SecondaryMarketEngine {
  constructor(
    players = [], 
    properties = [],
    existingListings = [],
    existingTradeHistory = []
  ) {
    this.players = new Map(players.map(p => [p.id.toString(), p]));
    this.properties = new Map(properties.map(p => [p.id, p]));
    this.listings = new Map(existingListings.map(l => [l.id, l]));
    this.tradeHistory = existingTradeHistory.filter(t => t.type === 'market_trade');
  }

  /**
   * Create a new market listing for tokens at user-specified price
   */
  createListing(
    sellerId, 
    propertyId, 
    tokenCount, 
    pricePerToken,
    expirationHours = 24
  ) {
    const seller = this.players.get(sellerId);
    const property = this.properties.get(propertyId);

    // Validation
    if (!seller) {
      return { success: false, message: `Seller ${sellerId} not found` };
    }

    if (!property) {
      return { success: false, message: `Property ${propertyId} not found` };
    }

    const sellerTokens = seller.tokenHoldings[propertyId] || 0;
    if (sellerTokens < tokenCount) {
      return { 
        success: false, 
        message: `Insufficient tokens. You own ${sellerTokens} tokens but trying to sell ${tokenCount}` 
      };
    }

    if (tokenCount <= 0) {
      return { success: false, message: 'Token count must be greater than 0' };
    }

    if (pricePerToken <= 0) {
      return { success: false, message: 'Price per token must be greater than 0' };
    }

    // Create listing
    const listing = {
      id: generateTransactionId(),
      sellerId,
      propertyId,
      tokenCount,
      pricePerToken,
      totalPrice: pricePerToken * tokenCount,
      createdAt: Date.now(),
      expiresAt: Date.now() + (expirationHours * 60 * 60 * 1000)
    };

    this.listings.set(listing.id, listing);

    return {
      success: true,
      message: `Successfully created listing for ${tokenCount} tokens of ${property.name} at ${pricePerToken} each`,
      listing
    };
  }

  /**
   * Execute a trade between buyer and seller
   */
  executeTrade(buyerId, listingId) {
    const listing = this.listings.get(listingId);
    const buyer = this.players.get(buyerId);

    if (!listing) {
      return { success: false, message: 'Listing not found' };
    }

    if (!buyer) {
      return { success: false, message: `Buyer ${buyerId} not found` };
    }

    const seller = this.players.get(listing.sellerId);
    const property = this.properties.get(listing.propertyId);

    if (!seller) {
      return { success: false, message: `Seller ${listing.sellerId} not found` };
    }

    if (!property) {
      return { success: false, message: `Property ${listing.propertyId} not found` };
    }

    // Validation checks
    if (buyerId === listing.sellerId) {
      return { success: false, message: 'Cannot buy your own listing' };
    }

    if (Date.now() > listing.expiresAt) {
      this.listings.delete(listingId);
      return { success: false, message: 'Listing has expired' };
    }

    if (buyer.cashBalance < listing.totalPrice) {
      return { 
        success: false, 
        message: `Insufficient funds. Need ${listing.totalPrice} but have ${buyer.cashBalance}` 
      };
    }

    const sellerTokens = seller.tokenHoldings[listing.propertyId] || 0;
    if (sellerTokens < listing.tokenCount) {
      this.listings.delete(listingId);
      return { 
        success: false, 
        message: 'Seller no longer has enough tokens for this listing' 
      };
    }

    // Execute the trade
    const updatedBuyer = {
      ...buyer,
      cashBalance: buyer.cashBalance - listing.totalPrice,
      tokenHoldings: {
        ...buyer.tokenHoldings,
        [listing.propertyId]: (buyer.tokenHoldings[listing.propertyId] || 0) + listing.tokenCount
      }
    };

    const updatedSeller = {
      ...seller,
      cashBalance: seller.cashBalance + listing.totalPrice,
      tokenHoldings: {
        ...seller.tokenHoldings,
        [listing.propertyId]: seller.tokenHoldings[listing.propertyId] - listing.tokenCount
      }
    };

    // Update property ownership
    const updatedProperty = {
      ...property,
      ownedBy: {
        ...property.ownedBy,
        [buyerId]: (property.ownedBy[buyerId] || 0) + listing.tokenCount,
        [listing.sellerId]: (property.ownedBy[listing.sellerId] || 0) - listing.tokenCount
      }
    };

    // Clean up zero holdings
    if (updatedProperty.ownedBy[listing.sellerId] === 0) {
      delete updatedProperty.ownedBy[listing.sellerId];
    }

    // Create transaction record
    const transaction = {
      id: generateTransactionId(),
      type: 'market_trade',
      playerId: buyerId,
      propertyId: listing.propertyId,
      tokenCount: listing.tokenCount,
      amount: listing.totalPrice,
      timestamp: Date.now(),
      details: `Bought ${listing.tokenCount} tokens of ${property.name} from ${seller.name} at ${listing.pricePerToken} each`
    };

    // Add transaction to both players' history
    updatedBuyer.transactionHistory = [...updatedBuyer.transactionHistory, transaction];
    
    const sellerTransaction = {
      ...transaction,
      id: generateTransactionId(),
      playerId: listing.sellerId,
      amount: -listing.totalPrice, // Negative for seller (they received money)
      details: `Sold ${listing.tokenCount} tokens of ${property.name} to ${buyer.name} at ${listing.pricePerToken} each`
    };
    updatedSeller.transactionHistory = [...updatedSeller.transactionHistory, sellerTransaction];

    // Update state
    this.players.set(buyerId, updatedBuyer);
    this.players.set(listing.sellerId, updatedSeller);
    this.properties.set(listing.propertyId, updatedProperty);
    this.tradeHistory.push(transaction);

    // Remove the listing
    this.listings.delete(listingId);

    return {
      success: true,
      message: `Successfully purchased ${listing.tokenCount} tokens of ${property.name} for ${listing.totalPrice}`,
      transaction,
      updatedBuyer,
      updatedSeller,
      updatedProperty
    };
  }

  /**
   * Get active listings for a property sorted by price (lowest first)
   */
  getPropertyListings(propertyId) {
    const now = Date.now();
    return Array.from(this.listings.values())
      .filter(listing => 
        listing.propertyId === propertyId && 
        listing.expiresAt > now
      )
      .sort((a, b) => a.pricePerToken - b.pricePerToken);
  }

  /**
   * Get all active listings for all properties
   */
  getAllActiveListings() {
    const now = Date.now();
    return Array.from(this.listings.values())
      .filter(listing => listing.expiresAt > now)
      .sort((a, b) => a.pricePerToken - b.pricePerToken);
  }

  /**
   * Get listings created by a specific seller
   */
  getSellerListings(sellerId) {
    const now = Date.now();
    return Array.from(this.listings.values())
      .filter(listing => 
        listing.sellerId === sellerId && 
        listing.expiresAt > now
      )
      .sort((a, b) => b.createdAt - a.createdAt); // Most recent first
  }

  /**
   * Calculate price comparison to oracle price
   */
  calculatePriceComparison(listingPrice, oraclePrice) {
    const ratio = listingPrice / oraclePrice;
    
    if (ratio < 0.95) return 'discount'; // More than 5% below oracle
    if (ratio > 1.05) return 'premium';  // More than 5% above oracle
    return 'par'; // Within 5% of oracle price
  }

  /**
   * Get market price discovery based on recent trade history
   */
  getMarketPrice(propertyId, daysBack = 7) {
    const cutoffTime = Date.now() - (daysBack * 24 * 60 * 60 * 1000);
    const recentTrades = this.tradeHistory
      .filter(trade => 
        trade.propertyId === propertyId && 
        trade.timestamp >= cutoffTime &&
        trade.tokenCount && trade.tokenCount > 0
      )
      .map(trade => trade.amount / trade.tokenCount) // Price per token
      .sort((a, b) => a - b);

    if (recentTrades.length === 0) {
      return {
        averagePrice: 0,
        medianPrice: 0,
        recentTrades: 0,
        priceRange: { min: 0, max: 0 }
      };
    }

    const averagePrice = recentTrades.reduce((sum, price) => sum + price, 0) / recentTrades.length;
    const medianPrice = recentTrades.length % 2 === 0
      ? (recentTrades[recentTrades.length / 2 - 1] + recentTrades[recentTrades.length / 2]) / 2
      : recentTrades[Math.floor(recentTrades.length / 2)];

    return {
      averagePrice: Math.round(averagePrice * 100) / 100,
      medianPrice: Math.round(medianPrice * 100) / 100,
      recentTrades: recentTrades.length,
      priceRange: {
        min: recentTrades[0],
        max: recentTrades[recentTrades.length - 1]
      }
    };
  }

  /**
   * Remove expired listings
   */
  cleanupExpiredListings() {
    const now = Date.now();
    let removedCount = 0;
    
    // Convert to array to avoid iteration issues
    const listingsArray = Array.from(this.listings.entries());
    for (const [listingId, listing] of listingsArray) {
      if (listing.expiresAt <= now) {
        this.listings.delete(listingId);
        removedCount++;
      }
    }
    
    return removedCount;
  }

  /**
   * Cancel a listing (only by the seller)
   */
  cancelListing(sellerId, listingId) {
    const listing = this.listings.get(listingId);
    
    if (!listing) {
      return { success: false, message: 'Listing not found' };
    }
    
    if (listing.sellerId !== sellerId) {
      return { success: false, message: 'Only the seller can cancel this listing' };
    }
    
    this.listings.delete(listingId);
    return { success: true, message: 'Listing cancelled successfully' };
  }

  /**
   * Get total trading volume for a property
   */
  getTradingVolume(propertyId, daysBack = 30) {
    const cutoffTime = Date.now() - (daysBack * 24 * 60 * 60 * 1000);
    const relevantTrades = this.tradeHistory.filter(trade => 
      trade.propertyId === propertyId && 
      trade.timestamp >= cutoffTime
    );

    return {
      totalVolume: relevantTrades.reduce((sum, trade) => sum + Math.abs(trade.amount), 0),
      totalTokensTraded: relevantTrades.reduce((sum, trade) => sum + (trade.tokenCount || 0), 0),
      numberOfTrades: relevantTrades.length
    };
  }

  /**
   * Get current state for external access
   */
  getListings() {
    return Array.from(this.listings.values());
  }

  getTradeHistory() {
    return [...this.tradeHistory];
  }

  /**
   * Update player state (for external state management)
   */
  updatePlayer(player) {
    this.players.set(player.id.toString(), player);
  }

  /**
   * Update property state (for external state management)
   */
  updateProperty(property) {
    this.properties.set(property.id, property);
  }

  /**
   * Manually expire a listing (for testing purposes)
   */
  expireListing(listingId) {
    const listing = this.listings.get(listingId);
    if (listing) {
      listing.expiresAt = Date.now() - 1000;
    }
  }
}