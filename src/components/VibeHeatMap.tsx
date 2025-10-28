'use client';

import { VibeStats, VibeEvent } from '@/types';
import { useEffect, useState, useMemo, useRef } from 'react';

interface VibeHeatMapProps {
  stats: VibeStats;
  recentEvents: VibeEvent[];
  participantCount: number;
}

interface Particle {
  id: string;
  emoji: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  uniqueKey: string;
}

export default function VibeHeatMap({
  stats,
  recentEvents,
  participantCount,
  ...props
}: VibeHeatMapProps & React.HTMLAttributes<HTMLDivElement>) {
  // Validate and sanitize incoming data
  const safeStats = {
    'thumbs-up': Math.max(0, stats['thumbs-up'] || 0),
    confused: Math.max(0, stats.confused || 0),
    sleepy: Math.max(0, stats.sleepy || 0),
  };

  const safeRecentEvents = Array.isArray(recentEvents) ? recentEvents : [];
  const safeParticipantCount = Math.max(0, participantCount || 0);

  // Debug: Log the incoming data
  console.log('[VibeHeatMap] Received data:', {
    originalStats: stats,
    safeStats,
    recentEvents: safeRecentEvents.slice(-3), // Only log recent events to reduce noise
    participantCount: safeParticipantCount,
    timestamp: new Date().toISOString(),
  });

  const [particles, setParticles] = useState<Particle[]>([]);
  const [animatedStats, setAnimatedStats] = useState(stats);
  const lastProcessedEventId = useRef<string | null>(null);
  const prevStatsRef = useRef(stats);
  const isFirstRender = useRef(true);

  const totalVibes = useMemo(
    () => stats['thumbs-up'] + stats.confused + stats.sleepy,
    [stats],
  );

  // Debug: Log calculated totals
  console.log('[VibeHeatMap] Calculated values:', {
    totalVibes,
    'thumbs-up': stats['thumbs-up'],
    confused: stats.confused,
    sleepy: stats.sleepy,
  });

  const maxCount = useMemo(
    () => Math.max(stats['thumbs-up'], stats.confused, stats.sleepy, 1),
    [stats],
  );

  // Animate counters (only when values actually change)
  useEffect(() => {
    console.log('[VibeHeatMap] useEffect triggered for stats animation', {
      currentStats: stats,
      previousStats: prevStatsRef.current,
      isFirstRender: isFirstRender.current,
    });

    // On first render, just set the animated stats without animation
    if (isFirstRender.current) {
      console.log(
        '[VibeHeatMap] First render - setting initial animated stats',
      );
      setAnimatedStats(stats);
      prevStatsRef.current = stats;
      isFirstRender.current = false;
      return;
    }

    const prevStats = prevStatsRef.current;
    const hasChanged =
      prevStats['thumbs-up'] !== stats['thumbs-up'] ||
      prevStats.confused !== stats.confused ||
      prevStats.sleepy !== stats.sleepy;

    console.log('[VibeHeatMap] Stats change check:', {
      hasChanged,
      prevThumbsUp: prevStats['thumbs-up'],
      currentThumbsUp: stats['thumbs-up'],
      prevConfused: prevStats.confused,
      currentConfused: stats.confused,
      prevSleepy: prevStats.sleepy,
      currentSleepy: stats.sleepy,
    });

    if (!hasChanged) {
      console.log('[VibeHeatMap] No stats change detected, skipping animation');
      return;
    }

    console.log('[VibeHeatMap] Stats have changed, starting animation');

    // IMMEDIATE UPDATE: Always set the correct values first
    // This ensures the UI shows accurate data immediately
    setAnimatedStats(stats);
    prevStatsRef.current = stats;

    // Simple visual feedback animation - but don't let it interfere with data accuracy
    // Just trigger a brief visual pulse effect without changing the numbers

    // Optional: Could add a brief CSS animation class here for visual feedback
    // But we'll keep the data display accurate by not changing the numbers

    // No interval-based animation that could override the correct values
    // The data accuracy is more important than fancy animations
  }, [stats]);

  // Create particles for new events (only when truly new events arrive)
  useEffect(() => {
    if (recentEvents.length > 0) {
      // Sort events by timestamp to get the actual latest event
      const sortedEvents = [...recentEvents].sort(
        (a, b) => b.timestamp - a.timestamp,
      );
      const latestEvent = sortedEvents[0];

      console.log('[VibeHeatMap] Checking for new particles:', {
        latestEventId: latestEvent.id,
        lastProcessedId: lastProcessedEventId.current,
        eventsCount: recentEvents.length,
      });

      // Only create particle if this is a genuinely new event
      if (latestEvent.id !== lastProcessedEventId.current) {
        console.log(
          '[VibeHeatMap] Creating new particle for event:',
          latestEvent,
        );
        lastProcessedEventId.current = latestEvent.id;

        const emoji = {
          'thumbs-up': '👍',
          confused: '🤔',
          sleepy: '😴',
        }[latestEvent.vibeType];

        const newParticle: Particle = {
          id: latestEvent.id,
          emoji,
          x: Math.random() * 80 + 10, // Keep particles within visible area
          y: Math.random() * 80 + 10,
          vx: (Math.random() - 0.5) * 1.5, // Slower movement
          vy: (Math.random() - 0.5) * 1.5,
          life: 100,
          maxLife: 100,
          uniqueKey: `${latestEvent.id}-${Date.now()}-${Math.random()}`,
        };

        setParticles((prev) => {
          // Keep only the most recent 8 particles to prevent performance issues
          const newParticles = [...prev.slice(-7), newParticle];
          console.log(
            '[VibeHeatMap] Updated particles count:',
            newParticles.length,
          );
          return newParticles;
        });
      }
    }
  }, [recentEvents]);

  // Animate particles
  useEffect(() => {
    const interval = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((particle) => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            life: particle.life - 2,
          }))
          .filter((particle) => particle.life > 0),
      );
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const getDominantMood = useMemo(() => {
    if (totalVibes === 0) return 'neutral';
    const dominant = Object.entries(stats).reduce((a, b) =>
      stats[a[0] as keyof VibeStats] > stats[b[0] as keyof VibeStats] ? a : b,
    );
    return dominant[0];
  }, [totalVibes, stats]);

  const getMoodGradient = useMemo(() => {
    switch (getDominantMood) {
      case 'thumbs-up':
        return 'from-green-400 via-emerald-500 to-teal-600';
      case 'confused':
        return 'from-yellow-400 via-amber-500 to-orange-600';
      case 'sleepy':
        return 'from-blue-400 via-indigo-500 to-purple-600';
      default:
        return 'from-gray-400 via-slate-500 to-gray-600';
    }
  }, [getDominantMood]);

  const vibeData = useMemo(
    () => [
      {
        key: 'thumbs-up' as const,
        emoji: '👍',
        label: 'Understanding',
        count: animatedStats['thumbs-up'],
        color: '#10b981',
        bgColor: '#10b981',
      },
      {
        key: 'confused' as const,
        emoji: '🤔',
        label: 'Need Help',
        count: animatedStats.confused,
        color: '#f59e0b',
        bgColor: '#f59e0b',
      },
      {
        key: 'sleepy' as const,
        emoji: '😴',
        label: 'Need Break',
        count: animatedStats.sleepy,
        color: '#3b82f6',
        bgColor: '#3b82f6',
      },
    ],
    [animatedStats],
  );

  return (
    <div
      className="relative overflow-hidden"
      data-testid="vibe-heatmap"
      {...props}
    >
      {/* Background with dynamic gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${getMoodGradient} opacity-5 rounded-lg`}
      />

      <div className="relative bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/20">
        {/* Header */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            Class Engagement
          </h2>
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>{safeParticipantCount} active</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span>{totalVibes} reactions</span>
            </div>
          </div>
        </div>

        {totalVibes > 0 ? (
          <>
            {/* Circular Heat Map */}
            <div className="relative mb-8">
              <div className="flex justify-center">
                <div className="relative w-80 h-80">
                  {/* SVG Pie Chart */}
                  <svg
                    className="w-full h-full transform -rotate-90"
                    viewBox="0 0 100 100"
                    data-testid="heatmap-chart"
                  >
                    {/* Background circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#f3f4f6"
                      strokeWidth="16"
                    />

                    {/* Pie segments */}
                    {(() => {
                      let cumulativePercentage = 0;
                      const vibesWithData = vibeData.filter(
                        (vibe) => vibe.count > 0,
                      );

                      return vibesWithData.map((vibe) => {
                        const percentage = (vibe.count / totalVibes) * 100;
                        const startAngle = (cumulativePercentage / 100) * 360;
                        const endAngle =
                          ((cumulativePercentage + percentage) / 100) * 360;

                        // Calculate arc path
                        const radius = 40;
                        const centerX = 50;
                        const centerY = 50;

                        // Handle 100% case (full circle)
                        if (percentage >= 99.9) {
                          cumulativePercentage += percentage;
                          return (
                            <circle
                              key={vibe.key}
                              cx={centerX}
                              cy={centerY}
                              r={radius}
                              fill={vibe.color}
                              className="transition-all duration-1000 ease-out"
                              opacity={0.8}
                            />
                          );
                        }

                        const startAngleRad = (startAngle * Math.PI) / 180;
                        const endAngleRad = (endAngle * Math.PI) / 180;

                        const x1 = centerX + radius * Math.cos(startAngleRad);
                        const y1 = centerY + radius * Math.sin(startAngleRad);
                        const x2 = centerX + radius * Math.cos(endAngleRad);
                        const y2 = centerY + radius * Math.sin(endAngleRad);

                        const largeArcFlag = percentage > 50 ? 1 : 0;

                        const pathData = [
                          `M ${centerX} ${centerY}`,
                          `L ${x1} ${y1}`,
                          `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                          'Z',
                        ].join(' ');

                        cumulativePercentage += percentage;

                        return (
                          <path
                            key={vibe.key}
                            d={pathData}
                            fill={vibe.color}
                            className="transition-all duration-1000 ease-out"
                            opacity={0.8}
                          />
                        );
                      });
                    })()}
                  </svg>

                  {/* Center content */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm rounded-full w-32 h-32 flex flex-col items-center justify-center shadow-lg border border-white/30 animate-float">
                      <div className="text-4xl mb-1 animate-bounce-gentle">
                        {getDominantMood === 'thumbs-up'
                          ? '🔥'
                          : getDominantMood === 'confused'
                            ? '⚡'
                            : getDominantMood === 'sleepy'
                              ? '💤'
                              : '✨'}
                      </div>
                      <div className="text-xs font-medium text-gray-600">
                        {getDominantMood === 'thumbs-up'
                          ? 'Class Ready'
                          : getDominantMood === 'confused'
                            ? 'Help Needed'
                            : getDominantMood === 'sleepy'
                              ? 'Break Time'
                              : 'Getting Started'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Animated Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {vibeData.map((vibe, index) => {
                const percentage =
                  totalVibes > 0
                    ? Math.round((vibe.count / totalVibes) * 100)
                    : 0;
                const intensity = vibe.count / maxCount;

                return (
                  <div
                    key={vibe.key}
                    className="relative group cursor-pointer transition-all duration-300 hover:scale-105 animate-fade-in-up"
                    style={{
                      animationDelay: `${index * 150}ms`,
                    }}
                  >
                    <div className="relative bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300">
                      {/* Background effect */}
                      <div
                        className="absolute inset-0 opacity-10 transition-all duration-500"
                        style={{
                          backgroundColor: vibe.color,
                          transform: `scaleY(${intensity})`,
                          transformOrigin: 'bottom',
                        }}
                      />

                      <div className="relative p-4 text-center">
                        <div className="text-3xl mb-2 transform transition-transform duration-300 group-hover:scale-110">
                          {vibe.emoji}
                        </div>
                        <div className="text-2xl font-bold text-gray-800 mb-1">
                          {vibe.count}
                        </div>
                        <div className="text-sm font-medium text-gray-600 mb-2">
                          {vibe.label}
                        </div>
                        <div className="text-xs text-gray-500">
                          {percentage}% of vibes
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000 ease-out"
                            style={{
                              backgroundColor: vibe.color,
                              width: `${percentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Real-time Activity Stream */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2" />
                Live Activity
              </h3>
              <div className="space-y-2 max-h-32 overflow-y-auto custom-scrollbar">
                {safeRecentEvents
                  .slice(-5)
                  .reverse()
                  .map((event, index) => {
                    const vibeEmoji = {
                      'thumbs-up': '👍',
                      confused: '🤔',
                      sleepy: '😴',
                    }[event.vibeType];

                    return (
                      <div
                        key={event.id}
                        className="flex items-center justify-between py-2 px-3 bg-white rounded-lg text-sm shadow-sm animate-fade-in"
                        style={{
                          animationDelay: `${index * 100}ms`,
                        }}
                      >
                        <span className="flex items-center space-x-3">
                          <span className="text-xl animate-bounce">
                            {vibeEmoji}
                          </span>
                          <span className="text-gray-600">
                            <span className="font-medium">
                              {event.vibeType === 'thumbs-up'
                                ? 'Student is ready to continue'
                                : event.vibeType === 'confused'
                                  ? 'Student needs clarification'
                                  : event.vibeType === 'sleepy'
                                    ? 'Student needs a break'
                                    : `Student feels ${(event.vibeType as string).replace('-', ' ')}`}
                            </span>
                          </span>
                        </span>
                        <span className="text-gray-400 text-xs">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <div className="relative mb-6">
              <div className="text-8xl opacity-20 animate-pulse">🎭</div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Waiting for Student Responses...
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Share your class code and watch as students share how they&apos;re
              doing in real-time.
            </p>
          </div>
        )}

        {/* Floating Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
          {particles.map((particle) => (
            <div
              key={particle.uniqueKey}
              className="absolute text-2xl transition-all duration-75 ease-linear"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                opacity: particle.life / particle.maxLife,
                transform: `scale(${particle.life / particle.maxLife})`,
              }}
            >
              {particle.emoji}
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
