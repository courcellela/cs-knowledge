/*
 * FILE: js/quiz-engine.js
 * PURPOSE: Core quiz logic — session management, answer tracking, scoring.
 * CRITICAL RULE: The correct answer index is NEVER passed to any UI function.
 *                The UI receives only question text, options, category, level.
 *                Correct/wrong determination happens silently inside the engine.
 */

window.QuizEngine = {};

/**
 * QuizEngine.startSession
 * Initializes a new quiz session for a given level and optional category filter.
 * Shuffles questions, creates a session object, and stores it in sessionStorage.
 * @param {string} level - "basic" | "intermediate" | "advanced" | "all"
 * @param {string|null} category - Category name to filter, or null for all
 * @param {number} questionCount - Number of questions per session (default: 20)
 * @returns {object} session object with id, level, category, questions metadata
 */
QuizEngine.startSession = function(level, category, questionCount) {
  // Default to 20 questions if not specified
  var count = questionCount || 20;

  // Filter the master QUESTIONS array by level and/or category
  var filtered = QuizEngine.filterQuestions(level, category);

  // Shuffle the filtered questions using Fisher-Yates shuffle
  var shuffled = QuizEngine.shuffleArray(filtered);

  // Take only the number of questions needed for this session
  var sessionQuestions = shuffled.slice(0, count);

  // Generate a unique session ID from timestamp + random string
  var sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

  // Build the session object with all metadata (but no correct answers exposed to UI)
  var session = {
    id: sessionId,                        // Unique session identifier
    level: level,                         // The difficulty level
    category: category,                   // The category filter (or null)
    questions: sessionQuestions,          // Array of question objects (WITH correct field — internal only)
    currentIndex: 0,                      // Index of the current question
    correct: 0,                           // Running count of correct answers
    wrong: 0,                             // Running count of wrong answers
    totalQuestions: sessionQuestions.length, // Total questions in this session
    startTime: Date.now(),                // Timestamp when session started
    endTime: null,                        // Set when session completes
    answers: []                           // Array of answer records { questionId, selectedIndex, isCorrect }
  };

  // Store the session in sessionStorage (cleared when browser tab closes)
  sessionStorage.setItem('csknowledge_current_session', JSON.stringify(session));

  return session;
};

/**
 * QuizEngine.getCurrentSession
 * Retrieves the current session from sessionStorage.
 * @returns {object|null} The current session object, or null if no session exists
 */
QuizEngine.getCurrentSession = function() {
  var data = sessionStorage.getItem('csknowledge_current_session');
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
};

/**
 * QuizEngine.saveSession
 * Persists the current session back to sessionStorage.
 * @param {object} session - The session object to save
 */
QuizEngine.saveSession = function(session) {
  sessionStorage.setItem('csknowledge_current_session', JSON.stringify(session));
};

/**
 * QuizEngine.getCurrentQuestion
 * Returns the current question data SAFE for UI consumption — no correct index included.
 * Strips the 'correct' and 'explanation' fields before returning.
 * @returns {object|null} { id, question, options, category, level, questionNumber, totalQuestions }
 */
QuizEngine.getCurrentQuestion = function() {
  var session = QuizEngine.getCurrentSession();
  if (!session) return null;

  var question = session.questions[session.currentIndex];
  if (!question) return null;

  // Return ONLY safe fields — NEVER include correct or explanation
  return {
    id: question.id,
    question: question.question,
    options: question.options,
    category: question.category,
    level: question.level,
    questionNumber: session.currentIndex + 1,  // 1-indexed for display
    totalQuestions: session.totalQuestions
  };
};

/**
 * QuizEngine.submitAnswer
 * Records the user's answer for the current question and advances the session.
 * Evaluates correctness internally — does NOT reveal result to the caller.
 * @param {number} answerIndex - The index (0-3) of the option the user selected
 * @returns {object} { hasNext: boolean } — only tells the UI whether more questions remain
 */
QuizEngine.submitAnswer = function(answerIndex) {
  var session = QuizEngine.getCurrentSession();
  if (!session) return { hasNext: false };

  var question = session.questions[session.currentIndex];
  if (!question) return { hasNext: false };

  // Determine correctness internally (silent — never exposed to UI)
  var isCorrect = (answerIndex === question.correct);

  // Update the running counters
  if (isCorrect) {
    session.correct++;
  } else {
    session.wrong++;
  }

  // Record the answer for session history (internal tracking only)
  session.answers.push({
    questionId: question.id,
    selectedIndex: answerIndex,
    isCorrect: isCorrect
  });

  // Determine if there are more questions
  var hasNext = session.currentIndex < session.questions.length - 1;

  // If this was the last question, record the end time
  if (!hasNext) {
    session.endTime = Date.now();
  }

  // Advance to the next question index (for when "Next" is clicked)
  session.currentIndex++;

  // Persist the updated session
  QuizEngine.saveSession(session);

  // Return ONLY whether there are more questions — NEVER reveal correctness
  return { hasNext: hasNext };
};

/**
 * QuizEngine.getCounters
 * Returns the live correct/wrong counters for display.
 * @returns {object} { correct: number, wrong: number, total: number, remaining: number }
 */
QuizEngine.getCounters = function() {
  var session = QuizEngine.getCurrentSession();
  if (!session) {
    return { correct: 0, wrong: 0, total: 0, remaining: 0 };
  }

  return {
    correct: session.correct,
    wrong: session.wrong,
    total: session.totalQuestions,
    remaining: session.totalQuestions - (session.correct + session.wrong)
  };
};

/**
 * QuizEngine.getSessionResults
 * Called at the end of a session to get summary data for the results page.
 * @returns {object|null} {
 *   totalAnswered, correct, wrong, percentage,
 *   level, category, duration (seconds),
 *   categoryBreakdown: { [category]: { correct, wrong, total } }
 * }
 */
QuizEngine.getSessionResults = function() {
  var session = QuizEngine.getCurrentSession();
  if (!session) return null;

  // Calculate session duration in seconds
  var endTime = session.endTime || Date.now();
  var durationSeconds = Math.floor((endTime - session.startTime) / 1000);

  // Calculate overall percentage
  var totalAnswered = session.correct + session.wrong;
  var percentage = totalAnswered > 0
    ? Math.round((session.correct / totalAnswered) * 100)
    : 0;

  // Build category breakdown — counts per category, NOT per-question detail
  var categoryBreakdown = {};
  session.answers.forEach(function(answer, index) {
    var question = session.questions[index];
    var cat = question.category;

    // Initialize category entry if not yet seen
    if (!categoryBreakdown[cat]) {
      categoryBreakdown[cat] = { correct: 0, wrong: 0, total: 0 };
    }

    categoryBreakdown[cat].total++;
    if (answer.isCorrect) {
      categoryBreakdown[cat].correct++;
    } else {
      categoryBreakdown[cat].wrong++;
    }
  });

  return {
    totalAnswered: totalAnswered,
    correct: session.correct,
    wrong: session.wrong,
    percentage: percentage,
    level: session.level,
    category: session.category,
    duration: durationSeconds,
    categoryBreakdown: categoryBreakdown
  };
};

/**
 * QuizEngine.shuffleArray
 * Fisher-Yates shuffle algorithm — randomizes array order.
 * Creates a new array; does NOT mutate the original.
 * @param {any[]} array - The array to shuffle
 * @returns {any[]} A new shuffled array
 */
QuizEngine.shuffleArray = function(array) {
  // Create a copy to avoid mutating the original
  var shuffled = array.slice();
  var currentIndex = shuffled.length;
  var temporaryValue, randomIndex;

  // Fisher-Yates: iterate from end to start, swapping each element
  // with a random element before it (inclusive)
  while (currentIndex > 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // Swap the current element with the random one
    temporaryValue = shuffled[currentIndex];
    shuffled[currentIndex] = shuffled[randomIndex];
    shuffled[randomIndex] = temporaryValue;
  }

  return shuffled;
};

/**
 * QuizEngine.filterQuestions
 * Filters the master QUESTIONS array by level and/or category.
 * @param {string} level - "basic" | "intermediate" | "advanced" | "all"
 * @param {string|null} category - Category name to filter by, or null for all
 * @returns {object[]} Filtered array of question objects
 */
QuizEngine.filterQuestions = function(level, category) {
  // Start with the global QUESTIONS array (defined in questions.js)
  var result = window.QUESTIONS || [];

  // Filter by level if not "all"
  if (level && level !== 'all') {
    result = result.filter(function(q) {
      return q.level === level;
    });
  }

  // Filter by category if specified
  if (category) {
    result = result.filter(function(q) {
      return q.category === category;
    });
  }

  return result;
};

/**
 * QuizEngine.getSessionById
 * Retrieves a past session from localStorage by session ID.
 * @param {string} sessionId - The session ID to look up
 * @returns {object|null} The session object or null if not found
 */
QuizEngine.getSessionById = function(sessionId) {
  // Load past sessions from localStorage
  var sessions = Storage.loadSessions();
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].id === sessionId) {
      return sessions[i];
    }
  }
  return null;
};

/**
 * QuizEngine.completeAndSaveSession
 * Finalizes the current session, saves to localStorage history,
 * updates lifetime stats, and clears the active session.
 * @returns {object|null} The finalized results object
 */
QuizEngine.completeAndSaveSession = function() {
  var session = QuizEngine.getCurrentSession();
  if (!session) return null;

  // Get the results
  var results = QuizEngine.getSessionResults();

  // Save the session to localStorage history
  var sessionSummary = {
    id: session.id,
    level: session.level,
    category: session.category,
    totalQuestions: session.totalQuestions,
    correct: session.correct,
    wrong: session.wrong,
    percentage: results.percentage,
    duration: results.duration,
    date: new Date().toISOString(),
    categoryBreakdown: results.categoryBreakdown
  };
  Storage.saveSessionResult(sessionSummary);

  // Update lifetime stats
  Storage.updateStats(session.level, session.correct, session.wrong);

  // Clear the current session from sessionStorage
  sessionStorage.removeItem('csknowledge_current_session');

  return results;
};
