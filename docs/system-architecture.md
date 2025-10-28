# VibeCheck Vibe System Documentation

## Overview

The VibeCheck application implements a real-time classroom feedback system that allows students to submit "vibes" (emotional/understanding status) and teachers to monitor these submissions in real-time. The system supports three vibe types: thumbs-up (understanding), confused (need help), and sleepy (need break).

## System Architecture

### Core Components

1. **API Layer** - Next.js API routes handling HTTP requests
2. **Data Layer** - Redis for persistent storage and session management
3. **Frontend Layer** - React components for user interaction
4. **Real-time Updates** - Polling-based system for live data

### Key Files Structure

```
src/
├── app/api/
│   ├── vibes/route.ts          # Vibe submission endpoint
│   └── sessions/route.ts       # Session management endpoint
├── lib/
│   └── redis.ts               # Redis client and SessionManager
├── components/
│   ├── VibeButtons.tsx        # Student submission interface
│   └── VibeHeatMap.tsx        # Teacher dashboard visualization
├── app/session/[sessionId]/
│   ├── page.tsx              # Student participation page
│   └── host/page.tsx         # Teacher dashboard page
└── types/index.ts            # TypeScript definitions
```

## 1. Vibe Submission Logic

### Submission Flow

1. **Student Interface** (`src/components/VibeButtons.tsx`)

   - Displays three vibe buttons with emojis and labels
   - Handles click events and button state management
   - Provides visual feedback (loading, success, error states)
   - Implements retry mechanism for failed submissions

2. **API Endpoint** (`src/app/api/vibes/route.ts`)
   - **Endpoint**: `POST /api/vibes`
   - **Payload**: `{sessionId: string, vibeType: VibeType, userId: string}`
   - **Validation**: Ensures all required fields are present
   - **Rate Limiting**: 5-minute cooldown per user per vibe type
   - **Error Handling**: Returns structured error messages with suggestions

### Validation Rules

- **Session Validation**: Checks if session exists and is active
- **Rate Limiting**: Users can only submit the same vibe type once every 5 minutes
- **Anonymous Support**: Auto-generates user IDs for anonymous submissions
- **Data Integrity**: Validates vibe types against allowed values

### Error Handling

```typescript
// Example error response structure
{
  error: "Rate limit exceeded",
  details: {
    category: "rate-limit",
    message: "You can only submit this vibe once every 5 minutes",
    timeRemaining: 180, // seconds
    suggestions: ["Try a different vibe type", "Wait before submitting again"]
  }
}
```

## 2. Vibe Management and Storage

### Redis Storage Structure

The system uses Redis for persistent storage with the following key patterns:

```
session:{sessionId}           # Session metadata (24h TTL)
vibes:{sessionId}            # List of vibe events (24h TTL)
rate_limit:{sessionId}:{userId}:{vibeType} # Rate limiting per session (5min TTL)
```

### SessionManager Class (`src/lib/redis.ts`)

#### Core Methods

1. **`addVibeEvent(event: VibeEvent)`**

   - Stores vibe event in Redis list
   - Sets 24-hour expiration for session data
   - Logs event for debugging and analytics

2. **`getVibeStats(sessionId: string)`**

   - Aggregates vibe counts from recent events
   - Filters events by expiration time (5 minutes default)
   - Returns structured stats object

3. **`getVibeEvents(sessionId: string)`**

   - Retrieves all vibe events for a session
   - Filters out expired events (configurable via `VIBE_EXPIRATION_MINUTES`)
   - Returns chronologically ordered events

4. **`checkUserRateLimit(userId, vibeType, minutes)`**
   - Checks if user can submit specific vibe type
   - Returns permission status and remaining cooldown time
   - Prevents spam while allowing legitimate re-submissions

### Data Expiration Strategy

- **Session Data**: 24 hours (sessions expire after a day)
- **Vibe Events**: 5 minutes (only recent vibes are relevant for real-time feedback)
- **Rate Limits**: 5 minutes (prevents spam while allowing re-engagement)

## 3. Real-time Polling and Updates

### Polling Architecture

The system uses a polling-based approach rather than WebSockets for simplicity and reliability:

1. **Host Dashboard Polling** (`src/app/session/[sessionId]/host/page.tsx`)

   - Polls every 2 seconds via `GET /api/sessions?sessionId=X`
   - Fetches complete session data including stats and recent events
   - Implements abort controllers for request cancellation

2. **Student Interface**
   - No polling required - students only submit vibes
   - Immediate feedback provided via button state changes
   - Error states handled locally with retry options

### Real-time Visualization (`src/components/VibeHeatMap.tsx`)

#### Animation System

1. **Counter Animation**

   - Smooth transitions between vibe count changes
   - 1-second duration with easing functions
   - Prevents jarring updates during rapid submissions

2. **Particle Effects**

   - Creates floating emoji particles for new vibe submissions
   - Particles have physics (velocity, life cycle)
   - Maximum 10 particles to prevent performance issues

3. **Visual States**
   - Dynamic color schemes based on dominant mood
   - Pie chart visualization showing vibe distribution
   - Live activity stream showing recent submissions

#### Performance Optimizations

- **Memoization**: Uses `useMemo` for expensive calculations
- **Change Detection**: Only updates when data actually changes
- **Event Deduplication**: Prevents duplicate particle creation
- **Cleanup**: Proper interval cleanup to prevent memory leaks

### Connection Management

- **Connection Status Indicators**: Shows connected/connecting/disconnected states
- **Retry Logic**: Automatic retry with exponential backoff
- **Manual Refresh**: Button to force immediate data refresh
- **Pause/Resume**: Ability to pause automatic polling

## 4. Data Flow Diagrams

### Vibe Submission Flow

```
Student clicks vibe button
         ↓
VibeButtons component updates state
         ↓
POST /api/vibes with payload
         ↓
API validates session & rate limits
         ↓
SessionManager.addVibeEvent()
         ↓
Redis stores vibe event
         ↓
Success/error response to client
         ↓
VibeButtons updates UI state
```

### Real-time Update Flow

```
Host dashboard loads
         ↓
Start 2-second polling interval
         ↓
GET /api/sessions?sessionId=X
         ↓
SessionManager.getSessionData()
         ↓
Redis retrieves session + stats + events
         ↓
Filter expired events (5min window)
         ↓
Return aggregated data to client
         ↓
VibeHeatMap updates visualization
         ↓
Repeat after 2 seconds
```

## 5. Configuration and Environment Variables

### Environment Variables

```bash
# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379

# Vibe Expiration (minutes)
VIBE_EXPIRATION_MINUTES=5

# Rate Limiting
RATE_LIMIT_MINUTES=5
```
