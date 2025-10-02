# API Reference

This document provides comprehensive documentation for all REST API endpoints in the Dublin Treasure Hunt application.

## Base URL

- **Development**: `http://localhost:5000/api`
- **Production**: `https://api.tudublin-grangegorman.kojable.com/api`

## Authentication

The API uses session-based authentication with UUID session identifiers. No additional authentication headers are required for most endpoints.

## Response Format

All API responses follow a consistent JSON format:

```json
{
  "success": boolean,
  "data": object | array | null,
  "error": string | null,
  "timestamp": string (ISO 8601)
}
```

## Error Handling

HTTP status codes used:
- `200`: Success
- `400`: Bad Request (invalid parameters)
- `404`: Not Found (session/resource not found)
- `500`: Internal Server Error

Error response format:
```json
{
  "success": false,
  "error": "Error description",
  "code": "ERROR_CODE",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## Health Check Endpoints

### GET /api/health

Health check endpoint to verify backend status and service connectivity.

**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00Z",
  "services": {
    "aws": {
      "enabled": true,
      "region": "us-east-1",
      "dynamodb_table": "treasure-hunt-prod",
      "s3_bucket": "treasure-hunt-assets",
      "dynamodb_status": "connected",
      "s3_status": "connected"
    },
    "solana_enabled": true,
    "local_storage": false
  }
}
```

### GET /health

Simple health check endpoint (alias for `/api/health`).

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## Game Session Management

### POST /api/start_hunt

Start a new treasure hunt session.

**Request Body:**
```json
{
  "player_name": "string (required, 1-50 characters)",
  "group_size": "number (optional, 1-10, default: 1)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "uuid-string",
    "player_name": "Player Name",
    "group_size": 2,
    "current_location": 0,
    "game_state": "character_intro",
    "tokens_earned": 0,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/start_hunt \
  -H "Content-Type: application/json" \
  -d '{"player_name": "Alice", "group_size": 3}'
```

### GET /api/game_state/{session_id}

Retrieve current game state for a session.

**Parameters:**
- `session_id` (path): UUID of the game session

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "uuid-string",
    "player_name": "Player Name",
    "current_location": 2,
    "game_state": "location_task",
    "tokens_earned": 150,
    "location_states": {
      "0": {"completed": true, "attempts": 1},
      "1": {"completed": true, "attempts": 2}
    },
    "last_updated": "2024-01-01T00:00:00Z"
  }
}
```

### POST /api/save_game_state/{session_id}

Save game state for a session.

**Parameters:**
- `session_id` (path): UUID of the game session

**Request Body:**
```json
{
  "game_state": "location_task",
  "current_location": 2,
  "tokens_earned": 150,
  "location_states": {
    "0": {"completed": true, "attempts": 1}
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "saved": true,
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

## Session Management

### POST /api/session/create

Create a new game session (alternative to start_hunt).

**Request Body:**
```json
{
  "player_name": "string (required)",
  "group_size": "number (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "uuid-string",
    "expires_at": "2024-01-01T24:00:00Z"
  }
}
```

### GET /api/session/{session_id}/validate

Validate if a session exists and is active.

**Parameters:**
- `session_id` (path): UUID of the game session

**Response:**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "expires_at": "2024-01-01T24:00:00Z",
    "time_remaining": 3600
  }
}
```

### GET /api/session/{session_id}/info

Get detailed session information and metadata.

**Parameters:**
- `session_id` (path): UUID of the game session

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "uuid-string",
    "player_name": "Player Name",
    "group_size": 2,
    "created_at": "2024-01-01T00:00:00Z",
    "last_activity": "2024-01-01T01:00:00Z",
    "expires_at": "2024-01-01T24:00:00Z",
    "total_play_time": 3600,
    "locations_completed": 3,
    "total_tokens": 250
  }
}
```

## Game Actions

### POST /api/handle_action

Handle various game actions including navigation, puzzle solving, and interactions.

**Request Body:**
```json
{
  "session_id": "uuid-string (required)",
  "action": "string (required)",
  "data": "object (varies by action)"
}
```

**Action Types:**

#### Navigate to Location
```json
{
  "session_id": "uuid-string",
  "action": "navigate_to_location",
  "data": {
    "location_id": 1
  }
}
```

#### Submit Answer
```json
{
  "session_id": "uuid-string",
  "action": "submit_answer",
  "data": {
    "location_id": 1,
    "answer": "42"
  }
}
```

#### Request Hint
```json
{
  "session_id": "uuid-string",
  "action": "request_hint",
  "data": {
    "location_id": 1,
    "hint_number": 1
  }
}
```

#### Skip Puzzle
```json
{
  "session_id": "uuid-string",
  "action": "skip_puzzle",
  "data": {
    "location_id": 1
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "result": "correct" | "incorrect" | "hint_provided" | "skipped",
    "tokens_awarded": 25,
    "tokens_deducted": 0,
    "new_total": 175,
    "message": "Correct! Well done!",
    "next_state": "task_success",
    "hint": "Look for the number on the door" // if hint requested
  }
}
```

## File Upload

### POST /api/upload_selfie

Upload a selfie image and award tokens.

**Request:**
- Content-Type: `multipart/form-data`
- Form fields:
  - `session_id`: UUID string
  - `selfie`: Image file (JPEG/PNG, max 10MB)

**Response:**
```json
{
  "success": true,
  "data": {
    "filename": "session_id_timestamp.jpg",
    "tokens_awarded": 50,
    "new_total": 225,
    "upload_url": "https://cdn.example.com/selfies/filename.jpg" // if AWS enabled
  }
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/upload_selfie \
  -F "session_id=uuid-string" \
  -F "selfie=@photo.jpg"
```

## Solana Integration

### GET /api/solana/status

Get Solana service status and configuration.

**Response:**
```json
{
  "success": true,
  "solana_enabled": true,
  "solana_imports_available": true,
  "rpc_url": "https://api.devnet.solana.com",
  "token_mint": "mint-address-string",
  "sender_configured": true,
  "connection_healthy": true,
  "solana_version": "1.16.0"
}
```

### POST /api/solana/mint_token

Mint a new SPL token (one-time operation, admin only).

**Response:**
```json
{
  "success": true,
  "status": "created" | "existing",
  "transaction_id": "transaction-hash",
  "mint_address": "mint-address-string",
  "explorer_url": "https://explorer.solana.com/tx/hash?cluster=devnet"
}
```

### POST /api/transfer_tokens

Transfer tokens to user's wallet.

**Request Body:**
```json
{
  "session_id": "uuid-string",
  "wallet_address": "solana-wallet-address",
  "amount": 100
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction_id": "transaction-hash",
    "amount_transferred": 100,
    "remaining_balance": 50,
    "explorer_url": "https://explorer.solana.com/tx/hash?cluster=devnet"
  }
}
```

### GET /api/token_balance/{wallet_address}

Get token balance for a wallet address.

**Parameters:**
- `wallet_address` (path): Solana wallet public key

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 250,
    "wallet_address": "wallet-address-string"
  }
}
```

### POST /api/claim_tokens

Claim game tokens as real SPL tokens.

**Request Body:**
```json
{
  "session_id": "uuid-string",
  "wallet_address": "solana-wallet-address"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "tokens_claimed": 150,
    "transaction_id": "transaction-hash",
    "explorer_url": "https://explorer.solana.com/tx/hash?cluster=devnet"
  }
}
```

### GET /api/solana/history/{wallet_address}

Get transaction history for a wallet's token account.

**Parameters:**
- `wallet_address` (path): Solana wallet public key

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "signature": "transaction-hash",
        "amount": 50,
        "timestamp": "2024-01-01T00:00:00Z",
        "type": "received",
        "from": "sender-address"
      }
    ],
    "total_transactions": 5
  }
}
```

## Game Data

### GET /api/locations

Get all location data for the treasure hunt.

**Response:**
```json
{
  "success": true,
  "data": {
    "locations": [
      {
        "id": 0,
        "name": "Students' Union",
        "type": "location_intro",
        "character": "Koj",
        "description": "This is the Students' Union...",
        "task": {
          "character": "Koj",
          "introduction": "I used to hang out here...",
          "question": "Visit https://tudublinsu.ie/your-union/meet-team and count VPs",
          "answer": "7",
          "type": "keypad",
          "completion_message": "I'll contact these officers when required!",
          "hints": [
            "Examine the titles located beneath the photographs.",
            "Review their titles and collaborate as a team",
            "The answer is 4+3"
          ]
        },
        "directions": {
          "mazeMapsUrl": "https://link.mazemap.com/Mm35NVlH"
        },
        "advertisement": {
          "id": "su_services_ad",
          "title": "Students' Union Services",
          "type": "interactive",
          "content": {
            "headline": "Get Involved Today!",
            "description": "Join societies, attend events, get support.",
            "image": "/assets/images/ads/tudublinsu_insta.png",
            "callToAction": "Visit SU desk!",
            "interactiveElements": [
              {
                "type": "button",
                "text": "Instagram",
                "action": "external_link",
                "url": "https://www.instagram.com/tudublinsu/",
                "tokenReward": 50
              }
            ]
          }
        }
      }
    ]
  }
}
```

## Admin Endpoints

### POST /api/admin/sessions/cleanup

Clean up expired sessions (admin only).

**Response:**
```json
{
  "success": true,
  "data": {
    "cleaned_up": 15,
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### POST /api/admin/sessions/backup

Backup session data (admin only).

**Response:**
```json
{
  "success": true,
  "data": {
    "backup_key": "backup-2024-01-01-000000.json",
    "sessions_backed_up": 100,
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### POST /api/admin/sessions/restore

Restore session data from backup (admin only).

**Request Body:**
```json
{
  "backup_key": "backup-2024-01-01-000000.json"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessions_restored": 100,
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### GET /api/admin/sessions/stats

Get session statistics (admin only).

**Response:**
```json
{
  "success": true,
  "data": {
    "total_sessions": 500,
    "active_sessions": 25,
    "completed_sessions": 400,
    "average_completion_time": 3600,
    "total_tokens_awarded": 125000,
    "most_popular_location": "Students' Union"
  }
}
```

### GET /api/admin/sessions/list

List all sessions with pagination (admin only).

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50, max: 100)
- `status` (optional): Filter by status (active, completed, expired)

**Response:**
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "session_id": "uuid-string",
        "player_name": "Player Name",
        "status": "active",
        "created_at": "2024-01-01T00:00:00Z",
        "last_activity": "2024-01-01T01:00:00Z",
        "tokens_earned": 150
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 500,
      "pages": 10
    }
  }
}
```

## Rate Limiting

API endpoints are subject to rate limiting:
- **General endpoints**: 100 requests per minute per IP
- **File upload**: 10 requests per minute per session
- **Admin endpoints**: 20 requests per minute per IP

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## CORS Configuration

The API supports Cross-Origin Resource Sharing (CORS) with the following configuration:

**Development:**
- Allowed Origins: `http://localhost:3000`, production frontend URL
- Allowed Methods: GET, POST, PUT, DELETE, OPTIONS
- Allowed Headers: Content-Type, Authorization, X-Requested-With

**Production:**
- Allowed Origins: Specific production domains only
- Same methods and headers as development

## WebSocket Support (Planned)

Future versions will include WebSocket support for real-time features:
- Live game state updates
- Multiplayer interactions
- Real-time notifications
- Progress sharing

## SDK and Client Libraries

### JavaScript/TypeScript Client

```typescript
import { TreasureHuntAPI } from 'dublin-treasure-hunt-sdk';

const api = new TreasureHuntAPI({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000
});

// Start a new hunt
const session = await api.startHunt({
  playerName: 'Alice',
  groupSize: 2
});

// Handle game action
const result = await api.handleAction(session.sessionId, {
  action: 'submit_answer',
  data: { locationId: 1, answer: '42' }
});
```

### Python Client

```python
from dublin_treasure_hunt import TreasureHuntClient

client = TreasureHuntClient(base_url='http://localhost:5000/api')

# Start a new hunt
session = client.start_hunt(player_name='Alice', group_size=2)

# Handle game action
result = client.handle_action(
    session_id=session['session_id'],
    action='submit_answer',
    data={'location_id': 1, 'answer': '42'}
)
```

## Testing the API

### Using curl

```bash
# Health check
curl http://localhost:5000/api/health

# Start hunt
curl -X POST http://localhost:5000/api/start_hunt \
  -H "Content-Type: application/json" \
  -d '{"player_name": "Test Player", "group_size": 1}'

# Get game state
curl http://localhost:5000/api/game_state/your-session-id

# Submit answer
curl -X POST http://localhost:5000/api/handle_action \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "your-session-id",
    "action": "submit_answer",
    "data": {"location_id": 0, "answer": "7"}
  }'
```

### Using Postman

Import the provided Postman collection for comprehensive API testing:
- Collection includes all endpoints
- Environment variables for easy switching
- Pre-request scripts for authentication
- Test scripts for response validation

## API Versioning

Current API version: `v1`

Future versions will be accessible via:
- URL versioning: `/api/v2/endpoint`
- Header versioning: `Accept: application/vnd.api+json;version=2`

## Support and Feedback

For API support and feedback:
- GitHub Issues: [Repository Issues](https://github.com/your-repo/issues)
- Documentation Updates: Submit pull requests
- Feature Requests: Use GitHub Discussions

---

This API reference is automatically updated with each release. For the most current information, always refer to the latest version of this documentation.