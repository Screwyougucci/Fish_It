import test from "node:test";
import assert from "node:assert/strict";
import { evaluateLessonQuizAnswer, getLessonQuizQuestions } from "./lessonQuiz.js";
import { QUIZ_BANKS } from "../lessons/quizBanks.js";

const question = {
  question: "Which command displays text?",
  options: ["show()", "print()", "echo()", "write()"],
  answer: 1,
  hint: "Think of Python's built-in output function.",
  explanation: "print() writes a value to standard output."
};

test("uses a multi-question lesson bank in order", () => {
  const questions = getLessonQuizQuestions({ questions: [{ id: "one" }, { id: "two" }] });
  assert.deepEqual(questions.map((item) => item.id), ["one", "two"]);
});

test("keeps compatibility with existing one-question lessons", () => {
  const questions = getLessonQuizQuestions(question);
  assert.equal(questions.length, 1);
  assert.equal(questions[0].question, question.question);
  assert.equal(questions[0].answer, 1);
});

test("gives an explanation after a correct answer", () => {
  assert.deepEqual(evaluateLessonQuizAnswer(question, 1), {
    ok: true,
    message: "That's right. The concept is clicking.",
    explanation: "print() writes a value to standard output."
  });
});

test("gives retry feedback without revealing the answer explanation", () => {
  const result = evaluateLessonQuizAnswer({
    ...question,
    incorrectFeedback: "A browser console command is not Python's built-in print function."
  }, 0);
  assert.equal(result.ok, false);
  assert.match(result.message, /browser console/);
  assert.equal(result.explanation, "");
});

test("rejects missing or out-of-range answers", () => {
  assert.equal(evaluateLessonQuizAnswer(question, null).ok, false);
  assert.equal(evaluateLessonQuizAnswer(question, 8).ok, false);
  assert.equal(getLessonQuizQuestions(null).length, 0);
});

test("intro lesson banks contain three complete, uniquely identified questions", () => {
  assert.ok(Object.keys(QUIZ_BANKS).length >= 10);
  for (const [lessonId, questions] of Object.entries(QUIZ_BANKS)) {
    assert.equal(questions.length, 3, lessonId + " should have three questions");
    const ids = new Set();
    for (const question of questions) {
      assert.ok(question.id, lessonId + " question needs an id");
      assert.ok(!ids.has(question.id), lessonId + " has duplicate question ids");
      ids.add(question.id);
      assert.ok(question.question.trim().length > 0);
      assert.equal(question.options.length, 4);
      assert.ok(Number.isInteger(question.answer));
      assert.ok(question.answer >= 0 && question.answer < question.options.length);
      assert.ok(question.hint.trim().length > 0);
      assert.ok(question.explanation.trim().length > 0);
      assert.ok(question.incorrectFeedback.trim().length > 0);
    }
  }
});
