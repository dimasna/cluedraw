import { useState, useEffect } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  level: number;
  totalXP: number;
}

interface LeaderboardProps {
  currentUserId?: string;
  onBack: () => void;
}

export const Leaderboard = ({ currentUserId, onBack }: LeaderboardProps) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch('/api/player/leaderboard', {
        signal: controller.signal,
      });
      
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`Failed to load leaderboard (${response.status})`);
      }

      const data = await response.json();
      setEntries(data);
      setRetryCount(0);
    } catch (err) {
      console.error('Error loading leaderboard:', err);
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request timed out. Please check your connection and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Failed to load leaderboard. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    loadLeaderboard();
  };

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4">
        <button onClick={onBack} className="mb-4 text-orange-600 hover:text-orange-700 font-semibold">
          ← Back
        </button>
        <LoadingSpinner message="Loading leaderboard..." size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4">
        <button onClick={onBack} className="mb-4 text-orange-600 hover:text-orange-700 font-semibold">
          ← Back
        </button>
        <ErrorMessage 
          message={error}
          onRetry={retryCount < 3 ? handleRetry : undefined}
          onDismiss={onBack}
        />
        {retryCount >= 3 && (
          <p className="text-center text-sm text-gray-600 mt-4">
            Maximum retry attempts reached. Please try again later.
          </p>
        )}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-gray-600">No players on the leaderboard yet</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <button
        onClick={onBack}
        className="mb-4 text-orange-600 hover:text-orange-700 font-semibold"
      >
        ← Back
      </button>
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">
        🏆 Leaderboard
      </h2>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-[60px_1fr_80px_100px] gap-2 p-3 bg-gray-100 border-b border-gray-200 font-semibold text-sm text-gray-700">
          <div className="text-center">Rank</div>
          <div>Player</div>
          <div className="text-center">Level</div>
          <div className="text-right">Total XP</div>
        </div>

        {/* Entries */}
        <div className="divide-y divide-gray-200">
          {entries.map((entry) => {
            const isCurrentUser = currentUserId && entry.userId === currentUserId;
            
            return (
              <div
                key={entry.userId}
                className={`grid grid-cols-[60px_1fr_80px_100px] gap-2 p-3 transition-colors ${
                  isCurrentUser
                    ? 'bg-orange-50 border-l-4 border-[#d93900]'
                    : 'hover:bg-gray-50'
                }`}
              >
                {/* Rank */}
                <div className="text-center font-bold text-gray-900">
                  {entry.rank <= 3 ? (
                    <span className="text-xl">
                      {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'}
                    </span>
                  ) : (
                    <span className="text-gray-600">#{entry.rank}</span>
                  )}
                </div>

                {/* Username */}
                <div className="flex items-center">
                  <span
                    className={`truncate ${
                      isCurrentUser ? 'font-bold text-[#d93900]' : 'text-gray-900'
                    }`}
                  >
                    {entry.username}
                    {isCurrentUser && (
                      <span className="ml-2 text-xs text-[#d93900]">(You)</span>
                    )}
                  </span>
                </div>

                {/* Level */}
                <div className="text-center">
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    {entry.level}
                  </span>
                </div>

                {/* Total XP */}
                <div className="text-right font-mono text-sm text-gray-700">
                  {entry.totalXP.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 text-center text-sm text-gray-600">
        Ranked by level, then by total XP
      </div>
    </div>
  );
};
