import { NextRequest, NextResponse } from 'next/server';
import { log } from '@/lib/logger';
import { MetricsLogger } from '@/lib/metrics';

export async function POST(request: NextRequest) {
  const requestId = Math.random().toString(36).substring(7);

  try {
    log.http(
      `[API:Metrics:POST] ${requestId} - Incoming metrics event request`,
    );

    const { sessionId, userId, event, metadata } = await request.json();
    log.debug(`[API:Metrics:POST] ${requestId} - Parsed request body`, {
      sessionId,
      userId,
      event,
      metadata,
    });

    if (!sessionId || !userId || !event) {
      log.warn(`[API:Metrics:POST] ${requestId} - Missing required fields`, {
        sessionId,
        userId,
        event,
      });
      return NextResponse.json(
        {
          error: 'Session ID, user ID, and event are required',
          details: {
            category: 'validation',
            message: 'Please provide sessionId, userId, and event data.',
            suggestions: [
              'Make sure all required fields are included in the request',
              'Check that the event data is properly formatted',
            ],
          },
        },
        { status: 400 },
      );
    }

    // Log the metrics event to file
    await MetricsLogger.logEvent(sessionId, userId, event, metadata);

    log.info(
      `[API:Metrics:POST] ${requestId} - Metrics event recorded and logged to file`,
      {
        sessionId,
        userId,
        event: typeof event === 'object' ? JSON.stringify(event) : event,
      },
    );

    return NextResponse.json({
      success: true,
      message: 'Metrics event recorded and logged',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    log.error(`[API:Metrics:POST] ${requestId} - Error recording metrics:`, {
      error: String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      { error: 'Failed to record metrics event' },
      { status: 500 },
    );
  }
}
