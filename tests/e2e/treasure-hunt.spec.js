// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Dublin Treasure Hunt E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the application successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Dublin Treasure Hunt/);
  });

  test('should display welcome screen on first visit', async ({ page }) => {
    // Wait for the app to load
    await page.waitForLoadState('networkidle');
    
    // Check for welcome elements
    await expect(page.locator('[data-testid="welcome-screen"]')).toBeVisible();
  });

  test('should create a new game session', async ({ page }) => {
    // Fill in player information
    await page.fill('[data-testid="player-name-input"]', 'Test Player');
    await page.selectOption('[data-testid="group-size-select"]', '4');
    
    // Start the game
    await page.click('[data-testid="start-game-button"]');
    
    // Verify session creation
    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
  });

  test('should navigate between locations', async ({ page }) => {
    // Create session first
    await page.fill('[data-testid="player-name-input"]', 'Test Player');
    await page.selectOption('[data-testid="group-size-select"]', '2');
    await page.click('[data-testid="start-game-button"]');
    
    // Navigate to first location
    await page.click('[data-testid="location-button-0"]');
    
    // Verify location view
    await expect(page.locator('[data-testid="location-view"]')).toBeVisible();
    await expect(page.locator('[data-testid="location-name"]')).toContainText('Location');
  });

  test('should complete a task successfully', async ({ page }) => {
    // Setup game session
    await page.fill('[data-testid="player-name-input"]', 'Test Player');
    await page.selectOption('[data-testid="group-size-select"]', '2');
    await page.click('[data-testid="start-game-button"]');
    
    // Navigate to location and task
    await page.click('[data-testid="location-button-0"]');
    await page.click('[data-testid="start-task-button"]');
    
    // Complete the task
    await page.fill('[data-testid="answer-input"]', 'correct answer');
    await page.click('[data-testid="submit-answer-button"]');
    
    // Verify success
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="points-earned"]')).toContainText('10');
  });

  test('should handle incorrect answers gracefully', async ({ page }) => {
    // Setup and navigate to task
    await page.fill('[data-testid="player-name-input"]', 'Test Player');
    await page.selectOption('[data-testid="group-size-select"]', '2');
    await page.click('[data-testid="start-game-button"]');
    await page.click('[data-testid="location-button-0"]');
    await page.click('[data-testid="start-task-button"]');
    
    // Submit incorrect answer
    await page.fill('[data-testid="answer-input"]', 'wrong answer');
    await page.click('[data-testid="submit-answer-button"]');
    
    // Verify error handling
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="try-again-button"]')).toBeVisible();
  });

  test('should display character interactions', async ({ page }) => {
    // Setup game
    await page.fill('[data-testid="player-name-input"]', 'Test Player');
    await page.selectOption('[data-testid="group-size-select"]', '2');
    await page.click('[data-testid="start-game-button"]');
    
    // Check for character display
    await expect(page.locator('[data-testid="character-koj"]')).toBeVisible();
    
    // Verify GIF character is loaded
    const characterImage = page.locator('[data-testid="character-gif"]');
    await expect(characterImage).toBeVisible();
    await expect(characterImage).toHaveAttribute('src', /\.gif$/);
  });

  test('should be responsive on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Test mobile layout
    await expect(page.locator('[data-testid="mobile-header"]')).toBeVisible();
    
    // Test touch interactions
    await page.tap('[data-testid="start-game-button"]');
    
    // Verify mobile-optimized elements
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const boundingBox = await button.boundingBox();
      if (boundingBox) {
        // Verify minimum touch target size (44px)
        expect(boundingBox.height).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('should handle offline functionality', async ({ page, context }) => {
    // Setup game first
    await page.fill('[data-testid="player-name-input"]', 'Test Player');
    await page.selectOption('[data-testid="group-size-select"]', '2');
    await page.click('[data-testid="start-game-button"]');
    
    // Go offline
    await context.setOffline(true);
    
    // Test offline behavior
    await page.reload();
    await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible();
    
    // Verify cached content is available
    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
  });

  test('should track performance metrics', async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
    
    // Wait for app to fully load
    await page.waitForLoadState('networkidle');
    
    // Get performance metrics
    const performanceMetrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const metrics = {};
          
          entries.forEach((entry) => {
            if (entry.entryType === 'navigation') {
              metrics.loadTime = entry.loadEventEnd - entry.loadEventStart;
              metrics.domContentLoaded = entry.domContentLoadedEventEnd - entry.domContentLoadedEventStart;
            }
          });
          
          resolve(metrics);
        }).observe({ entryTypes: ['navigation'] });
      });
    });
    
    // Verify performance is within acceptable limits
    expect(performanceMetrics.loadTime).toBeLessThan(3000); // 3 seconds
    expect(performanceMetrics.domContentLoaded).toBeLessThan(2000); // 2 seconds
  });

  test('should be accessible', async ({ page }) => {
    // Check for proper heading structure
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThanOrEqual(1);
    
    // Check for alt text on images
    const images = page.locator('img');
    const imageCount = await images.count();
    
    for (let i = 0; i < imageCount; i++) {
      const image = images.nth(i);
      await expect(image).toHaveAttribute('alt');
    }
    
    // Check for proper form labels
    const inputs = page.locator('input');
    const inputCount = await inputs.count();
    
    for (let i = 0; i < inputCount; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      if (id) {
        await expect(page.locator(`label[for="${id}"]`)).toBeVisible();
      }
    }
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    const focusedElement = await page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('should handle different screen orientations', async ({ page }) => {
    // Test portrait mode
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
    
    // Test landscape mode
    await page.setViewportSize({ width: 667, height: 375 });
    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
    
    // Verify layout adapts properly
    const header = page.locator('[data-testid="header"]');
    const headerBox = await header.boundingBox();
    expect(headerBox?.width).toBeGreaterThan(600); // Landscape width
  });
});