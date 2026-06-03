/*
 * FILE: js/main.js
 * PURPOSE: Application bootstrap and initialization.
 * Detects which page is loaded and runs the appropriate initialization code.
 * All pages include this file at the end of their <body>.
 */

/**
 * Main initialization function — runs after DOM content is loaded.
 * Detects the current page by filename and initializes the appropriate logic.
 */
document.addEventListener('DOMContentLoaded', function() {
  // Determine which page we're on by looking at the current URL path
  var path = window.location.pathname;
  var page = path.substring(path.lastIndexOf('/') + 1);

  // Add the page-enter animation class to the main content area
  var mainContent = document.querySelector('main') || document.querySelector('.container');
  if (mainContent) {
    mainContent.classList.add('page-enter');
  }

  // Route to the correct initialization based on page name
  switch (page) {
    case 'index.html':
    case '':
      // Empty string = root directory, likely serving index.html by default
      initHomePage();
      break;
    case 'quiz.html':
      initQuizPage();
      break;
    case 'results.html':
      initResultsPage();
      break;
    default:
      // Unknown page — still try to init home
      initHomePage();
      break;
  }
});

/**
 * initHomePage
 * Initializes the home/level selector page (index.html).
 * Sets up click handlers for level cards, category filter, and updates stats.
 */
function initHomePage() {
  // Update the lifetime stats display
  UI.updateHomeStats();

  // Set up click handlers for level selector cards
  var levelCards = document.querySelectorAll('.level-card');
  levelCards.forEach(function(card) {
    card.addEventListener('click', function(e) {
      // Get the level from the data attribute
      var level = card.dataset.level;
      if (level) {
        // Get the currently selected category from the filter
        var activeCategory = document.querySelector('.category-pill.active');
        var category = activeCategory && activeCategory.dataset.category !== 'all'
          ? activeCategory.dataset.category
          : null;

        // Navigate to the quiz page with the selected level and category
        Router.goToQuiz(level, category);
      }
    });
  });

  // Set up click handlers for category filter pills
  var categoryPills = document.querySelectorAll('.category-pill');
  categoryPills.forEach(function(pill) {
    pill.addEventListener('click', function(e) {
      // Remove 'active' class from all pills
      categoryPills.forEach(function(p) {
        p.classList.remove('active');
      });
      // Add 'active' class to the clicked pill
      pill.classList.add('active');
    });
  });

  // Log successful initialization for debugging
  console.log('CS Knowledge: Home page initialized');
}

/**
 * initQuizPage
 * Initializes the quiz interface page (quiz.html).
 * Reads URL params, starts a session, renders the first question.
 */
function initQuizPage() {
  // Read level and category from URL query parameters
  var params = Router.getParams();
  var level = params.level || 'basic';      // Default to basic if not specified
  var category = params.category || null;   // null = all categories

  // Display the level badge in the header
  var levelBadge = document.getElementById('quiz-level-badge');
  if (levelBadge) {
    var levelNames = {
      basic: '\uD83C\uDF19 Basic',       // 🌙 Moon (space theme)
      intermediate: '\u2604\uFE0F Intermediate', // ☄️ Comet (space theme)
      advanced: '\u26A1 Advanced'
    };
    levelBadge.textContent = levelNames[level] || level;
    // Set the badge color based on level
    var levelColors = {
      basic: '#06b6d4',
      intermediate: '#f97316',
      advanced: '#ec4899'
    };
    levelBadge.style.background = (levelColors[level] || '#6c47ff') + '22';
    levelBadge.style.color = levelColors[level] || '#6c47ff';
  }

  // Start the quiz session
  var session = QuizEngine.startSession(level, category);

  // Load and display the first question
  var questionData = QuizEngine.getCurrentQuestion();
  if (questionData) {
    UI.renderQuestion(questionData);

    // Set initial counter values to zero
    UI.updateCounters({ correct: 0, wrong: 0 });

    // Update progress to show we're at question 1 of N
    UI.updateProgressBar(1, questionData.totalQuestions);
  } else {
    // No questions found for this combination — show error state
    var card = document.getElementById('question-card');
    if (card) {
      card.innerHTML = '<div style="text-align:center;padding:40px;">' +
        '<p style="font-size:24px;margin-bottom:16px;">\uD83D\uDE22</p>' +
        '<p>No questions found for ' + level + ' / ' + (category || 'all categories') + '.</p>' +
        '<button class="btn btn-primary" onclick="Router.goHome()" style="margin-top:20px;">Go Home</button>' +
        '</div>';
    }
  }

  // Set up the "Next Question" button handler
  var nextBtn = document.getElementById('btn-next');
  if (nextBtn) {
    nextBtn.addEventListener('click', function() {
      handleNextQuestion();
    });
  }

  // Set up the back button handler
  var backBtn = document.getElementById('quiz-back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', function() {
      Router.goHome();
    });
  }

  console.log('CS Knowledge: Quiz page initialized with level=' + level + ', category=' + (category || 'all'));
}

/**
 * handleNextQuestion
 * Called when the user clicks "Next Question" or "See Results".
 * Loads the next question or navigates to the results page.
 */
function handleNextQuestion() {
  // Check if the current session has a next question
  var session = QuizEngine.getCurrentSession();
  if (!session) {
    Router.goHome();
    return;
  }

  // Get the question at the current index (which was already advanced by submitAnswer)
  var questionData = QuizEngine.getCurrentQuestion();

  if (questionData) {
    // Animate the transition: slide out current, slide in next
    var card = document.getElementById('question-card');
    if (card) {
      // Apply slide-out animation
      card.classList.add('animate-slide-out-left');

      // After the slide-out completes, render the new question
      setTimeout(function() {
        UI.renderQuestion(questionData);
      }, 300);
    } else {
      // Fallback: render without animation
      UI.renderQuestion(questionData);
    }
  } else {
    // No more questions — finalize the session and navigate to results
    QuizEngine.completeAndSaveSession();
    Router.goToResults();
  }
}

/**
 * initResultsPage
 * Initializes the results page (results.html).
 * Loads session results, renders the score breakdown, category performance,
 * motivational message, and lifetime stats.
 */
function initResultsPage() {
  // Get the session ID from URL parameters
  var params = Router.getParams();
  var sessionId = params.session;

  // Get results from the current session (or from history by session ID)
  var results = null;

  if (sessionId) {
    // Try to load from stored sessions
    results = QuizEngine.getSessionById(sessionId);
    if (results) {
      // Convert the stored session summary to match the results format
      results = {
        totalAnswered: results.correct + results.wrong,
        correct: results.correct,
        wrong: results.wrong,
        percentage: results.percentage,
        level: results.level,
        category: results.category,
        duration: results.duration,
        categoryBreakdown: results.categoryBreakdown || {}
      };
    }
  } else {
    // No session ID — try to get results from the engine directly
    results = QuizEngine.getSessionResults();
    if (results) {
      // Complete and save the session
      QuizEngine.completeAndSaveSession();
    }
  }

  if (!results) {
    // No results available — show fallback
    var container = document.querySelector('.results-container');
    if (container) {
      container.innerHTML = '<div style="text-align:center;padding:60px 20px;">' +
        '<p style="font-size:48px;margin-bottom:16px;">\uD83E\uDD14</p>' +
        '<h2>No Results Found</h2>' +
        '<p style="color:var(--color-text-muted);margin:16px 0;">Complete a quiz session first to see your results!</p>' +
        '<button class="btn btn-primary" onclick="Router.goHome()">Take a Quiz \u2192</button>' +
        '</div>';
    }
    return;
  }

  // Render celebration header based on score
  var emoji, title;
  if (results.percentage >= 90) {
    emoji = '\uD83C\uDFC6';
    title = 'Outstanding!';
    // Trigger confetti for high scores
    UI.showConfetti();
  } else if (results.percentage >= 70) {
    emoji = '\uD83C\uDF89';
    title = 'Great Job!';
  } else if (results.percentage >= 50) {
    emoji = '\uD83D\uDCAA';
    title = 'Keep Practicing!';
  } else {
    emoji = '\uD83E\uDDE0';
    title = 'Keep Learning!';
  }

  // Set the emoji
  var emojiEl = document.getElementById('results-emoji');
  if (emojiEl) emojiEl.textContent = emoji;

  // Set the title
  var titleEl = document.getElementById('results-title');
  if (titleEl) titleEl.textContent = title;

  // Set the percentage
  var percentEl = document.getElementById('results-percentage');
  if (percentEl) percentEl.textContent = results.percentage + '%';

  // Set correct count
  var correctEl = document.getElementById('results-correct');
  if (correctEl) correctEl.textContent = results.correct;

  // Set wrong count
  var wrongEl = document.getElementById('results-wrong');
  if (wrongEl) wrongEl.textContent = results.wrong;

  // Set total answered
  var totalEl = document.getElementById('results-total');
  if (totalEl) totalEl.textContent = results.totalAnswered + ' questions';

  // Set session duration
  var durationEl = document.getElementById('results-duration');
  if (durationEl) {
    var minutes = Math.floor(results.duration / 60);
    var seconds = results.duration % 60;
    durationEl.textContent = minutes + 'm ' + seconds + 's';
  }

  // Set level info
  var levelEl = document.getElementById('results-level');
  if (levelEl) {
    var levelNames = {
      basic: '\uD83C\uDF19 Basic',       // 🌙 Moon (space theme)
      intermediate: '\u2604\uFE0F Intermediate', // ☄️ Comet (space theme)
      advanced: '\u26A1 Advanced'
    };
    levelEl.textContent = levelNames[results.level] || results.level;
  }

  // Set category info (if filtered)
  var categoryEl = document.getElementById('results-category');
  if (categoryEl && results.category) {
    categoryEl.textContent = results.category;
  } else if (categoryEl) {
    categoryEl.textContent = 'All Categories';
  }

  // Render category breakdown
  UI.renderCategoryBreakdown(results.categoryBreakdown);

  // Set motivational message
  var messageEl = document.getElementById('motivational-text');
  if (messageEl) {
    messageEl.textContent = UI.getMotivationalMessage(results.percentage, results.level);
  }

  // Update lifetime stats mini-card
  UI.updateHomeStats();

  // Re-set the lifetime stats in the results-specific card
  var stats = Storage.loadStats();
  var lifetimeTotalEl = document.getElementById('lifetime-total');
  if (lifetimeTotalEl) {
    lifetimeTotalEl.textContent = stats.total.correct + stats.total.wrong;
  }
  var lifetimeAccuracyEl = document.getElementById('lifetime-accuracy');
  if (lifetimeAccuracyEl) {
    var total = stats.total.correct + stats.total.wrong;
    var accuracy = total > 0 ? Math.round((stats.total.correct / total) * 100) : 0;
    lifetimeAccuracyEl.textContent = accuracy + '%';
  }

  // Set up action buttons
  var tryAgainBtn = document.getElementById('btn-try-again');
  if (tryAgainBtn) {
    tryAgainBtn.addEventListener('click', function() {
      Router.goToQuiz(results.level, results.category);
    });
  }

  var changeLevelBtn = document.getElementById('btn-change-level');
  if (changeLevelBtn) {
    changeLevelBtn.addEventListener('click', function() {
      Router.goHome();
    });
  }

  console.log('CS Knowledge: Results page initialized — ' + results.percentage + '% correct');
}

/**
 * UI.renderCategoryBreakdown
 * Renders per-category performance breakdown into the results page.
 * Shows category name, colored dot, correct/wrong counts, and accuracy bar.
 * @param {object} breakdown - { categoryName: { correct, wrong, total } }
 */
UI.renderCategoryBreakdown = function(breakdown) {
  var container = document.getElementById('category-performance-list');
  if (!container || !breakdown) return;

  // Clear existing content
  container.innerHTML = '';

  // Get the category names and sort them alphabetically
  var categories = Object.keys(breakdown).sort();

  categories.forEach(function(category) {
    var data = breakdown[category];
    var accuracy = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
    var color = UI.getCategoryColor(category);

    // Create the category performance item
    var item = document.createElement('div');
    item.className = 'category-performance-item';

    // Color dot
    var dot = document.createElement('span');
    dot.className = 'category-perf-dot';
    dot.style.background = color;
    item.appendChild(dot);

    // Category name
    var name = document.createElement('span');
    name.className = 'category-perf-name';
    name.textContent = category;
    item.appendChild(name);

    // Performance text
    var text = document.createElement('span');
    text.className = 'category-perf-text';
    text.textContent = data.correct + ' correct, ' + data.wrong + ' wrong out of ' + data.total;
    item.appendChild(text);

    // Accuracy bar
    var barContainer = document.createElement('div');
    barContainer.className = 'category-perf-bar';

    var barFill = document.createElement('div');
    barFill.className = 'category-perf-fill';
    barFill.style.width = accuracy + '%';
    barFill.style.background = color;

    barContainer.appendChild(barFill);
    item.appendChild(barContainer);

    container.appendChild(item);
  });
};
