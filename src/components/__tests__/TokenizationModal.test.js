import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import TokenizationModal from '../TokenizationModal';

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }) => <>{children}</>
}));

describe('TokenizationModal', () => {
  const mockProperty = {
    id: '2',
    name: 'Baker Street',
    twoLiner: 'The iconic avenue in London.',
    currentValue: 1000000,
    totalTokens: 1000000,
    availableTokens: 800000,
    cryptoMapping: 'BTC',
    ownedBy: { '1': 200000 },
    lore: 'An old, charming street known for its historic homes.',
    color: 'bg-blue-200',
    icon: <div>🏠</div>
  };

  const mockPlayer = {
    id: 1,
    name: 'Player 1',
    cashBalance: 50000,
    tokenHoldings: { '2': 200000 },
    portfolioValue: 200000,
    totalRentIncome: 0,
    transactionHistory: []
  };

  const mockProps = {
    property: mockProperty,
    player: mockPlayer,
    isVisible: true,
    onClose: jest.fn(),
    onPurchase: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders modal when visible', () => {
    render(<TokenizationModal {...mockProps} />);
    
    expect(screen.getByText('Baker Street')).toBeInTheDocument();
    expect(screen.getByText('The iconic avenue in London.')).toBeInTheDocument();
  });

  test('does not render when not visible', () => {
    render(<TokenizationModal {...mockProps} isVisible={false} />);
    
    expect(screen.queryByText('Baker Street')).not.toBeInTheDocument();
  });

  test('handles token quantity input changes', () => {
    render(<TokenizationModal {...mockProps} />);
    
    const quantityInput = screen.getByPlaceholderText('Enter quantity');
    fireEvent.change(quantityInput, { target: { value: '100' } });
    
    expect(quantityInput.value).toBe('100');
  });

  test('calls onClose when cancel button is clicked', () => {
    render(<TokenizationModal {...mockProps} />);
    
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    
    expect(mockProps.onClose).toHaveBeenCalled();
  });

  test('displays property information', () => {
    render(<TokenizationModal {...mockProps} />);
    
    expect(screen.getByText('Property Value')).toBeInTheDocument();
    expect(screen.getByText('Token Price')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Your Share')).toBeInTheDocument();
  });

  test('displays crypto mapping information', () => {
    render(<TokenizationModal {...mockProps} />);
    
    expect(screen.getByText('Volatility linked to Bitcoin')).toBeInTheDocument();
  });

  test('displays property lore', () => {
    render(<TokenizationModal {...mockProps} />);
    
    expect(screen.getByText('About this Property')).toBeInTheDocument();
    expect(screen.getByText('An old, charming street known for its historic homes.')).toBeInTheDocument();
  });
});