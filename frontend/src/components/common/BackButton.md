# BackButton Component

A reusable back button component with arrow icon and customizable positioning.

## Usage

```jsx
import BackButton from '../common/BackButton';

// Basic usage
<BackButton onClick={handleBack} />

// With custom text
<BackButton onClick={handleBack}>
  Previous Step
</BackButton>

// Positioned absolutely
<BackButton 
  onClick={handleBack}
  position="absolute"
  top="20px"
  left="20px"
  zIndex="10"
/>

// Arrow only (no text)
<BackButton 
  onClick={handleBack}
  arrowOnly={true}
/>

// Hide text on mobile
<BackButton 
  onClick={handleBack}
  hideTextOnMobile={true}
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onClick` | function | - | Handler function called when button is clicked |
| `children` | string | "Back" | Text to display next to the arrow |
| `disabled` | boolean | false | Whether the button is disabled |
| `position` | string | "relative" | CSS position property |
| `top` | string | "auto" | CSS top property |
| `left` | string | "auto" | CSS left property |
| `zIndex` | string | "auto" | CSS z-index property |
| `hideTextOnMobile` | boolean | false | Hide text on mobile screens |
| `arrowOnly` | boolean | false | Show only the arrow, no text |

## Examples for Different Views

### Character Introduction Views
```jsx
const handleBack = () => {
  if (currentDialogue > 0) {
    setCurrentDialogue(currentDialogue - 1);
  } else {
    setGameStarted(false); // Go back to start screen
  }
};

<BackButton 
  onClick={handleBack}
  position="absolute"
  top="20px"
  left="20px"
  zIndex="10"
/>
```

### Puzzle Views
```jsx
const handleBack = () => {
  setCurrentStep('character_location_info');
};

<BackButton onClick={handleBack} />
```

### Navigation Views
```jsx
const handleBack = () => {
  const prevIndex = currentLocationIndex - 1;
  if (prevIndex >= 0) {
    setCurrentLocationIndex(prevIndex);
    setCurrentStep('character_puzzle');
  }
};

<BackButton onClick={handleBack}>
  Previous Location
</BackButton>
```