# Word Submission Feature

## Overview
Added a new feature that allows users to submit word suggestions with hints, and moderators to review and approve/reject them.

## Features Implemented

### 1. User Word Submission
- **Menu Item**: "Submit Word Suggestion" (available to all users in subreddit menu)
- **Form Fields**:
  - Word to Guess (text input)
  - Hints (paragraph input, comma-separated)
- **Validation**:
  - Word: 1-50 characters
  - Hints: At least 1 hint, max 200 characters each
  - Hints support letter substitution notation: `(x=y)`

### 2. Moderator Review
- **Menu Item**: "Review Word Submissions" (moderator-only in subreddit menu)
- **Review Form**:
  - Shows oldest pending submission first
  - Displays: submitter username, word, all hints
  - Shows count of pending submissions
  - Options: Approve or Reject

### 3. XP Reward
- **Approved submissions**: Submitter receives +5 XP
- XP is awarded immediately upon approval
- Includes level-up logic and tier unlocking

## Technical Implementation

### Data Model
```typescript
interface WordSubmission {
  id: string;
  word: string;
  hints: string[];
  submitterId: string;
  submitterUsername: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}
```

### Redis Storage
- `WordSubmissionStore` class in `src/server/core/redis.ts`
- Keys:
  - `word:submission:{id}` - Individual submission data
  - `word:submissions:pending` - List of pending submission IDs
  - `word:submissions:by:user:{userId}` - User's submission history

### API Endpoints
- `POST /api/words/submit` - Submit a word (programmatic)
- `GET /api/words/pending` - Get pending submissions
- `POST /api/words/review` - Review a submission (approve/reject)

### Menu Endpoints
- `POST /internal/menu/submit-word` - Opens submission form
- `POST /internal/form/submit-word` - Handles form submission
- `POST /internal/menu/review-words` - Opens review form
- `POST /internal/form/review-word` - Handles review decision

## Usage

### For Users
1. Open subreddit menu (3 dots)
2. Click "Submit Word Suggestion"
3. Fill in word and hints (comma-separated)
4. Submit and wait for moderator review
5. Receive +5 XP if approved

### For Moderators
1. Open subreddit menu (3 dots)
2. Click "Review Word Submissions"
3. Review the word and hints
4. Choose "Approve" or "Reject"
5. Submit decision

## Example Submission

**Word**: RED CARPET

**Hints**:
- bed(b=r)+car+pet
- red+car+pet
- red+cat(t=r)+pot(o=e)

## Files Modified
- `src/shared/types/models.ts` - Added `WordSubmission` interface
- `src/server/core/redis.ts` - Added `WordSubmissionStore` class
- `src/server/index.ts` - Added endpoints and menu handlers
- `devvit.json` - Added menu items and form configurations
