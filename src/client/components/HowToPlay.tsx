interface HowToPlayProps {
  onBack: () => void;
}

export const HowToPlay = ({ onBack }: HowToPlayProps) => {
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
          <h2 className="text-lg font-bold text-gray-900">❓ How to Play</h2>
          <div className="w-16"></div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Welcome Card */}
          <div className="bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl shadow-lg p-4">
            <h3 className="text-xl font-bold mb-2">Welcome to ClueDraw! 🎨</h3>
            <p className="text-sm opacity-90">
              A creative word-guessing game where you draw clues and guess what others have drawn!
            </p>
          </div>

          {/* Creating Drawings */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="text-2xl">✏️</span>
              Creating Drawings
            </h3>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">1.</span>
                <span>Click "Create Drawing" to get a random word</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">2.</span>
                <span>A hint automatically breaks the word into parts (e.g., FOOTBALL = FOOT + BALL)</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">3.</span>
                <span>Draw each part separately using pen ✏️ and eraser 🧹 tools</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">4.</span>
                <span>Navigate between sketches using ← → arrow buttons</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">5.</span>
                <span>Click "Done" to finish each sketch, then "Submit Drawing" when complete</span>
              </li>
            </ol>
          </div>

          {/* Guessing Drawings */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="text-2xl">🔍</span>
              Guessing Drawings
            </h3>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">1.</span>
                <span>View the sketches created by other players</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">2.</span>
                <span>Look for letter substitution hints (e.g., R→F means replace R with F)</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">3.</span>
                <span>Combine the parts to figure out the word</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">4.</span>
                <span>You can guess as many times as you want (but only solve each drawing once)</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-[#FF4500]">5.</span>
                <span>Earn XP for correct guesses!</span>
              </li>
            </ol>
          </div>

          {/* XP & Leveling */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="text-2xl">⭐</span>
              XP & Leveling
            </h3>
            <div className="space-y-3 text-sm text-gray-700">
              {/* Daily Login */}
              <div className="bg-blue-50 rounded-lg p-2 border border-blue-200">
                <div className="font-bold text-blue-900 mb-1">🎁 Daily Login Bonus</div>
                <div className="text-blue-800">+5 XP every day you play</div>
              </div>

              {/* Guessing */}
              <div className="bg-purple-50 rounded-lg p-2 border border-purple-200">
                <div className="font-bold text-purple-900 mb-1">🔍 Guessing Drawings</div>
                <div className="space-y-1 text-purple-800">
                  <div>• Easy tier: <strong>+5 XP</strong></div>
                  <div>• Medium tier: <strong>+10 XP</strong></div>
                  <div>• Hard tier: <strong>+15 XP</strong></div>
                  <div className="text-purple-900 font-semibold mt-1">⚡ First Solver Bonus: <strong>+5 XP extra!</strong></div>
                  <div className="text-xs text-purple-700 mt-1">(Total: 10/15/20 XP if you're first)</div>
                </div>
              </div>

              {/* Creating */}
              <div className="bg-orange-50 rounded-lg p-2 border border-orange-200">
                <div className="font-bold text-orange-900 mb-1">✏️ Your Drawing Gets Solved</div>
                <div className="text-orange-800 mb-1">XP awarded when someone first solves your drawing:</div>
                <div className="space-y-1 text-xs text-orange-800 ml-2">
                  <div><strong>Easy:</strong> 10/13/16/20 XP (1/2/3/4 sketches)</div>
                  <div><strong>Medium:</strong> 15/18/21/25 XP (1/2/3/4 sketches)</div>
                  <div><strong>Hard:</strong> 20/23/26/30 XP (1/2/3/4 sketches)</div>
                </div>
                <div className="text-xs text-orange-700 mt-1">💡 More sketches = more XP!</div>
              </div>

              {/* Streaks */}
              <div className="bg-red-50 rounded-lg p-2 border border-red-200">
                <div className="font-bold text-red-900 mb-1">🔥 Login Streaks</div>
                <div className="text-red-800">Complete 7 consecutive days: <strong>+140 XP bonus!</strong></div>
                <div className="text-xs text-red-700 mt-1">(Streak resets after completion)</div>
              </div>

              {/* Achievements */}
              <div className="bg-green-50 rounded-lg p-2 border border-green-200">
                <div className="font-bold text-green-900 mb-1">🏆 Achievements</div>
                <div className="text-green-800">20 achievements to unlock: <strong>10-250 XP each</strong></div>
                <div className="text-xs text-green-700 mt-1">Check Achievements tab to claim rewards!</div>
              </div>

              {/* Leveling */}
              <div className="bg-gray-50 rounded-lg p-2 border border-gray-300">
                <div className="font-bold text-gray-900 mb-1">📈 Leveling System</div>
                <div className="text-gray-800">
                  <div>• <strong>50 XP</strong> required per level</div>
                  <div>• Level 11: Unlock Medium tier 🟡</div>
                  <div>• Level 26: Unlock Hard tier 🔴</div>
                </div>
              </div>
            </div>
          </div>

          {/* Tiers */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="text-2xl">🎯</span>
              Word Tiers
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg border border-green-200">
                <span className="font-bold text-green-700">🟢 Easy:</span>
                <span className="text-gray-700">Levels 1-10 • Simple words</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded-lg border border-yellow-200">
                <span className="font-bold text-yellow-700">🟡 Medium:</span>
                <span className="text-gray-700">Levels 11-25 • Moderate words</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg border border-red-200">
                <span className="font-bold text-red-700">🔴 Hard:</span>
                <span className="text-gray-700">Level 26+ • Challenging words</span>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="text-2xl">💡</span>
              Pro Tips
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="text-[#FF4500]">•</span>
                <span>Draw clearly - simple drawings work best!</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#FF4500]">•</span>
                <span>Use letter substitutions creatively (e.g., ROOT with R→F = FOOT)</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#FF4500]">•</span>
                <span>Login daily to maintain your streak 🔥</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#FF4500]">•</span>
                <span>Check the leaderboard to see top players</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#FF4500]">•</span>
                <span>Unlock and claim achievements for bonus XP rewards</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#FF4500]">•</span>
                <span>View your drawings in "My Drawings" to track progress</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
