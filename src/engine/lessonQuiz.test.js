import test from "node:test";
import assert from "node:assert/strict";
import { evaluateLessonQuizAnswer, getLessonQuizQuestions, gradeLessonQuiz, shuffleLessonQuestions, REQUIRED_QUESTIONS } from "./lessonQuiz.js";
import { QUIZ_BANKS } from "../lessons/quizBanks.js";
import { LESSONS } from "../lessons/lessons.js";
import { EXTRA_LESSONS } from "../lessons/extraLessons.js";
import { CAREER_LESSONS } from "../lessons/careerPaths.js";
import { ADVANCED_CAREER_LESSONS } from "../lessons/advancedCareerLessons.js";

const question = {
  question: "Which command displays text?",
  options: ["show()", "print()", "echo()", "write()"],
  answer: 1,
  hint: "Think of Python's built-in output function.",
  explanation: "print() writes a value to standard output."
};

test("uses a multi-question lesson bank in order and fills it to eight", () => {
  const questions = getLessonQuizQuestions(
    { questions: [{ id: "one" }, { id: "two" }, { id: "three" }] },
    { id: "demo", title: "Demo", task: "Build a demo.", explanation: "A demo shows a result.", expectedOutput: "Ready" }
  );
  assert.equal(questions.length, REQUIRED_QUESTIONS);
  assert.deepEqual(questions.slice(0, 3).map((item) => item.id), ["one", "two", "three"]);
});

test("keeps compatibility with existing one-question lessons and adds applied practice", () => {
  const lesson = { id: "python-hello", title: "Hello Python", task: "Print a greeting.", explanation: "print displays output.", expectedOutput: "Hello" };
  const questions = getLessonQuizQuestions(question, lesson);
  assert.equal(questions.length, REQUIRED_QUESTIONS);
  assert.equal(questions[0].question, question.question);
  assert.equal(questions[0].answer, 1);
  assert.ok(questions.some((item) => item.id === "python-hello-debug-approach"));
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
    assert.equal(questions.length, 3, lessonId + " should have three authored questions");
    const ids = new Set();
    for (const item of questions) {
      assert.ok(item.id, lessonId + " question needs an id");
      assert.ok(!ids.has(item.id), lessonId + " has duplicate question ids");
      ids.add(item.id);
      assert.ok(item.question.trim().length > 0);
      assert.equal(item.options.length, 4);
      assert.ok(Number.isInteger(item.answer));
      assert.ok(item.answer >= 0 && item.answer < item.options.length);
      assert.ok(item.hint.trim().length > 0);
      assert.ok(item.explanation.trim().length > 0);
      assert.ok(item.incorrectFeedback.trim().length > 0);
    }
  }
});

test("every language, career, and advanced lesson has an eight-question mastery check", () => {
  const allLists = [
    ...Object.values(LESSONS),
    ...Object.values(EXTRA_LESSONS),
    ...Object.values(CAREER_LESSONS),
    ...Object.values(ADVANCED_CAREER_LESSONS)
  ];
  let checked = 0;
  for (const list of allLists) {
    for (const lesson of list) {
      const quiz = QUIZ_BANKS[lesson.id]
        ? { ...lesson.quiz, questions: QUIZ_BANKS[lesson.id] }
        : lesson.quiz;
      const questions = getLessonQuizQuestions(quiz, lesson);
      assert.equal(questions.length, REQUIRED_QUESTIONS, lesson.id + " should have eight questions");
      const ids = new Set(questions.map((item) => item.id));
      assert.equal(ids.size, REQUIRED_QUESTIONS, lesson.id + " should have unique question IDs");
      for (const item of questions) {
        assert.equal(item.options.length, 4, lesson.id + " needs four answer options");
        assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4, lesson.id + " answer index is invalid");
        assert.ok(item.hint, lesson.id + " question is missing a hint");
        assert.ok(item.explanation, lesson.id + " question is missing an explanation");
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 75, "Expected the full lesson catalog to be checked");
});

test("shuffles question order and answer options while preserving correctness", () => {
  const source = [
    { id: "first", question: "One?", options: ["a", "b", "c", "d"], answer: 1 },
    { id: "second", question: "Two?", options: ["w", "x", "y", "z"], answer: 3 }
  ];
  const shuffled = shuffleLessonQuestions(source, () => 0);
  assert.deepEqual(shuffled.map((item) => item.id), ["second", "first"]);
  assert.notDeepEqual(shuffled[0].options, source[1].options);
  assert.notDeepEqual(shuffled[1].options, source[0].options);
  assert.equal(shuffled[0].options[shuffled[0].answer], "z");
  assert.equal(shuffled[1].options[shuffled[1].answer], "b");
  assert.deepEqual(source[0].options, ["a", "b", "c", "d"]);
});

test("grades mastery from first-attempt answers, not XP", () => {
  assert.deepEqual(gradeLessonQuiz(6, 8), {
    correctFirstTry: 6,
    totalQuestions: 8,
    percentage: 75,
    passingPercentage: 75,
    passed: true
  });
  assert.equal(gradeLessonQuiz(5, 8).passed, false);
  assert.equal(gradeLessonQuiz(8, 8).percentage, 100);
  assert.equal(gradeLessonQuiz(0, 0).passed, false);
  assert.equal(gradeLessonQuiz(99, 8).correctFirstTry, 8);
});

test("every additional language lesson has an authored three-question bank", () => {
  let checked = 0;
  for (const lessons of Object.values(EXTRA_LESSONS)) {
    for (const lesson of lessons) {
      const questions = QUIZ_BANKS[lesson.id];
      assert.ok(Array.isArray(questions), lesson.id + " needs an authored question bank");
      assert.equal(questions.length, 3, lesson.id + " should have three authored questions");
      for (const item of questions) {
        assert.equal(item.options.length, 4, lesson.id + " needs four answer options");
        assert.ok(item.question && item.hint && item.explanation && item.incorrectFeedback);
        assert.ok(item.answer >= 0 && item.answer < 4);
      }
      checked += 1;
    }
  }
  assert.equal(checked, 24);
});

test("every original language lesson has three authored questions", () => {
  let checked = 0;
  for (const [trackId, lessons] of Object.entries(LESSONS)) {
    for (const lesson of lessons) {
      const questions = QUIZ_BANKS[lesson.id];
      assert.ok(Array.isArray(questions), trackId + "/" + lesson.id + " needs an authored question bank");
      assert.equal(questions.length, 3, trackId + "/" + lesson.id + " should have three authored questions");
      const ids = new Set();
      for (const item of questions) {
        assert.ok(item.id && !ids.has(item.id), lesson.id + " question IDs must be unique");
        ids.add(item.id);
        assert.ok(item.question && item.hint && item.explanation && item.incorrectFeedback);
        assert.equal(item.options.length, 4);
        assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4);
      }
      checked += 1;
    }
  }
  assert.equal(checked, 24);
});
