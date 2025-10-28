import { NextRequest, NextResponse } from 'next/server';
import { SessionManager } from '@/lib/redis';
import { log } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const requestId = Math.random().toString(36).substring(7);

  try {
    log.http(
      `[API:Ping:POST] ${requestId} - Incoming participant ping request`,
    );

    const { sessionId, userId } = await request.json();
    log.debug(`[API:Ping:POST] ${requestId} - Parsed request body`, {
      sessionId,
      userId,
    });

    if (!sessionId || !userId) {
      log.warn(`[API:Ping:POST] ${requestId} - Missing required fields`, {
        sessionId,
        userId,
      });
      return NextResponse.json(
        {
          error: 'Session ID and user ID are required',
          details: {
            category: 'validation',
            message: 'Both session ID and user ID must be provided for ping.',
            suggestions: [
              'Make sure you are in a valid session',
              'Check that your session ID is correct',
            ],
          },
        },
        { status: 400 },
      );
    }

    // Check if session exists
    log.debug(
      `[API:Ping:POST] ${requestId} - Checking if session exists: ${sessionId}`,
    );
    const session = await SessionManager.getSession(sessionId);
    if (!session) {
      log.warn(
        `[API:Ping:POST] ${requestId} - Session not found: ${sessionId}`,
      );
      return NextResponse.json(
        {
          error: 'Session not found',
          details: {
            category: 'not-found',
            message: 'The session you are trying to ping is no longer active.',
            suggestions: [
              'Check if the session is still active',
              'Try rejoining the session',
            ],
          },
        },
        { status: 404 },
      );
    }

    log.info(
      `[API:Ping:POST] ${requestId} - Recording ping for user ${userId} in session ${sessionId}`,
    );

    // Record the ping
    await SessionManager.recordParticipantPing(sessionId, userId);

    log.info(
      `[API:Ping:POST] ${requestId} - Ping recorded successfully for session ${sessionId}`,
    );
    return NextResponse.json({ success: true, timestamp: Date.now() });
  } catch (error) {
    log.error(`[API:Ping:POST] ${requestId} - Error recording ping:`, {
      error: String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        error: 'Failed to record ping',
        details: {
          category: 'server',
          message: 'Unable to record your activity ping.',
          retryable: true,
        },
      },
      { status: 500 },
    );
  }
}
