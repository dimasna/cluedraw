import React, { useState, useEffect } from 'react';
import type { Drawing } from '../../shared/types/models';
import type { AttemptsResponse, GuessResponse } from '../../shared/types/api';
import { GuessInput } from './GuessInput';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import { useNotifications } from '../hooks/useNotifications';

interface DrawingViewerProps {
  drawingId: string;
  onComplete: () => void;
  onBack: () => void;
}

export const DrawingViewer: React.FC<DrawingViewerProps> = ({ drawingId, onComplete, onBack }) => {
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const [attempts, setAttempts] = useState<AttemptsResponse | null>(null);
  const [currentSketchIndex, setCurrentSketchIndex] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [submittingGuess, setSubmittingGuess] = useState(false);
  
  const { showXPGain, showSuccess } = useNotifications();

  useEffect(() => {
    if (drawingId) {
      loadDrawingData();
    }
  }, [drawingId]);

  const loadDrawingData = async () => {
    if (!drawingId) {
      setError('No drawing ID provided');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch drawing data with timeout
      const drawingController = new AbortController();
      const drawingTimeout = setTimeout(() => drawingController.abort(), 10000); // 10s timeout

      const drawingResponse = await fetch(`/api/drawing/${drawingId}`, {
        signal: drawingController.signal,
      });
      clearTimeout(drawingTimeout);

      if (!drawingResponse.ok) {
        throw new Error(`Failed to load drawing (${drawingResponse.status})`);
      }
      const drawingData: Drawing = await drawingResponse.json();
      setDrawing(drawingData);

      // Fetch attempts data with timeout
      const attemptsController = new AbortController();
      const attemptsTimeout = setTimeout(() => attemptsController.abort(), 10000);

      const attemptsResponse = await fetch(`/api/drawing/${drawingId}/attempts`, {
        signal: attemptsController.signal,
      });
      clearTimeout(attemptsTimeout);

      if (!attemptsResponse.ok) {
        throw new Error(`Failed to load attempts (${attemptsResponse.status})`);
      }
      const attemptsData: AttemptsResponse = await attemptsResponse.json();
      setAttempts(attemptsData);

      setLoading(false);
      setRetryCount(0); // Reset retry count on success
    } catch (err) {
      console.error('Error loading drawing:', err);
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request timed out. Please check your connection and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Failed to load drawing. Please try again.');
      }
      
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    loadDrawingData();
  };

  const handleGuess = async (guess: string) => {
    if (!drawing || !attempts || submittingGuess) return;

    try {
      setSubmittingGuess(true);
      setFeedback(null);
      setXpAwarded(null);
      setError(null);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch(`/api/drawing/${drawingId}/guess`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ guess }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to submit guess (${response.status})`);
      }

      const result: GuessResponse = await response.json();

      setFeedback(result.correct ? 'correct' : 'incorrect');
      
      if (result.correct) {
        setXpAwarded(result.xpAwarded);
        setAnswer(result.answer || null);
        
        // Show XP notification
        if (result.xpAwarded) {
          showXPGain(result.xpAwarded);
        }
        showSuccess('Correct!', `You guessed the word!`);
        
        // Call onComplete after a delay to show the answer
        setTimeout(() => {
          onComplete();
        }, 3000);
      }

      // Update attempts
      const updatedAttempts: AttemptsResponse = {
        dailyAttempts: 3 - result.attemptsRemaining,
        totalAttempts: (attempts.totalAttempts || 0) + 1,
        isLocked: result.isLocked,
      };
      
      if (attempts.resetTime) {
        updatedAttempts.resetTime = attempts.resetTime;
      }
      
      setAttempts(updatedAttempts);

      // Clear feedback after 3 seconds
      setTimeout(() => {
        setFeedback(null);
      }, 3000);
    } catch (err) {
      console.error('Error submitting guess:', err);
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request timed out. Please try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Failed to submit guess. Please try again.');
      }
      
      // Clear error after 5 seconds
      setTimeout(() => {
        setError(null);
      }, 5000);
    } finally {
      setSubmittingGuess(false);
    }
  };

  const nextSketch = () => {
    if (drawing && currentSketchIndex < drawing.sketches.length - 1) {
      setCurrentSketchIndex(currentSketchIndex + 1);
    }
  };

  const previousSketch = () => {
    if (currentSketchIndex > 0) {
      setCurrentSketchIndex(currentSketchIndex - 1);
    }
  };

  const formatResetTime = (resetTime?: string): string => {
    if (!resetTime) return '';
    
    const reset = new Date(resetTime);
    const now = new Date();
    const diff = reset.getTime() - now.getTime();
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="drawing-viewer">
        <LoadingSpinner message="Loading drawing..." size="large" />
      </div>
    );
  }

  if (error && !drawing) {
    const errorProps: {
      message: string;
      onRetry?: () => void;
      onDismiss?: () => void;
    } = {
      message: error,
      onDismiss: onBack,
    };
    
    if (retryCount < 3) {
      errorProps.onRetry = handleRetry;
    }
    
    return (
      <div className="drawing-viewer">
        <button onClick={onBack} className="back-button mb-4">← Back</button>
        <ErrorMessage {...errorProps} />
        {retryCount >= 3 && (
          <p className="text-center text-sm text-gray-600 mt-4">
            Maximum retry attempts reached. Please try again later.
          </p>
        )}
      </div>
    );
  }

  if (!drawing || !attempts) {
    return (
      <div className="drawing-viewer">
        <button onClick={onBack} className="back-button mb-4">← Back</button>
        <ErrorMessage 
          message="Drawing not found" 
          onDismiss={onBack}
        />
      </div>
    );
  }

  const currentSketch = drawing.sketches[currentSketchIndex];

  return (
    <div className="drawing-viewer">
      <div className="drawing-header">
        <button onClick={onBack} className="back-button">← Back</button>
        <h2>🎨 Draw & Guess</h2>
        <div className="tier-badge">{drawing.tier.toUpperCase()}</div>
      </div>

      {answer && (
        <div className="answer-reveal">
          <h3>✅ The answer was: {answer}</h3>
          {xpAwarded !== null && (
            <p className="xp-award">+{xpAwarded} XP earned!</p>
          )}
        </div>
      )}

      <div className="sketch-container">
        <div className="sketch-header">
          <span className="sketch-counter">
            Sketch {currentSketchIndex + 1} of {drawing.sketches.length}
          </span>
        </div>

        <div className="sketch-display">
          <div
            className="sketch-svg"
            dangerouslySetInnerHTML={{ __html: currentSketch?.svgData || '' }}
          />
        </div>

        {currentSketch?.substitution && (
          <div className="substitution-clue">
            <span className="clue-label">Letter Clue:</span>
            <span className="clue-value">{currentSketch.substitution.display}</span>
          </div>
        )}

        <div className="sketch-navigation">
          <button
            onClick={previousSketch}
            disabled={currentSketchIndex === 0}
            className="nav-button"
          >
            ← Previous
          </button>
          <button
            onClick={nextSketch}
            disabled={currentSketchIndex === drawing.sketches.length - 1}
            className="nav-button"
          >
            Next →
          </button>
        </div>
      </div>

      <div className="attempts-display">
        <div className="attempt-counter">
          <span>Today: {attempts.dailyAttempts}/3</span>
          <span>Total: {attempts.totalAttempts}</span>
        </div>
        
        {attempts.isLocked && attempts.resetTime && (
          <div className="lock-status">
            <span className="lock-icon">🔒</span>
            <span>Resets in {formatResetTime(attempts.resetTime)}</span>
          </div>
        )}
      </div>

      {error && drawing && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-red-700 text-center">{error}</p>
        </div>
      )}

      {submittingGuess && (
        <div className="mb-4">
          <LoadingSpinner message="Submitting guess..." size="small" />
        </div>
      )}

      {!answer && (
        <GuessInput
          onSubmit={handleGuess}
          disabled={attempts.isLocked || submittingGuess}
          attemptsRemaining={Math.max(0, 3 - attempts.dailyAttempts)}
          feedback={feedback}
        />
      )}
    </div>
  );
};
