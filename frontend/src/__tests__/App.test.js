import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// Mock the game data
jest.mock('../data/gameData.json', () => ({
  locations: [
    {
      id: 'location1',
      name: 'Test Location',
      description: 'A test location for unit testing',
      coordinates: { lat: 53.3498, lng: -6.2603 },
      tasks: [
        {
          id: 'task1',
          question: 'What is the test answer?',
          answer: 'test',
          points: 10
        }
      ]
    }
  ],
  characters: [
    {
      id: 'koj',
      name: 'Koj',
      description: 'The treasure hunt guide'
    }
  ]
}));

describe('App Component', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  test('renders app without crashing', () => {
    render(<App />);
    expect(document.body).toBeInTheDocument();
  });

  test('displays welcome screen on first load', () => {
    render(<App />);
    // This would depend on your actual app structure
    // expect(screen.getByText(/welcome/i)).toBeInTheDocument();
  });

  test('handles responsive design breakpoints', () => {
    // Test mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 667,
    });

    render(<App />);
    
    // Trigger resize event
    fireEvent(window, new Event('resize'));
    
    // Test that mobile layout is applied
    // This would depend on your actual responsive implementation
  });

  test('handles touch interactions', async () => {
    const user = userEvent.setup();
    render(<App />);
    
    // Test touch events if you have interactive elements
    // const button = screen.getByRole('button');
    // await user.click(button);
    // expect(button).toHaveClass('active');
  });

  test('manages game state correctly', async () => {
    render(<App />);
    
    // Test game state management
    // This would depend on your actual state management implementation
  });

  test('handles offline functionality', () => {
    // Mock offline state
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });

    render(<App />);
    
    // Test offline behavior
    // This would depend on your offline implementation
  });

  test('accessibility compliance', () => {
    render(<App />);
    
    // Test for proper ARIA labels, roles, etc.
    // const mainContent = screen.getByRole('main');
    // expect(mainContent).toBeInTheDocument();
    
    // Test keyboard navigation
    // const focusableElements = screen.getAllByRole('button');
    // focusableElements.forEach(element => {
    //   expect(element).toHaveAttribute('tabIndex');
    // });
  });

  test('performance metrics tracking', () => {
    const mockGetCLS = jest.fn();
    const mockGetFID = jest.fn();
    const mockGetLCP = jest.fn();

    jest.doMock('web-vitals', () => ({
      getCLS: mockGetCLS,
      getFID: mockGetFID,
      getLCP: mockGetLCP,
    }));

    render(<App />);

    // Verify performance metrics are being tracked
    // expect(mockGetCLS).toHaveBeenCalled();
    // expect(mockGetFID).toHaveBeenCalled();
    // expect(mockGetLCP).toHaveBeenCalled();
  });
});