# Location-Specific Advertisement System

## Overview

This document describes the implementation of location-specific advertisements for the TU Dublin Tallaght Student Orientation Treasure Hunt. Each campus location now has tailored advertisement content that promotes relevant student services and opportunities.

## Implementation Details

### 1. Game Data Structure

Each location in `shared/gameData.json` now includes an `advertisement` object with the following structure:

```json
{
  "advertisement": {
    "id": "unique_ad_identifier",
    "title": "Advertisement Title",
    "type": "interactive",
    "content": {
      "headline": "Engaging Headline",
      "description": "Detailed description of services",
      "services": [
        "🎭 Service 1 with emoji",
        "🎫 Service 2 with emoji"
      ],
      "callToAction": "Clear call to action text",
      "interactiveElements": [
        {
          "type": "button",
          "text": "Button Text",
          "action": "external_link",
          "url": "https://example.com",
          "tokenReward": 50
        }
      ]
    },
    "campusRelevant": true,
    "studentOriented": true
  }
}
```

### 2. Location-Specific Advertisements

#### Students' Union (Location 0)
- **Focus**: Student societies, events, welfare support
- **Services**: Society registration, event tickets, student representation
- **Interactive Elements**: Browse societies, event calendar

#### Main Building - Trophy Cabinet (Location 1)
- **Focus**: Library and academic support services
- **Services**: Digital library, study rooms, research support
- **Interactive Elements**: Library catalog, study room booking

#### Health Services & Printing (Location 2)
- **Focus**: Health consultations and printing services
- **Services**: Free health consultations, professional printing
- **Interactive Elements**: Health services info, printing prices

#### Engineering & Culinary Arts Building (Location 3)
- **Focus**: Hands-on learning in modern facilities
- **Services**: Engineering workshops, culinary kitchens, apprenticeships
- **Interactive Elements**: Engineering programs, culinary arts info

#### Sports Facility (Location 4)
- **Focus**: Fitness and sports programs
- **Services**: Modern gym, sports halls, fitness classes
- **Interactive Elements**: Sports clubs, gym membership

#### Research & Business Building (Location 5)
- **Focus**: Research opportunities and industry partnerships
- **Services**: PhD research, business collaboration, graduate support
- **Interactive Elements**: Research programs, industry partners

### 3. Frontend Implementation

#### Game Store Updates
- Added `getCurrentLocationAd()` method to retrieve current location's advertisement
- Added `getAdContentForLocation(locationIndex)` for specific location ads
- Enhanced `handleAdInteraction()` to award tokens for interactive element clicks

#### AdDisplayView Component
- **New Components**: LocationAdContent, AdHeader, AdTitle, AdHeadline, etc.
- **Interactive Elements**: Clickable buttons that award tokens and open external links
- **Responsive Design**: Mobile-first layout with treasure hunt theming
- **Token Integration**: Visual feedback for token rewards

### 4. Token Reward System

#### Advertisement Engagement Rewards
- **Ad View**: 5 tokens (existing)
- **Interactive Element Click**: 50 tokens per click (new)
- **Ad Completion**: 5 tokens (existing)
- **Total per location**: Up to 110 tokens (5 + 50×2 + 5)

#### Token Flow
1. User views advertisement → 5 tokens
2. User clicks interactive elements → 50 tokens each
3. User closes advertisement → 5 tokens
4. System progresses to next location

### 5. User Experience Flow

```
Task Completion → Success Message → Advertisement Display → Interactive Engagement → Next Location
```

#### Advertisement Display Features
- **Clear AD Indicator**: Red "AD" badge in top-left corner
- **Close Button**: X button in top-right corner
- **Interactive Elements**: Prominent buttons with token rewards
- **External Links**: Open in new tabs with return detection
- **Mobile Optimization**: Touch-friendly interface for outdoor use

### 6. Campus Service Integration

Each advertisement promotes real TU Dublin Tallaght services:
- **Student Life**: Societies, events, welfare support
- **Academic Support**: Library, study spaces, research
- **Health & Wellness**: Medical consultations, health services
- **Career Development**: Engineering, culinary arts, apprenticeships
- **Fitness & Recreation**: Gym, sports clubs, fitness programs
- **Research & Innovation**: PhD opportunities, industry partnerships

### 7. Technical Benefits

#### Scalability
- Easy to add new locations with advertisements
- Modular advertisement content management
- Flexible interactive element system

#### Maintainability
- Centralized advertisement data in gameData.json
- Reusable advertisement components
- Clear separation of content and presentation

#### Performance
- Lightweight JSON-based content delivery
- Efficient React component rendering
- Optimized for mobile devices

### 8. Future Enhancements

#### Potential Improvements
- **A/B Testing**: Different advertisement variants
- **Analytics**: Track engagement and click-through rates
- **Dynamic Content**: Server-side advertisement management
- **Personalization**: Tailored ads based on user preferences
- **Multimedia**: Video advertisements and interactive media

#### AWS Integration (Future)
- **S3 Storage**: Advertisement images and media assets
- **CloudFront CDN**: Fast global content delivery
- **DynamoDB**: Advertisement analytics and engagement tracking

## Testing

### Test Coverage
- Unit tests for advertisement component rendering
- Integration tests for token reward system
- End-to-end tests for complete advertisement flow
- Accessibility tests for screen reader compatibility

### Test File
`frontend/src/tests/components/AdDisplayView.test.js` provides comprehensive test coverage for:
- Advertisement content rendering
- Interactive element functionality
- Token reward system
- External link handling
- Fallback content display

## Conclusion

The location-specific advertisement system successfully transforms generic promotional content into targeted, campus-relevant information that helps new students discover essential services while maintaining the engaging treasure hunt experience. The system is designed for scalability, maintainability, and optimal user experience on mobile devices.