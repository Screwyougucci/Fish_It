export function getLessonQuizQuestions(quiz) {
  if (Array.isArray(quiz?.questions) && quiz.questions.length > 0) {
    return quiz.questions;
  }
  if (quiz && Array.isArray(quiz.options) && quiz.options.length >= 2) {
    return [{
      id: "main",
      question: quiz.question,
      options: quiz.options,
      answer: quiz.answer,
      hint: quiz.hint,
      explanation: quiz.explanation,
      correctFeedback: quiz.correctMessage,
      incorrectFeedback: quiz.incorrectMessage
    }];
  }
  return [];
}

export function evaluateLessonQuizAnswer(question, selectedIndex) {
  if (!question || !Number.isInteger(selectedIndex) ||
      selectedIndex < 0 || selectedIndex >= (question.options || []).length) {
    return { ok: false, message: "Choose an answer first." };
  }

  const ok = selectedIndex === question.answer;
  return {
    ok,
    message: ok
      ? (question.correctFeedback || "That's right. The concept is clicking.")
      : (question.incorrectFeedback || "Not quite. Recheck the hint and try another answer."),
    explanation: ok ? (question.explanation || "") : ""
  };
}
