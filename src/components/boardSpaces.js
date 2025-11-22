import React from 'react';
import { DollarSign, Home, Building, Castle, Car, CreditCard, Package, Lock, Train as TrainIcon, Zap, Plane } from 'lucide-react';

// Function to map space id to coordinates
const getCoordinates = (id, boardSize = 600) => {
  const size = 120; // Size of each board space in pixels
  // const boardSize = 1200; // Total board size (10 spaces * 120 pixels)
  let x = 0;
  let y = 0;


  const topBottomSize = boardSize / size;
  const sideSize = (boardSpaces.length - 2 * topBottomSize) / 2;


  if (id >= 1 && id <= topBottomSize) {
    // Bottom row (left to right)

    x = (id - 1) * size;
    y = sideSize * size - size;
  } else if (id >= topBottomSize + 1 && id <= topBottomSize + sideSize) {
    // Right column (bottom to top)
    x = boardSize - size;
    y = sideSize * size - (id - topBottomSize) * size;

  } else if (
    id >= topBottomSize + sideSize + 1 &&
    id <= sideSize + 2 * topBottomSize
  ) {
    // Top row (right to left)
    x = boardSize - (id - (topBottomSize + sideSize)) * size;
    y = 0;
  } else if (
    id >= sideSize + 2 * topBottomSize + 1 &&
    id <= 2 * topBottomSize + 2 * sideSize
  ) {
    // Left column (top to bottom)
    x = 0;
    y = (id - (sideSize + 2 * topBottomSize)) * size;
  }

  return { left: x, top: y };
};



export const boardSpaces = [
  // Bottom row (left to right)
  {
    id: 1,
    type: 'start',
    name: 'Start',
    icon: <DollarSign className="w-6 h-6 text-yellow-300 board-space-icon" />,
    color: 'bg-yellow-200 board-space',
    lore: 'Begin your journey to empire-building.',
  },
  {
    id: 2,
    type: 'property',
    name: 'Algorand Plaza',
    twoLiner: 'Pure proof-of-stake innovation.',
    icon: <Home className="w-6 h-6 text-blue-400 board-space-icon" />,
    color: 'bg-blue-200 board-space',
    rent: 3000, // Legacy - now calculated dynamically
    price: 50000, // TIER 1: Starter property
    unitCost: 1, // legacy
    unitsAvailable: 50000, // legacy
    // Tokenization metadata
    baseValue: 50000,
    currentValue: 50000,
    totalTokens: 50000,
    availableTokens: 50000,
    tokenPrice: 1, // Will be calculated dynamically
    cryptoMapping: 'ALGO', // Algorand - stable starter asset
    volatilityMultiplier: 0.65,
    ownedBy: {}, // playerId -> tokenCount
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'An old, charming street known for its historic homes and the famous detective, Sherlock Holmes.',
  },
  {
    id: 3,
    type: 'chance',
    name: 'Chance',
    icon: <Package className="w-6 h-6 text-yellow-500 board-space-icon" />,
    color: 'bg-yellow-300 board-space',
    lore: 'Draw a Chance card and execute its instructions.',
  },
  {
    id: 4,
    type: 'property',
    name: 'Polygon Square',
    twoLiner: 'Layer 2 scaling at its finest.',
    icon: <Building className="w-6 h-6 text-blue-500 board-space-icon" />,
    color: 'bg-blue-300 board-space',
    rent: 6000, // Legacy - now calculated dynamically
    price: 100000, // TIER 2: Lower mid-range
    unitCost: 1, // legacy
    unitsAvailable: 100000, // legacy
    // Tokenization metadata
    baseValue: 100000,
    currentValue: 100000,
    totalTokens: 100000,
    availableTokens: 100000,
    tokenPrice: 1,
    cryptoMapping: 'MATIC', // Polygon - L2 scaling solution
    volatilityMultiplier: 0.75,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'A vibrant commercial hub famous for its towering billboards and annual events.',
  },
  {
    id: 5,
    type: 'community',
    name: 'Community Chest',
    icon: <CreditCard className="w-6 h-6 text-red-400 board-space-icon" />,
    color: 'bg-red-200 board-space',
    lore: 'Draw a Community Chest card and follow its instructions.',
  },
  {
    id: 6,
    type: 'tax',
    name: 'Income Tax',
    icon: <CreditCard className="w-6 h-6 text-blue-600 board-space-icon" />,
    color: 'bg-blue-400 board-space',
    lore: 'Premium taxes for the affluent properties.',
    taxAmount: 1000, // Fixed tax amount
  },
  {
    id: 7,
    type: 'property',
    name: 'Solana Heights',
    twoLiner: 'Lightning-fast blockchain performance.',
    icon: <Castle className="w-6 h-6 text-blue-600 board-space-icon" />,
    color: 'bg-blue-400 board-space',
    rent: 15000, // Legacy - now calculated dynamically
    price: 250000, // TIER 3: Mid-range
    unitCost: 1, // legacy
    unitsAvailable: 250000, // legacy
    // Tokenization metadata
    baseValue: 250000,
    currentValue: 250000,
    totalTokens: 250000,
    availableTokens: 250000,
    tokenPrice: 1,
    cryptoMapping: 'SOL', // Solana - high-performance blockchain
    volatilityMultiplier: 0.90,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'An upscale area known for its grand estates and exclusive boutiques.',
  },
  {
    id: 8,
    type: 'chance',
    name: 'Chance',
    icon: <Package className="w-6 h-6 text-green-400 board-space-icon" />,
    color: 'bg-green-200 board-space',
    lore: 'Draw a Chance card and execute its instructions.',
  },
  {
    id: 9,
    type: 'property',
    name: 'Ripple Ridge',
    twoLiner: 'Global payments, instantly settled.',
    icon: <Home className="w-6 h-6 text-blue-400 board-space-icon" />,
    color: 'bg-blue-200 board-space',
    rent: 30000, // Legacy - now calculated dynamically
    price: 500000, // TIER 4: Premium
    unitCost: 1, // legacy
    unitsAvailable: 500000, // legacy
    // Tokenization metadata
    baseValue: 500000,
    currentValue: 500000,
    totalTokens: 500000,
    availableTokens: 500000,
    tokenPrice: 1,
    cryptoMapping: 'XRP', // Ripple - high volatility
    volatilityMultiplier: 0.95,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Fifth Avenue is renowned for its luxury stores and elite residences.',
  },
  {
    id: 10,
    type: 'jail',
    name: 'Jail',
    icon: <Lock className="w-6 h-6 text-gray-600 board-space-icon" />,
    color: 'bg-gray-300 board-space',
    lore: 'Just visiting.',
  },

  // Right column (bottom to top)
  {
    id: 11,
    type: 'property',
    name: 'Cardano Boulevard',
    twoLiner: 'Peer-reviewed blockchain excellence.',
    icon: <Building className="w-6 h-6 text-blue-500 board-space-icon" />,
    color: 'bg-blue-300 board-space',
    rent: 12000, // Legacy - now calculated dynamically
    price: 200000, // TIER 3: Mid-range
    unitCost: 1, // legacy
    unitsAvailable: 200000, // legacy
    // Tokenization metadata
    baseValue: 200000,
    currentValue: 200000,
    totalTokens: 200000,
    availableTokens: 200000,
    tokenPrice: 1,
    cryptoMapping: 'ADA', // Cardano - established altcoin
    volatilityMultiplier: 0.75,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Broadway is the epicenter of theater and entertainment.',
  },
  {
    id: 12,
    type: 'property',
    name: 'Polkadot Pavilion',
    twoLiner: 'Connecting blockchains seamlessly.',
    icon: <Zap className="w-6 h-6 text-yellow-400 board-space-icon" />,
    color: 'bg-yellow-200 board-space',
    rent: 19200, // Legacy - now calculated dynamically
    price: 320000, // TIER 3: Mid-range
    unitCost: 1, // legacy
    unitsAvailable: 320000, // legacy
    // Tokenization metadata
    baseValue: 320000,
    currentValue: 320000,
    totalTokens: 320000,
    availableTokens: 320000,
    tokenPrice: 1,
    cryptoMapping: 'DOT', // Polkadot ecosystem
    volatilityMultiplier: 0.80,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Madison Avenue is synonymous with high-end advertising firms and luxury boutiques.',
  },
  {
    id: 13,
    type: 'chance',
    name: 'Chance',
    icon: <Package className="w-6 h-6 text-blue-400 board-space-icon" />,
    color: 'bg-blue-400 board-space',
    lore: 'Draw a Chance card and execute its instructions.',
  },
  {
    id: 14,
    type: 'property',
    name: 'Avalanche Plaza',
    twoLiner: 'Blazing speed meets low fees.',
    icon: <Car className="w-6 h-6 text-green-400 board-space-icon" />,
    color: 'bg-green-200 board-space',
    rent: 16800, // Legacy - now calculated dynamically
    price: 280000, // TIER 3: Mid-range
    unitCost: 1, // legacy
    unitsAvailable: 280000, // legacy
    // Tokenization metadata
    baseValue: 280000,
    currentValue: 280000,
    totalTokens: 280000,
    availableTokens: 280000,
    tokenPrice: 1,
    cryptoMapping: 'AVAX', // Avalanche - fast L1
    volatilityMultiplier: 0.85,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Lexington Avenue boasts some of the most exclusive shopping destinations.',
  },
  {
    id: 15,
    type: 'property',
    name: 'VeChain District',
    twoLiner: 'Enterprise blockchain solutions.',
    icon: <Home className="w-6 h-6 text-pink-400 board-space-icon" />,
    color: 'bg-pink-200 board-space',
    rent: 4800, // Legacy - now calculated dynamically
    price: 80000, // TIER 1: Starter property
    unitCost: 1, // legacy
    unitsAvailable: 80000, // legacy
    // Tokenization metadata
    baseValue: 80000,
    currentValue: 80000,
    totalTokens: 80000,
    availableTokens: 80000,
    tokenPrice: 1,
    cryptoMapping: 'VET', // VeChain - enterprise blockchain
    volatilityMultiplier: 0.70,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Fifth Street is a blend of iconic landmarks and modern enterprises.',
  },
  {
    id: 16,
    type: 'community',
    name: 'Community Chest',
    icon: <CreditCard className="w-6 h-6 text-purple-400 board-space-icon" />,
    color: 'bg-purple-200 board-space',
    lore: 'Draw a Community Chest card and follow its instructions.',
  },
  {
    id: 17,
    type: 'property',
    name: 'BTC Manor',
    twoLiner: 'The crown jewel of digital assets.',
    icon: <DollarSign className="w-6 h-6 text-yellow-500 board-space-icon" />,
    color: 'bg-yellow-300 board-space',
    rent: 60000, // Legacy - now calculated dynamically
    price: 1000000, // TIER 5: The ultimate property
    unitCost: 1, // legacy
    unitsAvailable: 1000000, // legacy
    // Tokenization metadata
    baseValue: 1000000,
    currentValue: 1000000,
    totalTokens: 1000000,
    availableTokens: 1000000,
    tokenPrice: 1,
    cryptoMapping: 'BTC', // Bitcoin - the king of crypto
    volatilityMultiplier: 1.0,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'BTC Manor represents the pinnacle of cryptocurrency investment - the original digital gold.',
  },
  {
    id: 18,
    type: 'property',
    name: 'Cosmos Center',
    twoLiner: 'The internet of blockchains.',
    icon: <Castle className="w-6 h-6 text-purple-500 board-space-icon" />,
    color: 'bg-purple-300 board-space',
    rent: 7200, // Legacy - now calculated dynamically
    price: 120000, // TIER 2: Lower mid-range
    unitCost: 1, // legacy
    unitsAvailable: 120000, // legacy
    // Tokenization metadata
    baseValue: 120000,
    currentValue: 120000,
    totalTokens: 120000,
    availableTokens: 120000,
    tokenPrice: 1,
    cryptoMapping: 'ATOM', // Cosmos - interchain ecosystem
    volatilityMultiplier: 0.70,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Madison Street is known for its sophisticated dining and exquisite architecture.',
  },
  {
    id: 19,
    type: 'tax',
    name: 'Luxury Tax',
    icon: <CreditCard className="w-6 h-6 text-purple-600 board-space-icon" />,
    color: 'bg-purple-400 board-space',
    lore: 'Premium taxes for luxury properties.',
    taxAmount: 150000, // Fixed tax amount
  },
  {
    id: 20,
    type: 'property',
    name: 'Chainlink Commons',
    twoLiner: 'Decentralized oracle networks.',
    icon: <Car className="w-6 h-6 text-red-500 board-space-icon" />,
    color: 'bg-red-200 board-space',
    rent: 21000, // Legacy - now calculated dynamically
    price: 350000, // TIER 3: Mid-range
    unitCost: 1, // legacy
    unitsAvailable: 350000, // legacy
    // Tokenization metadata
    baseValue: 350000,
    currentValue: 350000,
    totalTokens: 350000,
    availableTokens: 350000,
    tokenPrice: 1,
    cryptoMapping: 'LINK', // Chainlink - Oracle network
    volatilityMultiplier: 0.85,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Broadway Plaza is the epicenter of New York\'s vibrant nightlife.',
  },

  // Top row (right to left)
  {
    id: 21,
    type: 'property',
    name: 'NEAR Protocol Tower',
    twoLiner: 'User-friendly blockchain platform.',
    icon: <Plane className="w-6 h-6 text-purple-700 board-space-icon" />,
    color: 'bg-purple-500 board-space',
    rent: 8400, // Legacy - now calculated dynamically
    price: 140000, // TIER 2: Lower mid-range
    unitCost: 1, // legacy
    unitsAvailable: 140000, // legacy
    // Tokenization metadata
    baseValue: 140000,
    currentValue: 140000,
    totalTokens: 140000,
    availableTokens: 140000,
    tokenPrice: 1,
    cryptoMapping: 'NEAR', // NEAR Protocol - fast L1
    volatilityMultiplier: 0.80,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Howard Street is a cultural melting pot with diverse culinary offerings.',
  },
  {
    id: 22,
    type: 'property',
    name: 'Bitcoin Cash Court',
    twoLiner: 'Peer-to-peer electronic cash.',
    icon: <Home className="w-6 h-6 text-green-500 board-space-icon" />,
    color: 'bg-green-300 board-space',
    rent: 39000, // Legacy - now calculated dynamically
    price: 650000, // TIER 4: Premium
    unitCost: 1, // legacy
    unitsAvailable: 650000, // legacy
    // Tokenization metadata
    baseValue: 650000,
    currentValue: 650000,
    totalTokens: 650000,
    availableTokens: 650000,
    tokenPrice: 1,
    cryptoMapping: 'BCH', // Bitcoin Cash
    volatilityMultiplier: 0.75,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Lexington Square offers serene parks amidst the bustling city life.',
  },
  {
    id: 23,
    type: 'chance',
    name: 'Chance',
    icon: <Package className="w-6 h-6 text-blue-400 board-space-icon" />,
    color: 'bg-blue-200 board-space',
    lore: 'Draw a Chance card and execute its instructions.',
  },
  {
    id: 24,
    type: 'property',
    name: 'Uniswap Gardens',
    twoLiner: 'DeFi trading made simple.',
    icon: <Building className="w-6 h-6 text-blue-500 board-space-icon" />,
    color: 'bg-blue-300 board-space',
    rent: 33000, // Legacy - now calculated dynamically
    price: 550000, // TIER 4: Premium
    unitCost: 1, // legacy
    unitsAvailable: 550000, // legacy
    // Tokenization metadata
    baseValue: 550000,
    currentValue: 550000,
    totalTokens: 550000,
    availableTokens: 550000,
    tokenPrice: 1,
    cryptoMapping: 'UNI', // Uniswap - DeFi blue chip
    volatilityMultiplier: 0.90,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Central Park West is renowned for its picturesque landscapes and recreational areas.',
  },
  {
    id: 25,
    type: 'property',
    name: 'Litecoin Lane',
    twoLiner: 'Digital silver for payments.',
    icon: <TrainIcon className="w-6 h-6 text-gray-200 board-space-icon" />,
    color: 'bg-gray-200 board-space',
    rent: 27000, // Legacy - now calculated dynamically
    price: 450000, // TIER 4: Premium
    unitCost: 1, // legacy
    unitsAvailable: 450000, // legacy
    // Tokenization metadata
    baseValue: 450000,
    currentValue: 450000,
    totalTokens: 450000,
    availableTokens: 450000,
    tokenPrice: 1,
    cryptoMapping: 'LTC', // Litecoin - digital silver
    volatilityMultiplier: 0.60,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'Madison Boulevard is a hub for creative industries and high-end fashion.',
  },
  {
    id: 26,
    type: 'community',
    name: 'Community Chest',
    icon: <CreditCard className="w-6 h-6 text-green-700 board-space-icon" />,
    color: 'bg-green-400 board-space',
    lore: 'Draw a Community Chest card and follow its instructions.',
  },
  {
    id: 27,
    type: 'property',
    name: 'ETH Tower',
    twoLiner: 'Smart contracts meet luxury living.',
    icon: <Home className="w-6 h-6 text-yellow-400 board-space-icon" />,
    color: 'bg-yellow-200 board-space',
    rent: 51000, // Legacy - now calculated dynamically
    price: 850000, // TIER 5: Premium luxury
    unitCost: 1, // legacy
    unitsAvailable: 850000, // legacy
    // Tokenization metadata
    baseValue: 850000,
    currentValue: 850000,
    totalTokens: 850000,
    availableTokens: 850000,
    tokenPrice: 1,
    cryptoMapping: 'ETH', // Ethereum - second most valuable
    volatilityMultiplier: 1.0,
    ownedBy: {},
    rentYield: 0.06,
    lastUpdated: Date.now(),
    lore: 'ETH Tower represents the future of decentralized finance and smart contract innovation.',
  },

  // Left column (top to bottom) - completing the board
  {
    id: 28,
    type: 'start',
    name: 'Free Parking',
    icon: <DollarSign className="w-6 h-6 text-yellow-300 board-space-icon" />,
    color: 'bg-yellow-200 board-space',
    lore: 'A brief respite from the hustle and bustle.',
  },
];

export { getCoordinates };

