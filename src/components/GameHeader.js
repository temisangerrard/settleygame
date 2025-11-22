import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Bell,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  BarChart3,
  Coins,
  Award,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Activity
} from 'lucide-react';

/**
 * Enhanced GameHeader Component
 * 
 * A comprehensive header for the game board that displays:
 * - Prominent cash balance with real-time updates and animations
 * - Portfolio value display with trend indicators
 * - Secondary market transaction notifications in header area
 * - Referral counter with progress visualization
 * - Mobile-responsive design with appropriate font sizes and spacing
 * - Settings access button
 * - Notification center
 */
const GameHeader = ({
  player,
  gameState,
  turnsRemaining,
  sessionCooldown,
  canPlay,
  onSettingsClick,
  onNotificationClick
}) => {
  const [cooldownTimeLeft, setCooldownTimeLeft] = useState('');

  // Update cooldown timer
  useEffect(() => {
    if (sessionCooldown && !canPlay) {
      const updateTimer = () => {
        const now = Date.now();
        const timeLeft = sessionCooldown - now;

        if (timeLeft <= 0) {
          setCooldownTimeLeft('');
        } else {
          const minutes = Math.floor(timeLeft / 60000);
          const seconds = Math.floor((timeLeft % 60000) / 1000);
          setCooldownTimeLeft(`${minutes}m ${seconds}s`);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionCooldown, canPlay]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [animateCash, setAnimateCash] = useState(false);
  const [animatePortfolio, setAnimatePortfolio] = useState(false);
  const [previousCash, setPreviousCash] = useState(player?.cashBalance || 0);
  const [previousPortfolio, setPreviousPortfolio] = useState(player?.portfolioValue || 0);
  const [cashDelta, setCashDelta] = useState(0);
  const [portfolioDelta, setPortfolioDelta] = useState(0);
  const notificationRef = useRef(null);
  
  // Calculate portfolio trend (up or down)
  const portfolioTrend = player?.portfolioValue >= previousPortfolio ? 'up' : 'down';
  const portfolioChangePercent = previousPortfolio > 0 
    ? ((player?.portfolioValue - previousPortfolio) / previousPortfolio * 100).toFixed(1)
    : 0;
  
  // Calculate total net worth
  const totalNetWorth = (player?.cashBalance || 0) + (player?.portfolioValue || 0);
  
  // Get recent transactions (last 5)
  const recentTransactions = player?.transactionHistory 
    ? player.transactionHistory.slice(0, 5)
    : [];
  
  // Count unread notifications
  const unreadNotifications = gameState?.gameEvents 
    ? gameState.gameEvents.filter(event => !event.read).length 
    : 0;
  
  // Referral count and progress (placeholder - implement actual logic)
  const referralCount = player?.referrals?.length || 0;
  const referralGoal = 10; // Example goal
  const referralProgress = Math.min((referralCount / referralGoal) * 100, 100);
  const referralTier = referralCount >= 10 ? 'Gold' : referralCount >= 5 ? 'Silver' : 'Bronze';
  const referralReward = referralCount * 100; // $100 per referral
  
  // Handle click outside notifications panel
  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notificationRef]);
  
  // Animate when values change
  useEffect(() => {
    if (player?.cashBalance !== previousCash) {
      const delta = player?.cashBalance - previousCash;
      setCashDelta(delta);
      setAnimateCash(true);
      setTimeout(() => setAnimateCash(false), 2000);
      setPreviousCash(player?.cashBalance || 0);
    }
    
    if (player?.portfolioValue !== previousPortfolio) {
      const delta = player?.portfolioValue - previousPortfolio;
      setPortfolioDelta(delta);
      setAnimatePortfolio(true);
      setTimeout(() => setAnimatePortfolio(false), 2000);
      setPreviousPortfolio(player?.portfolioValue || 0);
    }
  }, [player?.cashBalance, player?.portfolioValue, previousCash, previousPortfolio]);
  
  // Toggle notifications panel
  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && onNotificationClick) {
      onNotificationClick();
    }
  };

  return (
    <header className="w-full bg-white shadow-md rounded-lg p-3 md:p-4 mb-4">
      <div className="flex flex-col sm:flex-row items-center justify-between">
        {/* Left section - Player info and balances */}
        <div className="flex flex-col sm:flex-row items-center mb-3 sm:mb-0 w-full sm:w-auto">
          <div className="flex items-center mb-2 sm:mb-0 sm:mr-6">
            <div className="bg-blue-100 rounded-full p-2 mr-3">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800">{player?.name || 'Player'}</h2>
              <p className={`text-xs font-medium ${!canPlay ? 'text-red-600' : 'text-gray-500'}`}>
                {!canPlay
                  ? `Cooldown: ${cooldownTimeLeft}`
                  : `${turnsRemaining || 30} turns left`
                }
              </p>
            </div>
          </div>
          
          {/* Cash Balance */}
          <motion.div 
            className="flex items-center bg-green-50 rounded-lg px-3 py-2 mr-0 sm:mr-4 mb-2 sm:mb-0 w-full sm:w-auto"
            animate={animateCash ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5 }}
          >
            <DollarSign className="w-5 h-5 text-green-600 mr-1" />
            <div>
              <p className="text-xs text-green-600 font-medium">Cash</p>
              <p className="font-bold text-gray-800">
                ${player?.cashBalance?.toLocaleString() || '0'}
              </p>
            </div>
          </motion.div>
          
          {/* Portfolio Value */}
          <motion.div 
            className="flex items-center bg-purple-50 rounded-lg px-3 py-2 w-full sm:w-auto"
            animate={animatePortfolio ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5 }}
          >
            {portfolioTrend === 'up' ? (
              <TrendingUp className="w-5 h-5 text-green-600 mr-1" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-600 mr-1" />
            )}
            <div>
              <p className="text-xs text-purple-600 font-medium">Portfolio</p>
              <p className="font-bold text-gray-800">
                ${player?.portfolioValue?.toLocaleString() || '0'}
              </p>
            </div>
          </motion.div>
        </div>
        
        {/* Right section - Notifications, referrals, settings */}
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-center sm:justify-end">
          {/* Referral Counter */}
          <div className="hidden md:flex items-center bg-blue-50 rounded-lg px-3 py-2">
            <div className="mr-2">
              <p className="text-xs text-blue-600 font-medium">Referrals</p>
              <p className="font-bold text-gray-800">{referralCount}/{referralGoal}</p>
            </div>
            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 rounded-full" 
                style={{ width: `${referralProgress}%` }}
              ></div>
            </div>
          </div>
          
          {/* Notification Button */}
          <button 
            className="relative bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"
            onClick={toggleNotifications}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </button>
          
          {/* Settings Button */}
          <button 
            className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"
            onClick={onSettingsClick}
            aria-label="Settings"
          >
            <Settings className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
      
      {/* Secondary Market Transactions Feed */}
      {recentTransactions.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center mb-2">
            <BarChart3 className="w-4 h-4 text-gray-500 mr-1" />
            <h3 className="text-xs font-medium text-gray-500">Recent Transactions</h3>
          </div>
          <div className="flex overflow-x-auto space-x-2 pb-1">
            {recentTransactions.map((transaction, index) => (
              <div 
                key={transaction.id || index}
                className="flex-shrink-0 bg-gray-50 rounded-md px-2 py-1 border border-gray-200"
              >
                <div className="flex items-center">
                  {transaction.type === 'purchase' && <DollarSign className="w-3 h-3 text-green-600 mr-1" />}
                  {transaction.type === 'sale' && <TrendingUp className="w-3 h-3 text-blue-600 mr-1" />}
                  {transaction.type === 'rent' && <Coins className="w-3 h-3 text-yellow-600 mr-1" />}
                  <span className="text-xs font-medium">
                    ${Math.abs(transaction.amount).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-gray-500 truncate max-w-[100px]">
                  {transaction.details?.split(' ').slice(0, 2).join(' ') || transaction.type}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Notifications Panel */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div 
            className="absolute right-4 top-20 bg-white rounded-lg shadow-xl border border-gray-200 w-80 z-50 max-h-96 overflow-y-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-3 border-b border-gray-200">
              <h3 className="font-bold text-gray-800">Notifications</h3>
            </div>
            <div className="p-2">
              {gameState?.gameEvents && gameState.gameEvents.length > 0 ? (
                gameState.gameEvents.map((event, index) => (
                  <div 
                    key={event.id || index}
                    className={`p-2 mb-1 rounded-md ${event.read ? 'bg-gray-50' : 'bg-blue-50'}`}
                  >
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-gray-600">{event.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 p-2">No notifications</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default GameHeader;