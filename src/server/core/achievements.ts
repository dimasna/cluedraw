/**
 * Achievement definitions and logic for the Draw & Guess Game
 */

import type { Achievement } from '../../shared/types/models';

/**
 * All 20 achievements with requirements and XP rewards
 */
export const ACHIEVEMENTS: Achievement[] = [
  // Drawing Creation Achievements
  {
    id: 'first_drawing',
    title: 'First Steps',
    description: 'Create your first drawing',
    xpReward: 10,
    requirement: {
      type: 'drawings_created',
      target: 1,
    },
    iconUrl: '🎨',
  },
  {
    id: 'drawing_5',
    title: 'Artist',
    description: 'Create 5 drawings',
    xpReward: 25,
    requirement: {
      type: 'drawings_created',
      target: 5,
    },
    iconUrl: '🖌️',
  },
  {
    id: 'drawing_10',
    title: 'Master Artist',
    description: 'Create 10 drawings',
    xpReward: 50,
    requirement: {
      type: 'drawings_created',
      target: 10,
    },
    iconUrl: '🎭',
  },
  {
    id: 'drawing_25',
    title: 'Prolific Creator',
    description: 'Create 25 drawings',
    xpReward: 100,
    requirement: {
      type: 'drawings_created',
      target: 25,
    },
    iconUrl: '🏆',
  },
  
  // Guessing Achievements
  {
    id: 'first_guess',
    title: 'Detective',
    description: 'Guess your first drawing correctly',
    xpReward: 10,
    requirement: {
      type: 'correct_guesses',
      target: 1,
    },
    iconUrl: '🔍',
  },
  {
    id: 'guess_10',
    title: 'Sharp Mind',
    description: 'Guess 10 drawings correctly',
    xpReward: 25,
    requirement: {
      type: 'correct_guesses',
      target: 10,
    },
    iconUrl: '🧠',
  },
  {
    id: 'guess_25',
    title: 'Master Detective',
    description: 'Guess 25 drawings correctly',
    xpReward: 50,
    requirement: {
      type: 'correct_guesses',
      target: 25,
    },
    iconUrl: '🕵️',
  },
  {
    id: 'guess_50',
    title: 'Puzzle Master',
    description: 'Guess 50 drawings correctly',
    xpReward: 100,
    requirement: {
      type: 'correct_guesses',
      target: 50,
    },
    iconUrl: '🎯',
  },
  {
    id: 'guess_100',
    title: 'Legend',
    description: 'Guess 100 drawings correctly',
    xpReward: 200,
    requirement: {
      type: 'correct_guesses',
      target: 100,
    },
    iconUrl: '👑',
  },
  
  // Level Achievements
  {
    id: 'level_5',
    title: 'Rising Star',
    description: 'Reach level 5',
    xpReward: 20,
    requirement: {
      type: 'level_reached',
      target: 5,
    },
    iconUrl: '⭐',
  },
  {
    id: 'level_10',
    title: 'Experienced',
    description: 'Reach level 10',
    xpReward: 40,
    requirement: {
      type: 'level_reached',
      target: 10,
    },
    iconUrl: '🌟',
  },
  {
    id: 'level_15',
    title: 'Expert',
    description: 'Reach level 15',
    xpReward: 60,
    requirement: {
      type: 'level_reached',
      target: 15,
    },
    iconUrl: '💫',
  },
  {
    id: 'level_25',
    title: 'Elite',
    description: 'Reach level 25',
    xpReward: 100,
    requirement: {
      type: 'level_reached',
      target: 25,
    },
    iconUrl: '✨',
  },
  {
    id: 'level_50',
    title: 'Legendary',
    description: 'Reach level 50',
    xpReward: 250,
    requirement: {
      type: 'level_reached',
      target: 50,
    },
    iconUrl: '🌠',
  },
  
  // Streak Achievements
  {
    id: 'streak_3',
    title: 'Committed',
    description: 'Complete a 3-day login streak',
    xpReward: 15,
    requirement: {
      type: 'streak_completed',
      target: 3,
    },
    iconUrl: '🔥',
  },
  {
    id: 'streak_7',
    title: 'Dedicated',
    description: 'Complete a 7-day login streak',
    xpReward: 50,
    requirement: {
      type: 'streak_completed',
      target: 7,
    },
    iconUrl: '🔥🔥',
  },
  {
    id: 'streak_14',
    title: 'Unstoppable',
    description: 'Complete a 14-day login streak',
    xpReward: 100,
    requirement: {
      type: 'streak_completed',
      target: 14,
    },
    iconUrl: '🔥🔥🔥',
  },
  
  // First Guess Achievements
  {
    id: 'first_guess_5',
    title: 'Quick Thinker',
    description: 'Be the first to guess 5 drawings',
    xpReward: 30,
    requirement: {
      type: 'first_guesses',
      target: 5,
    },
    iconUrl: '⚡',
  },
  {
    id: 'first_guess_10',
    title: 'Speed Demon',
    description: 'Be the first to guess 10 drawings',
    xpReward: 60,
    requirement: {
      type: 'first_guesses',
      target: 10,
    },
    iconUrl: '⚡⚡',
  },
  {
    id: 'first_guess_25',
    title: 'Lightning Fast',
    description: 'Be the first to guess 25 drawings',
    xpReward: 150,
    requirement: {
      type: 'first_guesses',
      target: 25,
    },
    iconUrl: '⚡⚡⚡',
  },
];

/**
 * Get achievement by ID
 */
export function getAchievementById(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find(a => a.id === id);
}

/**
 * Get all achievements
 */
export function getAllAchievements(): Achievement[] {
  return ACHIEVEMENTS;
}
