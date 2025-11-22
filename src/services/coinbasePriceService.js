/**
 * Coinbase Price Service
 * Fetches real-time cryptocurrency prices from Coinbase Advanced Trade API
 */

// Crypto assets we're tracking (mapped to properties)
const TRACKED_CRYPTOS = [
  'BTC', 'ETH', 'SOL', 'ADA', 'MATIC', 'AVAX', 'DOT', 'LINK',
  'ATOM', 'XRP', 'UNI', 'LTC', 'BCH', 'ALGO', 'VET', 'NEAR'
];

/**
 * Fetch current prices for all tracked cryptocurrencies from Coinbase
 * Uses the public API endpoint (no authentication needed for spot prices)
 */
export const fetchCryptoPrices = async () => {
  try {
    const prices = {};

    // Coinbase public API endpoint for spot prices
    // We'll fetch prices for each crypto individually
    const fetchPromises = TRACKED_CRYPTOS.map(async (crypto) => {
      try {
        const response = await fetch(
          `https://api.coinbase.com/v2/prices/${crypto}-USD/spot`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            }
          }
        );

        if (!response.ok) {
          console.warn(`Failed to fetch ${crypto} price:`, response.status);
          return null;
        }

        const data = await response.json();
        return {
          crypto,
          price: parseFloat(data.data.amount)
        };
      } catch (error) {
        console.error(`Error fetching ${crypto} price:`, error);
        return null;
      }
    });

    // Wait for all price fetches to complete
    const results = await Promise.all(fetchPromises);

    // Build prices object
    results.forEach(result => {
      if (result) {
        prices[result.crypto] = result.price;
      }
    });

    console.log('✅ Coinbase prices fetched:', prices);
    return prices;

  } catch (error) {
    console.error('❌ Error fetching Coinbase prices:', error);
    return {};
  }
};

/**
 * Calculate property value based on crypto price movement from baseline
 * @param {Object} property - Property object with baseValue, cryptoMapping, volatilityMultiplier
 * @param {Number} currentCryptoPrice - Current price of the linked crypto
 * @param {Number} baselineCryptoPrice - Baseline crypto price (first fetch)
 * @returns {Number} - New property value
 */
export const calculatePropertyValueFromCrypto = (
  property,
  currentCryptoPrice,
  baselineCryptoPrice
) => {
  if (!baselineCryptoPrice || baselineCryptoPrice === 0) {
    return property.baseValue; // No baseline yet, use base value
  }

  // Calculate crypto price change percentage from baseline
  const cryptoPriceChange = (currentCryptoPrice - baselineCryptoPrice) / baselineCryptoPrice;

  // Apply volatility multiplier (dampens or amplifies the change)
  const propertyChangePercentage = cryptoPriceChange * property.volatilityMultiplier;

  // Calculate new property value from base value
  const newValue = property.baseValue * (1 + propertyChangePercentage);

  // Floor at 10% of base value to prevent properties from becoming worthless
  const minValue = property.baseValue * 0.1;

  return Math.max(Math.floor(newValue), minValue);
};

/**
 * Update all property values based on latest crypto prices
 * @param {Array} properties - Array of property objects
 * @param {Object} newPrices - Object with crypto symbols as keys and prices as values
 * @param {Object} baselinePrices - Baseline crypto prices (from first fetch)
 * @returns {Array} - Updated properties array
 */
export const updatePropertiesWithCryptoPrices = (
  properties,
  newPrices,
  baselinePrices = {}
) => {
  return properties.map(property => {
    if (!property.cryptoMapping || !newPrices[property.cryptoMapping]) {
      return property; // Skip if no crypto mapping or price not available
    }

    const currentCryptoPrice = newPrices[property.cryptoMapping];

    // Set baseline on first fetch, otherwise use existing baseline
    const baselineCryptoPrice = property.baselineCryptoPrice || baselinePrices[property.cryptoMapping] || currentCryptoPrice;

    const newValue = calculatePropertyValueFromCrypto(
      property,
      currentCryptoPrice,
      baselineCryptoPrice
    );

    // Calculate percentage change for logging
    const changePercent = ((newValue - property.baseValue) / property.baseValue * 100).toFixed(2);

    if (Math.abs(changePercent) > 0.01) {
      console.log(
        `📊 ${property.name}: $${newValue.toLocaleString()} (${changePercent > 0 ? '+' : ''}${changePercent}% from base) | ${property.cryptoMapping}: $${currentCryptoPrice.toFixed(2)}`
      );
    }

    return {
      ...property,
      currentValue: newValue,
      lastUpdated: Date.now(),
      // Store crypto price for reference
      linkedCryptoPrice: currentCryptoPrice,
      // Store baseline crypto price (set once on first fetch)
      baselineCryptoPrice: baselineCryptoPrice
    };
  });
};

/**
 * Start automatic price updates
 * @param {Function} onPricesUpdate - Callback function called when prices update
 * @param {Number} interval - Update interval in milliseconds (default: 60000 = 1 minute)
 * @returns {Number} - Interval ID (use clearInterval to stop)
 */
export const startPriceUpdates = (onPricesUpdate, interval = 60000) => {
  console.log(`🚀 Starting Coinbase price updates (every ${interval / 1000}s)`);

  // Fetch immediately
  fetchCryptoPrices().then(prices => {
    if (Object.keys(prices).length > 0) {
      onPricesUpdate(prices);
    }
  });

  // Then fetch on interval
  return setInterval(async () => {
    const prices = await fetchCryptoPrices();
    if (Object.keys(prices).length > 0) {
      onPricesUpdate(prices);
    }
  }, interval);
};

/**
 * Get mock prices for testing (when API is unavailable)
 */
export const getMockPrices = () => {
  return {
    'BTC': 95000 + Math.random() * 2000 - 1000,
    'ETH': 3500 + Math.random() * 100 - 50,
    'SOL': 140 + Math.random() * 10 - 5,
    'ADA': 0.95 + Math.random() * 0.1 - 0.05,
    'MATIC': 0.85 + Math.random() * 0.05 - 0.025,
    'AVAX': 38 + Math.random() * 2 - 1,
    'DOT': 7.5 + Math.random() * 0.5 - 0.25,
    'LINK': 20 + Math.random() * 1 - 0.5,
    'ATOM': 9.5 + Math.random() * 0.5 - 0.25,
    'XRP': 2.3 + Math.random() * 0.2 - 0.1,
    'UNI': 12 + Math.random() * 1 - 0.5,
    'LTC': 100 + Math.random() * 5 - 2.5,
    'BCH': 450 + Math.random() * 20 - 10,
    'ALGO': 0.35 + Math.random() * 0.05 - 0.025,
    'VET': 0.045 + Math.random() * 0.005 - 0.0025,
    'NEAR': 5.5 + Math.random() * 0.5 - 0.25
  };
};
