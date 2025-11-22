import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Coins, 
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Minus,
  Search,
  Filter,
  RefreshCw,
  Eye,
  ShoppingCart,
  Tag
} from 'lucide-react';
import { SecondaryMarketEngine } from '../engines/SecondaryMarketEngine.js';
import { 
  formatCurrency,
  formatTokenCount,
  calculateOracleTokenPrice
} from '../utils/tokenization';

const SecondaryMarketPanel = ({ 
  players = [],
  properties = [],
  currentPlayerId,
  onClose,
  isVisible = false,
  onTradeComplete
}) => {
  const [marketEngine, setMarketEngine] = useState(null);
  const [activeTab, setActiveTab] = useState('browse'); // 'browse', 'create', 'myListings'
  const [listings, setListings] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState('');
  const [tokenQuantity, setTokenQuantity] = useState(1);
  const [pricePerToken, setPricePerToken] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('price'); // 'price', 'quantity', 'created'
  const [filterBy, setFilterBy] = useState('all'); // 'all', 'discount', 'premium'
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);

  // Initialize market engine
  useEffect(() => {
    if (players.length > 0 && properties.length > 0) {
      const engine = new SecondaryMarketEngine(players, properties);
      setMarketEngine(engine);
    }
  }, [players, properties]);

  // Load listings when engine is ready
  useEffect(() => {
    if (marketEngine) {
      refreshListings();
    }
  }, [marketEngine]);

  // Auto-refresh listings every 30 seconds
  useEffect(() => {
    if (!isVisible || !marketEngine) return;

    const interval = setInterval(() => {
      refreshListings();
    }, 30000);

    return () => clearInterval(interval);
  }, [isVisible, marketEngine]);

  const refreshListings = () => {
    if (!marketEngine) return;

    setLoading(true);
    try {
      // Clean up expired listings first
      marketEngine.cleanupExpiredListings();
      
      const allListings = marketEngine.getAllActiveListings();
      const playerListings = marketEngine.getSellerListings(currentPlayerId?.toString() || '');
      
      setListings(allListings);
      setMyListings(playerListings);
    } catch (error) {
      console.error('Error refreshing listings:', error);
      showNotification('Error loading market data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleCreateListing = async () => {
    if (!marketEngine || !selectedProperty || !currentPlayerId) return;

    const property = properties.find(p => p.id === selectedProperty);
    const player = players.find(p => p.id.toString() === currentPlayerId.toString());

    if (!property || !player) {
      showNotification('Property or player not found', 'error');
      return;
    }

    if (tokenQuantity <= 0 || pricePerToken <= 0) {
      showNotification('Please enter valid quantity and price', 'error');
      return;
    }

    const playerTokens = player.tokenHoldings[selectedProperty] || 0;
    if (playerTokens < tokenQuantity) {
      showNotification(`You only own ${playerTokens} tokens of this property`, 'error');
      return;
    }

    setLoading(true);
    try {
      const result = marketEngine.createListing(
        currentPlayerId.toString(),
        selectedProperty,
        tokenQuantity,
        pricePerToken,
        24 // 24 hour expiration
      );

      if (result.success) {
        showNotification(result.message, 'success');
        setSelectedProperty('');
        setTokenQuantity(1);
        setPricePerToken(0);
        setActiveTab('myListings');
        refreshListings();
      } else {
        showNotification(result.message, 'error');
      }
    } catch (error) {
      console.error('Error creating listing:', error);
      showNotification('Failed to create listing', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBuyTokens = async (listing) => {
    if (!marketEngine || !currentPlayerId) return;

    if (listing.sellerId === currentPlayerId.toString()) {
      showNotification('Cannot buy your own listing', 'error');
      return;
    }

    setLoading(true);
    try {
      const result = await marketEngine.executeTrade(currentPlayerId.toString(), listing.id);

      if (result.success) {
        showNotification(result.message, 'success');
        refreshListings();
        
        // Notify parent component of trade completion
        if (onTradeComplete) {
          onTradeComplete({
            buyer: result.updatedBuyer,
            seller: result.updatedSeller,
            property: result.updatedProperty,
            transaction: result.transaction
          });
        }
      } else {
        showNotification(result.message, 'error');
      }
    } catch (error) {
      console.error('Error executing trade:', error);
      showNotification('Failed to complete trade', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelListing = async (listingId) => {
    if (!marketEngine || !currentPlayerId) return;

    setLoading(true);
    try {
      const result = marketEngine.cancelListing(currentPlayerId.toString(), listingId);
      
      if (result.success) {
        showNotification(result.message, 'success');
        refreshListings();
      } else {
        showNotification(result.message, 'error');
      }
    } catch (error) {
      console.error('Error cancelling listing:', error);
      showNotification('Failed to cancel listing', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredAndSortedListings = () => {
    let filtered = listings.filter(listing => {
      // Filter by search term
      const property = properties.find(p => p.id === listing.propertyId);
      const matchesSearch = !searchTerm || 
        (property?.name.toLowerCase().includes(searchTerm.toLowerCase()));

      // Filter by price comparison
      if (filterBy === 'all') return matchesSearch;
      
      if (property) {
        const oraclePrice = calculateOracleTokenPrice(property);
        const comparison = marketEngine.calculatePriceComparison(listing.pricePerToken, oraclePrice);
        return matchesSearch && comparison === filterBy;
      }
      
      return matchesSearch;
    });

    // Sort listings
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.pricePerToken - b.pricePerToken;
        case 'quantity':
          return b.tokenCount - a.tokenCount;
        case 'created':
          return b.createdAt - a.createdAt;
        default:
          return 0;
      }
    });

    return filtered;
  };

  const getPriceComparisonColor = (listing) => {
    const property = properties.find(p => p.id === listing.propertyId);
    if (!property || !marketEngine) return 'text-gray-600';

    const oraclePrice = calculateOracleTokenPrice(property);
    const comparison = marketEngine.calculatePriceComparison(listing.pricePerToken, oraclePrice);
    
    switch (comparison) {
      case 'discount': return 'text-green-600';
      case 'premium': return 'text-red-600';
      default: return 'text-blue-600';
    }
  };

  const getPriceComparisonText = (listing) => {
    const property = properties.find(p => p.id === listing.propertyId);
    if (!property || !marketEngine) return '';

    const oraclePrice = calculateOracleTokenPrice(property);
    const comparison = marketEngine.calculatePriceComparison(listing.pricePerToken, oraclePrice);
    const percentage = ((listing.pricePerToken - oraclePrice) / oraclePrice * 100).toFixed(1);
    
    switch (comparison) {
      case 'discount': return `${Math.abs(percentage)}% below oracle`;
      case 'premium': return `${percentage}% above oracle`;
      default: return 'At oracle price';
    }
  };

  const getPlayerOwnedProperties = () => {
    const player = players.find(p => p.id.toString() === currentPlayerId?.toString());
    if (!player) return [];

    return properties.filter(property => {
      const ownedTokens = player.tokenHoldings[property.id] || 0;
      return ownedTokens > 0;
    });
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Secondary Market</h2>
                <p className="text-gray-600">Trade property tokens with other players</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={refreshListings}
                disabled={loading}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <RefreshCw className={`w-5 h-5 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                aria-label="Close secondary market panel"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Notification */}
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mx-6 mt-4 p-3 rounded-lg flex items-center space-x-2 ${
                notification.type === 'success' ? 'bg-green-50 border border-green-200' :
                notification.type === 'error' ? 'bg-red-50 border border-red-200' :
                'bg-blue-50 border border-blue-200'
              }`}
            >
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : notification.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-red-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-blue-600" />
              )}
              <span className={`text-sm ${
                notification.type === 'success' ? 'text-green-800' :
                notification.type === 'error' ? 'text-red-800' :
                'text-blue-800'
              }`}>
                {notification.message}
              </span>
            </motion.div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            {[
              { id: 'browse', label: 'Browse Market', icon: Eye },
              { id: 'create', label: 'Create Listing', icon: Plus },
              { id: 'myListings', label: 'My Listings', icon: Tag }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'browse' && (
              <div className="space-y-6">
                {/* Search and Filter Controls */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search properties..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="price">Sort by Price</option>
                    <option value="quantity">Sort by Quantity</option>
                    <option value="created">Sort by Date</option>
                  </select>
                  <select
                    value={filterBy}
                    onChange={(e) => setFilterBy(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Prices</option>
                    <option value="discount">Discounted</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>

                {/* Listings Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getFilteredAndSortedListings().map(listing => {
                    const property = properties.find(p => p.id === listing.propertyId);
                    const seller = players.find(p => p.id.toString() === listing.sellerId);
                    const oraclePrice = property ? calculateOracleTokenPrice(property) : 0;
                    const timeLeft = Math.max(0, listing.expiresAt - Date.now());
                    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
                    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

                    return (
                      <motion.div
                        key={listing.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{property?.name || 'Unknown Property'}</h3>
                            <p className="text-sm text-gray-600">by {seller?.name || 'Unknown'}</p>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-medium ${getPriceComparisonColor(listing)}`}>
                              {getPriceComparisonText(listing)}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Quantity:</span>
                            <span className="font-medium">{formatTokenCount(listing.tokenCount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Price per token:</span>
                            <span className="font-medium">{formatCurrency(listing.pricePerToken)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Oracle price:</span>
                            <span className="font-medium">{formatCurrency(oraclePrice)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="text-gray-900 font-semibold">Total:</span>
                            <span className="font-bold text-blue-600">{formatCurrency(listing.totalPrice)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-1 text-sm text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{hoursLeft}h {minutesLeft}m left</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleBuyTokens(listing)}
                          disabled={loading || listing.sellerId === currentPlayerId?.toString()}
                          className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                            loading || listing.sellerId === currentPlayerId?.toString()
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          {loading ? 'Processing...' : 
                           listing.sellerId === currentPlayerId?.toString() ? 'Your Listing' : 'Buy Tokens'}
                        </button>
                      </motion.div>
                    );
                  })}
                </div>

                {getFilteredAndSortedListings().length === 0 && (
                  <div className="text-center py-12">
                    <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
                    <p className="text-gray-600">Try adjusting your search or filters</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'create' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Listing</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Property
                      </label>
                      <select
                        value={selectedProperty}
                        onChange={(e) => {
                          setSelectedProperty(e.target.value);
                          const property = properties.find(p => p.id === e.target.value);
                          if (property) {
                            setPricePerToken(calculateOracleTokenPrice(property));
                          }
                        }}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Choose a property...</option>
                        {getPlayerOwnedProperties().map(property => {
                          const player = players.find(p => p.id.toString() === currentPlayerId?.toString());
                          const ownedTokens = player?.tokenHoldings[property.id] || 0;
                          return (
                            <option key={property.id} value={property.id}>
                              {property.name} ({ownedTokens} tokens owned)
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {selectedProperty && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Token Quantity
                          </label>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setTokenQuantity(Math.max(1, tokenQuantity - 1))}
                              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <input
                              type="number"
                              min="1"
                              value={tokenQuantity}
                              onChange={(e) => setTokenQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center"
                            />
                            <button
                              onClick={() => setTokenQuantity(tokenQuantity + 1)}
                              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Price per Token
                          </label>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={pricePerToken}
                              onChange={(e) => setPricePerToken(parseFloat(e.target.value) || 0)}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="0.00"
                            />
                          </div>
                          {selectedProperty && (
                            <p className="text-sm text-gray-500 mt-1">
                              Oracle price: {formatCurrency(calculateOracleTokenPrice(properties.find(p => p.id === selectedProperty)))}
                            </p>
                          )}
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-600">Total listing value:</span>
                            <span className="text-lg font-bold text-blue-600">
                              {formatCurrency(tokenQuantity * pricePerToken)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Expires in:</span>
                            <span className="text-gray-600">24 hours</span>
                          </div>
                        </div>

                        <button
                          onClick={handleCreateListing}
                          disabled={loading || !selectedProperty || tokenQuantity <= 0 || pricePerToken <= 0}
                          className={`w-full py-3 px-6 rounded-xl font-medium transition-colors ${
                            loading || !selectedProperty || tokenQuantity <= 0 || pricePerToken <= 0
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          {loading ? 'Creating...' : 'Create Listing'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'myListings' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Your Active Listings</h3>
                
                {myListings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myListings.map(listing => {
                      const property = properties.find(p => p.id === listing.propertyId);
                      const oraclePrice = property ? calculateOracleTokenPrice(property) : 0;
                      const timeLeft = Math.max(0, listing.expiresAt - Date.now());
                      const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
                      const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

                      return (
                        <motion.div
                          key={listing.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white border border-gray-200 rounded-xl p-4"
                        >
                          <div className="mb-3">
                            <h3 className="font-semibold text-gray-900">{property?.name || 'Unknown Property'}</h3>
                            <div className={`text-sm font-medium ${getPriceComparisonColor(listing)}`}>
                              {getPriceComparisonText(listing)}
                            </div>
                          </div>

                          <div className="space-y-2 mb-4">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Quantity:</span>
                              <span className="font-medium">{formatTokenCount(listing.tokenCount)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Price per token:</span>
                              <span className="font-medium">{formatCurrency(listing.pricePerToken)}</span>
                            </div>
                            <div className="flex justify-between border-t pt-2">
                              <span className="text-gray-900 font-semibold">Total:</span>
                              <span className="font-bold text-green-600">{formatCurrency(listing.totalPrice)}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-1 text-sm text-gray-500">
                              <Clock className="w-3 h-3" />
                              <span>{hoursLeft}h {minutesLeft}m left</span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleCancelListing(listing.id)}
                            disabled={loading}
                            className="w-full py-2 px-4 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-medium transition-colors"
                          >
                            Cancel Listing
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No active listings</h3>
                    <p className="text-gray-600 mb-4">Create your first listing to start trading</p>
                    <button
                      onClick={() => setActiveTab('create')}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Create Listing
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SecondaryMarketPanel;