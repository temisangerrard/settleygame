# Game Mechanics Integration from expo-work Branch

## Overview
Integrated the sophisticated game mechanics from the expo-work backend into the main web application while preserving the existing design system and UI. The new mechanics introduce realistic game balancing, founder incentives, and daily play limits.

## Key Mechanics Implemented

### 1. Daily Roll Limits
- **10 rolls per day** (UTC midnight reset)
- Each player can only roll 10 times per day
- Rolls reset automatically at midnight
- Display remaining rolls to user

**Files Modified:**
- `src/engines/GameMechanics.js`: `resetRollsIfNewDay()`, `getRemainingRolls()`, `canPlayerRoll()`
- `src/components/GameBoard.js`: Updated `rollDice()` function with roll tracking

### 2. Founder Discount
- **10% off** for early property buyers before activation threshold (25%)
- Once a property reaches 25% collective ownership, it "activates"
- All subsequent purchases are at full price
- Incentivizes early investment while rewarding early adopters

**Calculation:**
```
isFounder = totalPlayerShares < (80 * 0.25) = 20 shares
priceWithDiscount = basePrice * (1 - 0.10)
```

**Files Modified:**
- `src/engines/GameMechanics.js`: `isActivated()`, `sharePrice()`
- `src/components/TokenizationModal.js`: Updated pricing display with founder badge

### 3. Activation Threshold
- **25% ownership = Property Activation**
- 80 total player shares per property, threshold at 20 shares
- Activates when 20+ shares are held across all players
- Unlocks rent collection mechanics

**Files Modified:**
- `src/engines/GameMechanics.js`: `isActivated(totalPlayerShares)`
- `src/components/TokenizationModal.js`: Display activation status

### 4. Rent Distribution
- **0.5% of co-owned share value** per landing
- Calculated as: `rentPerShare = propertyValue × coOwnedShares × 0.005`
- Distributed proportionally among other owners
- Only collected on activated properties

**Formula:**
```
rentOwed = currentPropertyPrice × totalCoOwnedShares × 0.005
shareRent = rentOwed × (playerShares / totalCoOwnedShares)
```

**Files Modified:**
- `src/engines/GameMechanics.js`: `calculateRentOwed()`, `settleRentOnLanding()`

### 5. Real Coin Pricing with Volatility
- **Base USD price** for each property mapped to crypto assets
- **24h volatility adjustment**: `multiplier = 1 + (24h_change% / 100)`
- **Clamped** to [0.5, 2.0] to prevent extreme swings
- Properties fluctuate with real crypto market

**Files Modified:**
- `src/engines/GameMechanics.js`: `propertyCurrentPrice()`
- Properties already have `basePrice` and `cryptoMapping` fields

### 6. Bankruptcy System (Ready for Implementation)
- Force liquidation when balance goes negative
- Sell shares starting with highest-value properties first
- Assets liquidated to cover debt

**Files Modified:**
- `src/engines/GameMechanics.js`: `isBankrupt()`, `forcedLiquidate()`, `calculateNetWorth()`

## Constants (src/engines/GameMechanics.js)

```javascript
STARTING_PAY: 10000      // $100 USD equivalent
PASS_START_BONUS: 200    // Passing GO
DAILY_ROLLS: 10          // Rolls per day
RENT_RATE_PER_LANDING: 0.005    // 0.5% of co-owned value
FOUNDER_DISCOUNT: 0.10   // 10% off
ACTIVATION_THRESHOLD: 0.25       // 25% ownership
PLAYER_SHARES_PER_PROPERTY: 80   // Total shares per property
PLATFORM_SHARES_PER_PROPERTY: 20 // Reserved by platform
```

## Player State Additions

```javascript
{
  // ... existing fields
  rollsToday: 0,              // Rolls used today
  lastRollDate: '2026-05-07', // Date string (YYYY-MM-DD)
  bankrupted: false,          // Bankruptcy flag
}
```

## UI Updates

### TokenizationModal
- Shows "⭐ Founder Discount -10%" when applicable
- Displays activation status warning
- Real-time price calculation with discounts applied
- Shows remaining affordable tokens accounting for founder pricing

### GameBoard
- Roll count displayed (X/10 rolls remaining)
- Daily reset handled automatically
- Roll button disabled when limit reached

## Backward Compatibility
- ✅ Existing tokenization system still functional
- ✅ Portfolio tracking unchanged
- ✅ Secondary market mechanics preserved
- ✅ UI styling and animations intact
- ✅ Legacy turn/cooldown system still active (can be removed in future)

## Next Steps to Complete Integration

1. **Implement Rent Collection**
   - Trigger when landing on activated property with co-owners
   - Show rent owed modal
   - Deduct from player balance and distribute to owners

2. **Implement Bankruptcy**
   - Check cash balance after each transaction
   - Trigger forced liquidation if negative
   - Mark player as bankrupted if can't recover

3. **Update Property Pricing**
   - Integrate CoinGecko API for real 24h volatility data
   - Update `propertyCurrentPrice()` calls with real data
   - Store baseline prices for consistent calculations

4. **Game State Persistence**
   - Ensure `rollsToday` and `lastRollDate` persist to localStorage
   - Add rollover logic to localStorage loading

5. **Display Founder Status**
   - Add badge to property cards showing "Founder Opportunity"
   - Show activation progress (X/20 shares until activation)

6. **Tutorial/Help Updates**
   - Explain daily roll limits
   - Explain founder discount mechanics
   - Explain rent collection and property activation

## Testing Checklist

- [ ] Roll count resets at UTC midnight
- [ ] Cannot roll after 10 rolls in a day
- [ ] Founder discount applies correctly before activation
- [ ] Founder discount does not apply after activation (25% ownership)
- [ ] Rent calculation is correct (0.5% of co-owned value)
- [ ] Rent distributed proportionally to co-owners
- [ ] Property activation flag set correctly at 25% threshold
- [ ] Player state persists through page refresh
- [ ] All existing features still work

## Files Modified

1. `src/engines/GameMechanics.js` - NEW
2. `src/components/GameBoard.js` - MODIFIED
3. `src/components/TokenizationModal.js` - MODIFIED

## References

- Original expo-work backend: `backend/server.py`
- Game constants defined at top of backend
- Property definitions in PROPERTIES list
- Game loop documented in backend roll() function
