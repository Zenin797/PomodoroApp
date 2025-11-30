# Design Document

## Overview

The Pomodoro Timer is a single-page web application built with vanilla JavaScript, HTML, and CSS. The architecture follows a modular approach with clear separation between timer logic, UI rendering, task management, and browser API interactions. The application state is managed through a central state object, and all UI updates are triggered by state changes to ensure consistency.

The application consists of three main layers:
1. **State Management Layer**: Manages application state and coordinates updates
2. **Business Logic Layer**: Handles timer countdown, mode switching, and task operations
3. **Presentation Layer**: Renders UI and handles user interactions

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser APIs                         │
│  (localStorage, Notifications API, document.title)       │
└─────────────────────────────────────────────────────────┘
                          ▲
                          │
┌─────────────────────────────────────────────────────────┐
│                   Application State                      │
│  { mode, timeRemaining, isRunning, tasks, sessions }    │
└─────────────────────────────────────────────────────────┘
                          ▲
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
┌───────▼────────┐ ┌──────▼──────┐ ┌───────▼────────┐
│  Timer Module  │ │ Task Module │ │  UI Module     │
│                │ │             │ │                │
│ - start()      │ │ - add()     │ │ - render()     │
│ - pause()      │ │ - remove()  │ │ - update()     │
│ - reset()      │ │ - clear()   │ │ - bindEvents() │
│ - tick()       │ │ - persist() │ │                │
└────────────────┘ └─────────────┘ └────────────────┘
```

### File Structure

```
pomodoro-timer/
├── index.html          # Main HTML structure
├── styles.css          # All styling and themes
├── app.js              # Main application entry point
└── README.md           # Documentation
```

## Components and Interfaces

### 1. Application State

The central state object that holds all application data:

```javascript
const state = {
  mode: 'pomodoro',           // 'pomodoro' | 'shortBreak' | 'longBreak'
  timeRemaining: 1500,        // seconds
  isRunning: false,
  isPaused: false,
  sessions: 0,
  tasks: [],
  intervalId: null
};
```

### 2. Timer Module

Manages countdown logic and timer state transitions.

**Interface:**
```javascript
Timer = {
  start(): void
  pause(): void
  reset(): void
  tick(): void
  setMode(mode: string): void
  getTimeRemaining(): number
  isRunning(): boolean
}
```

**Responsibilities:**
- Countdown logic using setInterval
- Mode switching and duration calculation
- Timer state management (running, paused, stopped)
- Triggering completion events

### 3. Task Module

Handles task CRUD operations and localStorage persistence.

**Interface:**
```javascript
TaskManager = {
  addTask(description: string): void
  removeTask(id: string): void
  clearAllTasks(): void
  getTasks(): Task[]
  loadTasks(): void
  saveTasks(): void
}

Task = {
  id: string
  description: string
  createdAt: number
}
```

**Responsibilities:**
- Task creation and validation
- localStorage serialization/deserialization
- Task list management

### 4. UI Module

Renders the interface and handles user interactions.

**Interface:**
```javascript
UI = {
  render(): void
  updateTimer(timeString: string): void
  updateTabTitle(timeString: string): void
  updateModeButtons(activeMode: string): void
  updateBackground(mode: string): void
  renderTasks(tasks: Task[]): void
  bindEvents(): void
}
```

**Responsibilities:**
- DOM manipulation and rendering
- Event listener binding
- Visual transitions and animations
- Accessibility attributes

### 5. Notification Module

Manages browser notification permissions and display.

**Interface:**
```javascript
NotificationManager = {
  requestPermission(): Promise<void>
  showNotification(title: string, body: string): void
  isSupported(): boolean
}
```

**Responsibilities:**
- Permission request handling
- Notification display
- Fallback for unsupported browsers

## Data Models

### Timer Mode Configuration

```javascript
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
```

### Task Model

```javascript
{
  id: string,              // UUID or timestamp-based
  description: string,     // User-provided task text
  createdAt: number       // Unix timestamp
}
```

### LocalStorage Schema

```javascript
// Key: 'pomodoroTasks'
// Value: JSON string of Task[]
[
  { id: '1234', description: 'Complete project', createdAt: 1234567890 },
  { id: '5678', description: 'Review code', createdAt: 1234567891 }
]
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Mode selection sets correct duration
*For any* timer mode (Pomodoro, Short Break, Long Break), when that mode is selected, the timer should be set to the configured duration for that mode (25, 5, or 15 minutes respectively).
**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: Mode switching resets timer
*For any* two different timer modes, when switching from one mode to another, the timer should reset to the new mode's full duration regardless of the previous timer state.
**Validates: Requirements 1.4**

### Property 3: Mode determines background color
*For any* timer mode, the background color should match the configured color for that mode (red for Pomodoro, teal/blue for breaks).
**Validates: Requirements 1.5, 10.1, 10.2, 10.3**

### Property 4: Starting timer initiates countdown
*For any* timer state with time remaining, when the timer is started, the time should decrease after waiting one second.
**Validates: Requirements 2.1**

### Property 5: Pausing preserves time
*For any* running timer, when paused, the displayed time should remain constant and not continue counting down.
**Validates: Requirements 2.2**

### Property 6: Reset restores full duration
*For any* timer mode and any current time value, when reset is triggered, the timer should be restored to the full duration of the current mode.
**Validates: Requirements 2.3**

### Property 7: Timer stops at zero
*For any* timer countdown, when the timer reaches zero, it should stop automatically and not display negative values.
**Validates: Requirements 2.4, 11.2**

### Property 8: Pause-resume round trip
*For any* timer state, pausing and then immediately resuming should preserve the exact time value that was displayed when paused.
**Validates: Requirements 2.5**

### Property 9: Time display format
*For any* time value in seconds, the displayed format should match the MM:SS pattern with proper zero-padding.
**Validates: Requirements 3.1**

### Property 10: Tab title reflects timer state
*For any* running timer state, the browser tab title should contain the remaining time in MM:SS format.
**Validates: Requirements 4.1**

### Property 11: Pomodoro completion increments counter
*For any* Pomodoro mode timer, when it reaches zero, the session counter should increase by exactly one.
**Validates: Requirements 6.1**

### Property 12: Break completion preserves counter
*For any* Short Break or Long Break timer, when it reaches zero, the session counter should remain unchanged.
**Validates: Requirements 6.2**

### Property 13: Session counter is displayed
*For any* session counter value, that value should be visible in the rendered UI.
**Validates: Requirements 6.4**

### Property 14: Adding valid task grows list
*For any* non-empty, non-whitespace task description, adding it to the task list should increase the list length by exactly one.
**Validates: Requirements 7.1**

### Property 15: Empty tasks are rejected
*For any* string composed entirely of whitespace characters (including empty string), attempting to add it as a task should be rejected and the task list should remain unchanged.
**Validates: Requirements 7.2**

### Property 16: Adding task clears input
*For any* valid task, after adding it, the input field should be empty.
**Validates: Requirements 7.3**

### Property 17: All tasks are displayed
*For any* task list, all tasks in the list should appear in the rendered UI.
**Validates: Requirements 7.4**

### Property 18: Task persistence round trip
*For any* task, if it is added to the task list, then retrieving from localStorage and parsing should return a task list containing that task with the same description.
**Validates: Requirements 8.1, 8.3**

### Property 19: Task removal updates storage
*For any* task in the task list, after removing it, localStorage should not contain that task.
**Validates: Requirements 8.2**

### Property 20: Clear all empties list
*For any* task list (empty or non-empty), after clearing all tasks, the task list length should be zero.
**Validates: Requirements 9.1**

### Property 21: Clear all updates storage
*For any* task list, after clearing all tasks, localStorage should contain an empty array.
**Validates: Requirements 9.2**

### Property 22: Timer accuracy
*For any* running timer, after waiting N seconds, the displayed time should have decreased by N seconds (within reasonable tolerance for JavaScript timing).
**Validates: Requirements 11.1**

## Error Handling

### Timer Edge Cases

1. **Zero State**: When timer reaches 0:00, prevent negative values and stop countdown
2. **Rapid Mode Switching**: Debounce or handle rapid mode changes to prevent state inconsistency
3. **Multiple Start Clicks**: Prevent multiple intervals from running simultaneously
4. **Page Visibility**: Consider pausing or handling timer when page is not visible

### Task Management Edge Cases

1. **Empty Input**: Validate and reject empty or whitespace-only task descriptions
2. **localStorage Quota**: Handle localStorage quota exceeded errors gracefully
3. **Corrupted Data**: Validate and handle corrupted localStorage data with fallback to empty array
4. **Special Characters**: Properly escape and display special characters in task descriptions

### Browser API Edge Cases

1. **Notification Permission Denied**: Continue functioning without notifications
2. **Notification API Unsupported**: Detect and provide fallback behavior
3. **localStorage Unavailable**: Handle private browsing or disabled localStorage
4. **Tab Title Length**: Truncate or format tab title if it becomes too long

### Error Recovery Strategy

- Use try-catch blocks around localStorage operations
- Validate data structure before parsing from localStorage
- Provide sensible defaults when data is missing or invalid
- Log errors to console for debugging without breaking user experience
- Gracefully degrade features when browser APIs are unavailable

## Testing Strategy

### Unit Testing

The application will use **Vitest** as the testing framework for unit tests. Unit tests will cover:

1. **Time Formatting Functions**
   - Test conversion of seconds to MM:SS format
   - Test edge cases: 0 seconds, 59 seconds, 3600 seconds
   - Test zero-padding behavior

2. **Task Validation**
   - Test empty string rejection
   - Test whitespace-only string rejection
   - Test valid task acceptance

3. **localStorage Serialization**
   - Test JSON serialization/deserialization
   - Test handling of corrupted data
   - Test empty array initialization

4. **Mode Configuration**
   - Test mode duration lookups
   - Test mode color mappings
   - Test session increment flags

### Property-Based Testing

The application will use **fast-check** as the property-based testing library for JavaScript. Property-based tests will verify the correctness properties defined above.

**Configuration Requirements:**
- Each property-based test MUST run a minimum of 100 iterations
- Each property-based test MUST be tagged with a comment referencing the correctness property
- Tag format: `// Feature: pomodoro-timer, Property {number}: {property_text}`
- Each correctness property MUST be implemented by a SINGLE property-based test

**Property Test Coverage:**
- Timer state transitions (start, pause, reset)
- Mode switching behavior
- Task CRUD operations
- localStorage persistence
- Session counter logic
- Time display formatting
- UI state consistency

### Integration Testing

While not required for the initial implementation, integration tests could verify:
- Complete user workflows (start timer → complete → notification)
- Task management workflows (add → persist → reload → display)
- Mode switching workflows (switch → reset → update UI)

### Testing Approach

1. **Implementation-First Development**: Implement features before writing tests
2. **Dual Testing**: Use both unit tests for specific cases and property tests for general correctness
3. **Fast Feedback**: Run tests frequently during development
4. **Edge Case Coverage**: Ensure edge cases identified in error handling are tested

## Visual Design Specifications

### Color Palette

```css
/* Pomodoro Mode */
--pomodoro-bg: #ba4949;
--pomodoro-bg-dark: #a03939;

/* Short Break Mode */
--short-break-bg: #38858a;
--short-break-bg-dark: #2a6a6e;

/* Long Break Mode */
--long-break-bg: #397097;
--long-break-bg-dark: #2d5a7a;

/* UI Elements */
--text-primary: #ffffff;
--text-secondary: rgba(255, 255, 255, 0.8);
--button-bg: rgba(255, 255, 255, 0.2);
--button-hover: rgba(255, 255, 255, 0.3);
--input-bg: rgba(255, 255, 255, 0.1);
```

### Typography

- **Timer Display**: 120px, bold, monospace font
- **Mode Buttons**: 16px, medium weight
- **Task Text**: 18px, regular weight
- **Session Counter**: 14px, regular weight

### Layout Structure

```
┌─────────────────────────────────────────┐
│              Mode Buttons                │
│     [Pomodoro] [Short] [Long]           │
├─────────────────────────────────────────┤
│                                          │
│              25:00                       │
│           (Timer Display)                │
│                                          │
│              [START]                     │
│                                          │
│         #1 ← Session Counter             │
├─────────────────────────────────────────┤
│              Tasks                       │
│  ┌────────────────────────────────┐    │
│  │ [Add Task Input]          [+]  │    │
│  └────────────────────────────────┘    │
│                                          │
│  □ Task 1                                │
│  □ Task 2                                │
│                                          │
│  [Clear All]                             │
└─────────────────────────────────────────┘
```

### Responsive Behavior

- Center all content vertically and horizontally
- Maximum width: 480px for main container
- Minimum padding: 20px on all sides
- Stack elements vertically with consistent spacing
- Scale timer font size down on smaller screens (min 80px)

### Transitions

- Background color transition: 0.5s ease
- Button hover transition: 0.2s ease
- Mode button active state: immediate (no transition)

## Implementation Notes

### Timer Implementation

Use `setInterval` with 1000ms interval for countdown. Store interval ID in state to allow clearing when pausing or resetting.

```javascript
function tick() {
  if (state.timeRemaining > 0) {
    state.timeRemaining--;
    updateUI();
  } else {
    handleTimerComplete();
  }
}
```

### localStorage Key

Use a single key `'pomodoroTasks'` to store the task array as a JSON string.

### Notification Timing

Request notification permission on first user interaction (not on page load) to avoid immediate permission prompts.

### Accessibility Considerations

- Use semantic HTML elements (`<button>`, `<input>`, `<ul>`, `<li>`)
- Add ARIA labels for screen readers
- Ensure keyboard navigation works for all interactive elements
- Maintain sufficient color contrast (white text on colored backgrounds)
- Add focus indicators for keyboard users

### Browser Compatibility

Target modern browsers (Chrome, Firefox, Safari, Edge) with ES6+ support. No IE11 support required.

### Performance Considerations

- Minimize DOM updates by batching changes
- Use event delegation for task list interactions
- Debounce rapid user interactions if needed
- Keep state updates synchronous and predictable
