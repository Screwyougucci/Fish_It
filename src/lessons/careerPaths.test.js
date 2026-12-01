import test from "node:test";
import assert from "node:assert/strict";
import { CAREER_TRACKS, CAREER_LESSONS } from "./careerPaths.js";

test("career paths cover foundations, frontend, backend, mobile, and full stack", () => {
  assert.deepEqual(CAREER_TRACKS.map((track) => track.id), [
    "developer-foundations", "frontend", "backend", "mobile-apps", "full-stack"
  ]);
});

test("every career path has a staged beginner-to-project progression", () => {
  for (const track of CAREER_TRACKS) {
    const lessons = CAREER_LESSONS[track.id];
    assert.ok(lessons.length >= 7, track.id + " needs multiple stages");
    assert.ok(lessons[0].level.toLowerCase().includes("beginner"), track.id + " should start from beginner level");
    assert.ok(lessons.at(-1).project, track.id + " should finish with a portfolio project");
    for (const item of lessons) {
      assert.ok(item.stage, item.id + " needs a stage");
      assert.ok(item.explanation.length >= 80, item.id + " needs a useful explanation");
      assert.ok(item.task.length >= 10, item.id + " needs a practical task");
      assert.equal(item.quiz.options.length, 4, item.id + " should have four quiz choices");
      assert.ok(item.quiz.answer >= 0 && item.quiz.answer < 4, item.id + " has an invalid answer index");
    }
  }
});

test("career lesson IDs are unique across all tracks", () => {
  const ids = Object.values(CAREER_LESSONS).flat().map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});
