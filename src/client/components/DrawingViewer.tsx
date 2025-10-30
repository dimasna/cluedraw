import React, { useState, useEffect } from 'react';
import type { Drawing } from '../../shared/types/models';
import type { AttemptsResponse, GuessResponse } from '../../shared/types/api';
import { GuessInput } from './GuessInput';
import { useNotifications } from '../hooks/useNotifications';

interface DrawingViewerProps {
  drawingId: string;
  onComplete: () => void;
  onBack: () => void;
}

export const DrawingViewer: React.FC<DrawingViewerProps> = ({ drawingId, onBack }) => {
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const [attempts, setAttempts] = useState<AttemptsResponse | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [submittingGuess, setSubmittingGuess] = useState(false);
  const [creatorUsername, setCreatorUsername] = useState<string>('');
  const [currentUsername, setCurrentUsername] = useState<string>('');
  const [alreadyGuessed, setAlreadyGuessed] = useState(false);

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

      // Check if user has already guessed correctly
      if (attemptsData.hasGuessedCorrectly) {
        setAlreadyGuessed(true);
      }

      // Fetch player profile for username
      try {
        const profileResponse = await fetch('/api/player/profile');
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          setCurrentUsername(profileData.username || '');
        }
      } catch (profileErr) {
        console.log('Could not load player profile:', profileErr);
      }

      // Set creator username from drawing data
      setCreatorUsername(drawingData.creatorUsername || drawingData.creatorId);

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
        setAlreadyGuessed(true); // Mark as already guessed

        // Show XP notification
        if (result.xpAwarded) {
          showXPGain(result.xpAwarded);
        }
        showSuccess('Correct!', `You guessed the word!`);

        // Don't auto-close, let user see the answer
      }

      // Update attempts
      const updatedAttempts: AttemptsResponse = {
        dailyAttempts: 0, // No daily limit
        totalAttempts: (attempts.totalAttempts || 0) + 1,
        isLocked: false, // Never locked
        hasGuessedCorrectly: result.correct || (attempts.hasGuessedCorrectly ?? false),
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

  // Removed formatResetTime - no longer needed with unlimited attempts

  if (loading) {
    return (
      <>
        <style>{`
          .pattern-bg {
            background-color: #DAE0E6;
            background-image:
              repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.03) 35px, rgba(255, 69, 0, 0.03) 70px),
              repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.02) 35px, rgba(255, 69, 0, 0.02) 70px);
            background-size: 100px 100px;
          }
        `}</style>
        <div className="flex flex-col justify-center items-center min-h-screen gap-4 p-4 pattern-bg">
          <div className="text-6xl animate-bounce">🎨</div>
          <div className="text-xl text-gray-600">Loading drawing...</div>
        </div>
      </>
    );
  }

  if (error && !drawing) {
    return (
      <>
        <style>{`
          .pattern-bg {
            background-color: #DAE0E6;
            background-image:
              repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.03) 35px, rgba(255, 69, 0, 0.03) 70px),
              repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.02) 35px, rgba(255, 69, 0, 0.02) 70px);
            background-size: 100px 100px;
          }
        `}</style>
        <div className="flex flex-col justify-center items-center min-h-screen gap-4 p-4 pattern-bg">
          <div className="text-6xl">😵</div>
          <div className="text-xl text-red-600">Oops! {error}</div>
          <div className="flex gap-2">
            {retryCount < 3 && (
              <button
                onClick={handleRetry}
                className="bg-[#FF4500] text-white px-4 py-2 rounded-full hover:bg-[#CC3700] transition-colors"
              >
                Try Again
              </button>
            )}
            <button
              onClick={onBack}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-full hover:bg-gray-300 transition-colors"
            >
              Go Back
            </button>
          </div>
          {retryCount >= 3 && (
            <p className="text-sm text-gray-600 text-center">
              Maximum retry attempts reached. Please try again later.
            </p>
          )}
        </div>
      </>
    );
  }

  if (!drawing || !attempts) {
    return (
      <>
        <style>{`
          .pattern-bg {
            background-color: #DAE0E6;
            background-image:
              repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.03) 35px, rgba(255, 69, 0, 0.03) 70px),
              repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.02) 35px, rgba(255, 69, 0, 0.02) 70px);
            background-size: 100px 100px;
          }
        `}</style>
        <div className="flex flex-col justify-center items-center min-h-screen gap-4 p-4 pattern-bg">
          <div className="text-6xl">🔍</div>
          <div className="text-xl text-gray-600">Drawing not found</div>
          <button
            onClick={onBack}
            className="bg-[#FF4500] text-white px-4 py-2 rounded-full hover:bg-[#CC3700] transition-colors"
          >
            Go Back
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-full flex flex-col bg-gradient-to-br from-orange-50 to-white">
      {/* Main Content - No Scroll, Fit to Screen */}
      <div className="flex-1 flex flex-col p-3 overflow-y-auto">
        <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full">
          {/* Main Menu Button */}
          <div className="flex justify-start items-center mb-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1 px-3 py-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm border border-gray-200"
            >
              ← Main Menu
            </button>
          </div>

          {/* Answer Reveal */}
          {answer && (
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-3 mb-3 text-center shadow-lg">
              <h3 className="text-base font-bold">✅ {answer}</h3>
              {xpAwarded !== null && (
                <p className="text-sm font-semibold">+{xpAwarded} XP earned!</p>
              )}
            </div>
          )}

          {/* Sketches Grid - Compact 2x2 */}
          <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-2 mb-2 flex flex-col min-h-0">
            <div className="grid grid-cols-2 gap-1.5 flex-1">
              {drawing.sketches.map((sketch, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-200 rounded-md p-1 flex flex-col min-h-0"
                >
                  {/* Letter Clue at Top Center */}
                  {sketch.substitution ? (
                    <div className="text-center bg-yellow-50 border border-yellow-200 rounded px-1 py-0.5 mb-0.5">
                      <span className="text-[10px] font-bold text-yellow-800">
                        💡 {sketch.substitution.display}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[10px] font-semibold text-gray-600 text-center mb-0.5">
                      #{index + 1}
                    </div>
                  )}
                  <div className="flex-1 flex items-center justify-center overflow-hidden min-h-0">
                    <div
                      className="sketch-svg w-full h-full flex items-center justify-center"
                      dangerouslySetInnerHTML={{ __html: sketch.svgData || '' }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {/* Creator Name at Bottom Center */}
            <div className="text-center mt-1.5 pt-1 border-t border-gray-200">
              <span className="text-[10px] text-gray-600">
                Created by <span className="font-semibold text-[#FF4500]">{creatorUsername || 'Loading...'}</span>
              </span>
            </div>
          </div>

          {/* Error/Status Messages - Compact */}
          {error && drawing && (
            <div className="bg-red-50 border border-red-200 rounded-md p-1.5 mb-2">
              <p className="text-xs text-red-700 text-center">{error}</p>
            </div>
          )}

          {submittingGuess && (
            <div className="text-center mb-2">
              <span className="text-xs text-gray-600">Submitting...</span>
            </div>
          )}

          {/* Removed locked state - unlimited attempts now */}

          {/* Guess Input or Creator Message */}
          {!answer && (
            <div className="bg-white rounded-lg shadow-md p-2 relative z-10">
              {drawing.creatorId === currentUsername ? (
                <div className="text-center py-3">
                  <p className="text-sm font-semibold text-gray-700 mb-1">🎨 You created this drawing!</p>
                  <p className="text-xs text-gray-500">Wait for others to guess your masterpiece</p>
                </div>
              ) : alreadyGuessed ? (
                <div className="text-center py-3">
                  <p className="text-sm font-semibold text-green-700 mb-1">✓ You already guessed this correctly!</p>
                  <p className="text-xs text-gray-600">Check out other drawings to earn more XP</p>
                </div>
              ) : (
                <GuessInput
                  onSubmit={handleGuess}
                  disabled={submittingGuess || alreadyGuessed}
                  attemptsRemaining={0} // Unlimited attempts
                  feedback={feedback}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
