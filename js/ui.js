/*
 * FILE: js/ui.js
 * PURPOSE: DOM manipulation and UI update functions.
 * All visual changes to the page go through this module.
 * No correct/wrong information is ever passed to the DOM.
 */

window.UI = {};

/**
 * UI.showConfetti
 * Creates celebratory confetti effect for high scores (90%+).
 * Generates 40 random colored pieces that fall from the top of the viewport.
 */
UI.showConfetti = function() {
  // Create a container for confetti pieces
  var container = document.createElement('div');
  container.className = 'confetti-container';
  container.id = 'confetti-container';
  document.body.appendChild(container);

  // Confetti colors — bright, celebratory palette
  var colors = [
    'var(--color-primary)',
    'var(--color-primary-light)',
    'var(--color-green)',
    'var(--color-yellow)',
    'var(--color-pink)',
    'var(--color-cyan)',
    'var(--color-orange)'
  ];

  // Generate 40 confetti pieces with random positions and delays
  for (var i = 0; i < 40; i++) {
    var piece = document.createElement('div');
    piece.className = 'confetti-piece';

    // Random horizontal position across the full viewport
    var left = Math.random() * 100;
    // Random delay so pieces don't all fall at once (0-2s stagger)
    var delay = Math.random() * 2;
    // Random size variation (6-14px)
    var size = 6 + Math.random() * 8;
    // Random color from the palette
    var color = colors[Math.floor(Math.random() * colors.length)];
    // Random rotation direction
    var rotation = Math.random() > 0.5 ? 1 : -1;

    // Apply inline styles for randomization
    piece.style.left = left + '%';
    piece.style.animationDelay = delay + 's';
    piece.style.width = size + 'px';
    piece.style.height = size + 'px';
    piece.style.background = color;
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';  // Mix circles and squares
    piece.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
    // Alternate the spin direction
    piece.style.animation = 'confettiDrop ' + (2 + Math.random() * 2) + 's ease-in ' + delay + 's forwards';

    container.appendChild(piece);
  }

  // Remove the confetti container after 5 seconds to clean up the DOM
  setTimeout(function() {
    var existingContainer = document.getElementById('confetti-container');
    if (existingContainer) {
      existingContainer.remove();
    }
  }, 5000);
};

/**
 * UI.updateCounters
 * Updates the correct/wrong counter displays with bounce animation.
 * Called after each answer submission.
 * @param {object} counters - { correct: number, wrong: number }
 */
UI.updateCounters = function(counters) {
  // Get the counter elements
  var correctEl = document.getElementById('counter-correct');
  var wrongEl = document.getElementById('counter-wrong');

  if (correctEl) {
    // Trigger bounce animation by removing and re-adding the class
    correctEl.classList.remove('animate-counter-pop');
    // Force browser reflow to restart the animation
    void correctEl.offsetWidth;
    correctEl.textContent = counters.correct;
    correctEl.classList.add('animate-counter-pop');
  }

  if (wrongEl) {
    wrongEl.classList.remove('animate-counter-pop');
    void wrongEl.offsetWidth;
    wrongEl.textContent = counters.wrong;
    wrongEl.classList.add('animate-counter-pop');
  }
};

/**
 * UI.updateProgressBar
 * Updates the progress bar fill width based on current question position.
 * @param {number} current - Current question number (1-based)
 * @param {number} total - Total number of questions
 */
UI.updateProgressBar = function(current, total) {
  var fill = document.getElementById('quiz-progress-fill');
  if (!fill) return;

  // Calculate percentage (ensure it doesn't exceed 100%)
  var percentage = Math.min(100, Math.round((current / total) * 100));

  // Set a CSS custom property so the animation can reference it
  fill.style.setProperty('--progress-target', percentage + '%');
  fill.style.width = percentage + '%';
};

/**
 * UI.updateQuestionCounter
 * Updates the "Question X / Y" display in the quiz header.
 * @param {number} current - Current question number (1-based)
 * @param {number} total - Total questions
 */
UI.updateQuestionCounter = function(current, total) {
  var el = document.getElementById('question-counter');
  if (el) {
    el.textContent = 'Question ' + current + ' / ' + total;
  }
};

/**
 * UI.showNextButton
 * Shows or hides the "Next Question / See Results" button.
 * @param {boolean} show - Whether to show the button
 * @param {boolean} isLast - Whether this is the last question
 */
UI.showNextButton = function(show, isLast) {
  var container = document.getElementById('next-btn-container');
  var button = document.getElementById('btn-next');
  if (!container || !button) return;

  if (show) {
    // Change button text based on whether this is the last question
    button.textContent = isLast ? 'See Results \u2192' : 'Next Question \u2192';
    container.style.display = 'flex';   // Show the container
    button.style.display = 'inline-flex'; // Show the button
    button.classList.remove('hidden');
  } else {
    button.style.display = 'none';      // Hide the button
    button.classList.add('hidden');
  }
};

/**
 * UI.renderQuestion
 * Renders a question (text + options) into the DOM.
 * Handles the sliding transition animation for question cards.
 * @param {object} questionData - { id, question, options, category, level, questionNumber, totalQuestions }
 */
UI.renderQuestion = function(questionData) {
  // Get the question card container
  var card = document.getElementById('question-card');
  var optionsContainer = document.getElementById('answer-options');
  if (!card || !optionsContainer) return;

  // Remove the slide-out class to prevent its 'forwards' fill from keeping the card invisible
  card.classList.remove('animate-slide-out-left');

  // Apply slide-in animation for new question
  card.classList.add('animate-slide-in-right');

  // Update question number badge
  var numBadge = document.getElementById('question-number');
  if (numBadge) {
    numBadge.textContent = 'Question ' + questionData.questionNumber;
  }

  // Update category badge with color
  var catBadge = document.getElementById('question-category');
  if (catBadge) {
    catBadge.textContent = questionData.category;
    // Apply the category color as background
    var catColor = UI.getCategoryColor(questionData.category);
    catBadge.style.background = catColor + '22';  // 22 = 13% opacity hex
    catBadge.style.color = catColor;
  }

  // Set the question text
  var questionText = document.getElementById('question-text');
  if (questionText) {
    questionText.textContent = questionData.question;
  }

  // Update question counter in the header
  UI.updateQuestionCounter(questionData.questionNumber, questionData.totalQuestions);

  // Update progress bar
  UI.updateProgressBar(questionData.questionNumber, questionData.totalQuestions);

  // Render the answer options (4 buttons, A-D)
  UI.renderOptions(questionData.options);

  // Hide the next button until an answer is selected
  UI.showNextButton(false, false);

  // Remove animation class after it completes to allow re-animation later
  setTimeout(function() {
    card.classList.remove('animate-slide-in-right');
  }, 500);
};

/**
 * UI.renderOptions
 * Creates and renders the 4 answer option buttons.
 * Each option has a letter badge (A, B, C, D) and the option text.
 * @param {string[]} options - Array of 4 option strings
 */
UI.renderOptions = function(options) {
  var container = document.getElementById('answer-options');
  if (!container) return;

  // Clear any existing options
  container.innerHTML = '';

  // Letter labels for the 4 options
  var letters = ['A', 'B', 'C', 'D'];

  // Create a button for each option
  options.forEach(function(optionText, index) {
    var button = document.createElement('button');
    button.className = 'answer-option';
    button.dataset.index = index;     // Store the index for answer submission

    // Create the letter badge circle
    var letterSpan = document.createElement('span');
    letterSpan.className = 'answer-letter';
    letterSpan.textContent = letters[index];

    // Create the option text element
    var textSpan = document.createElement('span');
    textSpan.className = 'answer-text';
    textSpan.textContent = optionText;

    // Assemble the button
    button.appendChild(letterSpan);
    button.appendChild(textSpan);

    // Add click handler with a closure to capture the index
    button.addEventListener('click', function() {
      UI.handleOptionClick(index, button);
    });

    container.appendChild(button);
  });
};

/**
 * UI.handleOptionClick
 * Handles the click on an answer option.
 * Disables all options, marks the selected one, and triggers answer submission.
 * @param {number} index - The index of the clicked option (0-3)
 * @param {HTMLElement} clickedButton - The button element that was clicked
 */
UI.handleOptionClick = function(index, clickedButton) {
  // Get all option buttons
  var allOptions = document.querySelectorAll('.answer-option');

  // Disable all buttons to prevent double-clicking
  allOptions.forEach(function(btn) {
    btn.classList.add('disabled');
  });

  // Mark the clicked option as selected (neutral style — no green/red)
  clickedButton.classList.add('selected');
  clickedButton.classList.add('animate-shake');

  // Submit the answer to the quiz engine (silent — no result returned)
  var result = QuizEngine.submitAnswer(index);

  // Update the counters (this is the ONLY feedback the user gets)
  var counters = QuizEngine.getCounters();
  UI.updateCounters(counters);

  // Show the "Next" button after a 400ms delay for UX polish
  setTimeout(function() {
    UI.showNextButton(true, !result.hasNext);
  }, 400);
};

/**
 * UI.getCategoryColor
 * Returns the CSS color value for a given category name.
 * Used for badges, dots, and category-themed elements.
 * @param {string} category - The category name
 * @returns {string} CSS color value
 */
UI.getCategoryColor = function(category) {
  // Map each category to a color using the design system tokens
  var colorMap = {
    'Artificial Intelligence': '#6366f1',      /* Indigo */
    'Machine Learning': '#6366f1',             /* Indigo */
    'Software Development': '#6c47ff',         /* Primary purple */
    'Web Development': '#6c47ff',              /* Primary purple */
    'Databases': '#14b8a6',                    /* Teal */
    'Networking': '#14b8a6',                   /* Teal */
    'Operating Systems': '#06b6d4',            /* Cyan */
    'Data Structures': '#06b6d4',              /* Cyan */
    'Algorithms': '#06b6d4',                   /* Cyan */
    'Computer Architecture': '#f97316',        /* Orange */
    'Cybersecurity': '#ef4444',                /* Red */
    'Cloud Computing': '#6366f1',              /* Indigo */
    'DevOps': '#f97316',                       /* Orange */
    'Mobile Development': '#22c55e',           /* Green */
    'Programming Languages': '#6c47ff',        /* Primary purple */
    'Software Engineering': '#6c47ff',         /* Primary purple */
    'Computer Science Theory': '#ec4899',      /* Pink */
    'Linux & Command Line': '#f97316',         /* Orange */
    'Version Control': '#fbbf24',              /* Yellow */
    'API Design': '#14b8a6'                    /* Teal */
  };

  return colorMap[category] || '#6c47ff';     /* Default to primary purple */
};

/**
 * UI.motivationalMessage
 * Returns a fun, encouraging message based on score percentage.
 * @param {number} percentage - Score percentage (0-100)
 * @param {string} level - The difficulty level
 * @returns {string} Encouraging message text
 */
UI.getMotivationalMessage = function(percentage, level) {
  // Level-based prefixes for a personal touch
  var levelPrefixes = {
    'basic': 'Your foundation is solid! ',
    'intermediate': 'You\'re leveling up! ',
    'advanced': 'You\'re pushing boundaries! '
  };

  var prefix = levelPrefixes[level] || '';

  // Generate message based on score range
  if (percentage >= 90) {
    return prefix + 'Absolutely crushing it! You\'re a CS superstar! \uD83C\uDFC6';
  } else if (percentage >= 70) {
    return prefix + 'Great work! You really know your stuff. Keep that momentum going! \uD83D\uDE80';
  } else if (percentage >= 50) {
    return prefix + 'Good effort! Every question is a chance to learn. You\'re making progress! \uD83D\uDCAA';
  } else {
    return prefix + 'Every expert was once a beginner. Keep studying — you got this! \uD83E\uDDE0';
  }
};

/**
 * UI.updateHomeStats
 * Loads lifetime stats from storage and updates the hero stats display.
 * Shows zeros on first visit or if no data exists yet.
 */
UI.updateHomeStats = function() {
  var stats = Storage.loadStats();

  // Update total questions answered
  var totalEl = document.getElementById('stat-total');
  if (totalEl) {
    totalEl.textContent = stats.total.correct + stats.total.wrong;
  }

  // Update overall accuracy percentage
  var accuracyEl = document.getElementById('stat-accuracy');
  if (accuracyEl) {
    var total = stats.total.correct + stats.total.wrong;
    var accuracy = total > 0 ? Math.round((stats.total.correct / total) * 100) : 0;
    accuracyEl.textContent = accuracy + '%';
  }

  // Update level-specific stats if those elements exist
  var basicEl = document.getElementById('stat-basic');
  if (basicEl) {
    basicEl.textContent = stats.basic.correct + stats.basic.wrong;
  }
};
