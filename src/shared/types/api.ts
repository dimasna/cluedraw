import type { HintSuggestion, Drawing } from './models';

export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type WordRequestResponse = {
  word: string;
  tier: 'easy' | 'medium' | 'hard';
  hints: HintSuggestion[];
};

export type DrawingResponse = Drawing;

export type AttemptsResponse = {
  dailyAttempts: number;
  totalAttempts: number;
  isLocked: boolean;
  resetTime?: string;
  hasGuessedCorrectly?: boolean;
};

export type GuessResponse = {
  correct: boolean;
  xpAwarded: number;
  attemptsRemaining: number;
  isLocked: boolean;
  answer?: string;
  creatorXP?: number;
};

export type LeaderboardResponse = {
  rank: number;
  userId: string;
  username: string;
  level: number;
  totalXP: number;
}[];

export type ErrorResponse = {
  status: 'error';
  message: string;
};

export type PostContextResponse = {
  postId: string;
  postData: any;
  drawingId?: string;
};
