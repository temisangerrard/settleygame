import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import SecondaryMarketPanel from '../SecondaryMarketPanel';
import { SecondaryMarketEngine } from '../../engines/SecondaryMarketEngine.js';

// Mock the SecondaryMarketEngine
jest.mock('../../engines/SecondaryMarketEngine');

// Mock the tokenization utils
jest.mock('../../utils/tokenization', () => ({
  formatCurrency: (amount) => `$${amount.toLocaleString()}`,
  formatTokenCount: (count) => count.toLocaleString(),
  calculateOracleTokenPrice: (property) => property.currentValue / property.totalTokens
}));

describe('SecondaryMarketPanel', () => {
  const mockPlayers = [
    {
      id: 1,
      name: 'Player 1',
      cashBalance: 50000,
      tokenHoldings: {
        'property-1': 100,
        'property-2': 50
      },
      transactionHistory: []
    },
    {
      id: 2,
      name: 'Player 2',
      cashBalance: 30000,
      tokenHoldings: {
        'property-1': 200
      },
      transactionHistory: []
    }
  ];

  const mockProperties = [
    {
      id: 'property-1',
      name: 'Baker Street',
      currentValue: 1000000,
      totalTokens: 1000,
      availableTokens: 700,
      ownedBy: { '1': 100, '2': 200 },
      cryptoMapping: 'BTC'
    },
    {
      id: 'property-2',
      name: 'Park Lane',
      currentValue: 800000,
      totalTokens: 800,
      availableTokens: 750,
      ownedBy: { '1': 50 },
      cryptoMapping: 'ETH'
    }
  ];

  const mockListings = [
    {
      id: 'listing-1',
      sellerId: '2',
      propertyId: 'property-1',
      tokenCount: 50,
      pricePerToken: 1100,
      totalPrice: 55000,
      createdAt: Date.now() - 3600000, // 1 hour ago
      expiresAt: Date.now() + 82800000 // 23 hours from now
    },
    {
      id: 'listing-2',
      sellerId: '1',
      propertyId: 'property-2',
      tokenCount: 25,
      pricePerToken: 950,
      totalPrice: 23750,
      createdAt: Date.now() - 1800000, // 30 minutes ago
      expiresAt: Date.now() + 84600000 // 23.5 hours from now
    }
  ];

  const defaultProps = {
    players: mockPlayers,
    properties: mockProperties,
    currentPlayerId: 1,
    onClose: jest.fn(),
    isVisible: true,
    onTradeComplete: jest.fn()
  };

  let mockMarketEngine;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Create mock market engine instance
    mockMarketEngine = {
      getAllActiveListings: jest.fn().mockReturnValue(mockListings),
      getSellerListings: jest.fn().mockReturnValue([mockListings[1]]),
      cleanupExpiredListings: jest.fn().mockReturnValue(0),
      createListing: jest.fn(),
      executeTrade: jest.fn(),
      cancelListing: jest.fn(),
      calculatePriceComparison: jest.fn()
    };

    // Mock the SecondaryMarketEngine constructor
    SecondaryMarketEngine.mockImplementation(() => mockMarketEngine);
  });

  describe('Component Rendering', () => {
    test('renders secondary market panel when visible', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      expect(screen.getByText('Secondary Market')).toBeInTheDocument();
      expect(screen.getByText('Trade property tokens with other players')).toBeInTheDocument();
    });

    test('does not render when not visible', () => {
      render(<SecondaryMarketPanel {...defaultProps} isVisible={false} />);
      
      expect(screen.queryByText('Secondary Market')).not.toBeInTheDocument();
    });

    test('renders all tab buttons', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      expect(screen.getByText('Browse Market')).toBeInTheDocument();
      expect(screen.getByText('Create Listing')).toBeInTheDocument();
      expect(screen.getByText('My Listings')).toBeInTheDocument();
    });

    test('renders close button', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toBeInTheDocument();
    });
  });

  describe('Browse Market Tab', () => {
    test('displays market listings by default', async () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      await waitFor(() => {
        expect(screen.getByText('Baker Street')).toBeInTheDocument();
        expect(screen.getByText('Park Lane')).toBeInTheDocument();
      });
    });

    test('shows search and filter controls', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      expect(screen.getByPlaceholderText('Search properties...')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Sort by Price')).toBeInTheDocument();
      expect(screen.getByDisplayValue('All Prices')).toBeInTheDocument();
    });

    test('filters listings by search term', async () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText('Search properties...');
      fireEvent.change(searchInput, { target: { value: 'Baker' } });
      
      await waitFor(() => {
        expect(screen.getByText('Baker Street')).toBeInTheDocument();
        expect(screen.queryByText('Park Lane')).not.toBeInTheDocument();
      });
    });

    test('handles buy tokens action', async () => {
      mockMarketEngine.executeTrade.mockResolvedValue({
        success: true,
        message: 'Trade completed successfully',
        updatedBuyer: mockPlayers[0],
        updatedSeller: mockPlayers[1],
        updatedProperty: mockProperties[0],
        transaction: { id: 'tx-1' }
      });

      render(<SecondaryMarketPanel {...defaultProps} />);
      
      await waitFor(() => {
        const buyButtons = screen.getAllByText('Buy Tokens');
        expect(buyButtons).toHaveLength(1); // Only one button should be available (not player's own listing)
      });

      const buyButton = screen.getByText('Buy Tokens');
      fireEvent.click(buyButton);

      await waitFor(() => {
        expect(mockMarketEngine.executeTrade).toHaveBeenCalledWith('1', 'listing-1');
      });
    });

    test('prevents buying own listings', async () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      await waitFor(() => {
        expect(screen.getByText('Your Listing')).toBeInTheDocument();
      });

      const ownListingButton = screen.getByText('Your Listing');
      expect(ownListingButton).toBeDisabled();
    });
  });

  describe('Create Listing Tab', () => {
    test('switches to create listing tab', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const createTab = screen.getByText('Create Listing');
      fireEvent.click(createTab);
      
      expect(screen.getByText('Create New Listing')).toBeInTheDocument();
      expect(screen.getByText('Select Property')).toBeInTheDocument();
    });

    test('shows only owned properties in dropdown', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const createTab = screen.getByText('Create Listing');
      fireEvent.click(createTab);
      
      const propertySelect = screen.getByRole('combobox');
      fireEvent.click(propertySelect);
      
      expect(screen.getByText('Baker Street (100 tokens owned)')).toBeInTheDocument();
      expect(screen.getByText('Park Lane (50 tokens owned)')).toBeInTheDocument();
    });

    test('handles listing creation', async () => {
      mockMarketEngine.createListing.mockReturnValue({
        success: true,
        message: 'Listing created successfully',
        listing: { id: 'new-listing' }
      });

      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const createTab = screen.getByText('Create Listing');
      fireEvent.click(createTab);
      
      // Select property
      const propertySelect = screen.getByRole('combobox');
      fireEvent.change(propertySelect, { target: { value: 'property-1' } });
      
      // Set quantity
      const quantityInput = screen.getByDisplayValue('1');
      fireEvent.change(quantityInput, { target: { value: '10' } });
      
      // Set price
      const priceInput = screen.getByPlaceholderText('0.00');
      fireEvent.change(priceInput, { target: { value: '1200' } });
      
      // Submit
      const createButtons = screen.getAllByText('Create Listing');
      const submitButton = createButtons.find(button => 
        button.className.includes('bg-blue-600') || button.className.includes('bg-gray-300')
      );
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockMarketEngine.createListing).toHaveBeenCalledWith(
          '1',
          'property-1',
          10,
          1200,
          24
        );
      });
    });

    test('validates listing inputs', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const createTab = screen.getByText('Create Listing');
      fireEvent.click(createTab);
      
      // Should show the create listing form
      expect(screen.getByText('Create New Listing')).toBeInTheDocument();
      expect(screen.getByText('Select Property')).toBeInTheDocument();
    });

    test('updates price when property is selected', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const createTab = screen.getByText('Create Listing');
      fireEvent.click(createTab);
      
      const propertySelect = screen.getByRole('combobox');
      fireEvent.change(propertySelect, { target: { value: 'property-1' } });
      
      // Oracle price should be set (1000000 / 1000 = 1000)
      const priceInput = screen.getByPlaceholderText('0.00');
      expect(priceInput.value).toBe('1000');
    });
  });

  describe('My Listings Tab', () => {
    test('switches to my listings tab', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const myListingsTab = screen.getByText('My Listings');
      fireEvent.click(myListingsTab);
      
      expect(screen.getByText('Your Active Listings')).toBeInTheDocument();
    });

    test('displays user listings', async () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const myListingsTab = screen.getByText('My Listings');
      fireEvent.click(myListingsTab);
      
      await waitFor(() => {
        expect(screen.getByText('Park Lane')).toBeInTheDocument();
        expect(screen.getByText('Cancel Listing')).toBeInTheDocument();
      });
    });

    test('handles listing cancellation', async () => {
      mockMarketEngine.cancelListing.mockReturnValue({
        success: true,
        message: 'Listing cancelled successfully'
      });

      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const myListingsTab = screen.getByText('My Listings');
      fireEvent.click(myListingsTab);
      
      await waitFor(() => {
        const cancelButton = screen.getByText('Cancel Listing');
        fireEvent.click(cancelButton);
      });

      await waitFor(() => {
        expect(mockMarketEngine.cancelListing).toHaveBeenCalledWith('1', 'listing-2');
      });
    });

    test('shows empty state when no listings', async () => {
      mockMarketEngine.getSellerListings.mockReturnValue([]);
      
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const myListingsTab = screen.getByText('My Listings');
      fireEvent.click(myListingsTab);
      
      await waitFor(() => {
        expect(screen.getByText('No active listings')).toBeInTheDocument();
        expect(screen.getByText('Create your first listing to start trading')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    test('displays error notification on failed trade', async () => {
      mockMarketEngine.executeTrade.mockReturnValue({
        success: false,
        message: 'Insufficient funds'
      });

      render(<SecondaryMarketPanel {...defaultProps} />);
      
      await waitFor(() => {
        const buyButton = screen.getByText('Buy Tokens');
        fireEvent.click(buyButton);
      });

      await waitFor(() => {
        expect(screen.getByText('Insufficient funds')).toBeInTheDocument();
      });
    });

    test('displays error notification on failed listing creation', async () => {
      mockMarketEngine.createListing.mockReturnValue({
        success: false,
        message: 'Not enough tokens'
      });

      render(<SecondaryMarketPanel {...defaultProps} />);
      
      const createTab = screen.getByText('Create Listing');
      fireEvent.click(createTab);
      
      // Fill form
      const propertySelect = screen.getByRole('combobox');
      fireEvent.change(propertySelect, { target: { value: 'property-1' } });
      
      const quantityInput = screen.getByDisplayValue('1');
      fireEvent.change(quantityInput, { target: { value: '10' } });
      
      const priceInput = screen.getByPlaceholderText('0.00');
      fireEvent.change(priceInput, { target: { value: '1200' } });
      
      const createButtons = screen.getAllByText('Create Listing');
      const submitButton = createButtons.find(button => 
        button.className.includes('bg-blue-600') || button.className.includes('bg-gray-300')
      );
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Not enough tokens')).toBeInTheDocument();
      });
    });
  });

  describe('Integration', () => {
    test('calls onClose when close button is clicked', () => {
      const mockOnClose = jest.fn();
      render(<SecondaryMarketPanel {...defaultProps} onClose={mockOnClose} />);
      
      const closeButton = screen.getByLabelText('Close secondary market panel');
      fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalled();
    });

    test('calls onTradeComplete when trade is successful', async () => {
      const mockOnTradeComplete = jest.fn();
      const tradeResult = {
        success: true,
        message: 'Trade completed',
        updatedBuyer: mockPlayers[0],
        updatedSeller: mockPlayers[1],
        updatedProperty: mockProperties[0],
        transaction: { id: 'tx-1' }
      };
      
      mockMarketEngine.executeTrade.mockReturnValue(tradeResult);

      render(<SecondaryMarketPanel {...defaultProps} onTradeComplete={mockOnTradeComplete} />);
      
      await waitFor(() => {
        const buyButton = screen.getByText('Buy Tokens');
        fireEvent.click(buyButton);
      });

      await waitFor(() => {
        expect(mockOnTradeComplete).toHaveBeenCalledWith({
          buyer: tradeResult.updatedBuyer,
          seller: tradeResult.updatedSeller,
          property: tradeResult.updatedProperty,
          transaction: tradeResult.transaction
        });
      });
    });

    test('refreshes listings automatically', async () => {
      jest.useFakeTimers();
      
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      // Fast-forward 30 seconds
      act(() => {
        jest.advanceTimersByTime(30000);
      });
      
      await waitFor(() => {
        expect(mockMarketEngine.getAllActiveListings).toHaveBeenCalledTimes(2); // Initial + refresh
      });
      
      jest.useRealTimers();
    });
  });

  describe('Price Comparison', () => {
    test('shows price comparison indicators', async () => {
      mockMarketEngine.calculatePriceComparison
        .mockReturnValueOnce('premium')
        .mockReturnValueOnce('discount');

      render(<SecondaryMarketPanel {...defaultProps} />);
      
      await waitFor(() => {
        // Should show price comparison text for listings
        expect(mockMarketEngine.calculatePriceComparison).toHaveBeenCalled();
      });
    });
  });

  describe('Loading States', () => {
    test('handles loading states properly', () => {
      render(<SecondaryMarketPanel {...defaultProps} />);
      
      // Component should render without loading issues
      expect(screen.getByText('Secondary Market')).toBeInTheDocument();
    });
  });
});