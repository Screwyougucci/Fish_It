import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS } from "./lessons.js";
import { EXTRA_LESSONS } from "./extraLessons.js";

test("each original language and security track grows beyond its starter lessons", () => {
  for (const trackId of Object.keys(LESSONS)) {
    const combined = [...(LESSONS[trackId] || []), ...(EXTRA_LESSONS[trackId] || [])];
    assert.ok(combined.length >= 6, trackId + " should have a meaningful progression");
  }
});

test("expanded lesson IDs are unique across all tracks", () => {
  const ids = Object.values(LESSONS).flat().concat(Object.values(EXTRA_LESSONS).flat()).map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("expanded lessons include instructions, tasks, and valid quizzes", () => {
  for (const [trackId, lessons] of Object.entries(EXTRA_LESSONS)) {
    assert.ok(lessons.length >= 3, trackId + " needs intermediate lessons");
    for (const item of lessons) {
      assert.ok(item.title && item.explanation.length >= 80, item.id + " needs a clear explanation");
      assert.ok(item.task.length >= 10 && item.starterCode.length > 0, item.id + " needs a practical task");
      assert.equal(item.quiz.options.length, 4, item.id + " must have four choices");
      assert.ok(item.quiz.answer >= 0 && item.quiz.answer < 4, item.id + " has an invalid answer");
    }
  }
});
