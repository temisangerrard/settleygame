import React from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  DollarSign, 
  TrendingUp, 
  Coins, 
  Receipt, 
  ArrowLeft,
  Building2,
  PieChart
} from 'lucide-react';
import { formatCurrency, formatTokenCount } from '../utils/tokenization';

export default function UserProfile({ user, onBack, properties = [] }) {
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
    const ownershipPercentage = property ? (tokenCount / Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0)) * 100 : 0;
    
    return {
      propertyId,
      propertyName: property?.name || `Property ${propertyId}`,
      tokenCount,
      tokenValue,
      ownershipPercentage: ownershipPercentage || 0,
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
                {tokenHoldingsWithDetails.map((holding, index) => (
                  <div key={holding.propertyId} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{holding.propertyName}</h3>
                        <p className="text-sm text-gray-600">{holding.cryptoMapping} • {formatTokenCount(holding.tokenCount)} tokens</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(holding.tokenValue)}</p>
                        <p className="text-sm text-green-600">{holding.ownershipPercentage.toFixed(2)}% owned</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${Math.min(holding.ownershipPercentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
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


