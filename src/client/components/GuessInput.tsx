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
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        disabled={disabled}
        placeholder={disabled ? '🔒 Locked' : 'Your guess...'}
        className={`flex-1 px-3 py-2 text-sm border-2 rounded-lg outline-none transition-colors ${
          disabled 
            ? 'bg-gray-100 border-gray-300 cursor-not-allowed' 
            : feedback === 'correct'
            ? 'border-green-500 bg-green-50'
            : feedback === 'incorrect'
            ? 'border-red-500 bg-red-50'
            : 'border-gray-300 focus:border-[#FF4500]'
        }`}
        maxLength={50}
        autoComplete="off"
        autoFocus={!disabled}
      />
      <button
        type="submit"
        disabled={disabled || !inputValue.trim()}
        className="px-4 py-2 bg-gradient-to-br from-[#FF7F3F] via-[#FF6B3D] to-[#E55A2B] text-white text-sm font-semibold rounded-lg hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        Guess
      </button>
    </form>
  );
};
