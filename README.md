## ClueDraw - Draw & Guess Game

A Reddit-based interactive game where players create rebus-style drawings and guess each other's creations.

- [Devvit](https://developers.reddit.com/): A way to build and deploy immersive games on Reddit
- [Vite](https://vite.dev/): For compiling the webView
- [React](https://react.dev/): For UI
- [Express](https://expressjs.com/): For backend logic
- [Tailwind](https://tailwindcss.com/): For styles
- [Typescript](https://www.typescriptlang.org/): For type safety

## Features

- **Drawing Creation**: Create rebus-style drawings with 1-4 sketches and letter substitutions
- **Guessing System**: Guess drawings with daily attempt limits (3 per drawing)
- **Progression System**: Earn XP, level up, and unlock harder difficulty tiers
- **Daily Bonuses**: Login streaks and daily rewards
- **Leaderboards**: Compete with other players globally
- **Achievements**: Unlock 20+ achievements for various milestones

## Getting Started

> Make sure you have Node 22 downloaded on your machine before running!

### Development

1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start the development server
4. Open the playtest URL provided in the terminal (e.g., `https://www.reddit.com/r/cluedraw_dev?playtest=cluedraw`)

### Testing in Devvit Playtest

The app will automatically create a test subreddit (`r/cluedraw_dev`) when you run `npm run dev`. You can:

- Test drawing creation
- Test guessing functionality
- Verify XP and level progression
- Check leaderboard updates
- Test achievement unlocks

### Deployment

1. **Build the app**: `npm run build`
2. **Upload to Reddit**: `npm run deploy`
3. **Publish for review**: `npm run launch`

Note: Apps require review for subreddits with >200 members.

## Commands

- `npm run dev`: Starts a development server where you can develop your application live on Reddit
- `npm run build`: Builds your client and server projects
- `npm run deploy`: Uploads a new version of your app
- `npm run launch`: Publishes your app for review
- `npm run login`: Logs your CLI into Reddit
- `npm run check`: Type checks, lints, and prettifies your app

## Configuration

### devvit.json

The app is configured with:
- **Redis**: For data persistence (player profiles, drawings, attempts, leaderboard)
- **Reddit API**: For post creation and user authentication
- **Post Type**: Custom drawing posts with embedded game viewer
- **Menu Actions**: Moderator action to create new drawing posts

### Environment Variables

Optional environment variables can be set in `.env`:
- `DEVVIT_SUBREDDIT`: Custom test subreddit for development (default: `r/cluedraw_dev`)

## Game Mechanics

### Difficulty Tiers
- **Easy (Levels 1-10)**: Simple words, lower XP rewards
- **Medium (Levels 11-25)**: Moderate words, medium XP rewards
- **Hard (Levels 26+)**: Complex words, higher XP rewards

### XP System
- **Guessing**: 2-15 XP based on tier and attempt number
- **Creating**: 10-30 XP when someone first guesses your drawing
- **Daily Login**: 5 XP per day
- **7-Day Streak**: 140 XP bonus
- **Achievements**: Various XP rewards

### Daily Limits
- 3 attempts per drawing per day
- Resets at midnight UTC
- Penalty of -1 XP for attempts after daily limit (minimum 1 XP)

## Cursor Integration

This template comes with a pre-configured cursor environment. To get started, [download cursor](https://www.cursor.com/downloads) and enable the `devvit-mcp` when prompted.
