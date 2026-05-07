import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  User,
  Settings,
  ArrowLeftCircle,
  LogOut,
  LayoutDashboard,
  Building2,
  DollarSign,
  HelpCircle,
  Circle,
} from "lucide-react";
import {
  FaHome,
  FaDice,
  FaMoneyBillWave,
  FaExclamationTriangle,
  FaDollarSign,
  FaBuilding,
  FaWarehouse,
} from "react-icons/fa";
import Dice from "./Dice";
import UserProfile from "./Profile";
import Dashboard from "./Dashboard";
import { boardSpaces, getCoordinates } from "./boardSpaces";
import InGameNotification from "./InGameNotification";
import Leaderboard from "./Leaderboard";
import "./GameBoard.css";
import { useNavigate } from "react-router-dom";
import EventCard from "./EventCard";
import TokenizationModal from "./TokenizationModal";
import SecondaryMarketPanel from "./SecondaryMarketPanel";
import GameHeader from "./GameHeader";

import useMediaQuery from "../hooks/useMediaQuery";
import { eventCards } from '../data/eventCards';
import { TokenizationEngine } from '../engines/TokenizationEngine.js';
import GameMechanics, {
  resetRollsIfNewDay,
  getRemainingRolls,
  isActivated,
  sharePrice,
  settleRentOnLanding,
} from '../engines/GameMechanics.js';
import {
  startPriceUpdates,
  updatePropertiesWithCryptoPrices
} from '../services/coinbasePriceService';
import { calculatePortfolioValue, calculateOracleTokenPrice } from '../utils/tokenization.js';

export default function GameBoard() {
  const [players, setPlayers] = useState([
    {
      id: 1,
      name: "Player 1",
      position: 1,
      cashBalance: 10000,
      debtBalance: 0,
      ownedAssets: {},
      // Enhanced tokenization fields
      tokenHoldings: {}, // propertyId -> tokenCount
      portfolioValue: 0,
      totalRentIncome: 0,
      transactionHistory: [],
      // New game mechanics fields
      rollsToday: 0,
      lastRollDate: new Date().toISOString().split('T')[0],
      bankrupted: false,
    },
    // Add more players as needed
  ]);
  const [properties, setProperties] = useState(boardSpaces.filter(space => space.type === 'property'));
  const [gameState, setGameState] = useState({
    marketListings: [],
    cryptoPrices: {},
    gameEvents: [],
    educationalProgress: {},
    volatilitySettings: {
      updateInterval: 30000,
      maxVolatility: 0.1,
      enabled: true
    }
  });
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState(1);
  const [diceRolling, setDiceRolling] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showTokenizationModal, setShowTokenizationModal] = useState(false);
  const [showSecondaryMarket, setShowSecondaryMarket] = useState(false);
  const [showOutcome, setShowOutcome] = useState(false);
  const [currentOutcome, setCurrentOutcome] = useState(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);

  const [currentPage, setCurrentPage] = useState("game");
  const [showEventCard, setShowEventCard] = useState(false);
  const [currentCardType, setCurrentCardType] = useState(null);
  const [turnsRemaining, setTurnsRemaining] = useState(30); // 30 turns per session
  const [sessionCooldown, setSessionCooldown] = useState(null); // Timestamp when cooldown ends
  const [canPlay, setCanPlay] = useState(true);
  const [salaryCollected, setSalaryCollected] = useState(false); // Track if salary was collected this session
  const navigate = useNavigate();

  const isLgScreenLowerBound = useMediaQuery("(min-width: 1024px)");

  // Initialize TokenizationEngine
  const [tokenizationEngine, setTokenizationEngine] = useState(null);

  // Persistence functions for localStorage
  const saveGameState = () => {
    try {
      const gameData = {
        players,
        properties,
        gameState,
        currentPlayerIndex,
        timestamp: Date.now()
      };
      localStorage.setItem('settley_tokenization_game', JSON.stringify(gameData));
    } catch (error) {
      console.error('Failed to save game state:', error);
    }
  };

  const loadGameState = () => {
    try {
      const savedData = localStorage.getItem('settley_tokenization_game');
      if (savedData) {
        const gameData = JSON.parse(savedData);
        setPlayers(gameData.players || players);
        setProperties(gameData.properties || properties);
        setGameState(gameData.gameState || gameState);
        setCurrentPlayerIndex(gameData.currentPlayerIndex || 0);
        return true;
      }
    } catch (error) {
      console.error('Failed to load game state:', error);
    }
    return false;
  };

  const resetGameState = () => {
    localStorage.removeItem('settley_tokenization_game');
    // Reset to initial state
    const today = new Date().toISOString().split('T')[0];
    setPlayers([
      {
        id: 1,
        name: "Player 1",
        position: 1,
        cashBalance: 10000,
        debtBalance: 0,
        ownedAssets: {},
        tokenHoldings: {},
        portfolioValue: 0,
        totalRentIncome: 0,
        transactionHistory: [],
        rollsToday: 0,
        lastRollDate: today,
        bankrupted: false,
      }
    ]);
    setProperties(boardSpaces.filter(space => space.type === 'property'));
    setGameState({
      marketListings: [],
      cryptoPrices: {},
      gameEvents: [],
      educationalProgress: {},
      volatilitySettings: {
        updateInterval: 30000,
        maxVolatility: 0.1,
        enabled: true
      }
    });
    setCurrentPlayerIndex(0);
  };

  // Board size must stay consistent for coordinate calculations
  const boardSize = isLgScreenLowerBound ? 960 : 720;

  // Initialize TokenizationEngine when players and properties are loaded
  useEffect(() => {
    if (players.length > 0 && properties.length > 0) {
      const engine = new TokenizationEngine(properties, players);
      setTokenizationEngine(engine);
    }
  }, [players, properties]);

  // Load game state on component mount
  useEffect(() => {
    loadGameState();
  }, []);

  // Auto-save game state when players or properties change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveGameState();
    }, 1000); // Debounce saves by 1 second

    return () => clearTimeout(timeoutId);
  }, [players, properties, gameState, currentPlayerIndex]);

  // Start real-time crypto price updates from Coinbase
  useEffect(() => {
    let priceUpdateInterval;
    let baselinePrices = {}; // Set once on first fetch, never updated

    const handlePriceUpdate = (newPrices) => {
      console.log('🔄 Updating property values with new crypto prices...');

      // Set baseline prices on first fetch (only once)
      if (Object.keys(baselinePrices).length === 0) {
        baselinePrices = { ...newPrices };
        console.log('📍 Baseline crypto prices set:', baselinePrices);
      }

      // Update properties with new crypto prices (using baseline for calculations)
      const updatedProperties = updatePropertiesWithCryptoPrices(
        properties,
        newPrices,
        baselinePrices
      );

      setProperties(updatedProperties);

      // Update game state with latest crypto prices
      setGameState(prev => ({
        ...prev,
        cryptoPrices: newPrices,
        lastPriceUpdate: Date.now()
      }));
    };

    // Start price updates (every 60 seconds)
    priceUpdateInterval = startPriceUpdates(handlePriceUpdate, 60000);

    // Cleanup on unmount
    return () => {
      if (priceUpdateInterval) {
        clearInterval(priceUpdateInterval);
        console.log('🛑 Stopped crypto price updates');
      }
    };
  }, []); // Only run once on mount

  const rollDice = () => {
    if (diceRolling || !canPlay) return;

    // Reset rolls if new day and check daily limit
    const currentPlayer = resetRollsIfNewDay(players[currentPlayerIndex]);

    if (currentPlayer.rollsToday >= GameMechanics.CONSTANTS.DAILY_ROLLS) {
      alert(`No rolls left for today! You have ${GameMechanics.CONSTANTS.DAILY_ROLLS} rolls per day.`);
      return;
    }

    // Auto-close event card when rolling dice to keep the flow fun
    if (showEventCard) {
      setShowEventCard(false);
    }

    setDiceRolling(true);
    const newDiceValue = Math.floor(Math.random() * 6) + 1;

    setTimeout(() => {
      setDiceValue(newDiceValue);
      setDiceRolling(false);
      movePlayer(newDiceValue);

      // Update player's roll count for the day
      const updatedPlayers = [...players];
      updatedPlayers[currentPlayerIndex] = {
        ...currentPlayer,
        rollsToday: currentPlayer.rollsToday + 1,
      };
      setPlayers(updatedPlayers);

      // Legacy turn tracking (kept for session-based cooldown)
      const newTurnsRemaining = turnsRemaining - 1;
      setTurnsRemaining(newTurnsRemaining);

      // If no turns left, start cooldown (1 hour)
      if (newTurnsRemaining <= 0) {
        const cooldownEnd = Date.now() + (60 * 60 * 1000);
        setSessionCooldown(cooldownEnd);
        setCanPlay(false);
        saveGameState();
      }

      // Advance to next player after seeing space effect
      setTimeout(() => {
        const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
        setCurrentPlayerIndex(nextPlayerIndex);
      }, 2000);
    }, 1000);
  };

  // Check cooldown timer
  useEffect(() => {
    if (sessionCooldown && Date.now() < sessionCooldown) {
      setCanPlay(false);
      const interval = setInterval(() => {
        if (Date.now() >= sessionCooldown) {
          // Cooldown finished, reset session
          setTurnsRemaining(30);
          setSessionCooldown(null);
          setCanPlay(true);
          setSalaryCollected(false); // Reset salary collection for new session
          clearInterval(interval);
          saveGameState();
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionCooldown]);

  // Handle click outside notifications to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (showNotifications && !event.target.closest('.notification-panel') && !event.target.closest('button[aria-label="Notifications"]')) {
        setShowNotifications(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showNotifications]);

  const movePlayer = (steps) => {
    const updatedPlayers = [...players];
    const currentPlayer = updatedPlayers[currentPlayerIndex];
    currentPlayer.position =
      (currentPlayer.position + steps) % boardSpaces.length;
    setPlayers(updatedPlayers);

    const landedSpace = boardSpaces.find(
      (space) => space.id === currentPlayer.position,
    );
    if (landedSpace) {
      handleSpaceEffect(landedSpace);
    } else {
      console.error(`No space found for position: ${currentPlayer.position}`);
    }
  };

  const calculateRent = (property) => {
    // Time scale: 30 turns = 1 month (matches session length)
    // Monthly rent: 0.5% of property value (6% annual yield)
    // Daily rent: monthly rent / 30
    const TURNS_PER_MONTH = 30;
    const monthlyRent = property.currentValue * 0.005; // 0.5%
    const dailyRent = monthlyRent / TURNS_PER_MONTH;
    return Math.floor(dailyRent);
  };

  // Updated rent distribution using TokenizationEngine
  const distributeRent = (property, rentAmount, payingPlayerId) => {
    if (!tokenizationEngine) {
      console.error('TokenizationEngine not initialized');
      return;
    }

    try {
      // Use TokenizationEngine to distribute rent
      const transactions = tokenizationEngine.distributeRent(property.id.toString(), rentAmount);

      // Update local state with the changes from the engine
      const updatedPlayers = tokenizationEngine.getAllPlayers();
      setPlayers(updatedPlayers);

      // Deduct rent from the paying player if specified
      if (payingPlayerId) {
        const payingPlayerIndex = updatedPlayers.findIndex(p => p.id.toString() === payingPlayerId.toString());
        if (payingPlayerIndex !== -1) {
          const updatedPayingPlayers = [...updatedPlayers];
          updatedPayingPlayers[payingPlayerIndex].cashBalance -= rentAmount;

          // Add rent payment transaction to paying player's history
          const paymentTransaction = {
            id: `rent_payment_${Date.now()}_${payingPlayerId}`,
            type: 'rent',
            playerId: payingPlayerId.toString(),
            propertyId: property.id.toString(),
            amount: -rentAmount,
            timestamp: Date.now(),
            details: `Paid ${rentAmount.toLocaleString()} rent for ${property.name}`
          };
          updatedPayingPlayers[payingPlayerIndex].transactionHistory.push(paymentTransaction);

          setPlayers(updatedPayingPlayers);
          tokenizationEngine.updatePlayer(updatedPayingPlayers[payingPlayerIndex]);
        }
      }

      saveGameState();

      // Return transaction details for potential notifications
      return transactions;
    } catch (error) {
      console.error('Error distributing rent:', error);
      return {};
    }
  };

  // Tokenization-specific state update functions
  const calculateOracleTokenPrice = (property) => {
    return property.currentValue / property.totalTokens;
  };

  const calculatePortfolioValue = (player) => {
    let totalValue = 0;
    Object.entries(player.tokenHoldings).forEach(([propertyId, tokenCount]) => {
      const property = properties.find(p => p.id.toString() === propertyId);
      if (property) {
        const tokenPrice = calculateOracleTokenPrice(property);
        totalValue += tokenCount * tokenPrice;
      }
    });
    return totalValue;
  };

  const updatePlayerPortfolioValues = () => {
    const updatedPlayers = players.map(player => ({
      ...player,
      portfolioValue: calculatePortfolioValue(player)
    }));
    setPlayers(updatedPlayers);
  };

  const purchaseTokens = (playerId, propertyId, tokenCount) => {
    const property = properties.find(p => p.id.toString() === propertyId);
    const player = players.find(p => p.id.toString() === playerId);

    if (!property || !player) return { success: false, message: 'Property or player not found' };

    const oraclePrice = calculateOracleTokenPrice(property);
    const totalCost = tokenCount * oraclePrice;

    // Validation
    if (player.cashBalance < totalCost) {
      return { success: false, message: 'Insufficient funds' };
    }

    if (property.availableTokens < tokenCount) {
      return { success: false, message: 'Not enough tokens available' };
    }

    // Update player state
    const updatedPlayers = [...players];
    const playerIndex = updatedPlayers.findIndex(p => p.id.toString() === playerId);
    updatedPlayers[playerIndex].cashBalance -= totalCost;
    // Ensure propertyId is always stored as a string for consistency
    const propertyKey = propertyId.toString();
    updatedPlayers[playerIndex].tokenHoldings[propertyKey] =
      (updatedPlayers[playerIndex].tokenHoldings[propertyKey] || 0) + tokenCount;

    // Create transaction record
    const transaction = {
      id: `purchase_${Date.now()}_${playerId}`,
      type: 'purchase',
      playerId: playerId,
      propertyId: propertyId,
      tokenCount: tokenCount,
      amount: totalCost,
      timestamp: Date.now(),
      details: `Purchased ${tokenCount} tokens of ${property.name} at $${oraclePrice.toFixed(2)} each`
    };
    updatedPlayers[playerIndex].transactionHistory.push(transaction);

    // Update property state
    const updatedProperties = [...properties];
    const propertyIndex = updatedProperties.findIndex(p => p.id.toString() === propertyId);
    updatedProperties[propertyIndex].availableTokens -= tokenCount;
    // Ensure playerId is always stored as a string for consistency
    const playerKey = playerId.toString();
    updatedProperties[propertyIndex].ownedBy[playerKey] =
      (updatedProperties[propertyIndex].ownedBy[playerKey] || 0) + tokenCount;
    updatedProperties[propertyIndex].lastUpdated = Date.now();

    // Update states
    setPlayers(updatedPlayers);
    setProperties(updatedProperties);

    // Update portfolio values
    setTimeout(() => updatePlayerPortfolioValues(), 0);

    // Save to localStorage
    saveGameState();

    return {
      success: true,
      message: `Successfully purchased ${tokenCount} tokens`,
      transaction,
      updatedPlayer: updatedPlayers[playerIndex],
      updatedProperty: updatedProperties[propertyIndex]
    };
  };

  const updatePropertyValues = (cryptoPrices) => {
    const updatedProperties = properties.map(property => {
      const cryptoPrice = cryptoPrices[property.cryptoMapping];
      if (cryptoPrice) {
        // Simple volatility calculation based on crypto price changes
        const priceChange = (cryptoPrice - (gameState.cryptoPrices[property.cryptoMapping] || cryptoPrice)) / cryptoPrice;
        const adjustedChange = priceChange * property.volatilityMultiplier;
        const newValue = Math.max(property.baseValue * (1 + adjustedChange), property.baseValue * 0.5); // Minimum 50% of base value

        return {
          ...property,
          currentValue: Math.floor(newValue),
          lastUpdated: Date.now()
        };
      }
      return property;
    });

    setProperties(updatedProperties);

    // Update crypto prices in game state
    setGameState(prev => ({
      ...prev,
      cryptoPrices: { ...prev.cryptoPrices, ...cryptoPrices }
    }));

    // Update portfolio values after property value changes
    setTimeout(() => updatePlayerPortfolioValues(), 0);

    saveGameState();
  };

  const handleSpaceEffect = (space) => {
    console.log("Space effect triggered:", space);

    const updatedPlayers = [...players];
    const currentPlayer = updatedPlayers[currentPlayerIndex];
    let cardToShow;

    switch (space.type) {
      case 'property':
        const property = properties.find(p => p.id === space.id);
        // Use existing calculateRent - already properly scaled
        const rentAmount = calculateRent(property);

        if (property && property.ownedBy && Object.keys(property.ownedBy).length > 0) {
          // Property has token holders - pay rent to them
          const playerOwnedTokens = property.ownedBy[currentPlayer.id.toString()] || property.ownedBy[currentPlayer.id] || 0;
          const totalOwnedTokens = Object.values(property.ownedBy).reduce((sum, tokens) => sum + tokens, 0);
          const ownershipPercentage = totalOwnedTokens > 0 ? (playerOwnedTokens / totalOwnedTokens) * 100 : 0;

          // Distribute rent to token holders
          const rentTransactions = distributeRent(property, rentAmount, currentPlayer.id);
          const playerRentShare = Math.floor((playerOwnedTokens / totalOwnedTokens) * rentAmount) || 0;
          const netRentPaid = rentAmount - playerRentShare;

          // AUTOMATICALLY deduct rent from current player's balance
          updatedPlayers[currentPlayerIndex].cashBalance -= rentAmount;
          setPlayers(updatedPlayers);
          saveGameState();

          cardToShow = {
            type: "rent",
            title: `Rent: ${space.name}`,
            value: playerOwnedTokens > 0
              ? `-$${netRentPaid} (net)`
              : `-$${rentAmount}`,
            color: space.color,
            action: playerOwnedTokens > 0 ? "Rent Paid (Partial Owner)" : "Rent Paid to Owners",
            details: [
              { label: "Rent Amount", value: `$${rentAmount}` },
              ...(playerOwnedTokens > 0 ? [
                { label: "Your Ownership", value: `${ownershipPercentage.toFixed(2)}%` },
                { label: "Your Share Back", value: `+$${playerRentShare}` },
                { label: "Net Cost", value: `$${netRentPaid}` }
              ] : []),
              { label: "Recipients", value: Object.keys(rentTransactions || {}).length.toString() }
            ]
          };
        } else {
          // Property has NO token holders - STILL CHARGE RENT TO THE HOUSE
          // Player pays rent to "the house" but property is available to purchase
          updatedPlayers[currentPlayerIndex].cashBalance -= rentAmount;
          setPlayers(updatedPlayers);
          saveGameState();

          cardToShow = {
            type: "property",
            title: space.name,
            value: `-$${rentAmount}`,
            color: space.color,
            action: "Rent Paid to House (Available to Buy)",
            details: [
              { label: "Rent to House", value: `$${rentAmount}` },
              { label: "Property Unowned", value: "Buy tokens to earn rent!" },
              { label: "Available Tokens", value: (property?.availableTokens || 10000).toLocaleString() }
            ]
          };
        }
        break;

      case 'tax':
        // AUTOMATICALLY deduct tax (2024 realistic: $300-$500)
        const baseTax = space.taxAmount || 100;
        const taxAmount = Math.floor(baseTax / 400); // Scale appropriately
        const finalTax = Math.max(300, Math.min(taxAmount, 500)); // Keep between $300-$500

        updatedPlayers[currentPlayerIndex].cashBalance -= finalTax;
        setPlayers(updatedPlayers);
        saveGameState();

        cardToShow = {
          type: "tax",
          title: space.name,
          value: `-$${finalTax}`,
          color: space.color,
          action: "Tax Paid",
          details: [
            { label: "Tax Amount", value: `$${finalTax}` },
            { label: "Remaining Balance", value: `$${updatedPlayers[currentPlayerIndex].cashBalance}` }
          ]
        };
        break;

      case 'chance':
        // Random chance card effect (2024 realistic prices)
        const chanceEffects = [
          { title: "Stock Sale Profit", amount: 500, icon: "📈", weight: 2 },
          { title: "Parking Fine", amount: -75, icon: "🚗", weight: 3 },
          { title: "Dividend Payment", amount: 300, icon: "💵", weight: 2 },
          { title: "Minor Market Loss", amount: -150, icon: "📉", weight: 3 },
          { title: "Property Appreciation", amount: 1000, icon: "🏘️", weight: 1 },
          { title: "Speeding Ticket", amount: -200, icon: "🚓", weight: 3 },
          { title: "Investment Gain", amount: 800, icon: "💰", weight: 1 },
          { title: "Car Repairs", amount: -600, icon: "🔧", weight: 2 },
          { title: "Market Crash Loss", amount: -2000, icon: "💸", weight: 1 }
        ];

        // Weighted random selection (more common to get smaller amounts)
        const totalWeight = chanceEffects.reduce((sum, e) => sum + e.weight, 0);
        let random = Math.random() * totalWeight;
        let randomChance = chanceEffects[0];
        for (const effect of chanceEffects) {
          random -= effect.weight;
          if (random <= 0) {
            randomChance = effect;
            break;
          }
        }

        updatedPlayers[currentPlayerIndex].cashBalance += randomChance.amount;
        setPlayers(updatedPlayers);
        saveGameState();

        cardToShow = {
          type: "chance",
          title: randomChance.title,
          value: `${randomChance.amount >= 0 ? '+' : ''}$${Math.abs(randomChance.amount)}`,
          color: space.color,
          action: randomChance.amount >= 0 ? "Good Fortune!" : "Bad Luck!",
          details: [
            { label: "Effect", value: randomChance.icon + " " + randomChance.title },
            { label: "Amount", value: `${randomChance.amount >= 0 ? '+' : ''}$${Math.abs(randomChance.amount)}` },
            { label: "New Balance", value: `$${updatedPlayers[currentPlayerIndex].cashBalance}` }
          ]
        };
        break;

      case 'community':
        // Random community card effect (2024 realistic prices)
        const communityEffects = [
          { title: "Bank Error in Your Favor", amount: 500, icon: "🏦", weight: 1 },
          { title: "Doctor's Fee", amount: -250, icon: "🏥", weight: 3 },
          { title: "Income Tax Refund", amount: 1200, icon: "💰", weight: 2 },
          { title: "School Fees", amount: -800, icon: "🎓", weight: 3 },
          { title: "From Sale of Stock", amount: 600, icon: "📊", weight: 2 },
          { title: "Holiday Fund Matures", amount: 1500, icon: "🎁", weight: 1 },
          { title: "Inheritance", amount: 15000, icon: "👴", weight: 1 },
          { title: "Medical Emergency", amount: -5000, icon: "🚑", weight: 1 },
          { title: "Street Repairs Assessment", amount: -350, icon: "🔨", weight: 2 },
          { title: "Contest Prize", amount: 400, icon: "🏆", weight: 2 },
          { title: "Consultant's Fee", amount: 750, icon: "💼", weight: 2 },
          { title: "Legal Settlement", amount: 8000, icon: "⚖️", weight: 1 }
        ];

        // Weighted random selection
        const totalCommunityWeight = communityEffects.reduce((sum, e) => sum + e.weight, 0);
        let randomComm = Math.random() * totalCommunityWeight;
        let randomCommunity = communityEffects[0];
        for (const effect of communityEffects) {
          randomComm -= effect.weight;
          if (randomComm <= 0) {
            randomCommunity = effect;
            break;
          }
        }

        updatedPlayers[currentPlayerIndex].cashBalance += randomCommunity.amount;
        setPlayers(updatedPlayers);
        saveGameState();

        cardToShow = {
          type: "community",
          title: randomCommunity.title,
          value: `${randomCommunity.amount >= 0 ? '+' : ''}$${Math.abs(randomCommunity.amount)}`,
          color: space.color,
          action: randomCommunity.amount >= 0 ? "Lucky You!" : "Tough Break!",
          details: [
            { label: "Event", value: randomCommunity.icon + " " + randomCommunity.title },
            { label: "Amount", value: `${randomCommunity.amount >= 0 ? '+' : ''}$${Math.abs(randomCommunity.amount)}` },
            { label: "New Balance", value: `$${updatedPlayers[currentPlayerIndex].cashBalance}` }
          ]
        };
        break;

      case 'start':
        // Collect salary when passing/landing on start (once per session only)
        const salary = 2000;

        if (!salaryCollected) {
          // First time passing GO this session - collect salary
          updatedPlayers[currentPlayerIndex].cashBalance += salary;
          setPlayers(updatedPlayers);
          setSalaryCollected(true);
          saveGameState();

          cardToShow = {
            type: "start",
            title: "Passed GO!",
            value: `+$${salary}`,
            color: "bg-green-200",
            action: "Monthly Salary Collected",
            details: [
              { label: "Monthly Salary", value: `$${salary}` },
              { label: "New Balance", value: `$${updatedPlayers[currentPlayerIndex].cashBalance}` }
            ]
          };
        } else {
          // Already collected salary this session
          cardToShow = {
            type: "start",
            title: "Passed GO",
            value: "$0",
            color: "bg-gray-200",
            action: "Salary Already Collected",
            details: [
              { label: "Status", value: "Already collected this session" },
              { label: "Reset After", value: "Session cooldown ends" },
              { label: "Current Balance", value: `$${updatedPlayers[currentPlayerIndex].cashBalance}` }
            ]
          };
        }
        break;
    }

    // Show event card for all effects
    if (cardToShow) {
      setShowEventCard(true);
      setCurrentCardType(cardToShow);
    }
  };

  // Auto-dismiss event card after 5 seconds (except for property cards)
  useEffect(() => {
    if (showEventCard && currentCardType && currentCardType.type !== 'property') {
      const timer = setTimeout(() => {
        setShowEventCard(false);
      }, 5000); // 5 seconds

      return () => clearTimeout(timer);
    }
  }, [showEventCard, currentCardType]);

  const buyProperty = () => {
    if (!selectedProperty) return;
    const updatedPlayers = [...players];
    const currentPlayer = updatedPlayers[currentPlayerIndex];

    const maxAffordableUnits = Math.floor(
      currentPlayer.cashBalance / selectedProperty.unitCost,
    );
    const unitsToBuy = Math.min(
      maxAffordableUnits,
      selectedProperty.unitsAvailable,
    );

    if (unitsToBuy > 0) {
      const totalCost = unitsToBuy * selectedProperty.unitCost;
      currentPlayer.cashBalance -= totalCost;
      currentPlayer.ownedAssets[selectedProperty.id] = currentPlayer
        .ownedAssets[selectedProperty.id]
        ? currentPlayer.ownedAssets[selectedProperty.id] + unitsToBuy
        : unitsToBuy;

      if (!selectedProperty.ownedBy) {
        selectedProperty.ownedBy = {};
      }
      const playerKey = currentPlayer.id.toString();
      selectedProperty.ownedBy[playerKey] = selectedProperty.ownedBy[playerKey]
        ? selectedProperty.ownedBy[playerKey] + unitsToBuy
        : unitsToBuy;

      selectedProperty.unitsAvailable -= unitsToBuy;

      setPlayers(updatedPlayers);
      // Update this to use the new notification system in Dashboard
      setSelectedProperty(null);
      saveGameState();
    } else {
      alert("Not enough cash to buy any units!");
    }
  };

  // Handle board space clicks (different from landing on them via dice)
  const handleBoardSpaceClick = (space) => {
    console.log("Board space clicked:", space);
    
    switch (space.type) {
      case 'property':
        // Properties should open TokenizationModal directly when clicked
        handlePropertyClick(space);
        break;
      case 'tax':
        // Tax spaces can be clicked to show tax info
        handleSpaceEffect(space);
        break;
      case 'chance':
      case 'community':
        // Chance/Community cards should only trigger when landed on via dice, not when clicked
        console.log(`Clicked on ${space.type}: ${space.name} - Cards only trigger when landed on via dice roll`);
        break;
      case 'start':
      case 'jail':
        // Informational spaces - could show info or do nothing
        console.log(`Clicked on ${space.type}: ${space.name}`);
        break;
      default:
        console.log(`Unknown space type: ${space.type}`);
    }
  };

  // Enhanced property handling for tokenization
  const handlePropertyClick = (property) => {
    console.log("Property clicked:", property.name, "ID:", property.id);
    
    // Clear any existing event cards first
    setShowEventCard(false);
    setCurrentCardType(null);
    
    // Open TokenizationModal
    setSelectedProperty(property);
    setShowTokenizationModal(true);
  };

  const handleTokenizationModalClose = () => {
    setShowTokenizationModal(false);
    setSelectedProperty(null);
  };

  const handleTokenPurchase = (playerId, propertyId, tokenCount) => {
    const result = purchaseTokens(playerId, propertyId, tokenCount);
    if (result.success) {
      setShowTokenizationModal(false);
      setSelectedProperty(null);
      // Could show success notification here
    } else {
      alert(result.message);
    }
  };

  const handleBuyProperty = (property) => {
    // Use the new tokenization purchase system
    const currentPlayer = players[currentPlayerIndex];
    const oraclePrice = calculateOracleTokenPrice(property);
    const maxTokens = Math.floor(currentPlayer.cashBalance / oraclePrice);
    const tokensToBuy = Math.min(maxTokens, property.availableTokens, 1000); // Buy up to 1000 tokens at once

    if (tokensToBuy > 0) {
      const result = purchaseTokens(currentPlayer.id.toString(), property.id.toString(), tokensToBuy);
      if (result.success) {
        setSelectedProperty(null);
        // Could show success notification here
      } else {
        alert(result.message);
      }
    } else {
      alert("Not enough cash to buy any tokens!");
    }
  };

  // Secondary Market Handlers
  const handleSecondaryMarketOpen = () => {
    setShowSecondaryMarket(true);
  };

  const handleSecondaryMarketClose = () => {
    setShowSecondaryMarket(false);
  };

  const handleTradeComplete = (tradeData) => {
    // Update local state with trade results
    const updatedPlayers = [...players];
    const buyerIndex = updatedPlayers.findIndex(p => p.id.toString() === tradeData.buyer.id.toString());
    const sellerIndex = updatedPlayers.findIndex(p => p.id.toString() === tradeData.seller.id.toString());

    if (buyerIndex !== -1) {
      updatedPlayers[buyerIndex] = tradeData.buyer;
    }
    if (sellerIndex !== -1) {
      updatedPlayers[sellerIndex] = tradeData.seller;
    }

    setPlayers(updatedPlayers);

    // Update property state
    const updatedProperties = [...properties];
    const propertyIndex = updatedProperties.findIndex(p => p.id === tradeData.property.id);
    if (propertyIndex !== -1) {
      updatedProperties[propertyIndex] = tradeData.property;
    }
    setProperties(updatedProperties);

    // Update portfolio values
    setTimeout(() => updatePlayerPortfolioValues(), 0);

    // Save game state
    saveGameState();

    // Show success notification
    console.log('Trade completed:', tradeData.transaction.details);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "game":
        return (
          <>
            <div className="relative w-[720px] h-[960px] lg:w-[960px] lg:h-[720px] origin-top-left scale-[0.48] sm:scale-75 lg:scale-100 mx-auto bg-gradient-to-br from-blue-100 to-purple-200 dark:from-gray-800 dark:to-gray-700 rounded-2xl shadow-2xl overflow-hidden" style={{ marginBottom: '0.5rem' }}>
              {boardSpaces.map((space) => {
                const { left, top } = getCoordinates(space.id, boardSize);
                return (
                  <motion.div
                    key={space.id}
                    className={`absolute w-[120px] h-[120px] ${space.color} dark:bg-gray-700 border border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center property-space rounded-lg cursor-pointer`}
                    style={{ left: `${left}px`, top: `${top}px` }}
                    onClick={() => handleBoardSpaceClick(space)}
                  >
                    <div className="flex flex-col items-center justify-center">
                      {space.icon}
                      {space.type === "property" ? (
                        <button
                          className="mt-1 text-xs text-gray-700 dark:text-white underline focus:outline-none"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePropertyClick(space);
                          }}
                          aria-label={`View details for ${space.name}`}
                        >
                          {space.name}
                        </button>
                      ) : (
                        <span className="text-xs mt-1 text-gray-700 dark:text-white">
                          {space.name || space.type}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {players.map((player, index) => {
                const playerSpace = boardSpaces.find(
                  (space) => space.id === player.position,
                );
                if (!playerSpace) {
                  console.error(
                    `No space found for player position: ${player.position}`,
                  );
                  return null;
                }
                const { left, top } = getCoordinates(playerSpace.id, boardSize);
                return (
                  <motion.div
                    key={player.id}
                    className={`absolute w-14 h-14 bg-${index === 0 ? "blue" : "red"}-500 rounded-full shadow-lg z-10 flex items-center justify-center`}
                    animate={{
                      left: left + 30,
                      top: top + 30,
                    }}
                    transition={{ type: "spring", stiffness: 100, damping: 10 }}
                    aria-label={`${player.name} token`}
                  >
                    <Home className="w-7 h-7 text-white" />
                  </motion.div>
                );
              })}

              {/* Center area with informational cards */}
              {!selectedProperty && (
                <div className="absolute top-1/3 lg:top-[40%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[450px] lg:w-[600px] h-[150px] z-[100]">
                  <div className="grid grid-cols-2 gap-6 w-full h-full">
                    <motion.div
                      className='bg-blue-100 dark:bg-blue-900 text-gray-800 dark:text-white p-6 rounded-lg shadow-xl flex flex-col items-center justify-center cursor-pointer'
                      whileHover={{ scale: 1.05 }}
                    >
                      <FaHome className='text-4xl mb-2' />
                      <h3 className='font-extrabold text-xl mb-2'>Properties</h3>
                      <p className='text-center text-sm'>Buy and collect rent</p>
                    </motion.div>
                    <motion.div
                      className='bg-yellow-100 dark:bg-yellow-900 text-gray-800 dark:text-white p-6 rounded-lg shadow-xl flex flex-col items-center justify-center cursor-pointer'
                      whileHover={{ scale: 1.05 }}
                    >
                      <FaDice className='text-4xl mb-2' />
                      <h3 className='font-extrabold text-xl mb-2'>Chance</h3>
                      <p className='text-center text-sm'>Take risks for rewards</p>
                    </motion.div>
                    <motion.div
                      className='bg-green-100 dark:bg-green-900 text-gray-800 dark:text-white p-6 rounded-lg shadow-xl flex flex-col items-center justify-center cursor-pointer'
                      whileHover={{ scale: 1.05 }}
                      onClick={handleSecondaryMarketOpen}
                    >
                      <FaMoneyBillWave className='text-4xl mb-2' />
                      <h3 className='font-extrabold text-xl mb-2'>Secondary Market</h3>
                      <p className='text-center text-sm'>Trade tokens with players</p>
                    </motion.div>
                    <motion.div
                      className='bg-red-100 dark:bg-red-900 text-gray-800 dark:text-white p-6 rounded-lg shadow-xl flex flex-col items-center justify-center cursor-pointer'
                      whileHover={{ scale: 1.05 }}
                    >
                      <FaExclamationTriangle className='text-4xl mb-2' />
                      <h3 className='font-extrabold text-xl mb-2'>Taxes</h3>
                      <p className='text-center text-sm'>Navigate financial challenges</p>
                    </motion.div>
                  </div>
                </div>
              )}
            </div>
            {/* <Dice onRoll={rollDice} rolling={diceRolling} value={diceValue} /> */}
          </>
        );
      case "profile":
        return (
          <UserProfile
            user={players[currentPlayerIndex]}
            onBack={() => setCurrentPage("game")}
            properties={properties}
            turnsRemaining={turnsRemaining}
            sessionCooldown={sessionCooldown}
            canPlay={canPlay}
          />
        );
      case "dashboard":
        return (
          <Dashboard
            gameState={players}
            onGameEvent={handleGameEvent}
            onBack={() => setCurrentPage("game")}
          />
        );
      default:
        return null;
    }
  };

  const handleGameEvent = (eventType, eventData) => {
    // This function will be passed to Dashboard to handle notifications
    // It will be called from various parts of the game logic
    // For now, we'll just log the event
    console.log("Game Event:", eventType, eventData);
    // In a full implementation, this would update some state or context
    // that the Dashboard can access to show notifications
  };

  const togglePage = (page) => {
    setCurrentPage(currentPage === page ? "game" : page);
  };

  const handleCardAction = (card) => {
    setShowEventCard(false);

    // Only handle property cards by opening the tokenization modal
    // All other effects (tax, chance, community, start) have already been applied in handleSpaceEffect
    if (card.type === 'property') {
      const propertySpace = boardSpaces.find(space => space.name === card.title);
      if (propertySpace) {
        setSelectedProperty(propertySpace);
        setShowTokenizationModal(true);
      }
    }
    // For all other card types, just close the event card (effects already applied)
  };

  // Settings modal state and handlers
  const [showSettings, setShowSettings] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSettingsClick = () => {
    setShowSettings(true);
  };

  const handleNotificationClick = () => {
    // Mark notifications as read
    const updatedGameState = {...gameState};
    if (updatedGameState.gameEvents) {
      updatedGameState.gameEvents = updatedGameState.gameEvents.map(event => ({
        ...event,
        read: true
      }));
      setGameState(updatedGameState);
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-slate-900 overflow-y-auto overflow-x-hidden m-0 p-0">
      <div className="flex flex-col items-center justify-start min-h-screen p-2 sm:p-4 md:p-8 relative">
      {/* Playful floating elements - distributed across full viewport */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        {/* Top left quadrant */}
        <div className="absolute top-[5%] left-[5%] w-32 h-32 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-2xl rotate-12 opacity-20 animate-pulse"></div>
        <div className="absolute top-[15%] left-[15%] w-24 h-24 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full opacity-25 animate-bounce" style={{ animationDelay: '1s' }}></div>

        {/* Top right quadrant */}
        <div className="absolute top-[5%] right-[5%] w-28 h-28 bg-gradient-to-br from-green-400 to-emerald-400 rounded-2xl -rotate-12 opacity-30 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute top-[20%] right-[15%] w-20 h-20 bg-gradient-to-br from-indigo-400 to-blue-400 rounded-full opacity-35 animate-bounce" style={{ animationDelay: '0.5s' }}></div>

        {/* Bottom left quadrant */}
        <div className="absolute bottom-[5%] left-[5%] w-36 h-36 bg-gradient-to-br from-cyan-400 to-teal-400 rounded-xl rotate-45 opacity-25 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-[15%] left-[20%] w-28 h-28 bg-gradient-to-br from-orange-400 to-amber-400 rounded-full opacity-25 animate-bounce" style={{ animationDelay: '0.8s' }}></div>

        {/* Bottom right quadrant */}
        <div className="absolute bottom-[5%] right-[5%] w-32 h-32 bg-gradient-to-br from-lime-400 to-green-400 rounded-2xl rotate-12 opacity-20 animate-pulse" style={{ animationDelay: '0.3s' }}></div>
        <div className="absolute bottom-[20%] right-[15%] w-24 h-24 bg-gradient-to-br from-sky-400 to-blue-400 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '1.2s' }}></div>

        {/* Middle left */}
        <div className="absolute top-[40%] left-[8%] w-28 h-28 bg-gradient-to-br from-emerald-400 to-green-400 rounded-xl -rotate-12 opacity-25 animate-pulse" style={{ animationDelay: '1.8s' }}></div>

        {/* Middle right */}
        <div className="absolute top-[50%] right-[8%] w-32 h-32 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '0.6s' }}></div>

        {/* Center patterns */}
        <div className="absolute top-[30%] left-[35%] w-40 h-40 border-4 border-blue-200 rounded-full opacity-20 animate-spin" style={{ animationDuration: '20s' }}></div>
        <div className="absolute top-[55%] left-[25%] w-36 h-36 border-4 border-cyan-200 rounded-xl rotate-45 opacity-15 animate-pulse"></div>
        <div className="absolute top-[35%] right-[30%] w-32 h-32 border-4 border-green-200 rounded-full opacity-20 animate-spin" style={{ animationDuration: '25s' }}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-start w-full min-h-screen py-2 sm:py-4 md:py-8">
      {/* Settley Logo - Properly sized for scaled board */}
      <div className="w-full max-w-[95vw] sm:max-w-[720px] lg:max-w-[960px] mb-1 sm:mb-2 md:mb-4 px-2 sm:px-4">
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl text-gray-800 dark:text-white settley-brand">Settley.</h1>
      </div>

      {/* Game Header - Properly sized for scaled board */}
      <div className="w-full max-w-[95vw] sm:max-w-[720px] lg:max-w-[960px] mb-1 sm:mb-3 md:mb-6 px-2 sm:px-4">
        <GameHeader
          player={players[currentPlayerIndex]}
          gameState={gameState}
          turnsRemaining={turnsRemaining}
          sessionCooldown={sessionCooldown}
          canPlay={canPlay}
          onSettingsClick={handleSettingsClick}
          onNotificationClick={handleNotificationClick}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
        />
      </div>

      {/* Game Board Wrapper - Accommodate scaled board */}
      <div className="w-full max-w-[95vw] sm:max-w-[720px] lg:max-w-[960px] px-0 sm:px-2 md:px-4">
        <div className='flex flex-col xl:flex-row w-full xl:gap-[50px] xl:items-center'>
          <div className="w-full">
            {renderCurrentPage()}</div>

        {/* Bottom controls - Scaled to match board with dice directly below */}
        <div className='w-full max-w-[95vw] sm:max-w-fit mx-auto -mt-[500px] sm:-mt-[180px] lg:-mt-[0px] origin-top-left scale-[0.48] sm:scale-75 lg:scale-100'>
          <div className='flex flex-col gap-3 sm:gap-4 md:gap-6'>
            {/* Only show dice on game page - directly below board */}
            {currentPage === "game" && (
              <div className="mx-auto">
                <Dice onRoll={rollDice} rolling={diceRolling} value={diceValue} />
              </div>
            )}

            {/* Navigation buttons */}
            <div className='flex justify-center space-x-6 sm:space-x-10'>
              <button
                onClick={() => togglePage("profile")}
                className={`p-4 rounded-full ${currentPage === "profile" ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-700"} min-w-[60px] min-h-[60px]`}
              >
                <User size={28} className="dark:text-white" />
              </button>
              <button
                onClick={() => togglePage("profile")}
                className={`p-4 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 min-w-[60px] min-h-[60px]`}
              >
                <Settings size={28} className="dark:text-white" />
              </button>
              <button onClick={() => navigate("/landing")} className="p-4 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 min-w-[60px] min-h-[60px]">
                <LayoutDashboard size={28} className="dark:text-white" />
              </button>
            </div>

            {/* Only show dice messages on game page */}
            {currentPage === "game" && diceRolling && (
              <div className='text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white text-center animate-bounce'>
                Rolling...
              </div>
            )}
            {currentPage === "game" && !diceRolling && diceValue > 0 && (
              <div className='text-4xl sm:text-5xl font-bold text-gray-800 dark:text-white text-center'>
                You rolled a {diceValue}!
              </div>
            )}

            {/* Event Card - Scrolls up from bottom */}
            {currentPage === "game" && (
              <AnimatePresence>
                {showEventCard && currentCardType && (
                  <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="max-w-[480px] w-full mt-4 mx-auto"
                  >
                    <EventCard
                      card={currentCardType}
                      onFlip={() => handleCardAction(currentCardType)}
                      onClose={() => setShowEventCard(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Notifications Panel - Below event card */}
            {currentPage === "game" && (
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    className="notification-panel bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-[480px] max-h-[400px] overflow-y-auto mt-4 mx-auto"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="font-bold text-lg text-gray-800 dark:text-white">Notifications</h3>
                    </div>
                    <div className="p-3">
                      {gameState?.gameEvents && gameState.gameEvents.length > 0 ? (
                        gameState.gameEvents.map((event, index) => (
                          <div
                            key={event.id || index}
                            className={`p-3 mb-2 rounded-md ${event.read ? 'bg-gray-50 dark:bg-gray-700' : 'bg-blue-50 dark:bg-blue-900'}`}
                          >
                            <p className="text-base font-medium dark:text-white">{event.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">{event.message}</p>
                            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                              {new Date(event.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-base text-gray-500 dark:text-gray-400 p-3">No notifications</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
      </div>


      {/* TokenizationModal */}
      <TokenizationModal
        property={selectedProperty ? properties.find(p => p.id === selectedProperty.id) || selectedProperty : null}
        player={players[currentPlayerIndex]}
        isVisible={showTokenizationModal}
        onClose={handleTokenizationModalClose}
        onPurchase={handleTokenPurchase}
      />

      {false && selectedProperty && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-[400px] rounded-xl overflow-hidden"
          >
            {/* Background color from property */}
            <div
              className={`absolute inset-0 ${selectedProperty.color} opacity-90 backdrop-blur-xl`}
            />

            <div className="relative p-8">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <Building2 className="w-8 h-8 text-zinc-800" />
                <span className="text-zinc-800 text-lg font-medium tracking-tight backdrop-blur-sm bg-white/40 px-2 py-0.5 rounded">
                  ${selectedProperty.price.toLocaleString()}
                </span>
              </div>

              <h3 className="text-zinc-800 text-2xl font-medium tracking-tight mb-2">
                {selectedProperty.name}
              </h3>

              <div className="w-12 h-[1px] bg-zinc-800/20 mb-6" />

              {/* Property Details */}
              <div className="space-y-4 mb-6">
                {[
                  {
                    label: "Location",
                    value: selectedProperty.location || "Prime Location",
                  },
                  {
                    label: "Current Owners",
                    value: Object.keys(selectedProperty.ownedBy || {}).length,
                  },
                  {
                    label: "Volatility",
                    value: selectedProperty.volatility || "Low",
                  },
                  {
                    label: "Units Available",
                    value: selectedProperty.unitsAvailable.toLocaleString(),
                  },
                  {
                    label: "Unit Cost",
                    value: `$${selectedProperty.unitCost.toLocaleString()}`,
                  },
                ].map((detail, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center backdrop-blur-sm bg-white/40 px-3 py-2 rounded"
                  >
                    <span className="text-sm text-zinc-700">
                      {detail.label}
                    </span>
                    <span className="font-medium text-sm text-zinc-800">
                      {detail.value}
                    </span>
                  </div>
                ))}

                {/* Rent Activation Progress */}
                <div className="flex justify-between items-center backdrop-blur-sm bg-white/40 px-3 py-2 rounded">
                  <span className="text-sm text-zinc-700">Rent Activation</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-zinc-200 rounded-full">
                      <div
                        className="h-full rounded-full bg-zinc-800"
                        style={{
                          width: `${(Object.keys(selectedProperty.ownedBy || {}).length / selectedProperty.unitsAvailable) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="font-medium text-sm text-zinc-800">
                      {(
                        (Object.keys(selectedProperty.ownedBy || {}).length /
                          selectedProperty.unitsAvailable) *
                        100
                      ).toFixed(0)}
                      %
                    </span>
                  </div>
                </div>
              </div>

              {/* Lore */}
              <div className="mb-6 backdrop-blur-sm bg-white/40 px-3 py-2 rounded">
                <p className="text-sm text-zinc-700 italic">
                  {selectedProperty.lore ||
                    "A prime piece of real estate in a bustling location."}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-auto pt-6">
                <div className="w-full h-[1px] bg-zinc-800/20 mb-6" />
                <div className="flex gap-3">
                  <button
                    onClick={() => handleBuyProperty(selectedProperty)}
                    disabled={
                      players[currentPlayerIndex].cashBalance <
                      selectedProperty.unitCost
                    }
                    className={`
                      flex-1 py-3 px-4 backdrop-blur-md
                      ${players[currentPlayerIndex].cashBalance <
                        selectedProperty.unitCost
                        ? "bg-gray-400/50 cursor-not-allowed text-zinc-500"
                        : "bg-zinc-800 hover:bg-zinc-700 text-white"
                      }
                      font-medium rounded-lg transition-colors
                      flex items-center justify-center gap-2
                    `}
                  >
                    <DollarSign className="w-4 h-4" />
                    Buy Property
                  </button>
                  <button
                    onClick={() => setSelectedProperty(null)}
                    className="flex-1 py-3 px-4 backdrop-blur-md bg-white/50 hover:bg-white/60
                             text-zinc-800 font-medium rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {showOutcome && (
          <OutcomeModal
            show={showOutcome}
            outcome={currentOutcome}
            onClose={() => setShowOutcome(false)}
          />
        )}
      </AnimatePresence>

      {/* {diceRolling && (
        <div className="text-2xl font-bold text-gray-800 mb-4 animate-bounce">
          Rolling...
        </div>
      )}
      {!diceRolling && diceValue > 0 && (
        <div className="text-3xl font-bold text-gray-800 mb-4">
          You rolled a {diceValue}!
        </div>
      )} */}

      {/* Secondary Market Panel */}
      <SecondaryMarketPanel
        players={players}
        properties={properties}
        currentPlayerId={players[currentPlayerIndex]?.id}
        onClose={handleSecondaryMarketClose}
        isVisible={showSecondaryMarket}
        onTradeComplete={handleTradeComplete}
      />

      {/* Tokenization Modal */}
      <TokenizationModal
        property={selectedProperty ? properties.find(p => p.id === selectedProperty.id) || selectedProperty : null}
        player={players[currentPlayerIndex]}
        onClose={handleTokenizationModalClose}
        onPurchase={handleTokenPurchase}
        isVisible={showTokenizationModal}
      />
      </div>
      </div>

    </div>
  );
}
