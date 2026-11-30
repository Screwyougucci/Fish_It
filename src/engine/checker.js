export function normalizeOutput(value) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/\n+$/g, "");
}

export async function checkCodeLesson({ code, expectedOutput, runner }) {
  if (typeof runner !== "function") {
    return {
      ok: false,
      status: "runner_unavailable",
      message: "The secure code runner is not connected yet. Your code has not been executed."
    };
  }

  try {
    const result = await runner(code);
    if (result?.error) {
      return { ok: false, status: "runtime_error", message: String(result.error) };
    }
    const actual = normalizeOutput(result?.output);
    const expected = normalizeOutput(expectedOutput);
    return actual === expected
      ? { ok: true, status: "passed", message: "Great work! Your output matches." }
      : { ok: false, status: "output_mismatch", message: "Your output does not match yet.", actual, expected };
  } catch (error) {
    return {
      ok: false,
      status: "runner_error",
      message: error instanceof Error ? error.message : "The code runner request failed."
    };
  }
}

export function checkQuiz(selectedIndex, quiz) {
  if (!quiz || !Number.isInteger(selectedIndex)) {
    return { ok: false, message: "Choose an answer first." };
  }
  const correct = selectedIndex === quiz.answer;
  return {
    ok: correct,
    message: correct ? quiz.correctMessage : quiz.incorrectMessage
  };
}
