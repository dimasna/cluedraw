import React, { useState } from 'react';

interface GuessInputProps {
  onSubmit: (guess: string) => void;
  disabled: boolean;
  attemptsRemaining: number;
  feedback: 'correct' | 'incorrect' | null;
}

export const GuessInput: React.FC<GuessInputProps> = ({
  onSubmit,
  disabled,
  attemptsRemaining,
  feedback,
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (inputValue.trim() && !disabled) {
      onSubmit(inputValue.trim());
      setInputValue('');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  return (
    <div className="guess-input-container">
      <form onSubmit={handleSubmit} className="guess-form">
        <div className="input-wrapper">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            disabled={disabled}
            placeholder={disabled ? 'Locked - Try again tomorrow' : 'Enter your guess...'}
            className={`guess-input ${feedback ? `feedback-${feedback}` : ''}`}
            maxLength={50}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={disabled || !inputValue.trim()}
            className="submit-button"
          >
            Guess
          </button>
        </div>
        
        <div className="attempts-info">
          {disabled ? (
            <span className="locked-message">🔒 Daily attempts used</span>
          ) : (
            <span className="attempts-remaining">
              Attempts remaining: {attemptsRemaining}/3
            </span>
          )}
        </div>
        
        {feedback && (
          <div className={`feedback-message ${feedback}`}>
            {feedback === 'correct' ? (
              <span>✅ Correct! Well done!</span>
            ) : (
              <span>❌ Incorrect. Try again!</span>
            )}
          </div>
        )}
      </form>
    </div>
  );
};
