import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AdDisplayView from '../../components/Views/AdDisplayView';

// Mock the game store with advertisement data
const mockGameStore = {
  currentStep: 'location_ad',
  currentLocationIndex: 0,
  pendingReturnReward: false,
  locations: [
    {
      id: 0,
      name: "Students' Union",
      advertisement: {
        id: "su_services_ad",
        title: "Students' Union Services",
        type: "interactive",
        content: {
          headline: "Make Your Voice Heard!",
          description: "Join student societies, attend events, and get support when you need it most.",
          services: [
            "🎭 Join 50+ Student Societies",
            "🎫 Discounted Event Tickets"
          ],
          callToAction: "Visit the Students' Union desk to get involved!",
          interactiveElements: [
            {
              type: "button",
              text: "Browse Societies",
              action: "external_link",
              url: "https://www.tudublin.ie/explore/student-life/",
              tokenReward: 50
            }
          ]
        },
        campusRelevant: true,
        studentOriented: true
      }
    }
  ],
  completeLocationAd: jest.fn(),
  getCurrentLocationAd: jest.fn(),
  handleAdInteraction: jest.fn(),
  trackExternalLinkOpened: jest.fn(),
  handleReturnFromExternalLink: jest.fn()
};

jest.mock('../../state/gameStore', () => ({
  useGameStore: () => mockGameStore
}));

describe('AdDisplayView', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Setup getCurrentLocationAd to return the advertisement
    mockGameStore.getCurrentLocationAd.mockReturnValue(
      mockGameStore.locations[0].advertisement
    );
  });

  test('renders advertisement content when location has ad data', () => {
    render(<AdDisplayView />);
    
    // Check if advertisement content is displayed
    expect(screen.getByText("Students' Union Services")).toBeInTheDocument();
    expect(screen.getByText("Make Your Voice Heard!")).toBeInTheDocument();
    expect(screen.getByText(/Join student societies, attend events/)).toBeInTheDocument();
  });

  test('renders interactive elements with token rewards', () => {
    render(<AdDisplayView />);
    
    // Check if interactive button is displayed with token reward
    expect(screen.getByText('Browse Societies')).toBeInTheDocument();
    expect(screen.getByText('+50')).toBeInTheDocument();
  });

  test('handles close button click with bonuses', () => {
    render(<AdDisplayView />);
    
    const closeButton = screen.getByLabelText('Close Ad');
    fireEvent.click(closeButton);
    
    // Should show feedback message first
    expect(screen.getByText(/Ad completed!/)).toBeInTheDocument();
    
    // After delay, should call completeLocationAd with bonuses
    setTimeout(() => {
      expect(mockGameStore.completeLocationAd).toHaveBeenCalledWith(0, 0); // No time or interaction bonus initially
    }, 1600);
  });

  test('handles interactive element click with feedback', () => {
    // Mock window.open
    const mockOpen = jest.fn();
    global.window.open = mockOpen;
    
    render(<AdDisplayView />);
    
    const interactiveButton = screen.getByText('Browse Societies');
    fireEvent.click(interactiveButton);
    
    expect(mockGameStore.handleAdInteraction).toHaveBeenCalledWith('button');
    expect(mockGameStore.trackExternalLinkOpened).toHaveBeenCalledWith('https://www.tudublin.ie/explore/student-life/');
    expect(mockOpen).toHaveBeenCalledWith(
      'https://www.tudublin.ie/explore/student-life/',
      '_blank',
      'noopener,noreferrer'
    );
    
    // Should show immediate feedback
    expect(screen.getByText('🪙 +50 tokens earned!')).toBeInTheDocument();
  });

  test('renders fallback content when no advertisement data', () => {
    mockGameStore.getCurrentLocationAd.mockReturnValue(null);
    
    render(<AdDisplayView />);
    
    expect(screen.getByText('Campus Services Advertisement')).toBeInTheDocument();
    expect(screen.getByText(/Discover more about TU Dublin Tallaght/)).toBeInTheDocument();
  });

  test('does not render when not in location_ad step', () => {
    mockGameStore.currentStep = 'location_intro';
    
    const { container } = render(<AdDisplayView />);
    
    expect(container.firstChild).toBeNull();
  });

  test('shows return reward notification when pending return reward', () => {
    mockGameStore.pendingReturnReward = true;
    
    render(<AdDisplayView />);
    
    expect(screen.getByText(/Welcome back! You've earned \+25 tokens/)).toBeInTheDocument();
    expect(screen.getByText(/Return bonus: \+25 tokens waiting!/)).toBeInTheDocument();
  });

  test('shows progress indicator and viewing time', () => {
    render(<AdDisplayView />);
    
    expect(screen.getByText('Step 4/5')).toBeInTheDocument();
    expect(screen.getByText(/Viewing time: 0s/)).toBeInTheDocument();
  });

  test('shows next location preview when available', () => {
    // Add a second location to test next location preview
    mockGameStore.locations.push({
      id: 1,
      name: 'Trophy Cabinet',
      description: 'This is the main building with trophy displays and student services.'
    });
    
    render(<AdDisplayView />);
    
    expect(screen.getByText('Next: Trophy Cabinet')).toBeInTheDocument();
    expect(screen.getByText(/This is the main building with trophy/)).toBeInTheDocument();
  });

  test('handles window focus for return detection', () => {
    mockGameStore.pendingReturnReward = true;
    
    render(<AdDisplayView />);
    
    // Simulate window focus event
    fireEvent.focus(window);
    
    // Wait for the timeout and check if return handler was called
    setTimeout(() => {
      expect(mockGameStore.handleReturnFromExternalLink).toHaveBeenCalled();
    }, 600);
  });
});