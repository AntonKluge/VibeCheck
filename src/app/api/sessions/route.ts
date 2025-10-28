import { NextRequest, NextResponse } from 'next/server';
import { SessionManager } from '@/lib/redis';
import { log } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const requestId = Math.random().toString(36).substring(7);

  try {
    log.http(
      `[API:Sessions:POST] ${requestId} - Incoming session creation request`,
    );

    const { sessionId } = await request.json();
    log.debug(`[API:Sessions:POST] ${requestId} - Parsed request body`, {
      sessionId,
    });

    if (!sessionId) {
      log.warn(
        `[API:Sessions:POST] ${requestId} - Missing session ID in request`,
      );
      return NextResponse.json(
        {
          error: 'Session ID is required',
          // P10: Constructive error details
          details: {
            category: 'validation',
            message: 'Please provide a valid session ID to create a class.',
            suggestions: [
              'Make sure your request includes a sessionId field',
              'Session IDs should be unique strings',
            ],
          },
        },
        { status: 400 },
      );
    }

    log.info(
      `[API:Sessions:POST] ${requestId} - Creating session: ${sessionId}`,
    );
    const session = await SessionManager.createSession(sessionId);

    log.info(
      `[API:Sessions:POST] ${requestId} - Session created successfully: ${sessionId}`,
    );
    return NextResponse.json({ session });
  } catch (error) {
    log.error(`[API:Sessions:POST] ${requestId} - Error creating session:`, {
      error: String(error),
    });
    return NextResponse.json(
      {
        error: 'Failed to create session',
        // P10: Constructive error details
        details: {
          category: 'server',
          message: "We're having trouble creating your class right now.",
          suggestions: [
            'Try creating the class again in a few moments',
            'Check your internet connection',
            'If this continues, try refreshing the page',
          ],
          retryable: true,
          helpUrl: '/help/session-creation',
        },
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const requestId = Math.random().toString(36).substring(7);

  try {
    log.http(
      `[API:Sessions:GET] ${requestId} - Incoming session retrieval request`,
    );

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    log.debug(`[API:Sessions:GET] ${requestId} - Parsed query params`, {
      sessionId,
    });

    if (!sessionId) {
      log.warn(
        `[API:Sessions:GET] ${requestId} - Missing session ID in query params`,
      );
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 },
      );
    }

    log.info(
      `[API:Sessions:GET] ${requestId} - Retrieving session data: ${sessionId}`,
    );
    const sessionData = await SessionManager.getSessionData(sessionId);

    if (!sessionData) {
      log.warn(
        `[API:Sessions:GET] ${requestId} - Session not found: ${sessionId}`,
      );
      return NextResponse.json(
        {
          error: 'Session not found',
          // P10: Constructive error details
          details: {
            category: 'not-found',
            message: `The class "${sessionId}" is no longer active or the link may be incorrect.`,
            suggestions: [
              'Ask your teacher to share the QR code again',
              'Check if there are any typos in the class link',
              'Make sure the class is still active',
            ],
            alternatives: [
              'Create a new class',
              'Scan a QR code to join a different class',
            ],
            helpUrl: '/help/class-not-found',
          },
        },
        { status: 404 },
      );
    }

    log.info(
      `[API:Sessions:GET] ${requestId} - Session data retrieved successfully: ${sessionId}`,
    );
    return NextResponse.json(sessionData);
  } catch (error) {
    log.error(`[API:Sessions:GET] ${requestId} - Error fetching session:`, {
      error: String(error),
    });
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 },
    );
  }
}
