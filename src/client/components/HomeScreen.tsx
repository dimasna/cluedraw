import type { PlayerProfile } from '../../shared/types/models';

interface HomeScreenProps {
  playerData: PlayerProfile;
  onNavigate: (view: 'home' | 'create' | 'guess' | 'profile' | 'leaderboard' | 'achievements') => void;
}

export const HomeScreen = ({ playerData, onNavigate }: HomeScreenProps) => {
  const xpForNextLevel = 50;
  const progressPercentage = (playerData.currentXP / xpForNextLevel) * 100;

  const getTierName = (tier: 1 | 2 | 3): string => {
    switch (tier) {
      case 1: return 'Easy';
      case 2: return 'Medium';
      case 3: return 'Hard';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Draw & Guess</h1>
        <p className="text-sm sm:text-base text-gray-600">Welcome back, {playerData.username}!</p>
      </div>

      {/* Player Stats Card */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Level {playerData.level}</h2>
            <p className="text-xs sm:text-sm text-gray-600">Tier: {getTierName(playerData.tier)}</p>
          </div>
          <div className="text-right">
            <p className="text-base sm:text-lg font-semibold text-orange-600">{playerData.totalXP} XP</p>
            <p className="text-xs sm:text-sm text-gray-600">Total</p>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progress to Level {playerData.level + 1}</span>
            <span>{playerData.currentXP} / {xpForNextLevel} XP</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-orange-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Streak Counter */}
        <div className="flex items-center justify-center gap-2 p-3 bg-orange-50 rounded-lg">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-sm text-gray-600">Current Streak</p>
            <p className="text-xl font-bold text-orange-600">{playerData.streak} days</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <p className="text-3xl font-bold text-gray-900">{playerData.totalDrawingsCreated}</p>
          <p className="text-sm text-gray-600">Drawings Created</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <p className="text-3xl font-bold text-gray-900">{playerData.totalCorrectGuesses}</p>
          <p className="text-sm text-gray-600">Correct Guesses</p>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="space-y-3">
        <button
          onClick={() => onNavigate('create')}
          className="w-full py-4 bg-orange-600 text-white rounded-lg font-semibold text-base sm:text-lg hover:bg-orange-700 active:bg-orange-800 transition-colors shadow-md"
        >
          ✏️ Create Drawing
        </button>
        
        <button
          onClick={() => onNavigate('profile')}
          className="w-full py-3 bg-white text-gray-900 rounded-lg font-semibold text-base border-2 border-gray-300 hover:border-orange-600 hover:text-orange-600 active:bg-orange-50 transition-colors"
        >
          👤 View Profile
        </button>
        
        <button
          onClick={() => onNavigate('leaderboard')}
          className="w-full py-3 bg-white text-gray-900 rounded-lg font-semibold text-base border-2 border-gray-300 hover:border-orange-600 hover:text-orange-600 active:bg-orange-50 transition-colors"
        >
          🏆 Leaderboard
        </button>
        
        <button
          onClick={() => onNavigate('achievements')}
          className="w-full py-3 bg-white text-gray-900 rounded-lg font-semibold text-base border-2 border-gray-300 hover:border-orange-600 hover:text-orange-600 active:bg-orange-50 transition-colors"
        >
          🎖️ Achievements
        </button>
      </div>
    </div>
  );
};
