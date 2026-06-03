/*
 * FILE: js/storage.js
 * PURPOSE: Persists user progress, stats, and session history to localStorage.
 * All operations are wrapped in try/catch to handle private browsing or
 * storage quota exceeded errors gracefully.
 *
 * KEYS USED:
 *   csknowledge_stats     — lifetime correct/wrong totals per level
 *   csknowledge_sessions  — array of past session summaries (last 50)
 *   csknowledge_settings  — user preferences (sound, animations, etc.)
 */

window.Storage = {};

/**
 * Storage.loadStats
 * Returns lifetime stats object from localStorage.
 * If no data exists, returns a default empty stats object.
 * @returns {object} { basic: { correct, wrong }, intermediate: { correct, wrong },
 *                      advanced: { correct, wrong }, total: { correct, wrong } }
 */
Storage.loadStats = function() {
  try {
    // Attempt to parse stored stats
    var data = localStorage.getItem('csknowledge_stats');
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    // Silently fail if localStorage is unavailable or data is corrupt
    console.warn('Could not load stats from localStorage:', e.message);
  }

  // Return default empty stats if nothing is stored or on error
  return {
    basic: { correct: 0, wrong: 0 },
    intermediate: { correct: 0, wrong: 0 },
    advanced: { correct: 0, wrong: 0 },
    total: { correct: 0, wrong: 0 }
  };
};

/**
 * Storage.saveStats
 * Persists the full stats object to localStorage.
 * @param {object} stats - The stats object to save
 */
Storage.saveStats = function(stats) {
  try {
    localStorage.setItem('csknowledge_stats', JSON.stringify(stats));
  } catch (e) {
    // Silently fail if localStorage is full or unavailable
    console.warn('Could not save stats to localStorage:', e.message);
  }
};

/**
 * Storage.updateStats
 * Increments the correct/wrong counters for a given level and the total.
 * @param {string} level - "basic" | "intermediate" | "advanced"
 * @param {number} correct - Number of correct answers to add
 * @param {number} wrong - Number of wrong answers to add
 */
Storage.updateStats = function(level, correct, wrong) {
  // Load current stats
  var stats = Storage.loadStats();

  // Map level string to stats key (handle "all" as "total")
  var levelKey = level;
  if (level === 'all' || level === 'all_levels') {
    levelKey = 'total';
  }

  // Ensure the level key exists in the stats object
  if (!stats[levelKey]) {
    stats[levelKey] = { correct: 0, wrong: 0 };
  }

  // Increment the counters
  stats[levelKey].correct += correct;
  stats[levelKey].wrong += wrong;

  // Also update total
  stats.total.correct += correct;
  stats.total.wrong += wrong;

  // Save back to localStorage
  Storage.saveStats(stats);
};

/**
 * Storage.loadSessions
 * Returns array of past session summaries from localStorage.
 * @returns {object[]} Array of session summary objects, newest first
 */
Storage.loadSessions = function() {
  try {
    var data = localStorage.getItem('csknowledge_sessions');
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('Could not load sessions from localStorage:', e.message);
  }
  return [];
};

/**
 * Storage.saveSessionResult
 * Saves a completed session summary to the history array.
 * Keeps only the last 50 sessions to avoid overflowing localStorage.
 * Newest sessions are prepended to the front.
 * @param {object} sessionSummary - The session summary object to save
 */
Storage.saveSessionResult = function(sessionSummary) {
  try {
    // Load existing sessions
    var sessions = Storage.loadSessions();

    // Add the new session to the front of the array
    sessions.unshift(sessionSummary);

    // Keep only the last 50 sessions to prevent localStorage bloat
    if (sessions.length > 50) {
      sessions = sessions.slice(0, 50);
    }

    // Save back to localStorage
    localStorage.setItem('csknowledge_sessions', JSON.stringify(sessions));
  } catch (e) {
    console.warn('Could not save session to localStorage:', e.message);
  }
};

/**
 * Storage.loadSettings
 * Returns user preferences from localStorage.
 * @returns {object} { sound: boolean, animations: boolean }
 */
Storage.loadSettings = function() {
  try {
    var data = localStorage.getItem('csknowledge_settings');
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('Could not load settings from localStorage:', e.message);
  }

  // Default settings
  return {
    sound: true,        // Sound effects enabled by default
    animations: true    // Animations enabled by default
  };
};

/**
 * Storage.saveSettings
 * Persists user preferences to localStorage.
 * @param {object} settings - The settings object { sound, animations }
 */
Storage.saveSettings = function(settings) {
  try {
    localStorage.setItem('csknowledge_settings', JSON.stringify(settings));
  } catch (e) {
    console.warn('Could not save settings to localStorage:', e.message);
  }
};

/**
 * Storage.clearAllData
 * Resets all CS Knowledge data in localStorage.
 * @returns {boolean} True if data was cleared, false if cancelled
 */
Storage.clearAllData = function() {
  // Confirm with the user before clearing (defensive)
  if (!confirm('Are you sure you want to clear all your study data? This cannot be undone.')) {
    return false;
  }

  try {
    // Remove all CS Knowledge keys from localStorage
    localStorage.removeItem('csknowledge_stats');
    localStorage.removeItem('csknowledge_sessions');
    localStorage.removeItem('csknowledge_settings');
    return true;
  } catch (e) {
    console.warn('Could not clear localStorage data:', e.message);
    return false;
  }
};
