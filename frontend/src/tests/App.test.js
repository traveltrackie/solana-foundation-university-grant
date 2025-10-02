import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

// Mock the game store
jest.mock('../state/gameStore', () => ({
  useGameStore: () => ({
    gameStarted: false,
    currentStep: 'not_started',
    isLoading: false,
    error: null,
    setError: jest.fn(),
    getIsGameCompleted: () => false
  })
}));

test('renders start screen when game not started', () => {
  render(<App />);
  const titleElement = screen.getByText(/Student Orientation/i);
  expect(titleElement).toBeInTheDocument();
});

test('renders let\'s go button', () => {
  render(<App />);
  const buttonElement = screen.getByText(/Let's Go!/i);
  expect(buttonElement).toBeInTheDocument();
});