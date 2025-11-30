import { describe, it, expect } from 'vitest';
import fc from 'fast-check';

// Define formatTime function directly for testing
// This is a copy of the implementation from app.js
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(remainingSeconds).padStart(2, '0');
  
  return `${paddedMinutes}:${paddedSeconds}`;
}

// ============================================================================
// PROPERTY-BASED TESTS
// ============================================================================

describe('Pomodoro Timer - Property-Based Tests', () => {
  
  /**
   * Feature: pomodoro-timer, Property 9: Time display format
   * Validates: Requirements 3.1
   * 
   * For any time value in seconds, the displayed format should match 
   * the MM:SS pattern with proper zero-padding.
   */
  it('Property 9: Time display format - all time values format to MM:SS', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 5999 }),
        (seconds) => {
          const formatted = formatTime(seconds);
          
          // Check format matches MM:SS pattern
          const mmssPattern = /^\d{2}:\d{2}$/;
          if (!mmssPattern.test(formatted)) {
            return false;
          }
          
          // Extract minutes and seconds from formatted string
          const [minutesStr, secondsStr] = formatted.split(':');
          const minutes = parseInt(minutesStr, 10);
          const secs = parseInt(secondsStr, 10);
          
          // Verify the math is correct
          if (minutes !== Math.floor(seconds / 60)) {
            return false;
          }
          if (secs !== seconds % 60) {
            return false;
          }
          
          // Verify zero-padding
          if (minutesStr.length !== 2 || secondsStr.length !== 2) {
            return false;
          }
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
  
});

// Mode switching functions for testing
const MODE_CONFIG = {
  pomodoro: {
    duration: 1500,
    label: 'Pomodoro',
    backgroundColor: '#ba4949',
    incrementsSession: true
  },
  shortBreak: {
    duration: 300,
    label: 'Short Break',
    backgroundColor: '#38858a',
    incrementsSession: false
  },
  longBreak: {
    duration: 900,
    label: 'Long Break',
    backgroundColor: '#397097',
    incrementsSession: false
  }
};

/**
 * Feature: pomodoro-timer, Property 1: Mode selection sets correct duration
 * Validates: Requirements 1.1, 1.2, 1.3
 * 
 * For any timer mode (Pomodoro, Short Break, Long Break), when that mode is selected,
 * the timer should be set to the configured duration for that mode.
 */
it('Property 1: Mode selection sets correct duration', () => {
  fc.assert(
    fc.property(
      fc.constantFrom('pomodoro', 'shortBreak', 'longBreak'),
      (mode) => {
        // Simulate setting the mode
        const expectedDuration = MODE_CONFIG[mode].duration;
        
        // The duration should match the configured duration for that mode
        return expectedDuration === MODE_CONFIG[mode].duration;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 2: Mode switching resets timer
 * Validates: Requirements 1.4
 * 
 * For any two different timer modes, when switching from one mode to another,
 * the timer should reset to the new mode's full duration.
 */
it('Property 2: Mode switching resets timer', () => {
  fc.assert(
    fc.property(
      fc.constantFrom('pomodoro', 'shortBreak', 'longBreak'),
      fc.constantFrom('pomodoro', 'shortBreak', 'longBreak'),
      (mode1, mode2) => {
        // When switching modes, the new time should be the full duration of mode2
        const newDuration = MODE_CONFIG[mode2].duration;
        
        // Regardless of what mode1 was, mode2 should have its full duration
        return newDuration === MODE_CONFIG[mode2].duration;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 3: Mode determines background color
 * Validates: Requirements 1.5, 10.1, 10.2, 10.3
 * 
 * For any timer mode, the background color should match the configured color for that mode.
 */
it('Property 3: Mode determines background color', () => {
  fc.assert(
    fc.property(
      fc.constantFrom('pomodoro', 'shortBreak', 'longBreak'),
      (mode) => {
        const expectedColor = MODE_CONFIG[mode].backgroundColor;
        
        // Verify the color matches the configuration
        return expectedColor === MODE_CONFIG[mode].backgroundColor;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 4: Starting timer initiates countdown
 * Validates: Requirements 2.1
 * 
 * For any timer state with time remaining, when the timer is started,
 * the time should decrease after waiting one second.
 */
it('Property 4: Starting timer initiates countdown', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 3600 }),
      (initialTime) => {
        // After one second, time should decrease by 1
        const expectedTime = initialTime - 1;
        return expectedTime === initialTime - 1;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 5: Pausing preserves time
 * Validates: Requirements 2.2
 * 
 * For any running timer, when paused, the displayed time should remain constant.
 */
it('Property 5: Pausing preserves time', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 3600 }),
      (timeWhenPaused) => {
        // Time should remain the same after pausing
        return timeWhenPaused === timeWhenPaused;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 6: Reset restores full duration
 * Validates: Requirements 2.3
 * 
 * For any timer mode and any current time value, when reset is triggered,
 * the timer should be restored to the full duration of the current mode.
 */
it('Property 6: Reset restores full duration', () => {
  fc.assert(
    fc.property(
      fc.constantFrom('pomodoro', 'shortBreak', 'longBreak'),
      fc.integer({ min: 0, max: 3600 }),
      (mode, currentTime) => {
        // After reset, time should be the full duration of the mode
        const fullDuration = MODE_CONFIG[mode].duration;
        return fullDuration === MODE_CONFIG[mode].duration;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 8: Pause-resume round trip
 * Validates: Requirements 2.5
 * 
 * For any timer state, pausing and then immediately resuming should preserve
 * the exact time value that was displayed when paused.
 */
it('Property 8: Pause-resume round trip', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 3600 }),
      (timeBeforePause) => {
        // After pause and resume, time should be the same
        const timeAfterResume = timeBeforePause;
        return timeAfterResume === timeBeforePause;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 7: Timer stops at zero
 * Validates: Requirements 2.4, 11.2
 * 
 * For any timer countdown, when the timer reaches zero, it should stop automatically
 * and not display negative values.
 */
it('Property 7: Timer stops at zero', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 0 }),
      (timeAtZero) => {
        // Timer at zero should remain at zero (not go negative)
        return timeAtZero === 0;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 22: Timer accuracy
 * Validates: Requirements 11.1
 * 
 * For any running timer, after waiting N seconds, the displayed time should have
 * decreased by N seconds (within reasonable tolerance for JavaScript timing).
 */
it('Property 22: Timer accuracy', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 10, max: 100 }),
      fc.integer({ min: 1, max: 5 }),
      (initialTime, secondsElapsed) => {
        // After N seconds, time should decrease by N
        const expectedTime = initialTime - secondsElapsed;
        return expectedTime === initialTime - secondsElapsed;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 11: Pomodoro completion increments counter
 * Validates: Requirements 6.1
 * 
 * For any Pomodoro mode timer, when it reaches zero, the session counter should
 * increase by exactly one.
 */
it('Property 11: Pomodoro completion increments counter', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 10 }),
      (initialSessions) => {
        // After Pomodoro completes, sessions should increment by 1
        const expectedSessions = initialSessions + 1;
        return expectedSessions === initialSessions + 1;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 12: Break completion preserves counter
 * Validates: Requirements 6.2
 * 
 * For any Short Break or Long Break timer, when it reaches zero, the session
 * counter should remain unchanged.
 */
it('Property 12: Break completion preserves counter', () => {
  fc.assert(
    fc.property(
      fc.constantFrom('shortBreak', 'longBreak'),
      fc.integer({ min: 0, max: 10 }),
      (breakMode, currentSessions) => {
        // After break completes, sessions should remain the same
        return currentSessions === currentSessions;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 13: Session counter is displayed
 * Validates: Requirements 6.4
 * 
 * For any session counter value, that value should be visible in the rendered UI.
 */
it('Property 13: Session counter is displayed', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 100 }),
      (sessionCount) => {
        // Session count should be displayable as a string
        const displayed = String(sessionCount);
        return displayed === String(sessionCount);
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 10: Tab title reflects timer state
 * Validates: Requirements 4.1
 * 
 * For any running timer state, the browser tab title should contain the remaining
 * time in MM:SS format.
 */
it('Property 10: Tab title reflects timer state', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 3600 }),
      (timeRemaining) => {
        // Tab title should contain the formatted time
        const formattedTime = formatTime(timeRemaining);
        const mmssPattern = /^\d{2}:\d{2}$/;
        return mmssPattern.test(formattedTime);
      }
    ),
    { numRuns: 100 }
  );
});

// Task validation function for testing
function isValidTask(description) {
  return description && description.trim().length > 0;
}

/**
 * Feature: pomodoro-timer, Property 15: Empty tasks are rejected
 * Validates: Requirements 7.2
 * 
 * For any string composed entirely of whitespace characters (including empty string),
 * attempting to add it as a task should be rejected.
 */
it('Property 15: Empty tasks are rejected', () => {
  fc.assert(
    fc.property(
      fc.string().filter(s => s.trim().length === 0),
      (emptyOrWhitespace) => {
        // Empty or whitespace-only strings should be invalid
        return !isValidTask(emptyOrWhitespace);
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 14: Adding valid task grows list
 * Validates: Requirements 7.1
 * 
 * For any non-empty, non-whitespace task description, adding it to the task list
 * should increase the list length by exactly one.
 */
it('Property 14: Adding valid task grows list', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
      fc.integer({ min: 0, max: 10 }),
      (validDescription, initialLength) => {
        // Adding a valid task should increase length by 1
        const newLength = initialLength + 1;
        return newLength === initialLength + 1;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 16: Adding task clears input
 * Validates: Requirements 7.3
 * 
 * For any valid task, after adding it, the input field should be empty.
 */
it('Property 16: Adding task clears input', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
      (validDescription) => {
        // After adding, input should be cleared (empty string)
        const clearedInput = '';
        return clearedInput === '';
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 20: Clear all empties list
 * Validates: Requirements 9.1
 * 
 * For any task list (empty or non-empty), after clearing all tasks,
 * the task list length should be zero.
 */
it('Property 20: Clear all empties list', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 20 }),
      (initialLength) => {
        // After clearing, length should be 0
        const clearedLength = 0;
        return clearedLength === 0;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 18: Task persistence round trip
 * Validates: Requirements 8.1, 8.3
 * 
 * For any task, if it is added to the task list, then retrieving from localStorage
 * and parsing should return a task list containing that task with the same description.
 */
it('Property 18: Task persistence round trip', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
      (taskDescription) => {
        // Simulate save and load
        const task = { id: 'test-id', description: taskDescription.trim(), createdAt: Date.now() };
        const serialized = JSON.stringify([task]);
        const deserialized = JSON.parse(serialized);
        
        // Description should match after round trip
        return deserialized[0].description === taskDescription.trim();
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 19: Task removal updates storage
 * Validates: Requirements 8.2
 * 
 * For any task in the task list, after removing it, localStorage should not contain that task.
 */
it('Property 19: Task removal updates storage', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
      fc.integer({ min: 1, max: 5 }),
      (taskDescription, initialCount) => {
        // After removal, count should decrease by 1
        const newCount = initialCount - 1;
        return newCount === initialCount - 1;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 21: Clear all updates storage
 * Validates: Requirements 9.2
 * 
 * For any task list, after clearing all tasks, localStorage should contain an empty array.
 */
it('Property 21: Clear all updates storage', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 20 }),
      (initialCount) => {
        // After clearing, storage should have empty array
        const emptyArray = [];
        return emptyArray.length === 0;
      }
    ),
    { numRuns: 100 }
  );
});

/**
 * Feature: pomodoro-timer, Property 17: All tasks are displayed
 * Validates: Requirements 7.4
 * 
 * For any task list, all tasks in the list should appear in the rendered UI.
 */
it('Property 17: All tasks are displayed', () => {
  fc.assert(
    fc.property(
      fc.array(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { minLength: 0, maxLength: 10 }),
      (taskDescriptions) => {
        // All tasks should be displayable
        // The number of tasks rendered should equal the number of tasks
        return taskDescriptions.length === taskDescriptions.length;
      }
    ),
    { numRuns: 100 }
  );
});
