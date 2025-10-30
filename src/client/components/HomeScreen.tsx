import { useRef, useEffect } from 'react';
import { emitEffect } from '@devvit/shared-types/client/emit-effect.js';
import { WebViewImmersiveMode } from '@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/immersive_mode.js';
import { EffectType } from '@devvit/protos/json/devvit/ui/effects/v1alpha/effect.js';
import type { PlayerProfile } from '../../shared/types/models';

interface HomeScreenProps {
  playerData: PlayerProfile;
  onNavigate: (view: 'home' | 'create' | 'guess' | 'myDrawings' | 'howToPlay' | 'leaderboard' | 'achievements') => void;
  drawingEntryUrl?: string;
}

export const HomeScreen = ({ playerData, onNavigate }: HomeScreenProps) => {
  const emitEffectRef = useRef<typeof emitEffect | null>(null);

  const xpForNextLevel = 50;
  const progressPercentage = (playerData.currentXP / xpForNextLevel) * 100;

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
            onClick={() => onNavigate('leaderboard')}
            className="flex items-center gap-1 px-3 py-1 bg-[#FF4500] text-white rounded-full hover:bg-[#CC3700] transition-all duration-200 group cursor-pointer"
          >
            <span className="text-sm group-hover:animate-bounce">🏆</span>
            <span className="font-semibold text-xs">Leaderboard</span>
          </button>
        </div>
      </div>

      {/* Main Content - Scrollable */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="max-w-md mx-auto">
          {/* Player Stats Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 mb-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Level {playerData.level}</h2>
                <p className="text-xs text-gray-600">Tier: {getTierName(playerData.tier)}</p>
              </div>
              <div className="text-right">
                <p className="text-base font-semibold text-[#FF4500]">{playerData.totalXP} XP</p>
                <p className="text-xs text-gray-600">Total</p>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progress to Level {playerData.level + 1}</span>
                <span>{playerData.currentXP} / {xpForNextLevel} XP</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#FF4500] to-[#FF6B35] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                />
              </div>
            </div>

            {/* Streak Counter */}
            <div className="flex items-center justify-center gap-2 p-2 bg-[#FFF8F0] rounded-lg border border-[#FF4500] border-opacity-30">
              <span className="text-xl">🔥</span>
              <div>
                <p className="text-xs text-gray-600">Current Streak</p>
                <p className="text-base font-bold text-[#FF4500]">{playerData.streak} days</p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md p-3 text-center">
              <p className="text-2xl font-bold text-gray-900">{playerData.totalDrawingsCreated}</p>
              <p className="text-xs text-gray-600">Drawings Created</p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md p-3 text-center">
              <p className="text-2xl font-bold text-gray-900">{playerData.totalCorrectGuesses}</p>
              <p className="text-xs text-gray-600">Correct Guesses</p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="space-y-2">
            <button
              onClick={() => {
                if (emitEffectRef.current && typeof window !== 'undefined') {
                  const drawingUrl = (window as any).devvit?.entrypoints?.drawing;
                  console.log("Opening drawing session with URL:", drawingUrl);
                  if (drawingUrl) {
                    emitEffectRef.current({
                      type: EffectType.EFFECT_WEB_VIEW,
                      immersiveMode: {
                        entryUrl: drawingUrl,
                        immersiveMode: WebViewImmersiveMode.IMMERSIVE_MODE,
                      },
                    });
                  } else {
                    console.error("Drawing entrypoint not available");
                  }
                }
              }}
              className="w-full py-3 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl font-semibold text-base hover:scale-105 active:scale-95 transition-transform shadow-lg"
            >
              ✏️ Create Drawing
            </button>

            <button
              onClick={() => onNavigate('myDrawings')}
              className="w-full py-2.5 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl font-semibold text-sm border-2 border-gray-300 hover:border-[#FF4500] hover:text-[#FF4500] active:bg-[#FFF8F0] transition-colors"
            >
              🎨 My Drawings
            </button>

            <button
              onClick={() => onNavigate('howToPlay')}
              className="w-full py-2.5 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl font-semibold text-sm border-2 border-gray-300 hover:border-[#FF4500] hover:text-[#FF4500] active:bg-[#FFF8F0] transition-colors"
            >
              ❓ How to Play
            </button>

            <button
              onClick={() => onNavigate('achievements')}
              className="w-full py-2.5 bg-white/90 backdrop-blur-sm text-gray-900 rounded-xl font-semibold text-sm border-2 border-gray-300 hover:border-[#FF4500] hover:text-[#FF4500] active:bg-[#FFF8F0] transition-colors"
            >
              🎖️ Achievements
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
