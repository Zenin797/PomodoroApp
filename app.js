// Pomodoro Timer Application
// Main application entry point

// ============================================================================
// MODE CONFIGURATION
// ============================================================================

/**
 * Configuration object for timer modes
 * Defines duration, visual styling, and session tracking behavior for each mode
 */
const MODE_CONFIG = {
  pomodoro: {
    duration: 1500,      // 25 minutes in seconds
    label: 'Pomodoro',
    backgroundColor: '#ba4949',
    incrementsSession: true
  },
  shortBreak: {
    duration: 300,       // 5 minutes in seconds
    label: 'Short Break',
    backgroundColor: '#38858a',
    incrementsSession: false
  },
  longBreak: {
    duration: 900,       // 15 minutes in seconds
    label: 'Long Break',
    backgroundColor: '#397097',
    incrementsSession: false
  }
};

// ============================================================================
// APPLICATION STATE
// ============================================================================

/**
 * Central state object that holds all application data
 * This is the single source of truth for the application
 */
const state = {
  mode: 'pomodoro',           // Current timer mode: 'pomodoro' | 'shortBreak' | 'longBreak'
  timeRemaining: 1500,        // Time remaining in seconds
  isRunning: false,           // Whether the timer is currently counting down
  isPaused: false,            // Whether the timer is paused
  sessions: 0,                // Number of completed Pomodoro sessions
  tasks: [],                  // Array of task objects
  intervalId: null            // ID of the setInterval for cleanup
};

// ============================================================================
// STATE INITIALIZATION
// ============================================================================

/**
 * Initializes the application state
 * Sets up the default mode and loads any persisted data
 */
function initializeState() {
  // Set initial mode to Pomodoro
  state.mode = 'pomodoro';
  state.timeRemaining = MODE_CONFIG.pomodoro.duration;
  state.isRunning = false;
  state.isPaused = false;
  state.sessions = 0;
  state.tasks = [];
  state.intervalId = null;
  
  console.log('State initialized:', state);
}

// Initialize state when the script loads
initializeState();

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Formats seconds into MM:SS format with zero-padding
 * @param {number} seconds - The number of seconds to format
 * @returns {string} Time formatted as MM:SS
 */
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  // Zero-pad both minutes and seconds to ensure MM:SS format
  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(remainingSeconds).padStart(2, '0');
  
  return `${paddedMinutes}:${paddedSeconds}`;
}

// ============================================================================
// MODE SWITCHING
// ============================================================================

/**
 * Sets the timer mode and resets the timer to the new mode's duration
 * @param {string} mode - The mode to switch to ('pomodoro' | 'shortBreak' | 'longBreak')
 */
function setMode(mode) {
  // Validate mode
  if (!MODE_CONFIG[mode]) {
    console.error(`Invalid mode: ${mode}`);
    return;
  }
  
  // Stop the timer if it's running
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  
  // Update state
  state.mode = mode;
  state.timeRemaining = MODE_CONFIG[mode].duration;
  state.isRunning = false;
  state.isPaused = false;
  
  // Update UI
  updateModeUI();
  updateTimerDisplay();
  updateBackgroundColor();
}

/**
 * Updates the mode button styling to reflect the active mode
 */
function updateModeUI() {
  const modeButtons = document.querySelectorAll('.mode-btn');
  modeButtons.forEach(button => {
    const buttonMode = button.getAttribute('data-mode');
    if (buttonMode === state.mode) {
      button.classList.add('active');
    } else {
      button.classList.remove('active');
    }
  });
}

/**
 * Updates the background color based on the current mode
 */
function updateBackgroundColor() {
  const backgroundColor = MODE_CONFIG[state.mode].backgroundColor;
  document.body.style.backgroundColor = backgroundColor;
  
  // Update CSS custom property for other elements
  document.documentElement.style.setProperty('--current-bg', backgroundColor);
}

/**
 * Updates the timer display with the current time
 */
function updateTimerDisplay() {
  const timerDisplay = document.getElementById('timerDisplay');
  if (timerDisplay) {
    timerDisplay.textContent = formatTime(state.timeRemaining);
  }
}

// ============================================================================
// TIMER CONTROL FUNCTIONS
// ============================================================================

/**
 * Starts the timer countdown
 */
function start() {
  // Prevent multiple intervals from running
  if (state.intervalId) {
    return;
  }
  
  state.isRunning = true;
  state.isPaused = false;
  
  // Start the countdown interval
  state.intervalId = setInterval(() => {
    tick();
  }, 1000);
  
  updateTimerDisplay();
}

/**
 * Pauses the timer and preserves the current time
 */
function pause() {
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  
  state.isRunning = false;
  state.isPaused = true;
  
  updateTimerDisplay();
}

/**
 * Resets the timer to the full duration of the current mode
 */
function reset() {
  // Stop the timer if running
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  
  // Reset to full duration
  state.timeRemaining = MODE_CONFIG[state.mode].duration;
  state.isRunning = false;
  state.isPaused = false;
  
  updateTimerDisplay();
}

/**
 * Handles each tick of the timer (called every second)
 */
function tick() {
  if (state.timeRemaining > 0) {
    state.timeRemaining--;
    updateTimerDisplay();
    updateTabTitle();
  } else {
    // Timer completed
    handleTimerComplete();
  }
}

/**
 * Handles timer completion
 */
function handleTimerComplete() {
  // Stop the timer
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  
  state.isRunning = false;
  state.isPaused = false;
  state.timeRemaining = 0;
  
  // Increment session counter if Pomodoro mode completed
  if (MODE_CONFIG[state.mode].incrementsSession) {
    state.sessions++;
    updateSessionDisplay();
  }
  
  updateTimerDisplay();
  updateTabTitle();
  showNotification();
}

/**
 * Updates the session counter display
 */
function updateSessionDisplay() {
  const sessionCount = document.getElementById('sessionCount');
  if (sessionCount) {
    sessionCount.textContent = state.sessions;
  }
}

/**
 * Updates the browser tab title with timer state
 */
function updateTabTitle() {
  if (state.timeRemaining === 0) {
    document.title = `Time's up! - Pomodoro Timer`;
  } else if (state.isRunning) {
    document.title = `${formatTime(state.timeRemaining)} - ${MODE_CONFIG[state.mode].label}`;
  } else if (state.isPaused) {
    document.title = `(Paused) ${formatTime(state.timeRemaining)} - Pomodoro Timer`;
  } else {
    document.title = 'Pomodoro Timer';
  }
}

/**
 * Shows a browser notification when timer completes
 */
function showNotification() {
  if ('Notification' in window && Notification.permission === 'granted') {
    const modeLabel = MODE_CONFIG[state.mode].label;
    new Notification('Pomodoro Timer', {
      body: `${modeLabel} completed!`,
      icon: '/favicon.ico'
    });
  }
}

/**
 * Requests notification permission from the user
 */
function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

// ============================================================================
// TASK MANAGEMENT
// ============================================================================

/**
 * Validates a task description
 * @param {string} description - The task description to validate
 * @returns {boolean} True if valid, false otherwise
 */
function isValidTask(description) {
  return description && description.trim().length > 0;
}

/**
 * Generates a unique ID for a task
 * @returns {string} Unique task ID
 */
function generateTaskId() {
  return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Adds a new task to the task list
 * @param {string} description - The task description
 * @returns {boolean} True if task was added, false otherwise
 */
function addTask(description) {
  if (!isValidTask(description)) {
    return false;
  }
  
  const task = {
    id: generateTaskId(),
    description: description.trim(),
    createdAt: Date.now()
  };
  
  state.tasks.push(task);
  saveTasks();
  renderTasks();
  
  return true;
}

/**
 * Removes a task from the task list
 * @param {string} taskId - The ID of the task to remove
 */
function removeTask(taskId) {
  state.tasks = state.tasks.filter(task => task.id !== taskId);
  saveTasks();
  renderTasks();
}

/**
 * Clears all tasks from the task list
 */
function clearAllTasks() {
  state.tasks = [];
  saveTasks();
  renderTasks();
}

/**
 * Saves tasks to localStorage
 */
function saveTasks() {
  try {
    localStorage.setItem('pomodoroTasks', JSON.stringify(state.tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
}

/**
 * Loads tasks from localStorage
 */
function loadTasks() {
  try {
    const tasksJson = localStorage.getItem('pomodoroTasks');
    if (tasksJson) {
      state.tasks = JSON.parse(tasksJson);
    } else {
      state.tasks = [];
    }
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    state.tasks = [];
  }
}

/**
 * Renders the task list in the UI
 */
function renderTasks() {
  const taskList = document.getElementById('taskList');
  if (!taskList) return;
  
  // Clear existing tasks
  taskList.innerHTML = '';
  
  // Show empty state if no tasks
  if (state.tasks.length === 0) {
    taskList.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
    return;
  }
  
  // Render each task
  state.tasks.forEach(task => {
    const taskItem = document.createElement('li');
    taskItem.className = 'task-item';
    taskItem.innerHTML = `
      <input type="checkbox" class="task-checkbox" aria-label="Mark task as complete">
      <span class="task-text">${escapeHtml(task.description)}</span>
      <button class="task-delete-btn" data-task-id="${task.id}" aria-label="Delete task">×</button>
    `;
    taskList.appendChild(taskItem);
  });
  
  // Bind delete button events
  const deleteButtons = taskList.querySelectorAll('.task-delete-btn');
  deleteButtons.forEach(button => {
    button.addEventListener('click', () => {
      const taskId = button.getAttribute('data-task-id');
      removeTask(taskId);
    });
  });
}

/**
 * Escapes HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============================================================================
// EVENT LISTENERS AND INITIALIZATION
// ============================================================================

/**
 * Binds event listeners to UI elements
 */
function bindEvents() {
  // Mode buttons
  const modeButtons = document.querySelectorAll('.mode-btn');
  modeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const mode = button.getAttribute('data-mode');
      setMode(mode);
    });
  });
  
  // Timer control buttons
  const startBtn = document.getElementById('startBtn');
  const resetBtn = document.getElementById('resetBtn');
  
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      // Request notification permission on first interaction
      requestNotificationPermission();
      
      if (state.isRunning) {
        pause();
        startBtn.textContent = 'START';
      } else {
        start();
        startBtn.textContent = 'PAUSE';
      }
    });
  }
  
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      reset();
      if (startBtn) {
        startBtn.textContent = 'START';
      }
    });
  }
  
  // Task form
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  
  if (taskForm && taskInput) {
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const description = taskInput.value;
      if (addTask(description)) {
        taskInput.value = '';
        taskInput.focus();
      }
    });
  }
  
  // Clear all tasks button
  const clearAllBtn = document.getElementById('clearAllBtn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      if (state.tasks.length > 0) {
        if (confirm('Are you sure you want to clear all tasks?')) {
          clearAllTasks();
        }
      }
    });
  }
}

/**
 * Initializes the application when DOM is ready
 */
function initializeApp() {
  initializeState();
  loadTasks();
  updateTimerDisplay();
  updateModeUI();
  updateBackgroundColor();
  updateSessionDisplay();
  renderTasks();
  bindEvents();
  
  console.log('Pomodoro Timer initialized');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// ============================================================================
// EXPORTS (for testing)
// ============================================================================

// Check if we're in a module environment (for testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    formatTime,
    MODE_CONFIG,
    state,
    initializeState,
    setMode,
    start,
    pause,
    reset,
    tick,
    addTask,
    removeTask,
    clearAllTasks,
    isValidTask
  };
}
