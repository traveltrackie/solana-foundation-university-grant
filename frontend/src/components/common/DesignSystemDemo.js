import React from 'react';
import '../../styles/design-system.css';

/**
 * Design System Demo Component
 * Demonstrates the new typography hierarchy and design system foundation
 */
const DesignSystemDemo = () => {
  return (
    <div className="design-system-demo" style={{ padding: 'var(--spacing-large)', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Typography Hierarchy Demonstration */}
      <section style={{ marginBottom: 'var(--spacing-extra-large)' }}>
        <h1 className="typography-primary-headline">Primary Headlines</h1>
        <p className="typography-supporting">Bold 28-32px, Deep Ocean Blue - Used for main page titles and important announcements</p>
        
        <h2 className="typography-secondary-headline">Secondary Headlines</h2>
        <p className="typography-supporting">Semi-bold 22-24px, Adventure Orange - Used for section titles and major content divisions</p>
        
        <p className="typography-body">
          Body Text - Regular 16-18px, Rich Mahogany. This is the main text used throughout the application for content, descriptions, and general information. It provides excellent readability with proper contrast ratios.
        </p>
        
        <p className="typography-cta">
          Call-to-Action Text - Bold 18-20px, high contrast. Used for buttons, important links, and actionable elements that need emphasis.
        </p>
        
        <p className="typography-supporting">
          Supporting Text - Regular 14-16px, Weathered Bronze. Used for secondary information, captions, metadata, and less prominent content.
        </p>
      </section>

      {/* Color System Demonstration */}
      <section style={{ marginBottom: 'var(--spacing-extra-large)' }}>
        <h2 className="typography-secondary-headline">Adventure Color Palette</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-medium)', marginBottom: 'var(--spacing-large)' }}>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-treasure-gold)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-rich-mahogany)'
          }}>
            <strong>Treasure Gold</strong><br />
            <small>#FFD700</small><br />
            <small>Primary Actions</small>
          </div>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-adventure-orange)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-parchment-cream)'
          }}>
            <strong>Adventure Orange</strong><br />
            <small>#FF6B35</small><br />
            <small>Secondary Actions</small>
          </div>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-deep-ocean-blue)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-parchment-cream)'
          }}>
            <strong>Deep Ocean Blue</strong><br />
            <small>#1E3A8A</small><br />
            <small>Primary Headlines</small>
          </div>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-weathered-bronze)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-parchment-cream)'
          }}>
            <strong>Weathered Bronze</strong><br />
            <small>#CD7F32</small><br />
            <small>Supporting Text</small>
          </div>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-parchment-cream)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-rich-mahogany)',
            border: '2px solid var(--color-weathered-bronze)'
          }}>
            <strong>Parchment Cream</strong><br />
            <small>#F5F5DC</small><br />
            <small>Background</small>
          </div>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-emerald-green)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-parchment-cream)'
          }}>
            <strong>Emerald Green</strong><br />
            <small>#50C878</small><br />
            <small>Success States</small>
          </div>
          
          <div className="color-swatch" style={{ 
            backgroundColor: 'var(--color-rich-mahogany)', 
            padding: 'var(--spacing-medium)', 
            borderRadius: 'var(--border-radius-medium)',
            textAlign: 'center',
            color: 'var(--color-parchment-cream)'
          }}>
            <strong>Rich Mahogany</strong><br />
            <small>#C04000</small><br />
            <small>Body Text</small>
          </div>
        </div>
      </section>

      {/* Spacing System Demonstration */}
      <section style={{ marginBottom: 'var(--spacing-extra-large)' }}>
        <h2 className="typography-secondary-headline">Spacing System (8px Base Unit)</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-small)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-medium)' }}>
            <div style={{ 
              width: 'var(--spacing-small)', 
              height: 'var(--spacing-small)', 
              backgroundColor: 'var(--color-treasure-gold)' 
            }}></div>
            <span className="typography-supporting">Small: 8px</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-medium)' }}>
            <div style={{ 
              width: 'var(--spacing-medium)', 
              height: 'var(--spacing-medium)', 
              backgroundColor: 'var(--color-adventure-orange)' 
            }}></div>
            <span className="typography-supporting">Medium: 16px</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-medium)' }}>
            <div style={{ 
              width: 'var(--spacing-large)', 
              height: 'var(--spacing-large)', 
              backgroundColor: 'var(--color-deep-ocean-blue)' 
            }}></div>
            <span className="typography-supporting">Large: 24px</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-medium)' }}>
            <div style={{ 
              width: 'var(--spacing-extra-large)', 
              height: 'var(--spacing-extra-large)', 
              backgroundColor: 'var(--color-emerald-green)' 
            }}></div>
            <span className="typography-supporting">Extra Large: 32px</span>
          </div>
        </div>
      </section>

      {/* Responsive Typography Demonstration */}
      <section style={{ marginBottom: 'var(--spacing-extra-large)' }}>
        <h2 className="typography-secondary-headline">Responsive Typography</h2>
        <p className="typography-body">
          The typography system uses CSS clamp() functions to scale smoothly across devices:
        </p>
        <ul className="typography-supporting" style={{ marginLeft: 'var(--spacing-medium)' }}>
          <li>Primary Headlines: 28px - 32px (clamp responsive)</li>
          <li>Secondary Headlines: 22px - 24px (clamp responsive)</li>
          <li>Body Text: 16px - 18px (clamp responsive)</li>
          <li>Call-to-Action: 18px - 20px (clamp responsive)</li>
          <li>Supporting Text: 14px - 16px (clamp responsive)</li>
        </ul>
      </section>

      {/* Accessibility Features */}
      <section>
        <h2 className="typography-secondary-headline">Accessibility Features</h2>
        <div className="typography-body">
          <p>✅ <strong>Contrast Ratios:</strong> All text meets WCAG 2.1 AA standards (4.5:1 minimum)</p>
          <p>✅ <strong>High Contrast Mode:</strong> Automatic adaptation for users with contrast preferences</p>
          <p>✅ <strong>Reduced Motion:</strong> Respects user's motion preferences</p>
          <p>✅ <strong>Focus Indicators:</strong> Clear focus states for keyboard navigation</p>
          <p>✅ <strong>Responsive Scaling:</strong> Text scales appropriately across all device sizes</p>
        </div>
      </section>
    </div>
  );
};

export default DesignSystemDemo;