import React, { useState, useEffect } from 'react';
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
  Activity,
  Moon,
  Sun
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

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
  onNotificationClick,
  showNotifications,
  setShowNotifications
}) => {
  const { theme, toggleTheme } = useTheme();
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

  const [animateCash, setAnimateCash] = useState(false);
  const [animatePortfolio, setAnimatePortfolio] = useState(false);
  const [previousCash, setPreviousCash] = useState(player?.cashBalance || 0);
  const [previousPortfolio, setPreviousPortfolio] = useState(player?.portfolioValue || 0);
  const [cashDelta, setCashDelta] = useState(0);
  const [portfolioDelta, setPortfolioDelta] = useState(0);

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

  return (
    <header className="w-full bg-white dark:bg-gray-800 shadow-lg rounded-xl p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Player info */}
        <div className="flex items-center">
          <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-2 mr-2">
            <Users className="w-4 h-4 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-gray-800 dark:text-white">{player?.name || 'Player'}</h2>
            <p className={`text-xs font-medium ${!canPlay ? 'text-red-600' : 'text-gray-500 dark:text-gray-400'}`}>
              {!canPlay ? `Cooldown: ${cooldownTimeLeft}` : `${turnsRemaining || 30} turns`}
            </p>
          </div>
        </div>

        {/* Cash Balance */}
        <motion.div
          className="flex items-center bg-green-50 dark:bg-green-900 rounded-lg px-3 py-1.5"
          animate={animateCash ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.5 }}
        >
          <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400 mr-1" />
          <div>
            <p className="text-xs text-green-600 dark:text-green-400 font-medium">Cash</p>
            <p className="font-bold text-sm text-gray-800 dark:text-white">
              ${player?.cashBalance?.toLocaleString() || '0'}
            </p>
          </div>
        </motion.div>

        {/* Portfolio Value */}
        <motion.div
          className="flex items-center bg-blue-50 dark:bg-blue-900 rounded-lg px-3 py-1.5"
          animate={animatePortfolio ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.5 }}
        >
          {portfolioTrend === 'up' ? (
            <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400 mr-1" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400 mr-1" />
          )}
          <div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Portfolio</p>
            <p className="font-bold text-sm text-gray-800 dark:text-white">
              ${player?.portfolioValue?.toLocaleString() || '0'}
            </p>
          </div>
        </motion.div>

        {/* Dark Mode Toggle */}
        <button
          className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 p-2 rounded-full transition-colors"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          ) : (
            <Sun className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          )}
        </button>

        {/* Notification Button */}
        <button
          className="relative bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 p-2 rounded-full transition-colors"
          onClick={() => {
            setShowNotifications(!showNotifications);
            if (!showNotifications && onNotificationClick) {
              onNotificationClick();
            }
          }}
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {unreadNotifications > 9 ? '9+' : unreadNotifications}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

export default GameHeader;