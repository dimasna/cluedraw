import { useRef, useEffect, useState } from 'react';
import { emitEffect } from '@devvit/shared-types/client/emit-effect.js';
import { WebViewImmersiveMode } from '@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/immersive_mode.js';
import { EffectType } from '@devvit/protos/json/devvit/ui/effects/v1alpha/effect.js';
import type { PlayerProfile } from '../../shared/types/models';

interface HomeScreenProps {
  playerData: PlayerProfile;
  onNavigate: (view: 'home' | 'create' | 'guess' | 'myDrawings' | 'howToPlay' | 'leaderboard' | 'achievements') => void;
  onRefresh?: () => void;
  drawingEntryUrl?: string;
}

export const HomeScreen = ({ playerData, onNavigate, onRefresh }: HomeScreenProps) => {
  const emitEffectRef = useRef<typeof emitEffect | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showWordModal, setShowWordModal] = useState(false);
  const [wordInput, setWordInput] = useState('');
  const [hintsInput, setHintsInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const xpForNextLevel = 50;
  const progressPercentage = (playerData.currentXP / xpForNextLevel) * 100;

  const handleRefresh = async () => {
    if (isRefreshing || !onRefresh) return;
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Initialize emitEffect ref on first load
  useEffect(() => {
    emitEffectRef.current = emitEffect;
  }, []);

  const getTierName = (tier: 1 | 2 | 3): string => {
    switch (tier) {
      case 1: return 'Easy';
      case 2: return 'Medium';
      case 3: return 'Hard';
    }
  };

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-full overflow-hidden flex flex-col">
      {/* Compact Header */}
      <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-[#EDEFF1] shadow-sm relative z-10">
        <div className="flex items-center gap-1">
          <span className="text-xl">🎨</span>
          <span className="font-bold text-sm text-[#FF4500]">ClueDraw</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1.5 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-all duration-200 disabled:opacity-50"
            title="Refresh"
          >
            <span className={`text-base ${isRefreshing ? 'animate-spin' : ''}`}>🔄</span>
          </button>
          <button
            onClick={() => onNavigate('leaderboard')}
            className="flex items-center gap-1 px-2.5 py-1 bg-[#FF4500] text-white rounded-full hover:bg-[#CC3700] transition-all duration-200 group cursor-pointer"
          >
            <span className="text-sm group-hover:animate-bounce">🏆</span>
            <span className="font-semibold text-xs">Leaderboard</span>
          </button>
        </div>
      </div>

      {/* Main Content - Compact */}
      <div className="flex-1 overflow-y-auto p-2.5">
        <div className="max-w-md mx-auto">
          {/* Player Stats Card - Compact */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-3 mb-2.5">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Level {playerData.level}</h2>
                <p className="text-xs text-gray-600">Tier: {getTierName(playerData.tier)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-[#FF4500]">{playerData.totalXP} XP</p>
                <p className="text-xs text-gray-600">Total</p>
              </div>
            </div>

            {/* XP Progress Bar - Compact */}
            <div className="mb-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Level {playerData.level + 1}</span>
                <span>{playerData.currentXP}/{xpForNextLevel}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#FF4500] to-[#FF6B35] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                />
              </div>
            </div>

            {/* Streak & Stats Combined */}
            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col items-center p-2 bg-[#FFF8F0] rounded-lg border border-[#FF4500] border-opacity-30">
                <span className="text-lg">🔥</span>
                <p className="text-sm font-bold text-[#FF4500]">{playerData.streak}</p>
                <p className="text-xs text-gray-600">Streak</p>
              </div>
              <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-gray-200">
                <span className="text-lg">✏️</span>
                <p className="text-sm font-bold text-gray-900">{playerData.totalDrawingsCreated}</p>
                <p className="text-xs text-gray-600">Created</p>
              </div>
              <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-gray-200">
                <span className="text-lg">✅</span>
                <p className="text-sm font-bold text-gray-900">{playerData.totalCorrectGuesses}</p>
                <p className="text-xs text-gray-600">Guessed</p>
              </div>
            </div>
          </div>

          {/* Navigation Buttons - Compact */}
          <div className="space-y-2">
            {/* Primary Actions Row */}
            <div className="grid">
              <button
                onClick={() => {
                  if (emitEffectRef.current) {
                    const drawingUrl = (window as any).devvit?.entrypoints?.drawing;
                    console.log("Opening drawing session with URL:", drawingUrl);

                    emitEffectRef.current({
                      type: EffectType.EFFECT_WEB_VIEW,
                      immersiveMode: {
                        entryUrl: drawingUrl ?? 'https://cluedraw-fr9ltn-0-0-2-48-webview.devvit.net/drawing.html',
                        immersiveMode: WebViewImmersiveMode.IMMERSIVE_MODE,
                      },
                    });

                  }
                }}
                className="py-2.5 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl font-semibold text-sm hover:scale-105 active:scale-95 transition-transform shadow-lg"
              >
                ✏️ Create Drawing
              </button>
            </div>
            <div className="grid">
              <button
                onClick={() => setShowWordModal(true)}
                className="py-2.5 bg-gradient-to-br from-[#4CAF50] via-[#45A049] to-[#3D8B40] text-white rounded-xl font-semibold text-sm hover:scale-105 active:scale-95 transition-transform shadow-lg"
              >
                💡 Submit Word
              </button>
            </div>

            {/* Secondary Actions Row */}
            <div className="grid">
              <button
                onClick={() => onNavigate('myDrawings')}
                className="py-2 bg-white/90 backdrop-blur-sm text-gray-900 rounded-lg font-semibold text-xs border-2 border-gray-300 hover:border-[#FF4500] hover:text-[#FF4500] active:bg-[#FFF8F0] transition-colors"
              >
                🎨 My Drawings
              </button>
            </div>
            <div className="grid">
              <button
                onClick={() => onNavigate('achievements')}
                className="py-2 bg-white/90 backdrop-blur-sm text-gray-900 rounded-lg font-semibold text-xs border-2 border-gray-300 hover:border-[#FF4500] hover:text-[#FF4500] active:bg-[#FFF8F0] transition-colors"
              >
                🎖️ Achievements
              </button>
            </div>
            <div className="grid">
              <button
                onClick={() => onNavigate('howToPlay')}
                className="py-2 bg-white/90 backdrop-blur-sm text-gray-900 rounded-lg font-semibold text-xs border-2 border-gray-300 hover:border-[#FF4500] hover:text-[#FF4500] active:bg-[#FFF8F0] transition-colors"
              >
                ❓ How to Play
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* Word Submission Modal */}
      {showWordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Submit a Word</h3>
              <p className="text-xs text-gray-600 mt-1">Earn +5 XP if approved!</p>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Word or Phrase
                </label>
                <input
                  type="text"
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value.toUpperCase())}
                  placeholder="e.g., RED CARPET"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4500] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Hints (comma-separated)
                </label>
                <textarea
                  value={hintsInput}
                  onChange={(e) => setHintsInput(e.target.value)}
                  placeholder="e.g., bed(b=r)+car+pet, red+car+pet"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4500] text-sm resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Provide multiple hint variations to help players
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 flex gap-2">
              <button
                onClick={() => {
                  setShowWordModal(false);
                  setWordInput('');
                  setHintsInput('');
                }}
                disabled={isSubmitting}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-300 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!wordInput.trim() || !hintsInput.trim()) {
                    alert('Please fill in both fields');
                    return;
                  }

                  setIsSubmitting(true);
                  try {
                    const response = await fetch('/api/words/submit', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        word: wordInput.trim(),
                        hints: hintsInput.split(',').map(h => h.trim()).filter(h => h.length > 0),
                      }),
                    });

                    if (response.ok) {
                      alert('Word submitted! You\'ll earn +5 XP if approved by moderators.');
                      setShowWordModal(false);
                      setWordInput('');
                      setHintsInput('');
                    } else {
                      const error = await response.json();
                      alert(`Failed to submit: ${error.message || 'Unknown error'}`);
                    }
                  } catch (error) {
                    alert('Failed to submit word. Please try again.');
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                disabled={isSubmitting || !wordInput.trim() || !hintsInput.trim()}
                className="flex-1 py-2 bg-[#4CAF50] text-white rounded-lg font-semibold text-sm hover:bg-[#45A049] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
