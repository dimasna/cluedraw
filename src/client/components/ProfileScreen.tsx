import { useState, useEffect } from 'react';
import type { PlayerProfile, Achievement } from '../../shared/types/models';

interface ProfileScreenProps {
  playerId: string;
  onBack: () => void;
}

export const ProfileScreen = ({ playerId, onBack }: ProfileScreenProps) => {
  const [playerData, setPlayerData] = useState<PlayerProfile | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProfileData();
  }, [playerId]);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load player profile
      const profileResponse = await fetch('/api/player/profile');
      if (!profileResponse.ok) {
        throw new Error('Failed to load profile');
      }
      const profile = await profileResponse.json();
      setPlayerData(profile);

      // Load achievements
      const achievementsResponse = await fetch('/api/achievements');
      if (achievementsResponse.ok) {
        const achievementsData = await achievementsResponse.json();
        setAchievements(achievementsData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const getTierName = (tier: 1 | 2 | 3): string => {
    switch (tier) {
      case 1: return 'Easy';
      case 2: return 'Medium';
      case 3: return 'Hard';
    }
  };

  const getUnlockedAchievements = () => {
    if (!playerData) return 0;
    return playerData.achievements.length;
  };

  const getTotalAchievements = () => {
    return achievements.length;
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !playerData) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <button
          onClick={onBack}
          className="mb-4 text-orange-600 hover:text-orange-700 font-semibold"
        >
          ← Back
        </button>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || 'Failed to load profile'}</p>
          <button
            onClick={loadProfileData}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <button
          onClick={onBack}
          className="mb-4 text-orange-600 hover:text-orange-700 active:text-orange-800 font-semibold text-base"
        >
          ← Back
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Profile</h1>
      </div>

      {/* Player Info Card */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-600 rounded-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold flex-shrink-0">
            {playerData.username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{playerData.username}</h2>
            <p className="text-xs sm:text-sm text-gray-600">Member since {new Date(playerData.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Level & XP Stats */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Level & Experience</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-orange-600">{playerData.level}</p>
            <p className="text-sm text-gray-600">Level</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-orange-600">{playerData.totalXP}</p>
            <p className="text-sm text-gray-600">Total XP</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-orange-600">{playerData.currentXP}</p>
            <p className="text-sm text-gray-600">Current XP</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-orange-600">{getTierName(playerData.tier)}</p>
            <p className="text-sm text-gray-600">Tier</p>
          </div>
        </div>
      </div>

      {/* Game Statistics */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Game Statistics</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-700">Drawings Created</span>
            <span className="text-xl font-bold text-gray-900">{playerData.totalDrawingsCreated}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-700">Correct Guesses</span>
            <span className="text-xl font-bold text-gray-900">{playerData.totalCorrectGuesses}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
            <span className="text-gray-700 flex items-center gap-2">
              <span className="text-xl">🔥</span>
              Current Streak
            </span>
            <span className="text-xl font-bold text-orange-600">{playerData.streak} days</span>
          </div>
        </div>
      </div>

      {/* Achievement Progress */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievement Progress</h3>
        <div className="text-center p-6 bg-gray-50 rounded-lg">
          <p className="text-4xl font-bold text-gray-900 mb-2">
            {getUnlockedAchievements()} / {getTotalAchievements()}
          </p>
          <p className="text-gray-600">Achievements Unlocked</p>
          <div className="w-full bg-gray-200 rounded-full h-3 mt-4 overflow-hidden">
            <div
              className="bg-orange-600 h-full rounded-full transition-all duration-300"
              style={{ 
                width: `${getTotalAchievements() > 0 ? (getUnlockedAchievements() / getTotalAchievements()) * 100 : 0}%` 
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
