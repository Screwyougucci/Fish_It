import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOutput, checkQuiz, checkCodeLesson } from "./checker.js";

test("normalizes Windows newlines and trailing spaces", () => {
  assert.equal(normalizeOutput("hello  \r\nworld\t\n\n"), "hello\nworld");
});

test("keeps meaningful interior blank lines", () => {
  assert.equal(normalizeOutput("one\n\ntwo\n"), "one\n\ntwo");
});

test("accepts the correct quiz answer", () => {
  const quiz = { answer: 1, correctMessage: "yes", incorrectMessage: "no" };
  assert.deepEqual(checkQuiz(1, quiz), { ok: true, message: "yes" });
});

test("rejects an incorrect quiz answer", () => {
  const quiz = { answer: 1, correctMessage: "yes", incorrectMessage: "no" };
  assert.deepEqual(checkQuiz(0, quiz), { ok: false, message: "no" });
});

test("does not claim code ran when no runner is connected", async () => {
  const result = await checkCodeLesson({ code: "print('hi')", expectedOutput: "hi" });
  assert.equal(result.status, "runner_unavailable");
  assert.equal(result.ok, false);
});

test("compares runner output after normalization", async () => {
  const result = await checkCodeLesson({
    code: "ignored by fake runner",
    expectedOutput: "Hello\n",
    runner: async () => ({ output: "Hello  \r\n" })
  });
  assert.equal(result.status, "passed");
  assert.equal(result.ok, true);
});

test("surfaces runner errors", async () => {
  const result = await checkCodeLesson({
    code: "bad",
    expectedOutput: "ok",
    runner: async () => ({ error: "SyntaxError: unexpected token" })
  });
  assert.equal(result.status, "runtime_error");
  assert.match(result.message, /SyntaxError/);
});
