# Design Document

## Overview

The Draw & Guess Game is a Reddit-based interactive game built on the Devvit platform. Players create rebus-style drawings by breaking words into 1-4 sketches with optional letter substitutions, and other players guess the original word. The game features a progression system with three difficulty tiers, XP rewards, daily attempt limits, streak bonuses, achievements, and leaderboards.

The application follows a client-server architecture where:
- The React client handles the drawing canvas, UI interactions, and game visualization
- The Express server manages game logic, Reddit API integration, and Redis data persistence
- Drawings are posted as Reddit posts in the subreddit, allowing players to discover and guess them organically

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Reddit Platform
        User[Reddit User]
        Post[Reddit Post]
    end
    
    subgraph Devvit App
        Client[React Client]
        Server[Express Server]
        Redis[(Redis DB)]
    end
    
    User -->|Interacts| Post
    Post -->|Embeds| Client
    Client -->|API Calls| Server
    Server -->|Read/Write| Redis
    Server -->|Create Posts| Post
```

### Technology Stack

- **Frontend**: React with TypeScript, HTML5 Canvas for drawing
- **Backend**: Express.js with TypeScript
- **Database**: Redis (via Devvit)
- **Platform**: Devvit Web framework
- **Build**: Vite for both client and server

### Data Flow

1. **Drawing Creation Flow**:
   - Client requests word assignment → Server selects word based on player tier → Client displays word and hints
   - Player draws on canvas → Client captures SVG data → Client sends completed drawing to server
   - Server stores drawing in Redis → Server creates Reddit post with drawing data

2. **Guessing Flow**:
   - Player views Reddit post → Client loads drawing data from server → Client displays sketches
   - Player submits guess → Server validates guess → Server updates attempts and awards XP
   - Server checks for first correct guess → Awards creator XP if applicable

3. **Progression Flow**:
   - Player earns XP → Server updates total XP → Server checks level requirements
   - Server increments level if threshold met → Server updates tier access → Server recalculates leaderboard

## Components and Interfaces

### Client Components

#### 1. App Shell (`App.tsx`)
Main application container that manages routing and global state.

**Props**: None

**State**:
- `currentView`: 'home' | 'create' | 'guess' | 'profile' | 'leaderboard' | 'achievements'
- `playerData`: Player profile information

**Methods**:
- `navigateTo(view: string)`: Changes current view
- `loadPlayerData()`: Fetches player profile from server

#### 2. Home Screen (`HomeScreen.tsx`)
Landing page with navigation options and player stats.

**Props**:
- `playerData: PlayerProfile`
- `onNavigate: (view: string) => void`

**Displays**:
- Player level, XP, and progress bar
- Current streak counter
- Quick action buttons (Create Drawing, View Profile, Leaderboard)

#### 3. Drawing Creator (`DrawingCreator.tsx`)
Multi-step interface for creating drawings.

**Props**:
- `playerTier: number`
- `onComplete: (drawing: DrawingSubmission) => void`

**State**:
- `assignedWord: string`
- `tier: 'easy' | 'medium' | 'hard'`
- `sketches: Sketch[]`
- `currentSketchIndex: number`
- `hints: HintSuggestion[]`

**Methods**:
- `requestWord()`: Gets random word from server
- `addSketch()`: Adds new sketch (max 4)
- `removeSketch(index: number)`: Removes sketch
- `restartSketch(index: number)`: Clears and restarts specific sketch
- `submitDrawing()`: Sends completed drawing to server

#### 4. Drawing Canvas (`DrawingCanvas.tsx`)
HTML5 canvas component for sketch creation.

**Props**:
- `width: number`
- `height: number`
- `timeLimit: number` (60 seconds)
- `wordPart: string`
- `substitution?: LetterSubstitution`
- `onComplete: (svgData: string) => void`
- `onTimeout: () => void`

**State**:
- `isDrawing: boolean`
- `currentTool: 'pen' | 'eraser'`
- `paths: Path[]`
- `timeRemaining: number`

**Methods**:
- `handleMouseDown(e: MouseEvent)`: Starts drawing
- `handleMouseMove(e: MouseEvent)`: Continues drawing path
- `handleMouseUp()`: Ends drawing path
- `clear()`: Clears entire canvas
- `undo()`: Removes last path
- `exportSVG()`: Converts canvas to SVG string
- `switchTool(tool: 'pen' | 'eraser')`: Changes drawing tool

#### 5. Hint Display (`HintDisplay.tsx`)
Shows word breakdown suggestions.

**Props**:
- `word: string`
- `sketchCount: number`
- `hints: HintSuggestion[]`

**Displays**:
- Primary hint (no substitutions if possible)
- Alternative hints (with substitutions)
- Letter substitution rules

#### 6. Drawing Viewer (`DrawingViewer.tsx`)
Displays completed drawings in Reddit posts.

**Props**:
- `drawingId: string`
- `sketches: Sketch[]`
- `substitutions: LetterSubstitution[]`
- `onGuess: (guess: string) => void`

**State**:
- `currentSketchIndex: number`
- `attemptsRemaining: number`
- `totalAttempts: number`
- `isLocked: boolean`
- `resetTime?: Date`

**Methods**:
- `loadDrawingData()`: Fetches drawing from server
- `submitGuess(guess: string)`: Sends guess to server
- `checkLockStatus()`: Determines if drawing is locked

#### 7. Guess Input (`GuessInput.tsx`)
Input field for submitting guesses.

**Props**:
- `onSubmit: (guess: string) => void`
- `disabled: boolean`
- `attemptsRemaining: number`

**State**:
- `inputValue: string`
- `feedback: 'correct' | 'incorrect' | null`

#### 8. Profile Screen (`ProfileScreen.tsx`)
Displays player statistics and progress.

**Props**:
- `playerId: string`

**Displays**:
- Level and XP progress
- Tier status
- Total drawings created
- Total correct guesses
- Current streak
- Achievement progress

#### 9. Leaderboard (`Leaderboard.tsx`)
Shows top 100 players ranked by level and XP.

**Props**: None

**State**:
- `players: LeaderboardEntry[]`
- `currentPlayerRank: number`

**Methods**:
- `loadLeaderboard()`: Fetches top 100 from server
- `findPlayerRank()`: Locates current player's position

#### 10. Achievements (`Achievements.tsx`)
Displays unlocked and locked achievements.

**Props**:
- `playerId: string`

**State**:
- `achievements: Achievement[]`

**Displays**:
- Achievement icon, title, description
- Progress bar for incomplete achievements
- XP reward amount

### Server Endpoints

All endpoints are prefixed with `/api/`

#### Player Management

**GET `/api/player/profile`**
- Returns: `PlayerProfile`
- Handles daily login bonus and streak calculation
- Creates new player profile if first visit

**POST `/api/player/update-xp`**
- Body: `{ xp: number, source: string }`
- Returns: `{ newLevel: number, newXP: number, leveledUp: boolean }`
- Updates player XP and checks for level up

**GET `/api/player/leaderboard`**
- Query: `?limit=100`
- Returns: `LeaderboardEntry[]`
- Sorted by level DESC, then totalXP DESC

#### Drawing Management

**POST `/api/drawing/request-word`**
- Body: `{ playerLevel: number }`
- Returns: `{ word: string, tier: string, hints: HintSuggestion[] }`
- Selects random word from available tiers

**POST `/api/drawing/submit`**
- Body: `DrawingSubmission`
- Returns: `{ postId: string, drawingId: string }`
- Stores drawing in Redis
- Creates Reddit post with drawing data

**GET `/api/drawing/:id`**
- Returns: `DrawingData`
- Includes sketches, substitutions, metadata

**POST `/api/drawing/:id/guess`**
- Body: `{ guess: string }`
- Returns: `GuessResult`
- Validates guess, updates attempts, awards XP
- Handles first correct guess logic

**GET `/api/drawing/:id/attempts`**
- Returns: `{ dailyAttempts: number, totalAttempts: number, isLocked: boolean, resetTime?: string }`
- Checks attempt status for current player

#### Achievement Management

**GET `/api/achievements`**
- Returns: `Achievement[]`
- Includes progress for current player

**POST `/api/achievements/check`**
- Body: `{ achievementId: string }`
- Returns: `{ unlocked: boolean, xpAwarded: number }`
- Checks and unlocks achievement if requirements met

### Data Models

#### PlayerProfile
```typescript
interface PlayerProfile {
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
```

#### Drawing
```typescript
interface Drawing {
  id: string;
  creatorId: string;
  word: string;
  tier: 'easy' | 'medium' | 'hard';
  sketches: Sketch[];
  sketchCount: number;
  isSolved: boolean;
  firstCorrectGuesserId?: string;
  createdAt: string;
  postId: string; // Reddit post ID
}
```

#### Sketch
```typescript
interface Sketch {
  svgData: string;
  wordPart: string;
  substitution?: LetterSubstitution;
  timeSpent: number; // seconds
}
```

#### LetterSubstitution
```typescript
interface LetterSubstitution {
  original: string; // Single character
  replacement: string; // Single character or empty string (removal)
  display: string; // e.g., "T = R" or "T = (remove)"
}
```

#### HintSuggestion
```typescript
interface HintSuggestion {
  type: 'primary' | 'alternative';
  breakdown: string[]; // Word parts
  substitutions: LetterSubstitution[];
  description: string;
}
```

#### GuessAttempt
```typescript
interface GuessAttempt {
  drawingId: string;
  userId: string;
  dailyAttempts: number;
  totalAttempts: number;
  lastAttemptDate: string; // ISO date
  isLocked: boolean;
}
```

#### Achievement
```typescript
interface Achievement {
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
```

#### LeaderboardEntry
```typescript
interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  level: number;
  totalXP: number;
}
```

### Redis Data Structure

#### Keys

- `player:{userId}` → PlayerProfile (hash)
- `drawing:{drawingId}` → Drawing (hash)
- `attempts:{userId}:{drawingId}` → GuessAttempt (hash)
- `leaderboard` → Sorted set (score = level * 1000000 + totalXP)
- `words:easy` → Set of easy words
- `words:medium` → Set of medium words
- `words:hard` → Set of hard words
- `achievements:{userId}` → Set of unlocked achievement IDs
- `achievement:progress:{userId}:{achievementId}` → Current progress (string)
- `daily:reset:flag` → Last reset date (string)

#### Indexes

- `drawings:by:creator:{userId}` → List of drawing IDs
- `drawings:unsolved` → Set of unsolved drawing IDs
- `drawings:by:tier:{tier}` → Set of drawing IDs by tier

## Error Handling

### Client-Side Errors

1. **Canvas Errors**
   - Drawing timeout: Show notification, auto-save progress
   - Touch/mouse event failures: Fallback to alternative input method
   - SVG export failure: Retry with simplified path data

2. **Network Errors**
   - API call failures: Show retry button with error message
   - Timeout: Display "Connection lost" message
   - Invalid response: Log error, show generic message to user

3. **Validation Errors**
   - Empty guess: Show "Please enter a guess" message
   - Invalid characters: Filter input, show allowed characters
   - Locked drawing: Display countdown timer

### Server-Side Errors

1. **Database Errors**
   - Redis connection failure: Return 503 Service Unavailable
   - Data not found: Return 404 Not Found
   - Write failure: Retry once, then return 500 Internal Server Error

2. **Business Logic Errors**
   - Invalid tier for player level: Return 403 Forbidden
   - Attempt limit exceeded: Return 429 Too Many Requests
   - Drawing already solved: Return 409 Conflict

3. **Reddit API Errors**
   - Post creation failure: Retry once, log error, return 500
   - Authentication failure: Return 401 Unauthorized

### Error Response Format

```typescript
interface ErrorResponse {
  error: string;
  message: string;
  code: string;
  details?: any;
}
```

## Testing Strategy

### Unit Tests

1. **Client Components**
   - DrawingCanvas: Path creation, SVG export, tool switching
   - GuessInput: Input validation, submission handling
   - HintDisplay: Hint generation logic

2. **Server Logic**
   - XP calculation: All tier/attempt combinations
   - Level progression: Threshold detection, tier unlocking
   - Guess validation: Normalization, comparison
   - Attempt tracking: Daily reset, lock status

3. **Data Models**
   - Serialization/deserialization
   - Validation rules
   - Default values

### Integration Tests

1. **API Endpoints**
   - Player profile creation and retrieval
   - Drawing submission and retrieval
   - Guess submission with XP awards
   - Leaderboard ranking

2. **Redis Operations**
   - Data persistence
   - Sorted set operations for leaderboard
   - Set operations for word pools
   - Hash operations for player/drawing data

3. **Reddit Integration**
   - Post creation with drawing data
   - Post retrieval
   - User authentication

### End-to-End Tests

1. **Drawing Creation Flow**
   - Request word → Draw sketches → Submit → Verify post created

2. **Guessing Flow**
   - View drawing → Submit guess → Verify XP awarded → Check attempts

3. **Progression Flow**
   - Earn XP → Level up → Verify tier unlock → Check leaderboard

4. **Daily Reset**
   - Use 3 attempts → Wait for reset → Verify attempts restored

### Performance Tests

1. **Canvas Performance**
   - Drawing with 1000+ paths
   - SVG export time
   - Memory usage during drawing

2. **Leaderboard Performance**
   - Load time with 100 entries
   - Rank calculation time
   - Update frequency impact

3. **Redis Performance**
   - Concurrent read/write operations
   - Leaderboard sorted set queries
   - Data retrieval latency

## Design Decisions

### 1. SVG vs Raster for Sketch Storage

**Decision**: Use SVG format

**Rationale**:
- Scalable for different screen sizes
- Smaller file size for simple drawings
- Easy to manipulate and display
- Can be stored as text in Redis

**Trade-offs**:
- More complex export logic
- Potential performance issues with very complex drawings

### 2. Daily Reset Mechanism

**Decision**: Server-side scheduled check on each API call

**Rationale**:
- No need for external cron jobs
- Works within Devvit's serverless constraints
- Ensures reset happens before any game action

**Implementation**:
- Check `daily:reset:flag` on every request
- If date changed, trigger reset logic
- Update flag after reset

### 3. Leaderboard Ranking

**Decision**: Use Redis sorted set with composite score

**Rationale**:
- O(log N) insertion and retrieval
- Automatic sorting
- Efficient range queries for top 100

**Score Calculation**: `level * 1000000 + totalXP`
- Ensures level takes priority
- XP acts as tiebreaker
- Supports up to 999,999 XP per level

### 4. Hint Generation

**Decision**: Pre-computed hints stored with word database

**Rationale**:
- Consistent hint quality
- No runtime computation needed
- Curated for best gameplay experience

**Alternative Considered**: Dynamic hint generation
- Rejected due to complexity and inconsistent quality

### 5. Drawing Post Format

**Decision**: Store drawing data in Redis, embed drawing ID in Reddit post

**Rationale**:
- Reddit posts have size limits
- Allows updating drawing metadata without editing post
- Faster data retrieval from Redis than Reddit API

**Post Content**:
- Drawing preview image (generated from sketches)
- Drawing ID for data lookup
- Tier indicator
- Sketch count

### 6. XP Penalty Implementation

**Decision**: Apply -1 XP penalty after 3 daily attempts (4th+ lifetime attempt)

**Rationale**:
- Encourages thoughtful guessing
- Maintains minimum 1 XP reward
- Doesn't completely block progress

**Implementation**:
- Track both daily and lifetime attempts
- Apply penalty only when daily attempts > 3
- First guess bonus (+5 XP) not affected by penalty

### 7. Canvas Drawing Implementation

**Decision**: HTML5 Canvas with path-based drawing

**Rationale**:
- Native browser support
- Good performance for real-time drawing
- Easy conversion to SVG

**Tools**:
- Black pen only (simplified from original 5 colors)
- Eraser tool
- No undo function (per requirements)
- 60-second timer per sketch

### 8. Mobile Responsiveness

**Decision**: Touch-first design with responsive canvas

**Rationale**:
- Most Reddit users on mobile
- Touch events for drawing
- Responsive layout for all screen sizes

**Implementation**:
- Detect touch vs mouse events
- Scale canvas to fit screen
- Large touch targets for buttons
