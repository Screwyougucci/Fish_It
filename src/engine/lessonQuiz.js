export const REQUIRED_QUESTIONS = 8;

export function getLessonQuizQuestions(quiz) {
  const source = Array.isArray(quiz?.questions)
    ? quiz.questions
    : quiz && Array.isArray(quiz.options) && quiz.options.length >= 2
      ? [{
          id: "main",
          question: quiz.question,
          options: quiz.options,
          answer: quiz.answer,
          hint: quiz.hint,
          explanation: quiz.explanation,
          correctFeedback: quiz.correctMessage,
          incorrectFeedback: quiz.incorrectMessage
        }]
      : [];

  return source.slice(0, REQUIRED_QUESTIONS).map((question, index) => ({
    ...question,
    id: question.id || "lesson-question-" + (index + 1),
    hint: question.hint || "",
    explanation: question.explanation || "",
    correctFeedback: question.correctFeedback || question.correctMessage || "Correct. You understand this part.",
    incorrectFeedback: question.incorrectFeedback || question.incorrectMessage || "Not quite. Review the hint and try again."
  }));
}

export function shuffleLessonQuestions(questions, random = Math.random) {
  const shuffled = (Array.isArray(questions) ? questions : []).map((question) => {
    const optionIndexes = (question.options || []).map((_, index) => index);
    for (let index = optionIndexes.length - 1; index > 0; index -= 1) {
      const sample = Math.min(0.999999999, Math.max(0, Number(random()) || 0));
      const swapIndex = Math.floor(sample * (index + 1));
      [optionIndexes[index], optionIndexes[swapIndex]] = [optionIndexes[swapIndex], optionIndexes[index]];
    }
    return {
      ...question,
      options: optionIndexes.map((optionIndex) => question.options[optionIndex]),
      answer: optionIndexes.indexOf(question.answer)
    };
  });

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const sample = Math.min(0.999999999, Math.max(0, Number(random()) || 0));
    const swapIndex = Math.floor(sample * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function gradeLessonQuiz(firstTryCorrect, totalQuestions, passingPercentage = 75) {
  const total = Math.max(0, Math.floor(Number(totalQuestions) || 0));
  const correct = Math.min(total, Math.max(0, Math.floor(Number(firstTryCorrect) || 0)));
  const percentage = total === 0 ? 0 : Math.round((correct / total) * 100);
  const threshold = Math.min(100, Math.max(1, Math.floor(Number(passingPercentage) || 75)));
  return {
    correctFirstTry: correct,
    totalQuestions: total,
    percentage,
    passingPercentage: threshold,
    passed: total > 0 && percentage >= threshold
  };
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

export { REQUIRED_QUESTIONS };
