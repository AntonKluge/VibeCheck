import { NextRequest, NextResponse } from 'next/server';
import { SessionManager } from '@/lib/redis';
import { generateUserId } from '@/lib/utils';
import { VibeEvent, VibeType } from '@/types';
import { log } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const requestId = Math.random().toString(36).substring(7);

  try {
    log.http(
      `[API:Vibes:POST] ${requestId} - Incoming vibe submission request`,
    );

    const { sessionId, vibeType, userId } = await request.json();
    log.debug(`[API:Vibes:POST] ${requestId} - Parsed request body`, {
      sessionId,
      vibeType,
      userId,
    });

    if (!sessionId || !vibeType) {
      log.warn(`[API:Vibes:POST] ${requestId} - Missing required fields`, {
        sessionId,
        vibeType,
      });
      return NextResponse.json(
        {
          error: 'Session ID and vibe type are required',
          // P10: Constructive error details
          details: {
            category: 'validation',
            message:
              'Please provide both a session ID and vibe type to submit your response.',
            suggestions: [
              "Make sure you're joining a valid class",
              'Select one of the available response options',
              "Try refreshing the page if the buttons aren't working",
            ],
          },
        },
        { status: 400 },
      );
    }

    // Validate vibe type
    const validVibeTypes: VibeType[] = ['thumbs-up', 'confused', 'sleepy'];
    if (!validVibeTypes.includes(vibeType)) {
      log.warn(
        `[API:Vibes:POST] ${requestId} - Invalid vibe type: ${vibeType}`,
      );
      return NextResponse.json({ error: 'Invalid vibe type' }, { status: 400 });
    }

    // Check if session exists
    log.debug(
      `[API:Vibes:POST] ${requestId} - Checking if session exists: ${sessionId}`,
    );
    const session = await SessionManager.getSession(sessionId);
    if (!session) {
      log.warn(
        `[API:Vibes:POST] ${requestId} - Session not found: ${sessionId}`,
      );
      return NextResponse.json(
        {
          error: 'Session not found',
          // P10: Constructive error details
          details: {
            category: 'not-found',
            message:
              "The class session you're trying to respond to is no longer active.",
            suggestions: [
              'Ask your teacher if the class is still active',
              'Try joining the class again with a fresh QR code',
              'Check if you have the correct class link',
            ],
            alternatives: [
              'Join a different active class',
              'Wait for your teacher to start a new session',
            ],
          },
        },
        { status: 404 },
      );
    }

    // Generate or use provided userId
    const effectiveUserId = userId || generateUserId();

    // Get rate limit from environment variable (default to 5 minutes)
    const rateLimitMinutes = parseInt(
      process.env.VIBE_RATE_LIMIT_MINUTES || '5',
      10,
    );
    log.debug(
      `[API:Vibes:POST] ${requestId} - Rate limit configured for ${rateLimitMinutes} minutes`,
    );

    // Check rate limit for the user
    log.debug(
      `[API:Vibes:POST] ${requestId} - Checking rate limit for user: ${effectiveUserId}`,
    );
    const rateLimitCheck = await SessionManager.checkUserRateLimit(
      sessionId,
      effectiveUserId,
      vibeType,
      rateLimitMinutes,
    );

    if (!rateLimitCheck.isAllowed) {
      log.warn(
        `[API:Vibes:POST] ${requestId} - Rate limit exceeded for user ${effectiveUserId}, vibe ${vibeType}`,
      );
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          details: {
            category: 'rate-limit',
            message:
              'You can only submit the same response once every few minutes',
            timeRemaining: rateLimitCheck.timeRemaining || 300,
            suggestions: [
              'Try selecting a different response option',
              'Wait a moment before submitting again',
              'Your previous response was already recorded',
            ],
          },
        },
        { status: 429 },
      );
    }

    // Create vibe event
    const vibeEvent: VibeEvent = {
      id: generateUserId(), // Using generateUserId for event ID as well
      sessionId,
      userId: effectiveUserId,
      vibeType,
      timestamp: Date.now(),
    };

    log.info(
      `[API:Vibes:POST] ${requestId} - Adding vibe event to session ${sessionId}`,
      {
        vibeType,
        userId: vibeEvent.userId,
        eventId: vibeEvent.id,
        timestamp: vibeEvent.timestamp,
      },
    );

    // Add the vibe event to storage
    await SessionManager.addVibeEvent(vibeEvent);

    log.info(
      `[API:Vibes:POST] ${requestId} - Vibe event stored successfully in Redis for session ${sessionId}`,
    );

    // Set rate limit for the user
    log.debug(
      `[API:Vibes:POST] ${requestId} - Setting rate limit for user: ${effectiveUserId}`,
    );
    await SessionManager.setUserRateLimit(
      sessionId,
      effectiveUserId,
      vibeType,
      rateLimitMinutes,
    );

    log.info(
      `[API:Vibes:POST] ${requestId} - Vibe event added successfully to session ${sessionId}`,
    );
    return NextResponse.json({ success: true, event: vibeEvent });
  } catch (error) {
    log.error(`[API:Vibes:POST] ${requestId} - Error adding vibe:`, {
      error: String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json({ error: 'Failed to add vibe' }, { status: 500 });
  }
}
