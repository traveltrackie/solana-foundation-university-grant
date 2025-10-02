import React from 'react';
import { render, screen } from '@testing-library/react';
import TaskSuccessView from '../../components/Views/TaskSuccessView';

// Mock the game store
const mockGameStore = {
  currentStep: 'task_success',
  progressToAd: jest.fn(),
  getCurrentLocationData: jest.fn(),
  tokensEarned: 100,
  currentLocationIndex: 0,
  locations: [
    { id: 0, name: 'Students Union' },
    { id: 1, name: 'Trophy Cabinet' }
  ]
};

jest.mock('../../state/gameStore', () => ({
  useGameStore: () => mockGameStore
}));

// Mock setTimeout for auto-progression
jest.useFakeTimers();

describe('TaskSuccessView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup getCurrentLocationData to return location with completion message
    mockGameStore.getCurrentLocationData.mockReturnValue({
      task: {
        completion_message: "Sweet! Im gonna play all those games! And probably cycle into college!"
      }
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  test('renders success message when in task_success step', () => {
    render(<TaskSuccessView />);
    
    expect(screen.getByText('Task Complete!')).toBeInTheDocument();
    expect(screen.getByText(/Sweet! Im gonna play all those games!/)).toBeInTheDocument();
    expect(screen.getByText('+20 Tokens Earned!')).toBeInTheDocument();
  });

  test('renders default completion message when location has no completion message', () => {
    mockGameStore.getCurrentLocationData.mockReturnValue({
      task: {}
    });
    
    render(<TaskSuccessView />);
    
    expect(screen.getByText("Excellent work! You've successfully completed this challenge.")).toBeInTheDocument();
  });

  test('shows countdown and auto-progresses to advertisement', () => {
    render(<TaskSuccessView />);
    
    // Should show initial countdown
    expect(screen.getByText('3s')).toBeInTheDocument();
    
    // Fast-forward 1 second
    jest.advanceTimersByTime(1000);
    expect(screen.getByText('2s')).toBeInTheDocument();
    
    // Fast-forward another second
    jest.advanceTimersByTime(1000);
    expect(screen.getByText('1s')).toBeInTheDocument();
    
    // Fast-forward final second + transition delay
    jest.advanceTimersByTime(1500);
    
    expect(mockGameStore.progressToAd).toHaveBeenCalledTimes(1);
  });

  test('shows transition state after countdown', () => {
    render(<TaskSuccessView />);
    
    // Fast-forward through countdown
    jest.advanceTimersByTime(3000);
    
    expect(screen.getByText(/Transitioning to campus services advertisement/)).toBeInTheDocument();
  });

  test('does not render when not in task_success step', () => {
    mockGameStore.currentStep = 'location_task';
    
    const { container } = render(<TaskSuccessView />);
    
    expect(container.firstChild).toBeNull();
  });

  test('renders next step message', () => {
    render(<TaskSuccessView />);
    
    expect(screen.getByText(/Get ready for a special campus service advertisement!/)).toBeInTheDocument();
    expect(screen.getByText(/Automatically continuing in 3 seconds.../)).toBeInTheDocument();
  });
});