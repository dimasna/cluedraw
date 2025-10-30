import { useState, useEffect } from 'react';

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

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/player/leaderboard');
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }
      
      const data = await response.json();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMedalEmoji = (rank: number): string => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${rank}`;
    }
  };

  if (loading) {
    return (
      <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200"
          >
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">🏆 Leaderboard</h2>
          <div className="w-16"></div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2 animate-bounce">🏆</div>
            <p className="text-sm text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200"
          >
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">🏆 Leaderboard</h2>
          <div className="w-16"></div>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="text-4xl mb-2">😵</div>
          <p className="text-sm text-red-600 mb-3">{error}</p>
          <button
            onClick={fetchLeaderboard}
            className="px-6 py-3 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-base font-semibold shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-[#EDEFF1] shadow-sm">
        <div className="flex justify-between items-center px-3 py-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200"
          >
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">🏆 Leaderboard</h2>
          <button
            onClick={fetchLeaderboard}
            className="w-8 h-8 flex items-center justify-center bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors shadow-sm border border-gray-200"
            title="Refresh"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="max-w-2xl mx-auto">
          {entries.length === 0 ? (
            <div className="text-center py-12 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border-2 border-[#EDEFF1]">
              <div className="text-4xl mb-2">😴</div>
              <p className="text-base font-semibold text-gray-900 mb-1">No players yet!</p>
              <p className="text-sm text-gray-600">Be the first!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => {
                const isCurrentUser = currentUserId && entry.userId === currentUserId;
                const isTopThree = entry.rank <= 3;
                
                return (
                  <div
                    key={entry.userId}
                    className={`flex items-center justify-between p-4 rounded-xl shadow-lg border-2 transition-all ${
                      isTopThree
                        ? 'bg-gradient-to-br from-[#FFF8F0] to-white border-[#FF4500]' 
                        : isCurrentUser
                        ? 'bg-gradient-to-br from-orange-50 to-white border-[#FF4500] border-opacity-50'
                        : 'bg-white/90 backdrop-blur-sm border-[#EDEFF1]'
                    }`}
                  >
                    {/* Left side: Rank and username */}
                    <div className="flex items-center gap-3">
                      <div className={`flex items-center justify-center w-12 h-12 rounded-full shadow-md ${
                        isTopThree ? 'bg-gradient-to-br from-[#FF7F3F] to-[#E55A2B] text-white' : 'bg-white text-gray-900'
                      }`}>
                        <span className="text-lg font-bold">{getMedalEmoji(entry.rank)}</span>
                      </div>
                      <div>
                        <div className={`font-bold text-base ${isCurrentUser ? 'text-[#FF4500]' : 'text-gray-900'}`}>
                          {entry.username}
                          {isCurrentUser && <span className="ml-1 text-sm">(You)</span>}
                        </div>
                        <div className="text-sm text-gray-600">Level {entry.level}</div>
                      </div>
                    </div>
                    
                    {/* Right side: XP */}
                    <div className="text-right">
                      <div className="text-xl font-bold text-[#FF4500]">{entry.totalXP}</div>
                      <div className="text-xs text-gray-600 font-semibold">XP</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
