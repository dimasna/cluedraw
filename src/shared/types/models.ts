/**
 * Data models for the Draw & Guess Game
 */

export interface PlayerProfile {
  userId: string;
  username: string;
  level: number;
  totalXP: number;
  currentXP: number; // XP toward next level
  tier: 1 | 2 | 3;
  streak: number;
  lastLoginDate: string; // ISO date
  totalDrawingsCreated: number;
  totalCorrectGuesses: number;
  achievements: string[]; // Achievement IDs
  createdAt: string;
}

export interface LetterSubstitution {
  original: string; // Single character
  replacement: string; // Single character or empty string (removal)
  display: string; // e.g., "T = R" or "T = (remove)"
}

export interface Sketch {
  svgData: string;
  wordPart: string;
  substitution?: LetterSubstitution;
  timeSpent: number; // seconds
}

export interface Drawing {
  id: string;
  creatorId: string;
  creatorUsername: string;
  word: string;
  tier: 'easy' | 'medium' | 'hard';
  sketches: Sketch[];
  sketchCount: number;
  isSolved: boolean;
  firstCorrectGuesserId?: string;
  createdAt: string;
  postId: string; // Reddit post ID
}

export interface GuessAttempt {
  drawingId: string;
  userId: string;
  dailyAttempts: number;
  totalAttempts: number;
  lastAttemptDate: string; // ISO date
  isLocked: boolean;
  hasGuessedCorrectly?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  requirement: {
    type: 'drawings_created' | 'correct_guesses' | 'level_reached' | 'streak_completed' | 'first_guesses';
    target: number;
  };
  iconUrl: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  level: number;
  totalXP: number;
}

export interface HintSuggestion {
  type: 'primary' | 'alternative';
  breakdown: string[]; // Word parts
  substitutions: LetterSubstitution[];
  description: string;
}

export interface DrawingSubmission {
  word: string;
  tier: 'easy' | 'medium' | 'hard';
  sketches: Sketch[];
  creatorId: string;
}

export interface GuessResult {
  correct: boolean;
  xpAwarded: number;
  attemptsRemaining: number;
  isLocked: boolean;
  answer?: string;
}

export interface WordSubmission {
  id: string;
  word: string;
  hints: string[]; // Raw hint strings from user
  submitterId: string;
  submitterUsername: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}
