# Dublin Treasure Hunt - API Reference

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URLs](#base-urls)
4. [Response Format](#response-format)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [Endpoints](#endpoints)
8. [WebSocket Events](#websocket-events)
9. [SDK Examples](#sdk-examples)

## Overview

The Dublin Treasure Hunt API provides RESTful endpoints for managing game sessions, locations, tasks, and player progress. The API is designed to support mobile-first applications with offline capabilities and real-time updates.

### API Version

Current API version: `v1`

### Content Type

All API requests and responses use `application/json` content type unless otherwise specified.

### HTTP Methods

- `GET` - Retrieve data
- `POST` - Create new resources
- `PUT` - Update existing resources
- `DELETE` - Remove resources
- `PATCH` - Partial updates

## Authentication

### Session-Based Authentication

The API uses session-based authentication for game sessions. No authentication is required for public endpoints like game data retrieval.

```javascript
// Example: Creating a session
const response = await fetch('/api/session/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    player_name: 'John Doe',
    group_size: 4
  })
});

const session = await response.json();
// Store session_id for subsequent requests
```

### API Key Authentication (Optional)

For administrative endpoints, API key authentication may be required:

```javascript
// Example: Using API key
const response = await fetch('/api/admin/stats', {
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
});
```

## Base URLs

### Development
```
http://localhost:5000/api
```

### Production
```
https://api.your-domain.com/api
```

### Staging
```
https://staging-api.your-domain.com/api
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "player_name",
      "issue": "Name is required"
    }
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Pagination Response

```json
{
  "success": true,
  "data": [
    // Array of items
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 150,
    "pages": 8,
    "has_next": true,
    "has_prev": false
  }
}
```

## Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid request data |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 422 | Unprocessable Entity - Validation error |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |
| 503 | Service Unavailable - Service temporarily unavailable |

### Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Input validation failed |
| `SESSION_NOT_FOUND` | Game session not found |
| `LOCATION_NOT_FOUND` | Location not found |
| `TASK_NOT_FOUND` | Task not found |
| `INVALID_ANSWER` | Incorrect task answer |
| `SESSION_EXPIRED` | Game session has expired |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `AWS_SERVICE_ERROR` | AWS service unavailable |
| `DATABASE_ERROR` | Database operation failed |

## Rate Limiting

### Limits

- **General API**: 100 requests per minute per IP
- **Session Creation**: 10 requests per minute per IP
- **Answer Submission**: 30 requests per minute per session

### Headers

Rate limit information is included in response headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248600
```

## Endpoints

### Health Check

#### GET /health

Check API health status.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "version": "1.0.0",
    "uptime": 3600,
    "services": {
      "database": "healthy",
      "aws": "healthy",
      "cache": "healthy"
    }
  }
}
```

### Game Data

#### GET /game-data

Retrieve complete game data including locations, tasks, and characters.

**Response:**
```json
{
  "success": true,
  "data": {
    "locations": [
      {
        "id": "location1",
        "name": "Trinity College Library",
        "description": "Historic library with ancient manuscripts",
        "coordinates": {
          "lat": 53.3438,
          "lng": -6.2546
        },
        "tasks": [
          {
            "id": "task1",
            "question": "What year was the library founded?",
            "points": 10,
            "difficulty": "easy",
            "hints": [
              "It was founded in the 16th century",
              "The exact year is 1592"
            ]
          }
        ],
        "assets": {
          "image": "/assets/locations/trinity-library.jpg",
          "thumbnail": "/assets/locations/trinity-library-thumb.jpg"
        }
      }
    ],
    "characters": [
      {
        "id": "koj",
        "name": "Koj",
        "description": "Your treasure hunt guide",
        "gifAssets": {
          "small": "/assets/characters/koj-small.gif",
          "medium": "/assets/characters/koj-medium.gif",
          "large": "/assets/characters/koj-large.gif"
        }
      }
    ]
  }
}
```

#### GET /location/{location_id}

Retrieve specific location data.

**Parameters:**
- `location_id` (string, required) - Location identifier

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "location1",
    "name": "Trinity College Library",
    "description": "Historic library with ancient manuscripts",
    "coordinates": {
      "lat": 53.3438,
      "lng": -6.2546
    },
    "tasks": [
      // Task objects
    ],
    "assets": {
      // Asset URLs
    }
  }
}
```

### Session Management

#### POST /session/create

Create a new game session.

**Request Body:**
```json
{
  "player_name": "John Doe",
  "group_size": 4,
  "difficulty": "normal",
  "preferences": {
    "language": "en",
    "accessibility": {
      "high_contrast": false,
      "reduced_motion": false,
      "screen_reader": false
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "sess_1234567890abcdef",
    "player_name": "John Doe",
    "group_size": 4,
    "difficulty": "normal",
    "created_at": "2024-01-15T10:30:00Z",
    "expires_at": "2024-01-15T14:30:00Z",
    "status": "active",
    "progress": {
      "current_location": null,
      "completed_tasks": [],
      "total_points": 0,
      "achievements": []
    }
  }
}
```

#### GET /session/{session_id}

Retrieve session data.

**Parameters:**
- `session_id` (string, required) - Session identifier

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "sess_1234567890abcdef",
    "player_name": "John Doe",
    "group_size": 4,
    "status": "active",
    "progress": {
      "current_location": "location1",
      "completed_tasks": ["task1", "task2"],
      "total_points": 25,
      "achievements": [
        {
          "id": "first_task",
          "name": "First Steps",
          "description": "Complete your first task",
          "earned_at": "2024-01-15T10:45:00Z"
        }
      ]
    },
    "statistics": {
      "time_played": 900,
      "locations_visited": 2,
      "tasks_completed": 2,
      "hints_used": 1
    }
  }
}
```

#### PUT /session/{session_id}

Update session data.

**Request Body:**
```json
{
  "current_location": "location2",
  "preferences": {
    "language": "es"
  }
}
```

#### DELETE /session/{session_id}

End a game session.

**Response:**
```json
{
  "success": true,
  "message": "Session ended successfully"
}
```

### Progress Tracking

#### POST /session/{session_id}/progress

Update session progress.

**Request Body:**
```json
{
  "location_id": "location1",
  "task_id": "task1",
  "action": "task_completed",
  "data": {
    "answer": "1592",
    "time_taken": 120,
    "hints_used": 0
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "points_earned": 10,
    "total_points": 35,
    "achievements_unlocked": [
      {
        "id": "quick_thinker",
        "name": "Quick Thinker",
        "description": "Complete a task in under 2 minutes"
      }
    ],
    "next_suggestion": {
      "type": "location",
      "id": "location2",
      "name": "Dublin Castle"
    }
  }
}
```

#### GET /session/{session_id}/progress

Get detailed progress information.

**Response:**
```json
{
  "success": true,
  "data": {
    "overall_progress": 0.4,
    "locations": [
      {
        "id": "location1",
        "name": "Trinity College Library",
        "status": "completed",
        "tasks_completed": 2,
        "total_tasks": 2,
        "points_earned": 25
      },
      {
        "id": "location2",
        "name": "Dublin Castle",
        "status": "in_progress",
        "tasks_completed": 0,
        "total_tasks": 3,
        "points_earned": 0
      }
    ],
    "achievements": [
      // Achievement objects
    ],
    "statistics": {
      "total_time": 1800,
      "average_task_time": 150,
      "accuracy_rate": 0.85,
      "hints_used": 3
    }
  }
}
```

### Task Management

#### POST /session/{session_id}/task/{task_id}/answer

Submit an answer for a task.

**Request Body:**
```json
{
  "answer": "1592",
  "time_taken": 120,
  "hints_used": 1
}
```

**Response (Correct Answer):**
```json
{
  "success": true,
  "data": {
    "correct": true,
    "points_earned": 8,
    "feedback": "Excellent! Trinity College Library was indeed founded in 1592.",
    "bonus_points": 0,
    "achievements_unlocked": [],
    "next_task": {
      "id": "task2",
      "location_id": "location1"
    }
  }
}
```

**Response (Incorrect Answer):**
```json
{
  "success": true,
  "data": {
    "correct": false,
    "attempts_remaining": 2,
    "feedback": "Not quite right. Think about the 16th century.",
    "hint_available": true,
    "penalty": 1
  }
}
```

#### GET /session/{session_id}/task/{task_id}/hint

Get a hint for a task.

**Response:**
```json
{
  "success": true,
  "data": {
    "hint": "The library was founded in the same year as Trinity College itself.",
    "hint_number": 1,
    "total_hints": 2,
    "points_penalty": 2
  }
}
```

### Assets

#### GET /assets/{asset_type}/{asset_id}

Retrieve asset information and URLs.

**Parameters:**
- `asset_type` (string) - Type of asset (image, gif, audio, video)
- `asset_id` (string) - Asset identifier

**Query Parameters:**
- `size` (string, optional) - Asset size (small, medium, large)
- `format` (string, optional) - Asset format (webp, jpg, png, gif)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "koj-character",
    "type": "gif",
    "urls": {
      "small": "https://cdn.example.com/characters/koj-small.gif",
      "medium": "https://cdn.example.com/characters/koj-medium.gif",
      "large": "https://cdn.example.com/characters/koj-large.gif"
    },
    "metadata": {
      "dimensions": {
        "small": { "width": 150, "height": 150 },
        "medium": { "width": 300, "height": 300 },
        "large": { "width": 600, "height": 600 }
      },
      "file_sizes": {
        "small": 245760,
        "medium": 983040,
        "large": 1966080
      },
      "duration": 3.5,
      "frame_count": 35
    }
  }
}
```

### Analytics

#### GET /session/{session_id}/analytics

Get session analytics data.

**Response:**
```json
{
  "success": true,
  "data": {
    "session_duration": 2400,
    "engagement_metrics": {
      "task_completion_rate": 0.85,
      "average_task_time": 180,
      "hint_usage_rate": 0.3,
      "retry_rate": 0.15
    },
    "performance_metrics": {
      "page_load_times": [1200, 800, 950],
      "api_response_times": [150, 200, 180],
      "error_count": 2
    },
    "user_behavior": {
      "most_visited_location": "location1",
      "preferred_difficulty": "normal",
      "accessibility_features_used": ["high_contrast"]
    }
  }
}
```

### Administrative Endpoints

#### GET /admin/stats

Get overall system statistics (requires API key).

**Headers:**
```
X-API-Key: your-admin-api-key
```

**Response:**
```json
{
  "success": true,
  "data": {
    "active_sessions": 45,
    "total_sessions_today": 120,
    "total_sessions_all_time": 5420,
    "popular_locations": [
      {
        "id": "location1",
        "name": "Trinity College Library",
        "visit_count": 1250
      }
    ],
    "performance": {
      "average_response_time": 180,
      "error_rate": 0.02,
      "uptime": 0.999
    }
  }
}
```

#### POST /admin/broadcast

Send a broadcast message to all active sessions.

**Request Body:**
```json
{
  "message": "System maintenance in 10 minutes",
  "type": "warning",
  "expires_at": "2024-01-15T15:00:00Z"
}
```

## WebSocket Events

### Connection

Connect to WebSocket for real-time updates:

```javascript
const ws = new WebSocket('ws://localhost:5000/ws/session/sess_1234567890abcdef');

ws.onopen = function(event) {
  console.log('Connected to WebSocket');
};

ws.onmessage = function(event) {
  const data = JSON.parse(event.data);
  handleWebSocketMessage(data);
};
```

### Events

#### session_updated

Sent when session data is updated.

```json
{
  "event": "session_updated",
  "data": {
    "session_id": "sess_1234567890abcdef",
    "progress": {
      "total_points": 35,
      "current_location": "location2"
    }
  }
}
```

#### achievement_unlocked

Sent when a new achievement is unlocked.

```json
{
  "event": "achievement_unlocked",
  "data": {
    "achievement": {
      "id": "explorer",
      "name": "Explorer",
      "description": "Visit 5 different locations"
    }
  }
}
```

#### system_message

System-wide messages and announcements.

```json
{
  "event": "system_message",
  "data": {
    "message": "New location added: Phoenix Park!",
    "type": "info",
    "action": {
      "type": "refresh_game_data"
    }
  }
}
```

## SDK Examples

### JavaScript/TypeScript SDK

```typescript
// Dublin Treasure Hunt API Client
class TreasureHuntAPI {
  private baseURL: string;
  private sessionId?: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  async createSession(playerData: {
    player_name: string;
    group_size: number;
  }): Promise<Session> {
    const response = await fetch(`${this.baseURL}/session/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(playerData)
    });

    const result = await response.json();
    if (result.success) {
      this.sessionId = result.data.session_id;
      return result.data;
    }
    throw new Error(result.error.message);
  }

  async submitAnswer(taskId: string, answer: string): Promise<TaskResult> {
    if (!this.sessionId) throw new Error('No active session');

    const response = await fetch(
      `${this.baseURL}/session/${this.sessionId}/task/${taskId}/answer`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer })
      }
    );

    const result = await response.json();
    if (result.success) {
      return result.data;
    }
    throw new Error(result.error.message);
  }

  async getProgress(): Promise<Progress> {
    if (!this.sessionId) throw new Error('No active session');

    const response = await fetch(
      `${this.baseURL}/session/${this.sessionId}/progress`
    );

    const result = await response.json();
    if (result.success) {
      return result.data;
    }
    throw new Error(result.error.message);
  }
}

// Usage example
const api = new TreasureHuntAPI('http://localhost:5000/api');

async function startGame() {
  try {
    const session = await api.createSession({
      player_name: 'John Doe',
      group_size: 4
    });
    
    console.log('Session created:', session.session_id);
    
    // Submit an answer
    const result = await api.submitAnswer('task1', '1592');
    console.log('Answer result:', result);
    
    // Get progress
    const progress = await api.getProgress();
    console.log('Current progress:', progress);
    
  } catch (error) {
    console.error('API Error:', error.message);
  }
}
```

### Python SDK

```python
import requests
from typing import Dict, Any, Optional

class TreasureHuntAPI:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.session_id: Optional[str] = None
        self.session = requests.Session()

    def create_session(self, player_name: str, group_size: int) -> Dict[str, Any]:
        """Create a new game session."""
        response = self.session.post(
            f"{self.base_url}/session/create",
            json={
                "player_name": player_name,
                "group_size": group_size
            }
        )
        
        result = response.json()
        if result["success"]:
            self.session_id = result["data"]["session_id"]
            return result["data"]
        
        raise Exception(result["error"]["message"])

    def submit_answer(self, task_id: str, answer: str) -> Dict[str, Any]:
        """Submit an answer for a task."""
        if not self.session_id:
            raise Exception("No active session")

        response = self.session.post(
            f"{self.base_url}/session/{self.session_id}/task/{task_id}/answer",
            json={"answer": answer}
        )
        
        result = response.json()
        if result["success"]:
            return result["data"]
        
        raise Exception(result["error"]["message"])

    def get_progress(self) -> Dict[str, Any]:
        """Get current session progress."""
        if not self.session_id:
            raise Exception("No active session")

        response = self.session.get(
            f"{self.base_url}/session/{self.session_id}/progress"
        )
        
        result = response.json()
        if result["success"]:
            return result["data"]
        
        raise Exception(result["error"]["message"])

# Usage example
api = TreasureHuntAPI("http://localhost:5000/api")

try:
    # Create session
    session = api.create_session("John Doe", 4)
    print(f"Session created: {session['session_id']}")
    
    # Submit answer
    result = api.submit_answer("task1", "1592")
    print(f"Answer result: {result}")
    
    # Get progress
    progress = api.get_progress()
    print(f"Current progress: {progress}")
    
except Exception as e:
    print(f"API Error: {e}")
```

### React Hooks

```typescript
// Custom React hooks for API integration
import { useState, useEffect, useCallback } from 'react';

interface Session {
  session_id: string;
  player_name: string;
  group_size: number;
  progress: Progress;
}

interface Progress {
  total_points: number;
  completed_tasks: string[];
  achievements: Achievement[];
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSession = useCallback(async (playerData: {
    player_name: string;
    group_size: number;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/session/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(playerData)
      });

      const result = await response.json();
      if (result.success) {
        setSession(result.data);
        localStorage.setItem('session_id', result.data.session_id);
      } else {
        setError(result.error.message);
      }
    } catch (err) {
      setError('Failed to create session');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSession = useCallback(async (sessionId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/session/${sessionId}`);
      const result = await response.json();
      
      if (result.success) {
        setSession(result.data);
      } else {
        setError(result.error.message);
      }
    } catch (err) {
      setError('Failed to load session');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedSessionId = localStorage.getItem('session_id');
    if (savedSessionId && !session) {
      loadSession(savedSessionId);
    }
  }, [session, loadSession]);

  return {
    session,
    loading,
    error,
    createSession,
    loadSession
  };
}

export function useTaskSubmission(sessionId: string) {
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const submitAnswer = useCallback(async (taskId: string, answer: string) => {
    setSubmitting(true);
    setResult(null);

    try {
      const response = await fetch(
        `/api/session/${sessionId}/task/${taskId}/answer`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer })
        }
      );

      const apiResult = await response.json();
      if (apiResult.success) {
        setResult(apiResult.data);
      } else {
        throw new Error(apiResult.error.message);
      }
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setSubmitting(false);
    }
  }, [sessionId]);

  return {
    submitting,
    result,
    submitAnswer
  };
}

// Usage in React component
function GameComponent() {
  const { session, createSession, loading } = useSession();
  const { submitAnswer, submitting, result } = useTaskSubmission(
    session?.session_id || ''
  );

  const handleCreateSession = () => {
    createSession({
      player_name: 'John Doe',
      group_size: 4
    });
  };

  const handleSubmitAnswer = (taskId: string, answer: string) => {
    submitAnswer(taskId, answer);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {!session ? (
        <button onClick={handleCreateSession}>Start Game</button>
      ) : (
        <div>
          <h2>Welcome, {session.player_name}!</h2>
          <p>Points: {session.progress.total_points}</p>
          {/* Game interface */}
        </div>
      )}
    </div>
  );
}
```

This comprehensive API reference provides all the information needed to integrate with the Dublin Treasure Hunt platform. For additional examples and advanced usage patterns, refer to the implementation guide and SDK documentation.