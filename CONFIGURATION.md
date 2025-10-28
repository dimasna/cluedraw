# Configuration Summary

## Devvit Configuration (devvit.json)

### App Metadata
- **Name**: `cluedraw`
- **Schema**: Devvit config v1

### Post Configuration
- **Directory**: `dist/client`
- **Entry Point**: `index.html`
- **Type**: Custom web app embedded in Reddit posts

### Server Configuration
- **Directory**: `dist/server`
- **Entry Point**: `index.cjs`
- **Framework**: Express.js

### Media Assets
- **Directory**: `assets`
- Contains splash screen and loading assets

### Permissions

#### Redis
- **Enabled**: `true`
- **Purpose**: Data persistence for:
  - Player profiles (level, XP, tier, streak)
  - Drawings (sketches, metadata, solved status)
  - Guess attempts (daily/lifetime counters)
  - Leaderboard (sorted set by level + XP)
  - Achievements (unlocked status, progress)
  - Word pools (Easy, Medium, Hard tiers)
  - Daily reset tracking

#### Reddit API
- **Enabled**: `true`
- **Purpose**: 
  - Create drawing posts automatically
  - User authentication and context
  - Subreddit integration

### Menu Actions

#### Create Drawing Post
- **Label**: "Create Drawing Post"
- **Description**: "Create a new Draw & Guess game post"
- **Location**: Subreddit menu
- **User Type**: Moderator only
- **Endpoint**: `/internal/menu/post-create`

### Triggers

#### App Installation
- **Event**: `onAppInstall`
- **Endpoint**: `/internal/on-app-install`
- **Purpose**: Initialize app data when installed on a subreddit

### Development

#### Test Subreddit
- **Name**: `cluedraw_dev`
- **Purpose**: Automatic test environment for development
- **Access**: Created automatically when running `npm run dev`

## Redis Data Schema

### Keys and Data Structures

#### Player Profiles
```
Key: player:{userId}
Type: Hash
Fields:
  - userId: string
  - username: string
  - level: number
  - totalXP: number
  - currentXP: number
  - tier: 1 | 2 | 3
  - streak: number
  - lastLoginDate: ISO string
  - totalDrawingsCreated: number
  - totalCorrectGuesses: number
  - achievements: JSON array
  - createdAt: ISO string
```

#### Drawings
```
Key: drawing:{drawingId}
Type: Hash
Fields:
  - id: string
  - creatorId: string
  - word: string
  - tier: 'easy' | 'medium' | 'hard'
  - sketches: JSON array
  - sketchCount: number
  - isSolved: boolean
  - firstCorrectGuesserId: string (optional)
  - createdAt: ISO string
  - postId: string
```

#### Guess Attempts
```
Key: attempts:{userId}:{drawingId}
Type: Hash
Fields:
  - drawingId: string
  - userId: string
  - dailyAttempts: number
  - totalAttempts: number
  - lastAttemptDate: ISO string
  - isLocked: boolean
```

#### Leaderboard
```
Key: leaderboard
Type: Sorted Set
Score: level * 1000000 + totalXP
Member: userId
```

#### Word Pools
```
Key: words:easy
Type: Set
Members: Easy tier words

Key: words:medium
Type: Set
Members: Medium tier words

Key: words:hard
Type: Set
Members: Hard tier words
```

#### Achievements
```
Key: achievements:{userId}
Type: Set
Members: Achievement IDs (unlocked)

Key: achievement:progress:{userId}:{achievementId}
Type: String
Value: Current progress number
```

#### Daily Reset
```
Key: daily:reset:flag
Type: String
Value: Last reset date (YYYY-MM-DD)
```

#### Indexes
```
Key: drawings:by:creator:{userId}
Type: List
Members: Drawing IDs

Key: drawings:unsolved
Type: Set
Members: Unsolved drawing IDs

Key: drawings:by:tier:{tier}
Type: Set
Members: Drawing IDs by tier
```

## API Endpoints

All endpoints are prefixed with `/api/`

### Player Management
- `GET /api/player/profile` - Get/create player profile
- `POST /api/player/update-xp` - Update player XP and level
- `GET /api/player/leaderboard` - Get top 100 players

### Drawing Management
- `POST /api/drawing/request-word` - Get random word for drawing
- `POST /api/drawing/submit` - Submit completed drawing
- `GET /api/drawing/:id` - Get drawing data
- `POST /api/drawing/:id/guess` - Submit guess for drawing
- `GET /api/drawing/:id/attempts` - Get attempt status

### Achievement Management
- `GET /api/achievements` - Get all achievements with progress
- `POST /api/achievements/check` - Check and unlock achievement

### Internal Endpoints
- `POST /internal/menu/post-create` - Create drawing post (moderator)
- `POST /internal/on-app-install` - Initialize app on installation

## Environment Variables

### Optional Configuration

Create a `.env` file in the project root:

```env
# Custom test subreddit for development
DEVVIT_SUBREDDIT=r/my_custom_test_subreddit
```

### Default Values
- Test subreddit: `r/cluedraw_dev` (if not specified)

## Build Configuration

### Client Build (Vite)
- **Source**: `src/client/`
- **Output**: `dist/client/`
- **Entry**: `main.tsx`
- **HTML Template**: `index.html`
- **Styles**: `index.css` (Tailwind)

### Server Build (Vite SSR)
- **Source**: `src/server/`
- **Output**: `dist/server/`
- **Entry**: `index.ts`
- **Format**: CommonJS (`index.cjs`)
- **Target**: Node.js 22+

### Shared Types
- **Source**: `src/shared/`
- **Purpose**: Type definitions shared between client and server
- **No build output**: Used during compilation only

## Dependencies

### Runtime Dependencies
- `@devvit/web`: Devvit platform SDK
- `express`: Server framework
- `react`: UI library
- `react-dom`: React DOM renderer
- `clsx`: Utility for conditional classes
- `tailwind-merge`: Tailwind class merging

### Development Dependencies
- `typescript`: Type checking
- `vite`: Build tool
- `eslint`: Code linting
- `prettier`: Code formatting
- `tailwindcss`: CSS framework
- `vitest`: Testing framework
- `concurrently`: Run multiple processes

## Deployment Requirements

### Prerequisites
- Node.js 22.2.0 or higher
- Reddit account connected to Devvit
- Devvit CLI installed and authenticated

### Build Process
1. Client build: `npm run build:client`
2. Server build: `npm run build:server`
3. Combined: `npm run build`

### Upload Process
1. Build the app: `npm run build`
2. Upload to Reddit: `npm run deploy`
3. Publish for review: `npm run launch`

### Review Requirements
- Apps require review for subreddits with >200 members
- Email notification sent when approved
- Can be installed immediately on smaller subreddits

## Security Considerations

### Authentication
- All users authenticated through Reddit
- User context provided by Devvit middleware
- No custom authentication required

### Data Privacy
- Player data stored in Redis (Reddit infrastructure)
- No external data transmission
- User IDs are Reddit user IDs

### Permissions
- Redis access limited to app's namespace
- Reddit API access limited to app's permissions
- Moderator actions restricted to moderators only

## Performance Considerations

### Redis Operations
- Use Redis sorted sets for leaderboard (O(log N) operations)
- Use Redis sets for word pools (O(1) random selection)
- Use Redis hashes for structured data (efficient field access)

### API Response Times
- Target: < 1 second for all endpoints
- Maximum: 30 seconds (Devvit limit)
- Optimize Redis queries for speed

### Client Performance
- Canvas drawing optimized for mobile
- Lazy load components where possible
- Minimize bundle size

## Monitoring and Debugging

### Logging
- Server logs available in Devvit console
- Client logs in browser console
- Redis operations logged for debugging

### Error Tracking
- Server errors logged with context
- Client errors caught and displayed to user
- Network errors handled gracefully

### Performance Monitoring
- Monitor API response times
- Track Redis operation latency
- Monitor client rendering performance
