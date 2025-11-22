import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  DollarSign,
  TrendingUp,
  Coins,
  Receipt,
  ArrowLeft,
  Building2,
  PieChart,
  Clock,
  Zap,
  Award,
  Activity,
  Target
} from 'lucide-react';
import { formatCurrency, formatTokenCount } from '../utils/tokenization';

export default function UserProfile({ user, onBack, properties = [], turnsRemaining = 30, sessionCooldown = null, canPlay = true }) {
  const [cooldownTimeLeft, setCooldownTimeLeft] = useState('');

  // Update cooldown timer
  useEffect(() => {
    if (sessionCooldown && !canPlay) {
      const updateTimer = () => {
        const now = Date.now();
        const timeLeft = sessionCooldown - now;

        if (timeLeft <= 0) {
          setCooldownTimeLeft('Ready to play!');
        } else {
          const hours = Math.floor(timeLeft / 3600000);
          const minutes = Math.floor((timeLeft % 3600000) / 60000);
          const seconds = Math.floor((timeLeft % 60000) / 1000);
          setCooldownTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionCooldown, canPlay]);

  if (!user) return null;

  // Calculate portfolio metrics
  const totalTokensOwned = Object.values(user.tokenHoldings || {}).reduce((sum, count) => sum + count, 0);
  const propertiesOwned = Object.keys(user.tokenHoldings || {}).length;
  const totalTransactions = (user.transactionHistory || []).length;
  const totalRentEarned = user.totalRentIncome || 0;

  // Get recent transactions (last 5)
  const recentTransactions = (user.transactionHistory || [])
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  // Calculate token holdings with property details
  const tokenHoldingsWithDetails = Object.entries(user.tokenHoldings || {}).map(([propertyId, tokenCount]) => {
    const property = properties.find(p => p.id.toString() === propertyId);
    const tokenValue = property ? (property.currentValue / property.totalTokens) * tokenCount : 0;
    // Fix: Calculate ownership as tokenCount / totalTokens, not total owned by all players
    const ownershipPercentage = property && property.totalTokens > 0
      ? (tokenCount / property.totalTokens) * 100
      : 0;

    return {
      propertyId,
      propertyName: property?.name || `Property ${propertyId}`,
      tokenCount,
      tokenValue,
      ownershipPercentage,
      cryptoMapping: property?.cryptoMapping || 'N/A'
    };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600">Player Profile & Portfolio</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Game</span>
          </button>
        </div>

        {/* Session Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-8 rounded-xl p-6 border-2 ${
            canPlay
              ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'
              : 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-full ${canPlay ? 'bg-green-100' : 'bg-orange-100'}`}>
                {canPlay ? <Zap className="w-6 h-6 text-green-600" /> : <Clock className="w-6 h-6 text-orange-600" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {canPlay ? 'Active Session' : 'Session Cooldown'}
                </h3>
                <p className="text-sm text-gray-600">
                  {canPlay
                    ? `${turnsRemaining} turns remaining this session`
                    : `Next session in ${cooldownTimeLeft}`
                  }
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2 mb-1">
                <Target className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-600">Session Progress</span>
              </div>
              <div className="w-48 h-3 bg-white/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    canPlay ? 'bg-green-600' : 'bg-orange-600'
                  }`}
                  style={{ width: `${((30 - turnsRemaining) / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-600 mt-1">{30 - turnsRemaining}/30 turns used</p>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-lg"
          >
            <div className="flex items-center space-x-3 mb-2">
              <DollarSign className="w-6 h-6 text-green-600" />
              <span className="text-sm font-medium text-gray-600">Cash Balance</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(user.cashBalance)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-xl shadow-lg"
          >
            <div className="flex items-center space-x-3 mb-2">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <span className="text-sm font-medium text-gray-600">Portfolio Value</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(user.portfolioValue || 0)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-xl shadow-lg"
          >
            <div className="flex items-center space-x-3 mb-2">
              <Coins className="w-6 h-6 text-purple-600" />
              <span className="text-sm font-medium text-gray-600">Total Tokens</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatTokenCount(totalTokensOwned)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-xl shadow-lg"
          >
            <div className="flex items-center space-x-3 mb-2">
              <Receipt className="w-6 h-6 text-orange-600" />
              <span className="text-sm font-medium text-gray-600">Rent Earned</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRentEarned)}</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Token Holdings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-3 mb-6">
              <Building2 className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Token Holdings</h2>
            </div>

            {tokenHoldingsWithDetails.length > 0 ? (
              <div className="space-y-4">
                {tokenHoldingsWithDetails.map((holding, index) => {
                  const property = properties.find(p => p.id.toString() === holding.propertyId);
                  return (
                    <motion.div
                      key={holding.propertyId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-gradient-to-r from-white to-gray-50"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-3">
                          {property?.icon && (
                            <div className={`p-2 rounded-lg ${property.color} bg-opacity-20`}>
                              {property.icon}
                            </div>
                          )}
                          <div>
                            <h3 className="font-semibold text-gray-900">{holding.propertyName}</h3>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <span className="font-medium">{holding.cryptoMapping}</span>
                              <span>•</span>
                              <span>{formatTokenCount(holding.tokenCount)} tokens</span>
                              {property?.linkedCryptoPrice && (
                                <>
                                  <span>•</span>
                                  <span className="text-blue-600">${property.linkedCryptoPrice.toFixed(2)}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-gray-900">{formatCurrency(holding.tokenValue)}</p>
                          <p className="text-sm text-green-600 font-medium">{holding.ownershipPercentage.toFixed(2)}% ownership</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(holding.ownershipPercentage, 100)}%` }}
                        ></div>
                      </div>
                      {property?.volatilityMultiplier && (
                        <div className="mt-2 flex items-center justify-between text-xs text-gray-600">
                          <span className="flex items-center space-x-1">
                            <Activity className="w-3 h-3" />
                            <span>Volatility: {(property.volatilityMultiplier * 100).toFixed(0)}%</span>
                          </span>
                          <span>Daily Rent: {formatCurrency(Math.floor((property.currentValue * 0.005) / 30))}</span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No token holdings yet</p>
                <p className="text-sm text-gray-500">Start by purchasing tokens from properties!</p>
              </div>
            )}
          </motion.div>

          {/* Recent Transactions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-3 mb-6">
              <Receipt className="w-6 h-6 text-green-600" />
              <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
            </div>

            {recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {recentTransactions.map((transaction, index) => (
                  <div key={transaction.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900 capitalize">{transaction.type}</p>
                        <p className="text-sm text-gray-600">{transaction.details}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(transaction.timestamp).toLocaleDateString()} at{' '}
                          {new Date(transaction.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {transaction.amount >= 0 ? '+' : ''}{formatCurrency(Math.abs(transaction.amount))}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No transactions yet</p>
                <p className="text-sm text-gray-500">Your transaction history will appear here</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-white rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Game Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{propertiesOwned}</p>
              <p className="text-sm text-gray-600">Properties Owned</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{totalTransactions}</p>
              <p className="text-sm text-gray-600">Total Transactions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{formatTokenCount(totalTokensOwned)}</p>
              <p className="text-sm text-gray-600">Tokens Owned</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{formatCurrency(user.cashBalance + (user.portfolioValue || 0))}</p>
              <p className="text-sm text-gray-600">Total Net Worth</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}


