import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      appDisplayName: 'ClueDraw',
      backgroundUri: 'transparent.png',
    },
    subredditName: subredditName,
    title: "🎨 Let's Play ClueDraw!",
  });
};
