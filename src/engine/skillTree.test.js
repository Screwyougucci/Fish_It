import test from "node:test";
import assert from "node:assert/strict";
import { buildSkillTree, getSkillNodeStatus } from "./skillTree.js";
import { CAREER_TRACKS, CAREER_LESSONS } from "../lessons/careerPaths.js";
import { ADVANCED_CAREER_LESSONS } from "../lessons/advancedCareerLessons.js";

test("skill tree covers every career track and every lesson", () => {
  const tree = buildSkillTree(CAREER_TRACKS, CAREER_LESSONS, {});
  assert.equal(tree.length, 5);
  assert.equal(tree.reduce((sum, track) => sum + track.totalCount, 0), Object.values(CAREER_LESSONS).flat().length);
  assert.ok(tree.every((track) => track.stages.length > 0));
});

test("only the first incomplete skill is available until its prerequisite is complete", () => {
  const lessons = [{ id: "one" }, { id: "two" }, { id: "three" }];
  assert.equal(getSkillNodeStatus(lessons, {}, 0), "available");
  assert.equal(getSkillNodeStatus(lessons, {}, 1), "locked");
  assert.equal(getSkillNodeStatus(lessons, { one: true }, 1), "available");
  assert.equal(getSkillNodeStatus(lessons, { one: true }, 2), "locked");
  assert.equal(getSkillNodeStatus(lessons, { one: true, two: true }, 2), "available");
  assert.equal(getSkillNodeStatus(lessons, { one: true }, 0), "completed");
});

test("skill tree groups lessons by stage and calculates completion", () => {
  const tree = buildSkillTree([{ id: "sample", name: "Sample" }], {
    sample: [{ id: "a", stage: "Basics" }, { id: "b", stage: "Basics" }, { id: "c", stage: "Advanced" }]
  }, { a: true, b: true });
  assert.deepEqual(tree[0].stages.map((stage) => stage.title), ["Basics", "Advanced"]);
  assert.equal(tree[0].progress, 67);
  assert.equal(tree[0].nodes[2].status, "available");
});

test("advanced lessons exist in every career and have valid assessment content", () => {
  assert.deepEqual(Object.keys(ADVANCED_CAREER_LESSONS).sort(), CAREER_TRACKS.map((track) => track.id).sort());
  for (const track of CAREER_TRACKS) {
    const lessons = ADVANCED_CAREER_LESSONS[track.id];
    assert.ok(lessons.length >= 3, track.id + " needs advanced lessons");
    for (const item of lessons) {
      assert.ok(item.id && item.title && item.stage);
      assert.ok(item.explanation.length >= 100, item.id + " needs a substantive explanation");
      assert.ok(item.task.length >= 20, item.id + " needs a practical task");
      assert.equal(item.quiz.options.length, 4, item.id + " must have exactly four quiz options");
      assert.ok(item.quiz.answer >= 0 && item.quiz.answer < 4);
    }
  }
});
