# CS Knowledge 🧠

> Level up your computer science skills — one question at a time

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Questions](https://img.shields.io/badge/Questions-2000+-blueviolet)
![Dependencies](https://img.shields.io/badge/Dependencies-None-brightgreen)
![Levels](https://img.shields.io/badge/Levels-3-ff69b4)

## What is CS Knowledge?

CS Knowledge is a free, open-source computer science study platform with **2000+ multiple choice questions** across **20 categories** and **3 difficulty levels**. Built for students, developers, and anyone who wants to sharpen their CS fundamentals.

The design is cartoonish, fun, and colorful — inspired by the friendly, approachable visual language of Slack's AI brand. Studying doesn't have to be boring!

## Features

- **2000+ questions** across 20 CS categories
- **3 difficulty levels**: Basic, Intermediate, Advanced
- **Live correct/wrong counter** — always visible, never misleading
- **No answer reveals** — learn by doing, not by memorizing revealed answers
- **Category filtering** — focus on your weak areas
- **Session history and lifetime stats** (stored locally, no account needed)
- **Cartoonish, friendly UI** — studying doesn't have to be boring
- **Fully responsive** — works on mobile, tablet, and desktop
- **Zero dependencies** — pure HTML, CSS, JavaScript

## Getting Started

1. Clone the repository
2. Open `index.html` in any modern browser
3. No build step, no server, no setup needed

```bash
git clone https://github.com/yourusername/cs-knowledge.git
cd cs-knowledge
# Open index.html in your browser
```

## Project Structure

```
cs-knowledge/
├── index.html              # Home page — level selector and stats
├── quiz.html               # Quiz interface — questions and answers
├── results.html            # Session results summary
├── css/
│   ├── main.css            # Global styles, CSS variables, typography
│   ├── animations.css      # All keyframe animations and transitions
│   ├── home.css            # Home page specific styles
│   ├── quiz.css            # Quiz page specific styles
│   └── results.css         # Results page specific styles
├── js/
│   ├── questions.js        # 2010 questions database (20 categories, 3 levels)
│   ├── quiz-engine.js      # Core quiz logic — session management, scoring
│   ├── storage.js          # localStorage persistence
│   ├── ui.js               # DOM manipulation and UI updates
│   ├── router.js           # Page navigation and URL params
│   └── main.js             # App bootstrap and initialization
├── docs/
│   └── ARCHITECTURE.md     # Technical architecture documentation
├── CONTRIBUTING.md         # How to contribute questions
├── CHANGELOG.md            # Release history
└── README.md               # This file
```

## How It Works

1. **Choose your level** — Pick Basic, Intermediate, or Advanced (or filter by category)
2. **Answer questions** — Select from 4 multiple choice options
3. **Track your score** — Watch your correct/wrong counters grow

> We track your score but never reveal individual answers. The only feedback is your running correct/wrong totals. This encourages learning through practice rather than memorizing revealed answers.

## Question Database

- **700 Basic questions** — Definitions, concepts, foundational knowledge
- **800 Intermediate questions** — Applied knowledge, patterns, moderate complexity
- **510 Advanced questions** — Deep theory, architecture, expert topics
- **Total: 2010 questions** across 20 categories

### Categories

| Category | Questions |
|---|---|
| Artificial Intelligence | ~100 |
| Machine Learning | ~90 |
| Software Development | ~130 |
| Web Development | ~120 |
| Databases | ~90 |
| Networking | ~100 |
| Operating Systems | ~90 |
| Data Structures | ~100 |
| Algorithms | ~100 |
| Computer Architecture | ~70 |
| Cybersecurity | ~90 |
| Cloud Computing | ~70 |
| DevOps | ~70 |
| Mobile Development | ~60 |
| Programming Languages | ~100 |
| Software Engineering | ~90 |
| Computer Science Theory | ~70 |
| Linux & Command Line | ~70 |
| Version Control | ~60 |
| API Design | ~70 |

## Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom Properties, Animations, Grid, Flexbox
- **Vanilla JavaScript ES6** — No frameworks or libraries
- **Google Fonts** — Nunito (body) + Fredoka One (display)
- **localStorage** — All data stored locally in the browser

## Design Philosophy

The UI draws inspiration from Slack's warm, dimensional design language:

- **Bold colors**: Vibrant purple primary with playful accent colors
- **Rounded everything**: Generous border radii for a friendly feel
- **Cartoon depth**: Bottom-offset borders create a 3D "pressed" effect
- **Bouncy animations**: Overshoot easings make interactions feel alive
- **No feedback anxiety**: No green/red per-answer feedback — just aggregate counters

## Browser Support

Works in all modern browsers: Chrome, Firefox, Safari, Edge.

## License

MIT
