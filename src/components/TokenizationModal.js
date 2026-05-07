import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Coins, 
  Calculator,
  Info,
  AlertCircle
} from 'lucide-react';
import {
  calculateOracleTokenPrice,
  validateTokenPurchase,
  calculateOwnershipPercentage,
  formatCurrency,
  formatTokenCount
} from '../utils/tokenization.js';
import { isActivated, sharePrice } from '../engines/GameMechanics.js';

const TokenizationModal = ({ 
  property, 
  player, 
  onClose, 
  onPurchase,
  isVisible = false 
}) => {
  const [tokenQuantity, setTokenQuantity] = useState(1);
  const [totalCost, setTotalCost] = useState(0);
  const [validation, setValidation] = useState({ valid: true, message: '' });
  const [showEducationalTooltip, setShowEducationalTooltip] = useState(false);

  // Calculate values when property, player, or quantity changes
  useEffect(() => {
    if (!property || !player) return;

    const totalOwned = Object.values(property.ownedBy || {}).reduce((sum, tokens) => sum + tokens, 0);
    const isActivated = isActivated(totalOwned);
    const founderPrice = sharePrice(property.currentValue || property.price, !isActivated);
    const pricePerToken = founderPrice / 100;

    const cost = pricePerToken * tokenQuantity;
    setTotalCost(cost);

    // Validate the purchase with new price
    const maxAffordableCheck = Math.min(
      Math.floor(player.cashBalance / pricePerToken),
      property.availableTokens || 0
    );

    if (tokenQuantity > maxAffordableCheck) {
      setValidation({ valid: false, message: `Cannot afford this quantity at new price` });
    } else {
      setValidation({ valid: true, message: 'Ready to purchase' });
    }
  }, [property, player, tokenQuantity]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isVisible && property) {
      setTokenQuantity(1);
      setShowEducationalTooltip(false);
    }
  }, [isVisible, property]);

  if (!property || !player) return null;

  const oraclePrice = calculateOracleTokenPrice(property);
  const totalOwnedTokens = Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0);
  const isPropertyActivated = isActivated(totalOwnedTokens);
  const isFounder = !isPropertyActivated;

  // Use new share price calculation with founder discount
  const founderAdjustedPrice = sharePrice(property.currentValue || property.price, isFounder);
  const pricePerToken = founderAdjustedPrice / 100; // Convert PAY to game currency

  const maxAffordable = Math.min(
    Math.floor(player.cashBalance / pricePerToken),
    property.availableTokens
  );
  const currentOwnership = calculateOwnershipPercentage(player.id.toString(), property);
  // Handle both string and numeric keys
  const currentPlayerTokens = property.ownedBy[player.id] || property.ownedBy[player.id.toString()] || 0;
  const ownershipAfterPurchase = (currentPlayerTokens + tokenQuantity) / property.totalTokens * 100;

  const handleQuantityChange = (value) => {
    const newQuantity = Math.max(1, Math.min(value, property.availableTokens, maxAffordable));
    setTokenQuantity(newQuantity);
  };

  const handleMaxClick = () => {
    const maxTokens = Math.min(maxAffordable, property.availableTokens);
    if (maxTokens > 0) {
      setTokenQuantity(maxTokens);
    }
  };

  const handlePurchase = () => {
    if (validation.valid && onPurchase) {
      onPurchase(player.id.toString(), property.id.toString(), tokenQuantity);
    }
  };

  const cryptoMappingDisplay = {
    'BTC': 'Bitcoin',
    'ETH': 'Ethereum', 
    'ADA': 'Cardano',
    'SOL': 'Solana',
    'MATIC': 'Polygon',
    'DOT': 'Polkadot',
    'AVAX': 'Avalanche',
    'LINK': 'Chainlink',
    'UNI': 'Uniswap',
    'ATOM': 'Cosmos',
    'XRP': 'Ripple',
    'LTC': 'Litecoin',
    'BCH': 'Bitcoin Cash',
    'ALGO': 'Algorand',
    'VET': 'VeChain',
    'NEAR': 'NEAR Protocol'
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-xl ${property.color} bg-opacity-20`}>
                    {property.icon}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{property.name}</h2>
                    <p className="text-gray-600">{property.twoLiner}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Property Information */}
            <div className="p-6 space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <div className="flex items-center space-x-2 mb-2">
                    <DollarSign className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-600">Property Value</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(property.currentValue)}
                  </p>
                </div>

                <div className="bg-green-50 p-4 rounded-xl">
                  <div className="flex items-center space-x-2 mb-2">
                    <Coins className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-600">Token Price</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(pricePerToken)}
                  </p>
                  {isFounder && (
                    <p className="text-xs text-green-700 mt-1 font-semibold">⭐ Founder Discount -10%</p>
                  )}
                </div>

                <div className="bg-purple-50 p-4 rounded-xl">
                  <div className="flex items-center space-x-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-600">Available</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatTokenCount(property.availableTokens)}
                  </p>
                </div>

                <div className="bg-orange-50 p-4 rounded-xl">
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-medium text-orange-600">Your Share</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {currentOwnership.toFixed(2)}%
                  </p>
                </div>
              </div>

              {/* Crypto Mapping Info */}
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-4 rounded-xl border border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-semibold text-gray-800">
                      Linked to {cryptoMappingDisplay[property.cryptoMapping] || property.cryptoMapping}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowEducationalTooltip(!showEducationalTooltip)}
                    className="p-1 hover:bg-white/50 rounded-full transition-colors"
                  >
                    <Info className="w-4 h-4 text-purple-600" />
                  </button>
                </div>

                {/* Real-time Crypto Data */}
                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="bg-white/60 p-2 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">Crypto Price</div>
                    <div className="text-sm font-bold text-gray-900">
                      {property.linkedCryptoPrice
                        ? `$${property.linkedCryptoPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : 'Loading...'}
                    </div>
                  </div>

                  <div className="bg-white/60 p-2 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">Volatility</div>
                    <div className="text-sm font-bold text-gray-900">
                      {(property.volatilityMultiplier * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="bg-white/60 p-2 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">Daily Rent</div>
                    <div className="text-sm font-bold text-green-700">
                      {formatCurrency(Math.floor((property.currentValue * 0.005) / 20))}
                    </div>
                  </div>
                </div>

                {property.lastUpdated && (
                  <div className="text-xs text-gray-500">
                    Last updated: {new Date(property.lastUpdated).toLocaleTimeString()}
                  </div>
                )}

                {showEducationalTooltip && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400"
                  >
                    <p className="text-sm text-blue-800">
                      <strong>Real-World Learning:</strong> This property's value fluctuates based on {cryptoMappingDisplay[property.cryptoMapping]} price movements,
                      simulating how tokenized real estate can be affected by broader crypto market volatility.
                      The volatility multiplier ({(property.volatilityMultiplier * 100).toFixed(0)}%) dampens or amplifies these changes.
                      Daily rent is calculated as: (Property Value × 0.5%) / 20 turns per month.
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Token Purchase Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Calculator className="w-5 h-5" />
                  <span>Purchase Tokens</span>
                </h3>

                {/* Quantity Input */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Tokens
                    </label>
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 relative">
                        <input
                          type="number"
                          min="1"
                          max={Math.min(maxAffordable, property.availableTokens)}
                          value={tokenQuantity}
                          onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter quantity"
                        />
                      </div>
                      <button
                        onClick={handleMaxClick}
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors"
                      >
                        Max
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Maximum affordable: {formatTokenCount(maxAffordable)} tokens
                    </p>
                  </div>

                  {/* Cost Calculation */}
                  <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Token Price:</span>
                      <span className="font-medium">{formatCurrency(pricePerToken)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Quantity:</span>
                      <span className="font-medium">{formatTokenCount(tokenQuantity)}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-900">Total Cost:</span>
                      <span className="text-lg font-bold text-blue-600">{formatCurrency(pricePerToken * tokenQuantity)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Your ownership after purchase:</span>
                      <span className="font-medium text-green-600">{ownershipAfterPurchase.toFixed(2)}%</span>
                    </div>
                    {isPropertyActivated && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mt-2">
                        <p className="text-xs text-blue-700">
                          <strong>Property Activated:</strong> This property has reached 25% collective ownership. New purchases are at full price.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Validation Message */}
                  {!validation.valid && (
                    <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                      <span className="text-sm text-red-700">{validation.message}</span>
                    </div>
                  )}

                  {/* Player Balance Info */}
                  <div className="text-sm text-gray-600">
                    Your current balance: <span className="font-medium">{formatCurrency(player.cashBalance)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t">
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePurchase}
                  disabled={!validation.valid || tokenQuantity <= 0}
                  className={`flex-1 px-6 py-3 rounded-xl font-medium transition-colors ${
                    validation.valid && tokenQuantity > 0
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Purchase Tokens
                </button>
              </div>

              {/* Property Lore */}
              {property.lore && (
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">About this Property</h4>
                  <p className="text-sm text-gray-600 italic">{property.lore}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TokenizationModal;
