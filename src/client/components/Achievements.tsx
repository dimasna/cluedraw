import { useEffect, useState } from 'react';
import type { Achievement } from '../../shared/types/models';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

interface AchievementsProps {
  playerId: string;
  onBack: () => void;
}

interface AchievementData {
  achievements: Achievement[];
  unlocked: string[];
  progress: Record<string, number>;
  claimed: string[];
}

export function Achievements({ playerId, onBack }: AchievementsProps) {
  const [data, setData] = useState<AchievementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [claiming, setClaiming] = useState<string | null>(null);

  useEffect(() => {
    // First check for any unlockable achievements, then load
    checkAchievements();
  }, []);

  const checkAchievements = async () => {
    try {
      // Trigger achievement check on the server
      await fetch('/api/achievements/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (err) {
      console.error('Error checking achievements:', err);
    } finally {
      // Load achievements regardless of check result
      loadAchievements();
    }
  };

  const loadAchievements = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch('/api/achievements', {
        signal: controller.signal,
      });
      
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`Failed to load achievements (${response.status})`);
      }
      
      const achievementData = await response.json() as AchievementData;
      setData(achievementData);
      setRetryCount(0);
    } catch (err) {
      console.error('Error loading achievements:', err);
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request timed out. Please check your connection and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Failed to load achievements. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    loadAchievements();
  };

  const calculateProgress = (achievement: Achievement): number => {
    if (!data) return 0;
    
    // If unlocked, show 100% progress
    if (isUnlocked(achievement.id)) return 100;
    
    const current = data.progress[achievement.id] || 0;
    const target = achievement.requirement.target;
    
    // Ensure progress doesn't exceed 100%
    return Math.min(100, (current / target) * 100);
  };

  const getCurrentProgress = (achievement: Achievement): number => {
    if (!data) return 0;
    
    const target = achievement.requirement.target;
    
    // If unlocked, show target value (capped at target)
    if (isUnlocked(achievement.id)) return target;
    
    // Cap current progress at target to prevent exceeding requirement
    const current = data.progress[achievement.id] || 0;
    return Math.min(current, target);
  };

  const isUnlocked = (achievementId: string): boolean => {
    return data?.unlocked.includes(achievementId) || false;
  };

  const isClaimed = (achievementId: string): boolean => {
    return data?.claimed.includes(achievementId) || false;
  };

  const handleClaim = async (achievementId: string, xpReward: number) => {
    if (claiming || !data) return;

    try {
      setClaiming(achievementId);
      setError(null);

      const response = await fetch('/api/achievements/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ achievementId }),
      });

      if (!response.ok) {
        throw new Error('Failed to claim achievement');
      }

      // Update local state
      setData({
        ...data,
        claimed: [...data.claimed, achievementId],
      });

      // Show success feedback
      alert(`🎉 Claimed +${xpReward} XP!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to claim achievement');
    } finally {
      setClaiming(null);
    }
  };

  if (loading) {
    return (
      <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
          <button onClick={onBack} className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200">
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">🎖️ Achievements</h2>
          <div className="w-16"></div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner message="Loading achievements..." size="large" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
          <button onClick={onBack} className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200">
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">🎖️ Achievements</h2>
          <div className="w-16"></div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <ErrorMessage 
            message={error}
            {...(retryCount < 3 && { onRetry: handleRetry })}
            onDismiss={onBack}
          />
          {retryCount >= 3 && (
            <p className="text-center text-sm text-gray-600 mt-4">
              Maximum retry attempts reached. Please try again later.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-[#EDEFF1] shadow-sm">
        <div className="flex justify-between items-center px-3 py-2">
          <button onClick={onBack} className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200">
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">🎖️ Achievements</h2>
          <div className="w-16"></div>
        </div>
        
      </div>

      {/* Scrollable Achievements List */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="max-w-2xl mx-auto space-y-3">
          {data.achievements.map((achievement) => {
            const unlocked = isUnlocked(achievement.id);
            const progress = calculateProgress(achievement);
            const current = getCurrentProgress(achievement);
            const target = achievement.requirement.target;

            return (
              <div
                key={achievement.id}
                className={`bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 transition-all ${
                  unlocked 
                    ? 'border-[#FF4500] shadow-[#FF4500]/20' 
                    : 'border-[#EDEFF1] opacity-75'
                }`}
              >
                <div className="flex gap-3">
                  <div className={`text-4xl flex-shrink-0 ${unlocked ? '' : 'grayscale opacity-50'}`}>
                    {achievement.iconUrl}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-gray-900">{achievement.title}</h3>
                      {unlocked && <span className="text-green-500 text-xl flex-shrink-0">✓</span>}
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                    
                    {!unlocked && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span className="font-semibold">{current} / {target}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-[#FF4500] to-[#FF6B35] h-full rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-2 flex items-center gap-2">
                      {unlocked ? (
                        isClaimed(achievement.id) ? (
                          <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                            ✓ Claimed
                          </div>
                        ) : (
                          <button
                            onClick={() => handleClaim(achievement.id, achievement.xpReward)}
                            disabled={claiming === achievement.id}
                            className="px-4 py-2 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-sm font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                          >
                            {claiming === achievement.id ? 'Claiming...' : `🎁 Claim +${achievement.xpReward} XP`}
                          </button>
                        )
                      ) : (
                        <button
                          disabled
                          className="px-4 py-2 bg-gray-300 text-gray-500 rounded-xl text-sm font-semibold cursor-not-allowed opacity-60"
                        >
                          🔒 Locked
                        </button>
                      )}
                      <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFF8F0] text-[#FF4500]">
                        +{achievement.xpReward} XP
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
