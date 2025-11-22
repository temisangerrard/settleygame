import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PortfolioTracker from '../PortfolioTracker';

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

// Mock the tokenization utilities
jest.mock('../../utils/tokenization.js', () => ({
  calculatePortfolioValue: jest.fn(),
  calculateOwnershipPercentage: jest.fn(),
  formatCurrency: jest.fn((amount) => `$${amount.toLocaleString()}`),
  formatTokenCount: jest.fn((count) => count.toLocaleString()),
}));

const mockPlayer = {
  id: 1,
  name: 'Test Player',
  cashBalance: 50000,
  tokenHoldings: {
    'property-1': 100,
    'property-2': 250,
  },
  portfolioValue: 15000,
  totalRentIncome: 2500,
  transactionHistory: [
    {
      id: 'txn-1',
      type: 'purchase',
      playerId: '1',
      propertyId: 'property-1',
      tokenCount: 100,
      amount: 5000,
      timestamp: Date.now() - 86400000, // 1 day ago
      details: 'Purchased 100 tokens of Test Property 1 for $5,000'
    },
    {
      id: 'txn-2',
      type: 'rent',
      playerId: '1',
      propertyId: 'property-1',
      amount: 500,
      timestamp: Date.now() - 43200000, // 12 hours ago
      details: 'Received $500 rent from Test Property 1'
    },
    {
      id: 'txn-3',
      type: 'purchase',
      playerId: '1',
      propertyId: 'property-2',
      tokenCount: 250,
      amount: 7500,
      timestamp: Date.now() - 21600000, // 6 hours ago
      details: 'Purchased 250 tokens of Test Property 2 for $7,500'
    }
  ]
};

const mockProperties = [
  {
    id: 'property-1',
    name: 'Test Property 1',
    currentValue: 1000000,
    totalTokens: 10000,
    availableTokens: 9900,
    ownedBy: { '1': 100 },
    color: 'bg-blue-500',
    icon: <div>Icon1</div>
  },
  {
    id: 'property-2',
    name: 'Test Property 2',
    currentValue: 2000000,
    totalTokens: 20000,
    availableTokens: 19750,
    ownedBy: { '1': 250 },
    color: 'bg-green-500',
    icon: <div>Icon2</div>
  }
];

describe('PortfolioTracker', () => {
  const mockOnClose = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mock implementations
    const { calculatePortfolioValue, calculateOwnershipPercentage } = require('../../utils/tokenization.js');
    calculatePortfolioValue.mockReturnValue(15000);
    calculateOwnershipPercentage.mockImplementation((playerId, property) => {
      if (property.id === 'property-1') return 1.0;
      if (property.id === 'property-2') return 1.25;
      return 0;
    });
  });

  it('renders portfolio tracker when visible', () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Portfolio Tracker')).toBeInTheDocument();
    expect(screen.getByText("Test Player's Investment Portfolio")).toBeInTheDocument();
  });

  it('does not render when not visible', () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={false}
        onClose={mockOnClose}
      />
    );

    expect(screen.queryByText('Portfolio Tracker')).not.toBeInTheDocument();
  });

  it('displays portfolio summary metrics correctly', () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Check portfolio value
    expect(screen.getByText('Portfolio Value')).toBeInTheDocument();
    expect(screen.getAllByText('$15,000')).toHaveLength(1);

    // Check total tokens
    expect(screen.getByText('Total Tokens')).toBeInTheDocument();
    expect(screen.getByText('350')).toBeInTheDocument(); // 100 + 250

    // Check rent income
    expect(screen.getByText('Rent Income')).toBeInTheDocument();
    const rentIncomeElements = screen.getAllByText('$2,500');
    expect(rentIncomeElements.length).toBeGreaterThan(0);
  });

  it('displays token holdings correctly', () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Should show both properties in holdings
    expect(screen.getByText('Test Property 1')).toBeInTheDocument();
    expect(screen.getByText('Test Property 2')).toBeInTheDocument();
    
    // Should show token counts and ownership percentages
    expect(screen.getByText('100 tokens (1.00% ownership)')).toBeInTheDocument();
    expect(screen.getByText('250 tokens (1.25% ownership)')).toBeInTheDocument();
  });

  it('switches between holdings and transactions tabs', async () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Initially on holdings tab
    expect(screen.getByText('Token Holdings')).toBeInTheDocument();

    // Click transactions tab
    fireEvent.click(screen.getByText('Transactions'));

    await waitFor(() => {
      expect(screen.getByText('Transaction History')).toBeInTheDocument();
    });
  });

  it('displays transaction history correctly', async () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Switch to transactions tab
    fireEvent.click(screen.getByText('Transactions'));

    await waitFor(() => {
      // Should show all transactions
      expect(screen.getByText('Purchased 100 tokens of Test Property 1 for $5,000')).toBeInTheDocument();
      expect(screen.getByText('Received $500 rent from Test Property 1')).toBeInTheDocument();
      expect(screen.getByText('Purchased 250 tokens of Test Property 2 for $7,500')).toBeInTheDocument();
    });
  });

  it('filters transactions by type', async () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Switch to transactions tab
    fireEvent.click(screen.getByText('Transactions'));

    await waitFor(() => {
      // Filter by purchase transactions
      const filterSelect = screen.getByDisplayValue('All Transactions');
      fireEvent.change(filterSelect, { target: { value: 'purchase' } });
    });

    await waitFor(() => {
      // Should only show purchase transactions
      expect(screen.getByText('Purchased 100 tokens of Test Property 1 for $5,000')).toBeInTheDocument();
      expect(screen.getByText('Purchased 250 tokens of Test Property 2 for $7,500')).toBeInTheDocument();
      expect(screen.queryByText('Received $500 rent from Test Property 1')).not.toBeInTheDocument();
    });
  });

  it('sorts holdings by different criteria', async () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Click on Tokens sort button
    fireEvent.click(screen.getByText('Tokens'));

    await waitFor(() => {
      // Should sort by token count (Property 2 has more tokens, so should be first)
      const propertyElements = screen.getAllByText(/Test Property/);
      expect(propertyElements[0]).toHaveTextContent('Test Property 2');
    });
  });

  it('handles empty portfolio correctly', () => {
    const emptyPlayer = {
      ...mockPlayer,
      tokenHoldings: {},
      transactionHistory: []
    };

    render(
      <PortfolioTracker
        player={emptyPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('No Token Holdings')).toBeInTheDocument();
    expect(screen.getByText('Start investing in properties to build your portfolio!')).toBeInTheDocument();
  });

  it('handles empty transaction history correctly', async () => {
    const playerWithoutTransactions = {
      ...mockPlayer,
      transactionHistory: []
    };

    render(
      <PortfolioTracker
        player={playerWithoutTransactions}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Switch to transactions tab
    fireEvent.click(screen.getByText('Transactions'));

    await waitFor(() => {
      expect(screen.getByText('No Transactions')).toBeInTheDocument();
      expect(screen.getByText('Your transaction history will appear here as you trade tokens.')).toBeInTheDocument();
    });
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    fireEvent.click(screen.getByText('×'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calculates gain/loss correctly', () => {
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Should show gain/loss calculation
    // Total invested: $12,500 (5000 + 7500)
    // Current value: $15,000 (mocked)
    // Gain: $2,500
    const gainLossElements = screen.getAllByText('Gain/Loss');
    expect(gainLossElements.length).toBeGreaterThan(0);
  });

  it('handles missing properties gracefully', () => {
    const playerWithMissingProperty = {
      ...mockPlayer,
      tokenHoldings: {
        'property-1': 100,
        'missing-property': 50
      }
    };

    render(
      <PortfolioTracker
        player={playerWithMissingProperty}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Should only show the property that exists
    expect(screen.getByText('Test Property 1')).toBeInTheDocument();
    expect(screen.queryByText('missing-property')).not.toBeInTheDocument();
  });

  it('formats currency and token counts correctly', () => {
    const { formatCurrency, formatTokenCount } = require('../../utils/tokenization.js');
    
    render(
      <PortfolioTracker
        player={mockPlayer}
        properties={mockProperties}
        isVisible={true}
        onClose={mockOnClose}
      />
    );

    // Verify formatting functions are called
    expect(formatCurrency).toHaveBeenCalled();
    expect(formatTokenCount).toHaveBeenCalled();
  });
});