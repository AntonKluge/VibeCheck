# VibeCheck - Real-time Classroom Engagement Tool

## Project Overview

VibeCheck is a modern, real-time web application for tracking student understanding and engagement in educational settings. It allows teachers to create classroom sessions and students to provide anonymous feedback through three simple responses: 👍 (I understand), 🤔 (I need help), 😴 (I need a break).

## Technology Stack

### Core Technologies

- **Framework**: Next.js 15 with React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: Redis for session storage and data persistence
- **Package Manager**: Yarn 4
- **Node.js**: Version 18+

### Key Dependencies

- **Real-time Communication**: Polling-based updates (2-second intervals)
- **QR Code Generation**: `qrcode` library
- **QR Code Scanning**: `qr-scanner` library
- **Icons**: Lucide React
- **Logging**: Winston logger
- **UUID Generation**: `uuid` library
- **State Management**: React hooks and context

## Architecture Overview

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Routes    │    │     Redis       │
│   (React/Next)  │◄──►│   (Next.js)     │◄──►│   (Data Store)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

1. **Teacher creates class** → Gets unique class ID (5-character alphanumeric)
2. **Teacher shares QR code** with students
3. **Students scan QR code** → Join class session
4. **Students submit feedback** → Real-time updates on teacher's dashboard
5. **Teacher monitors engagement** through live visualization

### Core Components

#### Frontend Components (`/src/components/`)

- **LandingPage**: Main entry point with class creation and QR scanning
- **QRScanner**: Camera-based QR code scanner for joining classes
- **VibeHeatMap**: Real-time visualization with bar charts and particle effects
- **VibeButtons**: Student interface for submitting feedback
- **QRCodeDisplay**: Modal for displaying class QR codes
- **Error Handling**: ErrorBoundary, ConstructiveErrorDisplay, IntelligentErrorHandler
- **User Experience**: ToastContainer, HelpSystem, OnboardingWizard, ShortcutHelper

#### API Routes (`/src/app/api/`)

- **`/api/sessions`**: Class creation and data retrieval (GET/POST)
- **`/api/vibes`**: Student feedback submission and storage (POST)

#### Pages (`/src/app/`)

- **`/`**: Landing page with class creation/joining options
- **`/scan`**: QR code scanner page
- **`/session/[sessionId]`**: Student participation page
- **`/session/[sessionId]/host`**: Teacher dashboard page

## Key Files and Structure

```
src/
├── app/
│   ├── api/
│   │   ├── sessions/route.ts          # Session management API
│   │   └── vibes/route.ts             # Vibe submission API
│   ├── session/[sessionId]/
│   │   ├── page.tsx                   # Student interface
│   │   └── host/page.tsx              # Teacher dashboard
│   ├── scan/page.tsx                  # QR scanner page
│   ├── layout.tsx                     # Root layout with ErrorBoundary
│   └── page.tsx                       # Landing page
├── components/                        # React components
├── lib/
│   ├── redis.ts                       # Redis client and SessionManager
│   ├── utils.ts                       # Utility functions
│   ├── design-system.ts              # Design system constants
│   ├── logger.ts                     # Winston logging setup
│   └── hooks/                        # Custom React hooks
├── types/index.ts                    # TypeScript type definitions
docs/                                 # Design principle documentation
```

## Data Models

### Core Types (`/src/types/index.ts`)

```typescript
export type VibeType = 'thumbs-up' | 'confused' | 'sleepy';

export interface VibeEvent {
  id: string;
  sessionId: string;
  userId: string;
  vibeType: VibeType;
  timestamp: number;
}

export interface Session {
  id: string;
  createdAt: number;
  isActive: boolean;
  participantCount: number;
}

export interface VibeStats {
  'thumbs-up': number;
  confused: number;
  sleepy: number;
}
```

## Environment Configuration

### Required Environment Variables (`.env.local`)

```bash
# Redis Configuration
REDIS_HOST=localhost          # Default: 192.168.188.68
REDIS_PORT=6379              # Default: 23132
# OR use full URL (overrides HOST/PORT)
REDIS_URL=redis://localhost:6379

# Application Configuration
NEXT_PUBLIC_BASE_URL=https://your-domain.com  # For production
NODE_ENV=development

# Optional Configuration
VIBE_RATE_LIMIT_MINUTES=5    # Rate limiting (default: 5 minutes)
VIBE_EXPIRATION_MINUTES=5    # Vibe expiration (default: 5 minutes)
```

## Development Workflow

### Getting Started

```bash
# Install dependencies
yarn install

# Run development server
yarn dev

# Build for production
yarn build

# Start production server
yarn start

# Linting and formatting
yarn lint          # ESLint check
yarn lint:fix      # ESLint fix
yarn lint:format   # Prettier format
```

### Key Scripts

- `yarn dev`: Start development server on http://localhost:3000
- `yarn build`: Build production application
- `yarn start`: Start production server
- `yarn lint`: Run ESLint
- `yarn lint:format`: Format code with Prettier

## Design Principles

The application implements evidence-based UI/UX design principles documented in `/docs/`:

### P1: Simple and Natural Dialogue

- Natural processing order and clear action hierarchy
- Minimal cognitive load with focused interfaces
- No information excess or deficit

### P3: Consistency (P3_CONSISTENCY_IMPLEMENTATION.md)

- Unified design system across all components
- Consistent color coding and terminology
- Same operating procedures for same tasks

### P4: Memory Load Reduction (P4_MEMORY_LOAD_IMPLEMENTATION.md)

- Recognition over recall through visual symbols
- Context-sensitive guidance and help systems
- Persistent state management

### Additional Principles

- P6: Meaningful Feedback Implementation
- P7: Shortcuts Implementation
- P8: Exit Mechanisms Implementation
- P10: Constructive Error Handling Implementation
- P11: Adequate Help Implementation

## Session Management

### Session Lifecycle

1. **Creation**: Generate 5-character alphanumeric ID
2. **Storage**: Redis with 24-hour expiration
3. **Joining**: Students access via QR code or manual entry
4. **Real-time Updates**: 2-second polling for live data
5. **Rate Limiting**: 5-minute cooldown per user per vibe type
6. **Data Expiration**: Vibes expire after 5 minutes (configurable)

### Redis Data Structure

```
session:{sessionId}           # Session metadata (24h TTL)
vibes:{sessionId}            # List of vibe events (24h TTL)
rate_limit:{userId}:{vibe}   # Rate limiting keys (5min TTL)
```

## Error Handling

### Constructive Error System

- **Categories**: connection, validation, not-found, rate-limit, server, user-action
- **Severity Levels**: low, medium, high, critical
- **Error Recovery**: Automatic retry mechanisms and user guidance
- **User-Friendly Messages**: Context-aware error explanations with solutions

### Error Prevention (P9)

- Input validation and sanitization
- Rate limiting to prevent abuse
- Session validation and existence checks
- Graceful degradation for network issues

## Logging and Monitoring

### Winston Logger Configuration (`/src/lib/logger.ts`)

- **Console Logging**: Development environment
- **File Logging**: `logs/combined.log` and `logs/error.log`
- **Log Levels**: error, warn, info, http, debug
- **Request Tracking**: Unique request IDs for API calls

## Deployment

### Docker Support

```dockerfile
FROM node:22-slim
# Uses Yarn 4 with Corepack
# Builds and serves on port 3000
```

### Production Checklist

- [ ] Set `NEXT_PUBLIC_BASE_URL` environment variable
- [ ] Configure Redis connection
- [ ] Set up proper logging
- [ ] Configure rate limiting parameters
- [ ] Test QR code generation with production URL

## Development Guidelines

### Code Style

- **ESLint**: Next.js TypeScript configuration
- **Prettier**: Automatic formatting
- **Husky**: Pre-commit hooks with lint-staged
- **TypeScript**: Strict mode enabled

### Component Architecture

- **Client Components**: Use `'use client'` directive for interactive components
- **Server Components**: Default for static content and data fetching
- **Error Boundaries**: Wrap components for graceful error handling
- **Toast System**: Global notification system for user feedback

### State Management

- **Local State**: React hooks (useState, useEffect)
- **Global State**: Context providers (ToastProvider)
- **URL State**: Next.js routing and params
- **Server State**: API routes with Redis persistence

## Troubleshooting

### Common Issues

1. **Redis Connection**: Check REDIS_HOST/PORT or REDIS_URL configuration
2. **QR Code Generation**: Ensure NEXT_PUBLIC_BASE_URL is set for production
3. **Build Errors**: Verify all dependencies are installed with `yarn install`
4. **Rate Limiting**: Users may see silent failures due to rate limiting
5. **Session Not Found**: Sessions expire after 24 hours

### Debug Mode

- Enable debug logging with `NODE_ENV=development`
- Check browser console for frontend errors
- Monitor `logs/combined.log` for API request tracking
- Use Redis CLI to inspect data: `redis-cli -h HOST -p PORT`

## Recent Changes (Git Status)

- Modified: `src/app/session/[sessionId]/host/page.tsx` (Teacher dashboard)
- Modified: `src/components/VibeHeatMap.tsx` (Visualization component)
- Added: `VIBE_SYSTEM_DOCUMENTATION.md` (Detailed system documentation)

## Future Enhancements

- WebSocket integration for true real-time updates
- Class analytics and export features
- Custom response options beyond the three vibes
- Mobile app versions
- LMS platform integrations
- Multi-language support

## Quick Reference

### Generate Session ID

```typescript
import { generateSessionId } from '@/lib/utils';
const sessionId = generateSessionId(); // Returns 5-char alphanumeric
```

### Create QR Code

```typescript
import { generateQRCode } from '@/lib/utils';
const qrDataUrl = await generateQRCode(sessionId);
```

### Submit Vibe

```javascript
fetch('/api/vibes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ sessionId, vibeType, userId }),
});
```

This documentation should provide comprehensive context for any future Claude instances working on the VibeCheck codebase.
