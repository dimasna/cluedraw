import { useState, useEffect } from 'react';
import { DrawingCanvas, type Path } from './DrawingCanvas.js';
import { HintDisplay } from './HintDisplay.js';
import type { HintSuggestion, Sketch, DrawingSubmission } from '../../shared/types/models.js';
import { navigateTo } from '@devvit/web/client';

interface DrawingCreatorProps {
  playerTier: 1 | 2 | 3;
  onComplete: () => void;
  onCancel: () => void;
}

type Step = 'loading' | 'hints' | 'drawing' | 'preview' | 'success';

export const DrawingCreator = ({
  playerTier,
  onComplete,
  onCancel,
}: DrawingCreatorProps) => {
  // Convert tier to level for API call (approximate)
  const playerLevel = playerTier === 1 ? 5 : playerTier === 2 ? 15 : 30;
  const [step, setStep] = useState<Step>('loading');
  const [word, setWord] = useState('');
  const [tier, setTier] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [hints, setHints] = useState<HintSuggestion[]>([]);
  const [selectedHint, setSelectedHint] = useState<HintSuggestion | null>(null);
  const [sketches, setSketches] = useState<Sketch[]>([]);
  const [currentSketchIndex, setCurrentSketchIndex] = useState(0);
  const [sketchStartTime, setSketchStartTime] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [postId, setPostId] = useState<string | null>(null);
  const [subredditName, setSubredditName] = useState<string | null>(null);

  // Store paths for each sketch to preserve drawings when navigating
  const [sketchPaths, setSketchPaths] = useState<Map<number, Path[]>>(new Map());

  // Request word on mount
  useEffect(() => {
    requestWord();
  }, []);

  const requestWord = async () => {
    try {
      setStep('loading');
      setError(null);

      const response = await fetch('/api/drawing/request-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerLevel }),
      });

      if (!response.ok) {
        throw new Error('Failed to get word');
      }

      const data = await response.json();
      setWord(data.word);
      setTier(data.tier);
      setHints(data.hints);

      // Auto-select primary hint and skip hint selection screen
      const primaryHint = data.hints.find((h: HintSuggestion) => h.type === 'primary') || data.hints[0];
      if (primaryHint) {
        handleHintSelect(primaryHint);
      } else {
        setStep('hints');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get word');
      setStep('hints');
    }
  };

  const handleHintSelect = (hint: HintSuggestion) => {
    setSelectedHint(hint);

    // Initialize sketches based on hint breakdown
    const initialSketches: Sketch[] = hint.breakdown.map((wordPart, index) => {
      const sketch: Sketch = {
        svgData: '',
        wordPart,
        timeSpent: 0,
      };
      const sub = hint.substitutions[index];
      if (sub) {
        sketch.substitution = sub;
      }
      return sketch;
    });

    setSketches(initialSketches);
    setCurrentSketchIndex(0);
    setSketchStartTime(Date.now());
    setStep('drawing');
  };

  const handleSketchComplete = (svgData: string) => {
    const timeSpent = Math.floor((Date.now() - sketchStartTime) / 1000);

    // Update current sketch
    const updatedSketches = [...sketches];
    const currentSketch = updatedSketches[currentSketchIndex];
    if (currentSketch) {
      currentSketch.svgData = svgData;
      currentSketch.timeSpent = timeSpent;
    }
    setSketches(updatedSketches);

    // Move to next sketch or preview
    if (currentSketchIndex < sketches.length - 1) {
      setCurrentSketchIndex(currentSketchIndex + 1);
      setSketchStartTime(Date.now());
    } else {
      setStep('preview');
    }
  };

  const handleRestartSketch = (index: number) => {
    const updatedSketches = [...sketches];
    const sketch = updatedSketches[index];
    if (sketch) {
      sketch.svgData = '';
      sketch.timeSpent = 0;
    }
    setSketches(updatedSketches);
    setCurrentSketchIndex(index);
    setSketchStartTime(Date.now());
    setStep('drawing');
  };

  const handleAddSketch = () => {
    if (sketches.length >= 4) {
      alert('Maximum 4 sketches allowed');
      return;
    }

    if (!selectedHint) return;

    // Add a new sketch with the next word part
    const newWordPart = selectedHint.breakdown[sketches.length] || 'PART';
    const newSubstitution = selectedHint.substitutions[sketches.length];

    const newSketch: Sketch = {
      svgData: '',
      wordPart: newWordPart,
      timeSpent: 0,
    };

    if (newSubstitution) {
      newSketch.substitution = newSubstitution;
    }

    setSketches([...sketches, newSketch]);
  };

  const handleRemoveSketch = (index: number) => {
    if (sketches.length <= 1) {
      alert('Must have at least 1 sketch');
      return;
    }

    const updatedSketches = sketches.filter((_, i) => i !== index);
    setSketches(updatedSketches);
  };

  const handleSubmit = async () => {
    // Prevent multiple submissions
    if (submitting) return;

    // Validate all sketches have SVG data
    const incompleteSketches = sketches.filter(s => !s.svgData);
    if (incompleteSketches.length > 0) {
      alert('Please complete all sketches before submitting');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const submission: DrawingSubmission = {
        word,
        tier,
        sketches,
        creatorId: '', // Will be set by server
      };

      const response = await fetch('/api/drawing/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      });

      if (!response.ok) {
        throw new Error('Failed to submit drawing');
      }

      const result = await response.json();
      setPostId(result.postId);
      setSubredditName(result.subredditName);

      // Show success screen instead of auto-closing
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit drawing');
      setSubmitting(false);
    }
  };

  if (step === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <div className="text-xl">Loading word...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 gap-4 max-w-md mx-auto">
        <div className="text-xl text-red-600 text-center">Error: {error}</div>
        <button
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-base font-medium"
          onClick={requestWord}
        >
          Try Again
        </button>
        <button
          className="w-full px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-base font-medium"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    );
  }

  if (step === 'hints') {
    return (
      <div className="flex flex-col min-h-screen p-4 gap-4 max-w-2xl mx-auto">
        <div className="text-center px-2">
          <h2 className="text-2xl md:text-3xl font-bold">Create Your Drawing</h2>
          <p className="text-lg md:text-xl mt-2 font-semibold">Word: {word}</p>
          <p className="text-sm text-gray-600 uppercase font-medium">Tier: {tier}</p>
        </div>

        <HintDisplay word={word} sketchCount={0} hints={hints} />

        <div className="flex flex-col gap-3 mt-4">
          <h3 className="text-lg font-semibold px-2">Select a hint to start:</h3>
          {hints.map((hint, index) => (
            <button
              key={index}
              className="p-4 bg-white border-2 border-gray-300 rounded-lg hover:border-blue-500 active:border-blue-600 text-left transition-colors"
              onClick={() => handleHintSelect(hint)}
            >
              <div className="font-semibold text-base">{hint.type === 'primary' ? '⭐ Primary' : '💡 Alternative'}</div>
              <div className="text-sm text-gray-600 mt-1">{hint.description}</div>
              <div className="text-sm mt-2 font-medium">
                Parts: {hint.breakdown.join(' + ')}
              </div>
            </button>
          ))}
        </div>

        <button
          className="mt-4 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-base font-medium"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    );
  }

  const handleSaveCurrentSketch = (svgData: string, paths: Path[]) => {
    const updatedSketches = [...sketches];
    const currentSketch = updatedSketches[currentSketchIndex];
    if (currentSketch) {
      currentSketch.svgData = svgData;
    }
    setSketches(updatedSketches);

    // Save paths for this sketch
    const newSketchPaths = new Map(sketchPaths);
    newSketchPaths.set(currentSketchIndex, paths);
    setSketchPaths(newSketchPaths);
  };

  const handlePrevSketch = (currentSvgData: string, paths: Path[]) => {
    // Save current sketch before navigating
    handleSaveCurrentSketch(currentSvgData, paths);

    if (currentSketchIndex > 0) {
      setCurrentSketchIndex(currentSketchIndex - 1);
    }
  };

  const handleNextSketch = (currentSvgData: string, paths: Path[]) => {
    // Save current sketch before navigating
    handleSaveCurrentSketch(currentSvgData, paths);

    if (currentSketchIndex < sketches.length - 1) {
      setCurrentSketchIndex(currentSketchIndex + 1);
    }
  };

  const handleDeleteCurrentSketch = () => {
    if (sketches.length <= 1) {
      alert('Must have at least 1 sketch');
      return;
    }

    const updatedSketches = sketches.filter((_, i) => i !== currentSketchIndex);
    setSketches(updatedSketches);

    // Adjust current index if needed
    if (currentSketchIndex >= updatedSketches.length) {
      setCurrentSketchIndex(updatedSketches.length - 1);
    }
  };

  if (step === 'drawing') {
    const currentSketch = sketches[currentSketchIndex];
    if (!currentSketch) return null;

    return (
      <div className="flex flex-col h-screen max-h-screen bg-gradient-to-b from-[#FFF8F0] to-white">
        {/* Compact Word Display Header */}
        <div className="flex-shrink-0 px-3 py-2 bg-white/80 backdrop-blur-sm border-b-2 border-[#EDEFF1]">
          <div className="flex items-center justify-center gap-2 text-center">
            <span className="text-lg md:text-xl font-bold text-[#FF4500]">{word}</span>
            <span className="text-xs text-gray-500 uppercase font-semibold px-2 py-0.5 bg-gray-100 rounded">
              {tier}
            </span>
          </div>
        </div>

        {/* Canvas Container */}
        <div className="flex-1 overflow-hidden">
          <DrawingCanvas
            width={400}
            height={400}
            wordPart={currentSketch.wordPart}
            {...(currentSketch.substitution && { substitution: currentSketch.substitution })}
            hints={hints}
            currentSketchIndex={currentSketchIndex}
            totalSketches={sketches.length}
            initialPaths={sketchPaths.get(currentSketchIndex) || []}
            onComplete={handleSketchComplete}
            onAddSketch={handleAddSketch}
            onPrevSketch={handlePrevSketch}
            onNextSketch={handleNextSketch}
            onDeleteSketch={handleDeleteCurrentSketch}
          />
        </div>
      </div>
    );
  }

  if (step === 'preview') {
    return (
      <div className="flex flex-col h-screen max-h-screen bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="text-center px-2 py-4 flex-shrink-0">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Preview Your Drawing</h2>
          <p className="text-lg md:text-xl mt-2 font-bold text-[#FF4500]">Word: {word}</p>
          <p className="text-sm text-gray-600 uppercase font-semibold">Tier: {tier}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="grid grid-cols-2 gap-3 max-w-4xl mx-auto">
            {sketches.map((sketch, index) => (
              <div key={index} className="border-2 border-[#EDEFF1] rounded-xl p-2 bg-white shadow-lg flex flex-col">
                <div className="text-center mb-2">
                  <h3 className="font-bold text-sm text-gray-900">Sketch {index + 1}</h3>
                  <p className="text-xs font-semibold text-[#FF4500]">{sketch.wordPart}</p>
                  {sketch.substitution && (
                    <p className="text-xs text-gray-600">{sketch.substitution.display}</p>
                  )}
                </div>

                {sketch.svgData ? (
                  <div
                    className="border border-gray-200 rounded bg-white w-full aspect-square overflow-hidden"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <div
                      dangerouslySetInnerHTML={{ __html: sketch.svgData }}
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded w-full aspect-square flex items-center justify-center text-gray-400 text-sm">
                    No drawing
                  </div>
                )}

                <div className="flex gap-2 mt-2">
                  <button
                    className="flex-1 px-3 py-2 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-xs font-semibold shadow-md"
                    onClick={() => handleRestartSketch(index)}
                  >
                    Restart
                  </button>
                  {sketches.length > 1 && (
                    <button
                      className="px-3 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-xs font-semibold shadow-md"
                      onClick={() => handleRemoveSketch(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {sketches.length < 4 && selectedHint && sketches.length < selectedHint.breakdown.length && (
            <button
              className="px-6 py-3 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-base font-semibold shadow-lg"
              onClick={handleAddSketch}
            >
              ➕ Add Another Sketch (Max 4)
            </button>
          )}

          <div className="flex flex-col gap-3 mt-4">
            <button
              className="w-full px-6 py-3 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-base font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Drawing'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-[#FFF8F0] to-white">
        <div className="max-w-md w-full bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border-2 border-[#EDEFF1] text-center">
          {/* Success Icon */}
          <div className="text-6xl mb-4 animate-bounce">🎉</div>

          {/* Success Message */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Drawing Posted!</h2>
          <p className="text-base text-gray-700 mb-4">
            Your drawing has been posted to the subreddit
          </p>

          {/* XP Earnings Card */}
          <div className="bg-gradient-to-br from-[#FFF8F0] to-white rounded-xl p-4 border-2 border-[#FF4500] mb-6">
            <p className="text-sm font-semibold text-gray-900 mb-2">💰 Potential XP Earnings</p>
            <p className="text-sm text-gray-700 mb-3">
              When someone first solves your drawing:
            </p>
            <div className="bg-white rounded-lg p-3 border border-[#FF4500]">
              <p className="text-2xl font-bold text-[#FF4500]">
                +{(() => {
                  const creatorBaseXP = {
                    easy: [10, 13, 16, 20],
                    medium: [15, 18, 21, 25],
                    hard: [20, 23, 26, 30],
                  };
                  const sketchIndex = Math.min(sketches.length - 1, 3);
                  return creatorBaseXP[tier][sketchIndex];
                })()} XP
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {tier.charAt(0).toUpperCase() + tier.slice(1)} tier • {sketches.length} sketch{sketches.length > 1 ? 'es' : ''}
              </p>
            </div>
          </div>

          {/* Word Display */}
          <div className="bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white rounded-xl p-4 mb-6">
            <p className="text-xs opacity-90 mb-1">Your Word</p>
            <p className="text-2xl font-bold">{word}</p>
            <p className="text-xs opacity-90 mt-1">{tier.charAt(0).toUpperCase() + tier.slice(1)} Tier</p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            {postId && subredditName && (
              <button
                className="w-full px-6 py-3 bg-gradient-to-br from-[#FF4500] to-[#CC3700] text-white rounded-xl hover:scale-105 active:scale-95 transition-transform text-base font-semibold shadow-lg"
                onClick={() => {
                  // Remove t3_ prefix if present
                  const cleanPostId = postId.replace('t3_', '');
                  navigateTo(`https://www.reddit.com/r/${subredditName}/comments/${cleanPostId}`);
                }}
              >
                📍 View Post
              </button>
            )}
          </div>

        </div>
      </div>
    );
  }

  return null;
};
