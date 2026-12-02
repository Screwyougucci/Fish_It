import test from "node:test";
import assert from "node:assert/strict";
import {
  FREE_DAILY_LESSON_LIMIT,
  canCompleteFreeLesson,
  getDailyLessonUsage,
  getDailyLessonLimitMessage,
  utcDateKey
} from "./dailyLessonCap.js";

const today = "2026-12-01";

test("free learners receive five new lesson completions per day", () => {
  let usage = getDailyLessonUsage(null, today);
  for (let index = 1; index <= FREE_DAILY_LESSON_LIMIT; index += 1) {
    const result = canCompleteFreeLesson(usage, "lesson-" + index, today);
    assert.equal(result.allowed, true);
    usage = result.usage;
  }
  const blocked = canCompleteFreeLesson(usage, "lesson-6", today);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, "daily_limit");
  assert.equal(blocked.usage.completedCount, 5);
});

test("replaying a lesson already counted today does not spend another completion", () => {
  const usage = { date: today, completedLessonIds: ["python-hello"] };
  const result = canCompleteFreeLesson(usage, "python-hello", today);
  assert.equal(result.allowed, true);
  assert.equal(result.reason, "already_counted");
  assert.deepEqual(result.usage.completedLessonIds, ["python-hello"]);
});

test("usage resets cleanly when the date changes", () => {
  const usage = { date: "2026-11-30", completedLessonIds: ["one", "two", "three"] };
  const todayUsage = getDailyLessonUsage(usage, today);
  assert.equal(todayUsage.completedCount, 0);
  assert.deepEqual(todayUsage.completedLessonIds, []);
});

test("duplicate lesson IDs cannot inflate the daily count", () => {
  const usage = { date: today, completedLessonIds: ["one", "one", "two"] };
  const normalized = getDailyLessonUsage(usage, today);
  assert.equal(normalized.completedCount, 2);
  assert.deepEqual(normalized.completedLessonIds, ["one", "two"]);
});

test("invalid lesson IDs are rejected and limit copy is clear", () => {
  assert.equal(canCompleteFreeLesson(null, "", today).allowed, false);
  assert.equal(FREE_DAILY_LESSON_LIMIT, 5);
  assert.match(getDailyLessonLimitMessage(5, 5), /5 of 5 free lessons/);
});

test("daily cap date uses UTC consistently with the Supabase server", () => {
  const justBeforeUtcMidnight = new Date("2026-12-01T23:59:59.000Z");
  const justAfterUtcMidnight = new Date("2026-12-02T00:00:01.000Z");
  assert.equal(utcDateKey(justBeforeUtcMidnight), "2026-12-01");
  assert.equal(utcDateKey(justAfterUtcMidnight), "2026-12-02");
});
