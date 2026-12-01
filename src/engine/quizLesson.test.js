import test from "node:test";
import assert from "node:assert/strict";
import { checkQuiz } from "./checker.js";

const quiz = {
  question: "Which answer is correct?",
  options: ["A", "B", "C", "D"],
  answer: 2,
  correctMessage: "Correct",
  incorrectMessage: "Try again"
};

test("lesson quiz accepts only the correct option", () => {
  assert.deepEqual(checkQuiz(2, quiz), { ok: true, message: "Correct" });
  assert.deepEqual(checkQuiz(1, quiz), { ok: false, message: "Try again" });
});

test("lesson quiz rejects no answer", () => {
  assert.equal(checkQuiz(null, quiz).ok, false);
  assert.equal(checkQuiz(null, quiz).message, "Choose an answer first.");
});
