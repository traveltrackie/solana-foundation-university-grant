// tests/components/BackButton.test.js
import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import BackButton from '../../components/common/BackButton';

// Mock the game store
const mockGameStore = {
  gameStarted: true,
  currentStep: 'location_directions',
  currentLocationIndex: 1,
  characterStep: 'team_name',
  setCurrentStep: jest.fn(),
  setCurrentLocationIndex: jest.fn(),
  setCharacterStep: jest.fn(),
};

// Mock useGameStore hook
jest.mock('../../state/gameStore', () => ({
  useGameStore: (selector) => selector(mockGameStore),
}));

describe('BackButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders back button when navigation is possible', () => {
    mockGameStore.currentStep = 'location_directions';
    
    render(<BackButton />);
    
    const backButton = screen.getByRole('button', { name: /go back/i });
    expect(backButton).toBeInTheDocument();
  });

  test('does not render when game has not started', () => {
    mockGameStore.gameStarted = false;
    
    const { container } = render(<BackButton />);
    
    expect(container.firstChild).toBeNull();
  });

  test('does not render when back navigation is not possible', () => {
    mockGameStore.currentStep = 'not_started';
    
    const { container } = render(<BackButton />);
    
    expect(container.firstChild).toBeNull();
  });

  test('navigates back from location_directions to location_intro', () => {
    mockGameStore.currentStep = 'location_directions';
    
    render(<BackButton />);
    
    const backButton = screen.getByRole('button', { name: /go back/i });
    fireEvent.click(backButton);
    
    expect(mockGameStore.setCurrentStep).toHaveBeenCalledWith('location_intro');
  });

  test('navigates back from location_task_intro to location_directions', () => {
    mockGameStore.currentStep = 'location_task_intro';
    
    render(<BackButton />);
    
    const backButton = screen.getByRole('button', { name: /go back/i });
    fireEvent.click(backButton);
    
    expect(mockGameStore.setCurrentStep).toHaveBeenCalledWith('location_directions');
  });

  test('navigates back from location_task to location_task_intro', () => {
    mockGameStore.currentStep = 'location_task';
    
    render(<BackButton />);
    
    const backButton = screen.getByRole('button', { name: /go back/i });
    fireEvent.click(backButton);
    
    expect(mockGameStore.setCurrentStep).toHaveBeenCalledWith('location_task_intro');
  });

  test('navigates back in character introduction flow', () => {
    mockGameStore.currentStep = 'character_intro_team_name';
    
    render(<BackButton />);
    
    const backButton = screen.getByRole('button', { name: /go back/i });
    fireEvent.click(backButton);
    
    expect(mockGameStore.setCharacterStep).toHaveBeenCalledWith('group_size');
  });

  test('navigates back to previous location when at location_intro and not first location', () => {
    mockGameStore.currentStep = 'location_intro';
    mockGameStore.currentLocationIndex = 2; // Not first location
    
    render(<BackButton />);
    
    const backButton = screen.getByRole('button', { name: /go back/i });
    fireEvent.click(backButton);
    
    expect(mockGameStore.setCurrentLocationIndex).toHaveBeenCalledWith(1);
    expect(mockGameStore.setCurrentStep).toHaveBeenCalledWith('location_ad');
  });

  test('does not render when at first location intro', () => {
    mockGameStore.currentStep = 'location_intro';
    mockGameStore.currentLocationIndex = 0; // First location
    
    const { container } = render(<BackButton />);
    
    expect(container.firstChild).toBeNull();
  });
});