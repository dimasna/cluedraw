# Deployment Checklist

## Pre-Deployment Testing

### 1. Build Verification
- [ ] Run `npm run build` successfully
- [ ] Verify `dist/client/index.html` exists
- [ ] Verify `dist/server/index.cjs` exists
- [ ] Check for TypeScript errors: `npm run type-check`
- [ ] Check for linting errors: `npm run lint`

### 2. Devvit Playtest Environment

Start the development server:
```bash
npm run dev
```

Open the playtest URL (e.g., `https://www.reddit.com/r/cluedraw_dev?playtest=cluedraw`)

### 3. Core Functionality Tests

#### Drawing Creation Flow
- [ ] Click "Create Drawing" from home screen
- [ ] Verify word is assigned based on player tier
- [ ] Draw on canvas with pen tool
- [ ] Test eraser tool
- [ ] Verify 60-second timer works
- [ ] Add multiple sketches (up to 4)
- [ ] Test restart sketch functionality
- [ ] Preview all sketches before submission
- [ ] Submit drawing and verify post is created

#### Guessing Flow
- [ ] View a drawing post in the subreddit
- [ ] Verify all sketches are displayed
- [ ] Verify letter substitution clues are shown
- [ ] Submit correct guess and verify XP awarded
- [ ] Submit incorrect guess and verify feedback
- [ ] Verify attempt counter updates
- [ ] Use all 3 daily attempts
- [ ] Verify drawing locks after 3 attempts
- [ ] Verify countdown timer shows until reset

#### Progression System
- [ ] Verify daily login bonus (5 XP)
- [ ] Verify streak counter increments
- [ ] Earn enough XP to level up
- [ ] Verify level progression (50 XP per level)
- [ ] Reach level 11 and verify Medium tier unlock
- [ ] Reach level 26 and verify Hard tier unlock
- [ ] Verify tier unlock notifications

#### Leaderboard
- [ ] Open leaderboard from home screen
- [ ] Verify top 100 players are displayed
- [ ] Verify ranking by level then XP
- [ ] Verify current player is highlighted
- [ ] Earn XP and verify rank updates

#### Achievements
- [ ] Open achievements screen
- [ ] Verify all 20 achievements are displayed
- [ ] Complete an achievement requirement
- [ ] Verify achievement unlocks
- [ ] Verify XP reward is awarded
- [ ] Verify unlock notification appears

#### Daily Reset
- [ ] Use 3 attempts on a drawing
- [ ] Wait for midnight UTC or manually trigger reset
- [ ] Verify daily attempts reset to 0
- [ ] Verify lifetime attempts are preserved
- [ ] Verify locked drawings are unlocked

### 4. Mobile Testing
- [ ] Test on mobile browser (iOS Safari)
- [ ] Test on mobile browser (Android Chrome)
- [ ] Verify touch drawing works
- [ ] Verify responsive layouts
- [ ] Verify buttons are touch-friendly

### 5. Error Handling
- [ ] Test with network disconnection
- [ ] Verify error messages are clear
- [ ] Test invalid guess input
- [ ] Test attempting locked drawing
- [ ] Verify retry functionality

### 6. Performance
- [ ] Drawing canvas responds smoothly
- [ ] API calls complete within reasonable time
- [ ] Leaderboard loads quickly
- [ ] No memory leaks during extended use

## Deployment Steps

### 1. Final Build
```bash
npm run build
```

### 2. Upload to Reddit
```bash
npm run deploy
```

This will:
- Build the app
- Upload to Reddit's infrastructure
- Make it available for installation

### 3. Publish for Review
```bash
npm run launch
```

This will:
- Submit the app for Reddit review
- Required for subreddits with >200 members
- You'll receive an email when approved

### 4. Post-Deployment Verification

After deployment:
- [ ] Install app on test subreddit
- [ ] Verify app loads correctly
- [ ] Test core functionality again
- [ ] Monitor for errors in production
- [ ] Check Redis data persistence

## Configuration Verification

### devvit.json
- [x] `redis: true` - Enabled for data persistence
- [x] `redditAPI: true` - Enabled for post creation
- [x] Post configuration with correct entry point
- [x] Server configuration with correct entry point
- [x] Menu action for moderators to create posts
- [x] App install trigger configured

### Required Permissions
- [x] Redis access for storing:
  - Player profiles
  - Drawings
  - Guess attempts
  - Leaderboard data
  - Achievements
- [x] Reddit API access for:
  - Creating posts
  - User authentication
  - Subreddit integration

## Troubleshooting

### Build Fails
- Check Node.js version (must be 22.2.0+)
- Run `npm install` to ensure dependencies are installed
- Check for TypeScript errors: `npm run type-check`

### Playtest Not Working
- Ensure `npm run dev` is running
- Check that all three processes are running (CLIENT, SERVER, DEVVIT)
- Verify you're logged in: `npm run login`
- Try stopping and restarting: Ctrl+C then `npm run dev`

### Redis Errors
- Verify `redis: true` in devvit.json
- Check Redis key patterns match implementation
- Verify data serialization/deserialization

### Post Creation Fails
- Verify `redditAPI: true` in devvit.json
- Check post creation endpoint in server
- Verify user has permissions in subreddit

## Support

For issues or questions:
- [Devvit Documentation](https://developers.reddit.com/)
- [Devvit Discord](https://discord.gg/devvit)
- [Reddit Developer Support](https://www.reddit.com/r/redditdev)
