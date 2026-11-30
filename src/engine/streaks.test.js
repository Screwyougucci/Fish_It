import test from "node:test";
import assert from "node:assert/strict";
import { localDateKey, recordLearningDay, hasLearnedToday } from "./streaks.js";

test("uses local calendar date keys", () => {
  assert.equal(localDateKey(new Date(2026, 0, 2, 23, 30)), "2026-01-02");
});

test("first learning day starts a one-day streak", () => {
  const result = recordLearningDay(null, new Date(2026, 0, 2, 12));
  assert.equal(result.currentStreak, 1);
  assert.equal(result.longestStreak, 1);
});

test("learning on consecutive local days increments streak", () => {
  const first = recordLearningDay(null, new Date(2026, 0, 2, 12));
  const second = recordLearningDay(first, new Date(2026, 0, 3, 12));
  assert.equal(second.currentStreak, 2);
  assert.equal(second.longestStreak, 2);
});

test("multiple completions on one day do not inflate streak", () => {
  const first = recordLearningDay(null, new Date(2026, 0, 2, 9));
  const second = recordLearningDay(first, new Date(2026, 0, 2, 21));
  assert.equal(second.currentStreak, 1);
  assert.equal(second.activityDates.length, 1);
});

test("missing a day resets the active streak", () => {
  const first = recordLearningDay(null, new Date(2026, 0, 2, 12));
  const next = recordLearningDay(first, new Date(2026, 0, 4, 12));
  assert.equal(next.currentStreak, 1);
  assert.equal(next.longestStreak, 1);
});

test("reports whether a learner has practiced today", () => {
  const progress = recordLearningDay(null, new Date(2026, 0, 2, 12));
  assert.equal(hasLearnedToday(progress, new Date(2026, 0, 2, 18)), true);
});
