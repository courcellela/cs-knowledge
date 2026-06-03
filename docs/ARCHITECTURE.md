# CS Knowledge — Architecture

## System Overview

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  index.html  │ ──→  │  quiz.html  │ ──→  │ results.html│
│ (Home Page)  │      │  (Quiz UI)  │      │ (Results)   │
└─────────────┘      └─────────────┘      └─────────────┘
       ↑                                        │
       └────────────────────────────────────────┘
                    (Try Again / Change Level)
```

### Page Flow

1. **index.html** — User selects a level and optional category
2. **quiz.html** — User answers 20 questions (configurable)
3. **results.html** — User sees their session results
4. Results page offers "Try Again" (back to quiz) or "Change Level" (back to home)

## Answer Security Model

The no-reveal policy is the core design constraint of CS Knowledge:

### Where the correct answer lives

- The `correct` field (index 0-3) is stored on each question object in `questions.js` — this is client-side data, technically accessible via DevTools
- The `correct` field is read by `QuizEngine.submitAnswer()` to evaluate correctness internally

### Where the correct answer NEVER goes

- `QuizEngine.getCurrentQuestion()` explicitly strips the `correct` and `explanation` fields before returning data to the UI
- The UI layer (`ui.js`) never receives or handles correct answer indices
- No CSS classes for "correct" or "wrong" are ever applied to answer buttons
- The only feedback mechanism is the aggregate correct/wrong counter

### The feedback contract

```
User clicks option → QuizEngine.submitAnswer(index)
                   → Engine checks internally: index === question.correct
                   → Updates internal correct/wrong counters
                   → Returns { hasNext: boolean } ONLY
                   → UI updates counter display (aggregate only)
                   → User sees counter change but never knows per-question result
```

This design ensures:
- Users cannot infer correct answers from visual feedback
- Learning happens through practice and repetition, not revealed answers
- The app promotes genuine knowledge building

## State Management

### Session State (sessionStorage)

Session state flows through `QuizEngine`:

1. `QuizEngine.startSession(level, category)` — Creates session with shuffled questions
2. Session object stored in `sessionStorage` (cleared on tab close)
3. `QuizEngine.submitAnswer(index)` — Evaluates, updates counters, advances index
4. `QuizEngine.getCurrentQuestion()` — Returns safe question data for display
5. `QuizEngine.completeAndSaveSession()` — Finalizes, saves history, clears session

### Persistent State (localStorage)

Three keys in localStorage:

```
csknowledge_stats = {
  basic: { correct: N, wrong: N },
  intermediate: { correct: N, wrong: N },
  advanced: { correct: N, wrong: N },
  total: { correct: N, wrong: N }
}

csknowledge_sessions = [
  {
    id: "session_1234567890_abc123",
    level: "basic",
    category: null,
    totalQuestions: 20,
    correct: 15,
    wrong: 5,
    percentage: 75,
    duration: 120,
    date: "2026-01-15T10:30:00Z",
    categoryBreakdown: {
      Networking: { correct: 5, wrong: 1, total: 6 },
      "Data Structures": { correct: 3, wrong: 2, total: 5 },
      ...
    }
  },
  ... // Last 50 sessions
]

csknowledge_settings = {
  sound: true,
  animations: true
}
```

## Question Database Design

### Schema

```javascript
{
  id: Number,           // Unique identifier
  level: String,        // "basic" | "intermediate" | "advanced"
  category: String,     // One of 20 defined categories
  question: String,     // Question text
  options: [String],    // Exactly 4 answer choices
  correct: Number,      // Index (0-3) of correct answer — NEVER exposed to UI
  explanation: String   // Educational explanation — stored but not shown in quiz
}
```

### Category Definitions

20 categories covering the full CS curriculum. Each category has questions at all 3 levels where applicable. Category colors are defined in `UI.getCategoryColor()` and used for badges, dots, and themed elements.

### Level Criteria

- **Basic**: What is X? Define Y. Which of the following is Z? — Definitions, recall, simple comprehension
- **Intermediate**: How does X work? What happens when Y? Compare A and B. — Application, analysis, moderate complexity
- **Advanced**: Why does X behave this way? Design a solution for Y. Analyze the tradeoffs of Z. — Deep theory, architecture, synthesis, evaluation

## Design System

See `css/main.css` `:root` for all CSS custom properties defining colors, typography, spacing, shadows, and border radii.

### Key Design Tokens

| Token | Value | Usage |
|---|---|---|
| `--color-primary` | `#6c47ff` | Buttons, links, brand elements |
| `--font-display` | `'Fredoka One', cursive` | Headings, display text |
| `--font-body` | `'Nunito', sans-serif` | Body text, UI elements |
| `--radius-full` | `9999px` | Pill shapes, buttons, badges |
| `--shadow-card` | `0 4px 0px rgba(108,71,255,0.2)` | Cartoon 3D depth effect |

## Module Dependency Graph

```
main.js
  ├── ui.js (DOM updates)
  ├── router.js (navigation)
  ├── quiz-engine.js (quiz logic)
  │   └── questions.js (data)
  ├── storage.js (persistence)
  └── questions.js (data)
```

Each module exposes its API via `window.ModuleName` (e.g., `window.QuizEngine`, `window.Storage`, `window.UI`, `window.Router`).

## Performance Considerations

- Questions array is loaded once and kept in memory
- DOM updates are minimal — only the question card and counter elements change
- Animations use CSS transforms and opacity (GPU-composited) for smooth performance
- localStorage operations are wrapped in try/catch for private browsing mode

## Security Notes

- No user accounts or authentication — all data is local
- No external API calls — fully self-contained
- localStorage data is not encrypted (browser security model)
- The correct answer is technically accessible via DevTools — this is a deliberate design choice focused on user experience, not security
