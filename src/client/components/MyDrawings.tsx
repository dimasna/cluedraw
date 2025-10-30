import { useState, useEffect } from 'react';
import type { Drawing } from '../../shared/types/models';

interface MyDrawingsProps {
  onBack: () => void;
}

export const MyDrawings = ({ onBack }: MyDrawingsProps) => {
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMyDrawings();
  }, []);

  const loadMyDrawings = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/player/my-drawings');
      if (!response.ok) {
        throw new Error('Failed to load drawings');
      }

      const data = await response.json();
      setDrawings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load drawings');
      console.error('Error loading drawings:', err);
    } finally {
      setLoading(false);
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
          <h2 className="text-lg font-bold text-gray-900">🎨 My Drawings</h2>
          <div className="w-16"></div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2 animate-bounce">🎨</div>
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
          <h2 className="text-lg font-bold text-gray-900">🎨 My Drawings</h2>
          <div className="w-16"></div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="text-4xl mb-2">😵</div>
          <p className="text-sm text-red-600 mb-3">{error}</p>
          <button
            onClick={loadMyDrawings}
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
          <h2 className="text-lg font-bold text-gray-900">🎨 My Drawings</h2>
          <button
            onClick={loadMyDrawings}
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
          {drawings.length === 0 ? (
            <div className="text-center py-12 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border-2 border-[#EDEFF1]">
              <div className="text-4xl mb-2">🎨</div>
              <p className="text-base font-semibold text-gray-900 mb-1">No drawings yet!</p>
              <p className="text-sm text-gray-600">Create your first drawing to see it here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {drawings.map((drawing) => (
                <div
                  key={drawing.id}
                  className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border-2 border-[#EDEFF1]"
                >
                  {/* Drawing Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#FF4500]">{drawing.word}</h3>
                      <p className="text-xs text-gray-600">
                        {drawing.tier.charAt(0).toUpperCase() + drawing.tier.slice(1)} • {new Date(drawing.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{drawing.isSolved ? '✓ Solved' : '⏳ Unsolved'}</p>
                      <p className="text-xs text-gray-600">{drawing.sketchCount} sketches</p>
                    </div>
                  </div>

                  {/* Sketches Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {drawing.sketches.map((sketch, index) => (
                      <div
                        key={index}
                        className="bg-white border-2 border-[#EDEFF1] rounded-lg p-2"
                      >
                        <div className="text-center mb-1">
                          {sketch.substitution ? (
                            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-lg px-2 py-1">
                              <span className="text-xs font-bold text-yellow-800">
                                💡 {sketch.substitution.display}
                              </span>
                            </div>
                          ) : (
                            <div className="text-xs font-bold text-gray-900">
                              Sketch #{index + 1}
                            </div>
                          )}
                        </div>
                        <div 
                          className="border-2 border-[#FF4500] rounded-lg bg-white aspect-square flex items-center justify-center overflow-hidden"
                        >
                          <div
                            dangerouslySetInnerHTML={{ __html: sketch.svgData || '' }}
                            style={{ 
                              width: '100%', 
                              height: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
