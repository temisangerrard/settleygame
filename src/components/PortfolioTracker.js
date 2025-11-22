import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Coins, 
  Clock, 
  Filter,
  ChevronDown,
  ChevronUp,
  PieChart,
  BarChart3,
  History
} from 'lucide-react';
import { 
  calculatePortfolioValue,
  calculateOwnershipPercentage,
  formatCurrency,
  formatTokenCount
} from '../utils/tokenization.js';

const PortfolioTracker = ({ 
  player, 
  properties = [], 
  isVisible = false,
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState('holdings');
  const [transactionFilter, setTransactionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('value');
  const [sortOrder, setSortOrder] = useState('desc');

  // Calculate portfolio metrics
  const portfolioMetrics = useMemo(() => {
    if (!player || !properties.length) {
      return {
        totalValue: 0,
        totalTokens: 0,
        totalInvested: 0,
        totalRentIncome: (player && player.totalRentIncome) || 0,
        holdings: []
      };
    }

    const holdings = [];
    let totalTokens = 0;
    let totalInvested = 0;

    Object.entries(player.tokenHoldings || {}).forEach(([propertyId, tokenCount]) => {
      if (tokenCount > 0) {
        const property = properties.find(p => p.id === propertyId);
        if (property) {
          const currentTokenValue = property.currentValue / property.totalTokens;
          const currentValue = currentTokenValue * tokenCount;
          const ownershipPercentage = calculateOwnershipPercentage(player.id.toString(), property);
          
          // Calculate invested amount from transaction history
          const investedAmount = (player.transactionHistory || [])
            .filter(t => t.type === 'purchase' && t.propertyId === propertyId)
            .reduce((sum, t) => sum + t.amount, 0) || 0;

          const gainLoss = currentValue - investedAmount;
          const gainLossPercentage = investedAmount > 0 ? (gainLoss / investedAmount) * 100 : 0;

          holdings.push({
            property,
            tokenCount,
            currentValue,
            investedAmount,
            gainLoss,
            gainLossPercentage,
            ownershipPercentage,
            currentTokenValue
          });

          totalTokens += tokenCount;
          totalInvested += investedAmount;
        }
      }
    });

    const totalValue = calculatePortfolioValue(player, properties);

    return {
      totalValue,
      totalTokens,
      totalInvested,
      totalRentIncome: player.totalRentIncome || 0,
      holdings
    };
  }, [player, properties]);

  // Sort holdings
  const sortedHoldings = useMemo(() => {
    const sorted = [...portfolioMetrics.holdings];
    
    sorted.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'value':
          aValue = a.currentValue;
          bValue = b.currentValue;
          break;
        case 'tokens':
          aValue = a.tokenCount;
          bValue = b.tokenCount;
          break;
        case 'gainLoss':
          aValue = a.gainLoss;
          bValue = b.gainLoss;
          break;
        case 'ownership':
          aValue = a.ownershipPercentage;
          bValue = b.ownershipPercentage;
          break;
        default:
          aValue = a.property.name;
          bValue = b.property.name;
      }
      
      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });
    
    return sorted;
  }, [portfolioMetrics.holdings, sortBy, sortOrder]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    if (!player || !player.transactionHistory) return [];
    
    let filtered = [...player.transactionHistory];
    
    if (transactionFilter !== 'all') {
      filtered = filtered.filter(t => t.type === transactionFilter);
    }
    
    return filtered.sort((a, b) => b.timestamp - a.timestamp);
  }, [player && player.transactionHistory, transactionFilter]);

  const handleSort = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  const totalGainLoss = portfolioMetrics.totalValue - portfolioMetrics.totalInvested;
  const totalGainLossPercentage = portfolioMetrics.totalInvested > 0 
    ? (totalGainLoss / portfolioMetrics.totalInvested) * 100 
    : 0;

  if (!isVisible || !player) return null;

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
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Portfolio Tracker</h2>
                <p className="text-gray-600">{player.name}'s Investment Portfolio</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                ×
              </button>
            </div>
          </div>

          {/* Portfolio Summary */}
          <div className="p-6 border-b border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-blue-50 p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-2">
                  <DollarSign className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-600">Portfolio Value</span>
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(portfolioMetrics.totalValue)}
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-2">
                  <Coins className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-600">Total Tokens</span>
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {formatTokenCount(portfolioMetrics.totalTokens)}
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-2">
                  <DollarSign className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-600">Invested</span>
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(portfolioMetrics.totalInvested)}
                </p>
              </div>

              <div className={`p-4 rounded-xl ${totalGainLoss >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className="flex items-center space-x-2 mb-2">
                  {totalGainLoss >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  )}
                  <span className={`text-sm font-medium ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    Gain/Loss
                  </span>
                </div>
                <p className={`text-xl font-bold ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(Math.abs(totalGainLoss))}
                </p>
                <p className={`text-sm ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalGainLoss >= 0 ? '+' : '-'}{Math.abs(totalGainLossPercentage).toFixed(2)}%
                </p>
              </div>

              <div className="bg-orange-50 p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-2">
                  <DollarSign className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-600">Rent Income</span>
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(portfolioMetrics.totalRentIncome)}
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('holdings')}
                className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'holdings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <PieChart className="w-4 h-4" />
                  <span>Holdings</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'transactions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <History className="w-4 h-4" />
                  <span>Transactions</span>
                </div>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'holdings' && (
              <div className="p-6">
                {/* Sort Controls */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Token Holdings</h3>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">Sort by:</span>
                    <div className="flex space-x-2">
                      {[
                        { key: 'value', label: 'Value' },
                        { key: 'tokens', label: 'Tokens' },
                        { key: 'gainLoss', label: 'Gain/Loss' },
                        { key: 'ownership', label: 'Ownership' }
                      ].map(({ key, label }) => (
                        <button
                          key={key}
                          onClick={() => handleSort(key)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1 ${
                            sortBy === key
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <span>{label}</span>
                          {sortBy === key && (
                            sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Holdings List */}
                {sortedHoldings.length > 0 ? (
                  <div className="space-y-4">
                    {sortedHoldings.map(({ property, tokenCount, currentValue, investedAmount, gainLoss, gainLossPercentage, ownershipPercentage }) => (
                      <motion.div
                        key={property.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`p-3 rounded-xl ${property.color} bg-opacity-20`}>
                              {property.icon}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{property.name}</h4>
                              <p className="text-sm text-gray-600">{formatTokenCount(tokenCount)} tokens ({ownershipPercentage.toFixed(2)}% ownership)</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900">{formatCurrency(currentValue)}</p>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-gray-600">Invested: {formatCurrency(investedAmount)}</span>
                              <span className={`text-sm font-medium ${gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss)} ({gainLoss >= 0 ? '+' : ''}{gainLossPercentage.toFixed(2)}%)
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Token Holdings</h3>
                    <p className="text-gray-600">Start investing in properties to build your portfolio!</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'transactions' && (
              <div className="p-6">
                {/* Transaction Filter */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">Filter:</span>
                    <select
                      value={transactionFilter}
                      onChange={(e) => setTransactionFilter(e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Transactions</option>
                      <option value="purchase">Purchases</option>
                      <option value="sale">Sales</option>
                      <option value="rent">Rent Income</option>
                      <option value="market_trade">Market Trades</option>
                    </select>
                  </div>
                </div>

                {/* Transactions List */}
                {filteredTransactions.length > 0 ? (
                  <div className="space-y-3">
                    {filteredTransactions.map((transaction) => {
                      const property = properties.find(p => p.id === transaction.propertyId);
                      const isIncome = transaction.type === 'rent' || (transaction.type === 'sale' && transaction.amount > 0);
                      
                      return (
                        <motion.div
                          key={transaction.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className={`p-2 rounded-lg ${
                                transaction.type === 'purchase' ? 'bg-blue-100 text-blue-600' :
                                transaction.type === 'sale' ? 'bg-green-100 text-green-600' :
                                transaction.type === 'rent' ? 'bg-orange-100 text-orange-600' :
                                'bg-purple-100 text-purple-600'
                              }`}>
                                {transaction.type === 'purchase' && <DollarSign className="w-4 h-4" />}
                                {transaction.type === 'sale' && <TrendingUp className="w-4 h-4" />}
                                {transaction.type === 'rent' && <Coins className="w-4 h-4" />}
                                {transaction.type === 'market_trade' && <BarChart3 className="w-4 h-4" />}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{transaction.details}</p>
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                  <Clock className="w-3 h-3" />
                                  <span>{new Date(transaction.timestamp).toLocaleString()}</span>
                                  {property && <span>• {property.name}</span>}
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className={`text-lg font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                                {isIncome ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
                              </p>
                              {transaction.tokenCount && (
                                <p className="text-sm text-gray-600">{formatTokenCount(transaction.tokenCount)} tokens</p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Transactions</h3>
                    <p className="text-gray-600">Your transaction history will appear here as you trade tokens.</p>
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

export default PortfolioTracker;