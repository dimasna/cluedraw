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
      <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200"
          >
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">👤 Profile</h2>
          <div className="w-16"></div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF4500] border-t-transparent mx-auto mb-4"></div>
            <p className="text-sm text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !playerData) {
    return (
      <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200"
          >
            ← Back
          </button>
          <h2 className="text-lg font-bold text-gray-900">👤 Profile</h2>
          <div className="w-16"></div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="text-4xl mb-2">😵</div>
          <p className="text-sm text-red-600 mb-3">{error || 'Failed to load profile'}</p>
          <button
            onClick={loadProfileData}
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
          <h2 className="text-lg font-bold text-gray-900">👤 Profile</h2>
          <div className="w-16"></div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Player Info Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-[#FF7F3F] to-[#E55A2B] rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-lg">
                {playerData.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-gray-900 truncate">{playerData.username}</h2>
                <p className="text-sm text-gray-600">Member since {new Date(playerData.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Level & XP Stats */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-base font-bold text-gray-900 mb-3">📊 Level & Experience</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
                <p className="text-3xl font-bold text-[#FF4500]">{playerData.level}</p>
                <p className="text-xs text-gray-600 font-semibold">Level</p>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
                <p className="text-3xl font-bold text-[#FF4500]">{playerData.totalXP}</p>
                <p className="text-xs text-gray-600 font-semibold">Total XP</p>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
                <p className="text-3xl font-bold text-[#FF4500]">{playerData.currentXP}</p>
                <p className="text-xs text-gray-600 font-semibold">Current XP</p>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
                <p className="text-3xl font-bold text-[#FF4500]">{getTierName(playerData.tier)}</p>
                <p className="text-xs text-gray-600 font-semibold">Tier</p>
              </div>
            </div>
          </div>

          {/* Game Statistics */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-base font-bold text-gray-900 mb-3">🎮 Game Statistics</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
                <span className="text-sm font-semibold text-gray-700">Drawings Created</span>
                <span className="text-xl font-bold text-[#FF4500]">{playerData.totalDrawingsCreated}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
                <span className="text-sm font-semibold text-gray-700">Correct Guesses</span>
                <span className="text-xl font-bold text-[#FF4500]">{playerData.totalCorrectGuesses}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-br from-orange-50 to-white rounded-xl border-2 border-[#FF4500]">
                <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <span className="text-xl">🔥</span>
                  Current Streak
                </span>
                <span className="text-xl font-bold text-[#FF4500]">{playerData.streak} days</span>
              </div>
            </div>
          </div>

          {/* Achievement Progress */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-base font-bold text-gray-900 mb-3">🎖️ Achievement Progress</h3>
            <div className="text-center p-4 bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl border-2 border-[#EDEFF1]">
              <p className="text-4xl font-bold text-gray-900 mb-2">
                {getUnlockedAchievements()} / {getTotalAchievements()}
              </p>
              <p className="text-sm text-gray-600 font-semibold">Achievements Unlocked</p>
              <div className="w-full bg-gray-200 rounded-full h-3 mt-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#FF4500] to-[#FF6B35] h-full rounded-full transition-all duration-300"
                  style={{ 
                    width: `${getTotalAchievements() > 0 ? (getUnlockedAchievements() / getTotalAchievements()) * 100 : 0}%` 
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
