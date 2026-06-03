/*
 * FILE: js/router.js
 * PURPOSE: Manages navigation between pages using URL parameters.
 * Uses URLSearchParams to pass level, category, and session ID between pages.
 *
 * URL PATTERNS:
 *   index.html                                    — home/level selector
 *   quiz.html?level=basic&category=Networking     — filtered quiz
 *   quiz.html?level=intermediate                  — all categories for level
 *   results.html?session=SESSION_ID               — results for a specific session
 */

window.Router = {};

/**
 * Router.navigate
 * Programmatically navigates to a page with optional query parameters.
 * Replaces window.location to trigger a full page load.
 * @param {string} page - The page file name (e.g., "quiz.html", "results.html")
 * @param {object} params - Key-value pairs for query parameters
 */
Router.navigate = function(page, params) {
  // Build the query string from the params object
  var queryString = '';

  if (params) {
    var parts = [];
    // Iterate over the keys of the params object
    for (var key in params) {
      if (params.hasOwnProperty(key) && params[key] !== null && params[key] !== undefined) {
        // Encode both key and value for safe URL transmission
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
      }
    }
    // Join multiple params with '&'
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }
  }

  // Navigate to the page with the query string
  window.location.href = page + queryString;
};

/**
 * Router.getParams
 * Parses the current page's URL query parameters into an object.
 * Handles both single values and accounts for missing parameters.
 * @returns {object} Key-value pairs of all query parameters
 */
Router.getParams = function() {
  // Use URLSearchParams API for robust parameter parsing
  var urlParams = new URLSearchParams(window.location.search);
  var params = {};

  // Iterate over all parameter entries and add to the result object
  for (var entry of urlParams.entries()) {
    params[entry[0]] = entry[1];
  }

  return params;
};

/**
 * Router.getParam
 * Gets a single query parameter value by name.
 * @param {string} name - The parameter name to retrieve
 * @returns {string|null} The parameter value, or null if not present
 */
Router.getParam = function(name) {
  var params = Router.getParams();
  return params[name] || null;
};

/**
 * Router.buildQuizUrl
 * Constructs a quiz URL from level and optional category parameters.
 * @param {string} level - "basic" | "intermediate" | "advanced"
 * @param {string|null} category - Category name or null for all
 * @returns {string} The complete quiz URL with query parameters
 */
Router.buildQuizUrl = function(level, category) {
  var params = { level: level };
  if (category) {
    params.category = category;
  }
  // Encode as a relative URL string
  var parts = [];
  for (var key in params) {
    if (params.hasOwnProperty(key)) {
      parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
    }
  }
  return 'quiz.html?' + parts.join('&');
};

/**
 * Router.buildResultsUrl
 * Constructs a results URL with the session ID.
 * @param {string} sessionId - The session ID to load results for
 * @returns {string} The complete results URL
 */
Router.buildResultsUrl = function(sessionId) {
  return 'results.html?session=' + encodeURIComponent(sessionId);
};

/**
 * Router.goHome
 * Convenience method to navigate back to the home page.
 */
Router.goHome = function() {
  Router.navigate('index.html');
};

/**
 * Router.goToQuiz
 * Starts a quiz with the given level and optional category.
 * @param {string} level - "basic" | "intermediate" | "advanced"
 * @param {string|null} category - Category name or null
 */
Router.goToQuiz = function(level, category) {
  Router.navigate('quiz.html', { level: level, category: category });
};

/**
 * Router.goToResults
 * Navigates to the results page for the current session.
 * The session must already be saved in sessionStorage by the quiz engine.
 */
Router.goToResults = function() {
  var session = QuizEngine.getCurrentSession();
  if (session) {
    Router.navigate('results.html', { session: session.id });
  } else {
    // Fallback — go home if no session exists
    Router.goHome();
  }
};
