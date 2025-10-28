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
}

export function Achievements({ playerId, onBack }: AchievementsProps) {
  const [data, setData] = useState<AchievementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    loadAchievements();
  }, []);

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
    
    const current = data.progress[achievement.id] || 0;
    const target = achievement.requirement.target;
    
    return Math.min(100, (current / target) * 100);
  };

  const isUnlocked = (achievementId: string): boolean => {
    return data?.unlocked.includes(achievementId) || false;
  };

  if (loading) {
    return (
      <div className="achievements-container">
        <div className="achievements-header">
          <button onClick={onBack} className="back-button">← Back</button>
          <h2>Achievements</h2>
        </div>
        <LoadingSpinner message="Loading achievements..." size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="achievements-container">
        <div className="achievements-header">
          <button onClick={onBack} className="back-button">← Back</button>
          <h2>Achievements</h2>
        </div>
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

  if (!data) {
    return null;
  }

  const unlockedCount = data.unlocked.length;
  const totalCount = data.achievements.length;

  return (
    <div className="achievements-container">
      <div className="achievements-header">
        <button onClick={onBack} className="back-button">← Back</button>
        <h2>Achievements</h2>
        <div className="achievements-stats">
          {unlockedCount} / {totalCount} Unlocked
        </div>
      </div>

      <div className="achievements-list">
        {data.achievements.map((achievement) => {
          const unlocked = isUnlocked(achievement.id);
          const progress = calculateProgress(achievement);
          const current = data.progress[achievement.id] || 0;
          const target = achievement.requirement.target;

          return (
            <div
              key={achievement.id}
              className={`achievement-card ${unlocked ? 'unlocked' : 'locked'}`}
            >
              <div className="achievement-icon">{achievement.iconUrl}</div>
              
              <div className="achievement-content">
                <div className="achievement-title">{achievement.title}</div>
                <div className="achievement-description">{achievement.description}</div>
                
                {!unlocked && (
                  <div className="achievement-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="progress-text">
                      {current} / {target}
                    </div>
                  </div>
                )}
                
                <div className="achievement-reward">
                  {unlocked ? '✓ Unlocked' : `+${achievement.xpReward} XP`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
