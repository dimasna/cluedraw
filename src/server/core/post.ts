import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      appDisplayName: 'ClueDraw',
      backgroundUri: 'default-splash.png',
      buttonLabel: '🎮 Play Now',
      description: 'Test your drawing and guessing skills!',
      heading: '🎨 ClueDraw Challenge',
      appIconUri: 'default-icon.png',
    },
    subredditName: subredditName,
    title: "🎨 Let's Play ClueDraw!",
  });
};
