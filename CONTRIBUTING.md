# Contributing to CS Knowledge

Thank you for your interest in contributing to CS Knowledge! This project is built by the community, for the community.

## Adding New Questions

Questions live in `js/questions.js` as objects in the `window.QUESTIONS` array.

### Question Format

```javascript
{
  id: 2011,                    // Next available number (increment from last)
  level: "basic",              // "basic" | "intermediate" | "advanced"
  category: "Networking",      // Must be one of the 20 defined categories
  question: "Clear, unambiguous question text?",  // The question
  options: [                   // Exactly 4 answer choices
    "Option A",                // Index 0
    "Option B",                // Index 1
    "Option C",                // Index 2
    "Option D"                 // Index 3
  ],
  correct: 0,                  // Index of correct option (0, 1, 2, or 3)
  explanation: "Brief explanation of why the answer is correct."
}
```

### Valid Categories

- Artificial Intelligence
- Machine Learning
- Software Development
- Web Development
- Databases
- Networking
- Operating Systems
- Data Structures
- Algorithms
- Computer Architecture
- Cybersecurity
- Cloud Computing
- DevOps
- Mobile Development
- Programming Languages
- Software Engineering
- Computer Science Theory
- Linux & Command Line
- Version Control
- API Design

### Quality Guidelines

- Questions must be **factually accurate** and unambiguous
- All 4 options must be **plausible** (no obviously wrong distractors)
- Avoid **trick questions** or overly pedantic wording
- Prefer **practical, real-world applicable** knowledge
- Explanations should be **concise and educational**
- Each question should test **one specific concept**

### Difficulty Guidelines

- **Basic**: Definitions, fundamental concepts, simple recall (e.g., "What does HTTP stand for?")
- **Intermediate**: Applied knowledge, patterns, moderate complexity (e.g., "What is the time complexity of QuickSort?")
- **Advanced**: Deep theory, architecture, edge cases, expert topics (e.g., "How does the CAP theorem affect distributed database design?")

### Submitting a PR

1. Fork the repository
2. Add your questions to the correct level section in `js/questions.js`
3. Verify the `correct` index is accurate
4. Test that the question renders correctly in the quiz
5. Open a PR with:
   - Number of questions added
   - Categories covered
   - Level distribution

## Code Style

- All code must have **comments** explaining what it does
- CSS uses **Custom Properties** defined in `:root`
- JavaScript uses **vanilla ES6** — no frameworks
- Follow the existing code patterns in the files

## Reporting Issues

Found a bug? Have a suggestion? Open an issue on GitHub with:
- Clear description of the problem or suggestion
- Steps to reproduce (for bugs)
- Browser and OS information

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
