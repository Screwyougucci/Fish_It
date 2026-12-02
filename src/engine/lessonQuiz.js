const REQUIRED_QUESTIONS = 8;

function cleanText(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function shortSentence(value, maxLength = 150) {
  const text = cleanText(value);
  if (!text) return "Break the task into a small step, try it, and check what happens.";
  const first = (text.match(/^[^.!?]+[.!?]?/) || [text])[0];
  return first.length > maxLength ? first.slice(0, maxLength - 1).trimEnd() + "…" : first;
}

function makeOptions(id, correct, distractors) {
  const normalized = [correct, ...distractors]
    .map((value) => cleanText(value))
    .filter(Boolean);
  const unique = [...new Set(normalized)];
  while (unique.length < 4) unique.push("Skip the task and do not check the result.");
  const choices = unique.slice(0, 4);
  const seed = [...id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const answer = seed % 4;
  const options = choices.slice(1);
  options.splice(answer, 0, choices[0]);
  return { options, answer };
}

function generatedQuestion(lesson, id, question, correct, hint, explanation, distractors) {
  const { options, answer } = makeOptions(id, correct, distractors);
  return {
    id,
    question,
    options,
    answer,
    hint,
    explanation,
    correctFeedback: "Good reasoning. Now connect that idea to the next challenge.",
    incorrectFeedback: "Pause and use the hint. Pick the choice that best matches the task and the expected behavior."
  };
}

function createApplicationQuestions(lesson, count) {
  const title = cleanText(lesson?.title, "this lesson");
  const task = cleanText(lesson?.task, "Complete the mini mission and check the result.");
  const idea = shortSentence(lesson?.explanation);
  const expected = cleanText(lesson?.expectedOutput, "the behavior described by the lesson");
  const questions = [
    generatedQuestion(
      lesson, lesson.id + "-mission-goal",
      "What is the main goal of this lesson's mini mission?",
      task,
      "Read the mini mission again. Choose the outcome it actually asks you to build or practice.",
      "A good developer starts by understanding the requested outcome. This keeps the work focused on the user's goal.",
      [
        "Change an unrelated style and ignore the task.",
        "Publish unfinished work without checking it.",
        "Delete the example instead of practicing the skill."
      ]
    ),
    generatedQuestion(
      lesson, lesson.id + "-key-idea",
      "Which statement best summarizes the key idea in " + title + "?",
      idea,
      "Look for the first sentence in the short explanation. It introduces the main concept.",
      "The key idea is: " + idea,
      [
        "The topic is only decoration and has no effect on how software works.",
        "Testing is unnecessary once code looks correct.",
        "Copying code without understanding it is the best way to learn."
      ]
    ),
    generatedQuestion(
      lesson, lesson.id + "-expected-result",
      "What result or behavior should you compare your starter example against?",
      expected,
      "Check the expected result shown in the practice section. That is what the example is intended to demonstrate.",
      "The expected result is the target used to check whether the example behaves as intended.",
      [
        "No result or behavior should ever appear.",
        "A runtime error is always the expected result.",
        "A random result that changes every time."
      ]
    ),
    generatedQuestion(
      lesson, lesson.id + "-debug-approach",
      "Your result does not match the target. What is the best next step?",
      "Read the error or output, compare it with the target, then change one thing and test again.",
      "Debugging works best when you inspect evidence and make one controlled change at a time.",
      "Comparing the actual result with the expected result helps you locate the smallest useful fix.",
      [
        "Change several unrelated lines at once.",
        "Hide the error and assume the feature works.",
        "Delete the tests so the result appears correct."
      ]
    ),
    generatedQuestion(
      lesson, lesson.id + "-verify-work",
      "Before marking this mission complete, what should you do?",
      "Try the example, check the expected behavior, and explain why the result makes sense.",
      "Finishing means more than writing code. You should check that the result matches the goal.",
      "A working result plus an explanation shows that you can apply the idea instead of only copying it.",
      [
        "Skip the check because the code looks familiar.",
        "Publish first and hope the result is correct.",
        "Remove the expected result so there is nothing to compare."
      ]
    ),
    generatedQuestion(
      lesson, lesson.id + "-practice-strategy",
      "Which learning habit makes a new programming skill easier to remember?",
      "Explain the idea in your own words, then use it in a small example.",
      "Active practice helps more than rereading the same sentence over and over.",
      "Explaining an idea and applying it in a small example helps you remember when and why to use it.",
      [
        "Memorize the answer letters without understanding them.",
        "Skip every example and move on as quickly as possible.",
        "Change random code until something happens."
      ]
    ),
    generatedQuestion(
      lesson, lesson.id + "-teach-back",
      "A teammate asks how you know your solution works. What is the strongest answer?",
      "I can show the expected behavior, the result I checked, and the steps that make it work.",
      "Choose an explanation backed by a result you actually checked.",
      "A clear explanation connects the goal, the implementation, and evidence that the behavior is correct.",
      [
        "It probably works because I did not see an error.",
        "I copied it, but I do not know what it does.",
        "I removed the test, so nothing can fail."
      ]
    )
  ];
  return questions.slice(0, count);
}

export function getLessonQuizQuestions(quiz, lesson = {}) {
  const customQuestions = Array.isArray(quiz?.questions) && quiz.questions.length > 0
    ? quiz.questions
    : quiz && Array.isArray(quiz.options) && quiz.options.length >= 2
      ? [{
          id: "main",
          question: quiz.question,
          options: quiz.options,
          answer: quiz.answer,
          hint: quiz.hint,
          explanation: quiz.explanation || lesson.explanation,
          correctFeedback: quiz.correctMessage,
          incorrectFeedback: quiz.incorrectMessage
        }]
      : [];

  const normalized = customQuestions.map((question, index) => ({
    ...question,
    id: question.id || lesson.id + "-core-" + (index + 1),
    hint: question.hint || "Review the key idea, then compare each answer with the example.",
    explanation: question.explanation || lesson.explanation || "",
    correctFeedback: question.correctFeedback || question.correctMessage || "Correct. You understand this part.",
    incorrectFeedback: question.incorrectFeedback || question.incorrectMessage || "Not quite. Use the hint and try again."
  }));

  if (!lesson?.id) return normalized.slice(0, REQUIRED_QUESTIONS);
  if (normalized.length >= REQUIRED_QUESTIONS) return normalized.slice(0, REQUIRED_QUESTIONS);

  const needed = REQUIRED_QUESTIONS - normalized.length;
  const application = createApplicationQuestions(lesson, needed);
  return [...normalized, ...application].slice(0, REQUIRED_QUESTIONS);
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
