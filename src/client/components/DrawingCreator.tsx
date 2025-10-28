import { useState, useEffect } from 'react';
import { DrawingCanvas } from './DrawingCanvas.js';
import { HintDisplay } from './HintDisplay.js';
import type { HintSuggestion, Sketch, DrawingSubmission } from '../../shared/types/models.js';
import { useNotifications } from '../hooks/useNotifications';

interface DrawingCreatorProps {
  playerTier: 1 | 2 | 3;
  onComplete: () => void;
  onCancel: () => void;
}

type Step = 'loading' | 'hints' | 'drawing' | 'preview';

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
  
  const { showSuccess, showInfo } = useNotifications();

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
      setStep('hints');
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

  const handleSketchTimeout = () => {
    // Auto-complete with current canvas state
    alert('Time is up! Moving to next sketch.');
    handleSketchComplete(''); // Empty SVG if timeout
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
    // Validate all sketches have SVG data
    const incompleteSketches = sketches.filter(s => !s.svgData);
    if (incompleteSketches.length > 0) {
      alert('Please complete all sketches before submitting');
      return;
    }

    try {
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

      showSuccess('Drawing Posted!', 'Your drawing has been posted to the subreddit');
      showInfo('Earn XP', 'You\'ll earn XP when someone guesses it correctly!');
      
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit drawing');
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

  if (step === 'drawing') {
    const currentSketch = sketches[currentSketchIndex];
    if (!currentSketch) return null;

    const canvasProps: {
      width: number;
      height: number;
      timeLimit: number;
      wordPart: string;
      substitution?: typeof currentSketch.substitution;
      onComplete: (svgData: string) => void;
      onTimeout: () => void;
    } = {
      width: 400,
      height: 400,
      timeLimit: 60,
      wordPart: currentSketch.wordPart,
      onComplete: handleSketchComplete,
      onTimeout: handleSketchTimeout,
    };

    if (currentSketch.substitution) {
      canvasProps.substitution = currentSketch.substitution;
    }

    return (
      <div className="flex flex-col min-h-screen p-4 gap-4 max-w-2xl mx-auto">
        <div className="text-center px-2">
          <h2 className="text-xl md:text-2xl font-bold">
            Sketch {currentSketchIndex + 1} of {sketches.length}
          </h2>
          <p className="text-sm text-gray-600">Word: {word}</p>
        </div>

        <DrawingCanvas {...canvasProps} />

        <button
          className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-base font-medium"
          onClick={() => setStep('preview')}
        >
          Skip to Preview
        </button>
      </div>
    );
  }

  if (step === 'preview') {
    return (
      <div className="flex flex-col min-h-screen p-4 gap-4 max-w-4xl mx-auto">
        <div className="text-center px-2">
          <h2 className="text-2xl md:text-3xl font-bold">Preview Your Drawing</h2>
          <p className="text-lg md:text-xl mt-2 font-semibold">Word: {word}</p>
          <p className="text-sm text-gray-600 uppercase font-medium">Tier: {tier}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sketches.map((sketch, index) => (
            <div key={index} className="border-2 border-gray-300 rounded-lg p-4 bg-white">
              <div className="text-center mb-2">
                <h3 className="font-bold text-base">Sketch {index + 1}: {sketch.wordPart}</h3>
                {sketch.substitution && (
                  <p className="text-sm text-gray-600">{sketch.substitution.display}</p>
                )}
              </div>
              
              {sketch.svgData ? (
                <div
                  className="border border-gray-200 rounded bg-white"
                  dangerouslySetInnerHTML={{ __html: sketch.svgData }}
                />
              ) : (
                <div className="border border-gray-200 rounded h-48 flex items-center justify-center text-gray-400">
                  No drawing
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <button
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 active:bg-blue-700 text-sm font-medium"
                  onClick={() => handleRestartSketch(index)}
                >
                  Restart
                </button>
                {sketches.length > 1 && (
                  <button
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 active:bg-red-700 text-sm font-medium"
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
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 active:bg-green-800 text-base font-medium"
            onClick={handleAddSketch}
          >
            Add Another Sketch (Max 4)
          </button>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 active:bg-gray-500 text-base font-medium"
            onClick={() => setStep('hints')}
          >
            Start Over
          </button>
          <button
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 text-base font-medium"
            onClick={handleSubmit}
          >
            Submit Drawing
          </button>
        </div>
      </div>
    );
  }

  return null;
};
