# Changelog

All notable changes to CS Knowledge will be documented in this file.

## [1.0.0] — Initial Release

### Added
- **2010 multiple choice questions** across 20 categories and 3 difficulty levels
  - 700 Basic questions — foundational concepts and definitions
  - 800 Intermediate questions — applied knowledge and patterns
  - 510 Advanced questions — deep theory and expert topics
- **Home page** (index.html)
  - Hero header with lifetime stats display
  - Three level selector cards (Basic, Intermediate, Advanced)
  - Category filter with 20 pill-shaped buttons
  - "How It Works" section
- **Quiz interface** (quiz.html)
  - Sticky header with level badge and question counter
  - Live correct/wrong counter circles with bounce animation
  - Animated progress bar with gradient fill
  - Question card with number and category badges
  - Four answer option buttons with letter badges (A-D)
  - "Next Question / See Results" button
  - Slide transitions between questions
- **Results page** (results.html)
  - Celebration header with emoji and large percentage
  - Score breakdown card (correct vs wrong)
  - Category performance breakdown with accuracy bars
  - Motivational message based on score
  - Action buttons (Try Again, Change Level)
  - Lifetime stats mini-card
- **No-reveal answer policy**: Correct answers are never shown to the user
  - Answer buttons show no green/red feedback
  - Only aggregate correct/wrong counters provide feedback
- **localStorage persistence**: Lifetime stats and session history saved locally
- **Responsive design**: Works on mobile, tablet, and desktop
- **Cartoonish, friendly UI** inspired by Slack's design language
- **Zero external dependencies** — pure HTML, CSS, and JavaScript
- **Complete documentation**: README, CONTRIBUTING, CHANGELOG, ARCHITECTURE
