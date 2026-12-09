import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text,
  TextInput, TouchableOpacity, View
} from "react-native";
import { evaluateLessonQuizAnswer, getLessonQuizQuestions, gradeLessonQuiz, shuffleLessonQuestions, REQUIRED_QUESTIONS } from "../engine/lessonQuiz";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";
const PHASES = ["concept", "example", "quiz", "mission"];

function ActionButton({ title, onPress, disabled = false, secondary = false }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, secondary && styles.secondaryButton, disabled && styles.disabled]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function QuizLesson({
  track, lesson, lessonIndex, totalLessons, xp, onComplete,
  code, onChangeCode, codeResult, onRunCode, onCreateProject, alreadyCompleted
}) {
  const questions = useMemo(
    () => shuffleLessonQuestions(getLessonQuizQuestions(lesson?.quiz)),
    [lesson?.id]
  );

  const [phase, setPhase] = useState("concept");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [questionAttempts, setQuestionAttempts] = useState(0);
  const [missedQuestionIds, setMissedQuestionIds] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [masterySummary, setMasterySummary] = useState(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [loadedProgressKey, setLoadedProgressKey] = useState(null);
  const [resumedSession, setResumedSession] = useState(false);
  const progressKey = "fish-it-quiz-progress-v1:" + (lesson?.id || "unknown");
  const question = questions[questionIndex];
  const contentReady = questions.length >= REQUIRED_QUESTIONS;

  useEffect(() => {
    let active = true;
    setLoadedProgressKey(null);
    setResumedSession(false);
    setPhase("concept");
    setQuestionIndex(0);
    setFirstTryCorrect(0);
    setQuestionAttempts(0);
    setMissedQuestionIds([]);
    setSelectedAnswer(null);
    setResult(null);
    setMasterySummary(null);
    setHintOpen(false);

    AsyncStorage.getItem(progressKey).then((saved) => {
      if (!active || !saved) return;
      const parsed = JSON.parse(saved);
      if (parsed?.lessonId !== lesson?.id || parsed?.totalQuestions !== questions.length) return;

      const savedIndex = Math.min(questions.length - 1, Math.max(0, Math.floor(Number(parsed.questionIndex) || 0)));
      const activeQuestion = questions[savedIndex];
      const savedAnswer = Number.isInteger(parsed.selectedAnswer) &&
        parsed.selectedAnswer >= 0 && parsed.selectedAnswer < (activeQuestion?.options?.length || 0)
        ? parsed.selectedAnswer
        : null;
      const savedResult = parsed.result && typeof parsed.result.ok === "boolean" &&
        typeof parsed.result.message === "string"
        ? parsed.result
        : null;
      const savedPhase = PHASES.includes(parsed.phase) ? parsed.phase : "concept";
      const savedSummary = parsed.masterySummary && typeof parsed.masterySummary.passed === "boolean"
        ? parsed.masterySummary
        : null;

      setPhase(savedPhase);
      setQuestionIndex(savedIndex);
      setFirstTryCorrect(Math.min(questions.length, Math.max(0, Math.floor(Number(parsed.firstTryCorrect) || 0))));
      setQuestionAttempts(Math.min(10, Math.max(0, Math.floor(Number(parsed.questionAttempts) || 0))));
      setMissedQuestionIds(Array.isArray(parsed.missedQuestionIds)
        ? parsed.missedQuestionIds.filter((id) => questions.some((item) => item.id === id))
        : []);
      setSelectedAnswer(savedAnswer);
      setResult(savedResult);
      setMasterySummary(savedSummary);
      setResumedSession(true);
    }).catch(() => {
      // A corrupt local quiz snapshot should not block the lesson.
    }).finally(() => {
      if (active) setLoadedProgressKey(progressKey);
    });

    return () => { active = false; };
  }, [progressKey]);

  useEffect(() => {
    if (loadedProgressKey !== progressKey || !questions.length) return;
    const hasProgress = phase !== "concept" || questionIndex > 0 || firstTryCorrect > 0 ||
      questionAttempts > 0 || selectedAnswer !== null || result !== null || masterySummary !== null;

    if (!hasProgress) {
      AsyncStorage.removeItem(progressKey).catch(() => {});
      return;
    }

    const snapshot = {
      lessonId: lesson?.id,
      totalQuestions: questions.length,
      phase,
      questionIndex,
      firstTryCorrect,
      questionAttempts,
      missedQuestionIds,
      selectedAnswer,
      result,
      masterySummary
    };
    AsyncStorage.setItem(progressKey, JSON.stringify(snapshot)).catch(() => {});
  }, [
    loadedProgressKey, progressKey, lesson?.id, questions.length, phase,
    questionIndex, firstTryCorrect, questionAttempts, missedQuestionIds,
    selectedAnswer, result, masterySummary
  ]);

  const submitAnswer = () => {
    if (!contentReady) return;
    const nextResult = evaluateLessonQuizAnswer(question, selectedAnswer);
    setResult(nextResult);
    if (nextResult.ok && questionAttempts === 0) {
      setFirstTryCorrect((current) => current + 1);
    }
    if (!nextResult.ok) {
      if (questionAttempts === 0 && question?.id) {
        setMissedQuestionIds((current) => [...new Set([...current, question.id])]);
      }
      setQuestionAttempts((current) => current + 1);
    }
  };

  const retryQuestion = () => {
    setSelectedAnswer(null);
    setResult(null);
  };

  const completeLesson = (summary) => {
    Promise.resolve(onComplete(summary))
      .then((accepted) => {
        if (accepted !== false) AsyncStorage.removeItem(progressKey).catch(() => {});
      })
      .catch(() => {});
  };

  const advanceQuestion = () => {
    if (!contentReady) return;
    if (questionIndex + 1 >= questions.length) {
      const summary = gradeLessonQuiz(firstTryCorrect, questions.length);
      const missedQuestions = questions
        .filter((item) => missedQuestionIds.includes(item.id))
        .map((item) => ({
          id: item.id,
          question: item.question,
          explanation: item.explanation,
          hint: item.hint
        }));
      const completeSummary = { ...summary, missedQuestions };

      if (!summary.passed) {
        completeLesson(completeSummary);
        return;
      }

      setMasterySummary(completeSummary);
      setPhase("mission");
      return;
    }

    setQuestionIndex((current) => current + 1);
    setQuestionAttempts(0);
    setSelectedAnswer(null);
    setResult(null);
    setHintOpen(false);
  };

  const confirmPractice = () => {
    if (!contentReady || !masterySummary?.passed) return;
    completeLesson({ ...masterySummary, practiceConfirmed: true });
  };

  const questionProgress = questions.length ? ((questionIndex + 1) / questions.length) * 100 : 0;
  const phaseIndex = PHASES.indexOf(phase);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.topBar}>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <Text style={styles.xp}>⚡ {xp || 0} XP</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>{track.name.toUpperCase()}  •  LESSON {lessonIndex + 1} OF {totalLessons}</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: (((lessonIndex + 1) / Math.max(totalLessons, 1)) * 100) + "%" }]} />
        </View>
        <Text style={styles.step}>{lesson.stage || lesson.level || "GUIDED PRACTICE"}</Text>
        <Text style={styles.heading}>{lesson.title}</Text>
        <Text style={styles.subheading}>
          A short learning path: understand the idea, study a worked example, answer the lesson's practice questions, then apply the skill yourself.
        </Text>
        {resumedSession ? <Text style={styles.resumedNote}>↻ YOUR PREVIOUS LESSON WAS RESTORED</Text> : null}

        <View style={styles.phaseRow}>
          {["LEARN", "EXAMPLE", "QUIZ", "BUILD"].map((label, index) => (
            <View key={label} style={[styles.phasePill, index <= phaseIndex && styles.phasePillActive]}>
              <Text style={[styles.phaseText, index <= phaseIndex && styles.phaseTextActive]}>{index + 1}. {label}</Text>
            </View>
          ))}
        </View>

        {phase === "concept" ? (
          <View style={styles.keyIdeaCard}>
            <Text style={styles.cardLabel}>1 · LEARN THE CONCEPT</Text>
            <Text style={styles.infoText}>{lesson.explanation}</Text>
            <Text style={styles.timeEstimate}>TAKE YOUR TIME · READ THE IDEA BEFORE MOVING ON</Text>
            <ActionButton title="NEXT: STUDY THE EXAMPLE  →" onPress={() => setPhase("example")} />
          </View>
        ) : null}

        {phase === "example" ? (
          <View style={styles.exampleCard}>
            <Text style={styles.cardLabel}>2 · STUDY THE WORKED EXAMPLE</Text>
            <Text style={styles.exampleCode}>{lesson.starterCode || "// No starter example for this lesson yet."}</Text>
            <Text style={styles.exampleTargetLabel}>WHAT TO LOOK FOR</Text>
            <Text style={styles.infoText}>{lesson.expectedOutput || "Compare the example with the goal in the mini mission."}</Text>
            <Text style={styles.exampleNote}>This is an example to inspect, not a live execution. Fish_It only reports code output when the secure runner is connected.</Text>
            <ActionButton title={"START THE " + questions.length + "-QUESTION QUIZ  →"} onPress={() => setPhase("quiz")} />
            <ActionButton title="BACK TO THE CONCEPT" onPress={() => setPhase("concept")} secondary />
          </View>
        ) : null}

        {phase === "quiz" ? (
          !contentReady ? (
            <View style={styles.incompleteCard}>
              <Text style={styles.incompleteTitle}>LESSON CONTENT NEEDS A FIX</Text>
              <Text style={styles.incompleteText}>This lesson has no usable quiz questions yet. Your progress is safe; please try another lesson or report this one.</Text>
            </View>
          ) : (
          <>
            <View style={styles.quizCard}>
              <Text style={styles.cardLabel}>3 · PRACTICE AND CHECK YOUR UNDERSTANDING</Text>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>{String(questionIndex + 1).padStart(2, "0")}</Text>
                <View style={styles.questionMeta}>
                  <Text style={styles.questionType}>MASTERY CHECK</Text>
                  <Text style={styles.questionCount}>QUESTION {questionIndex + 1} OF {questions.length}  •  FIRST TRY {firstTryCorrect}/{questions.length}</Text>
                </View>
              </View>
              <View style={styles.questionProgressTrack}>
                <View style={[styles.questionProgressFill, { width: questionProgress + "%" }]} />
              </View>

              {question ? (
                <>
                  <Text style={styles.question}>{question.question}</Text>
                  {question.options.map((option, index) => {
                    const selected = selectedAnswer === index;
                    return (
                      <TouchableOpacity
                        key={question.id ? question.id + "-" + index : index}
                        accessibilityRole="radio"
                        accessibilityState={{ selected, disabled: Boolean(result) }}
                        accessibilityLabel={String.fromCharCode(65 + index) + ". " + option}
                        disabled={Boolean(result)}
                        onPress={() => setSelectedAnswer(index)}
                        style={[styles.option, selected && styles.optionSelected]}
                      >
                        <View style={[styles.letter, selected && styles.letterSelected]}>
                          <Text style={[styles.letterText, selected && styles.letterTextSelected]}>{String.fromCharCode(65 + index)}</Text>
                        </View>
                        <Text style={styles.optionText}>{option}</Text>
                        <Text style={styles.radio}>{selected ? "●" : "○"}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </>
              ) : (
                <Text style={styles.tryAgain}>This lesson is missing its quiz content. Please report this lesson so it can be fixed.</Text>
              )}

              {result ? (
                <View style={[styles.feedbackCard, result.ok ? styles.feedbackCorrect : styles.feedbackTry]}>
                  <Text style={result.ok ? styles.feedbackTitle : styles.feedbackRetryTitle}>
                    {result.ok ? "✓ NICE WORK" : "NOT QUITE — KEEP GOING"}
                  </Text>
                  <Text style={styles.feedbackText}>{result.message}</Text>
                  {result.ok ? (
                    <>
                      <Text style={styles.explanationLabel}>WHY IT WORKS</Text>
                      <Text style={styles.feedbackText}>{result.explanation || lesson.explanation}</Text>
                    </>
                  ) : null}
                </View>
              ) : null}

              {alreadyCompleted ? <Text style={styles.completed}>✓ Previously completed — practice again without earning duplicate lesson XP.</Text> : null}
              {result?.ok ? (
                <ActionButton
                  title={questionIndex + 1 === questions.length ? "FINISH QUIZ  →" : "NEXT QUESTION  →"}
                  onPress={advanceQuestion}
                />
              ) : result ? (
                <ActionButton title="TRY AGAIN" onPress={retryQuestion} />
              ) : (
                <ActionButton title="CHECK MY ANSWER  →" onPress={submitAnswer} disabled={selectedAnswer === null || !question} />
              )}
            </View>

            <TouchableOpacity style={styles.revealRow} onPress={() => setHintOpen((value) => !value)}>
              <Text style={styles.revealTitle}>💡  Need a hint?</Text>
              <Text style={styles.revealAction}>{hintOpen ? "HIDE  −" : "SHOW  +"}</Text>
            </TouchableOpacity>
            {hintOpen ? (
              <View style={styles.infoCard}>
                <Text style={styles.cardLabel}>HINT — NOT THE ANSWER</Text>
                <Text style={styles.infoText}>{question?.hint || "Look at the example and compare what each option would do."}</Text>
              </View>
            ) : null}
          </>
          )
        ) : null}

        {phase === "mission" ? (
          <View style={styles.practiceCard}>
            <Text style={styles.cardLabel}>4 · BUILD SOMETHING WITH THE SKILL</Text>
            <Text style={styles.infoText}>{lesson.task}</Text>
            {lesson.project ? <ActionButton title="＋  SAVE AS MY PROJECT" onPress={onCreateProject} secondary /> : null}
            <Text style={[styles.cardLabel, { marginTop: 18 }]}>STARTER CODE — MAKE IT YOURS</Text>
            <TextInput
              value={code}
              onChangeText={onChangeCode}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              textAlignVertical="top"
              style={styles.editor}
              accessibilityLabel="Starter code editor"
            />
            <ActionButton title="CHECK MY CODE" onPress={onRunCode} secondary />
            {codeResult ? <Text style={codeResult.ok ? styles.success : styles.tryAgain}>{codeResult.message}</Text> : null}
            <Text style={styles.runnerNote}>The secure code runner is not connected yet, so Fish_It will not pretend this code executed. Try the task and compare your work with the target.</Text>
            <ActionButton title="I TRIED THE PRACTICE MISSION  →" onPress={confirmPractice} disabled={!masterySummary?.passed} />
            <ActionButton title="REVIEW THE KEY IDEA" onPress={() => setPhase("concept")} secondary />
          </View>
        ) : null}

        <Text style={styles.footer}>XP is a progress score. Understanding and applying the skill is what matters.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  topBar: { minHeight: 58, paddingHorizontal: 19, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#1A2518" },
  brand: { color: "#F3F8EF", fontSize: 17, fontWeight: "900" },
  green: { color: GREEN },
  xp: { color: "#FFD27A", fontSize: 11, fontWeight: "900" },
  content: { padding: 19, paddingBottom: 36 },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  progressTrack: { height: 5, backgroundColor: "#202B1C", borderRadius: 5, overflow: "hidden", marginTop: 11 },
  progressFill: { height: 5, backgroundColor: GREEN, borderRadius: 5 },
  step: { color: "#FFD27A", fontSize: 9, fontWeight: "900", letterSpacing: 1.2, marginTop: 27 },
  resumedNote: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 0.6, marginTop: 9 },
  heading: { color: "#F4F8F0", fontSize: 27, lineHeight: 33, fontWeight: "900", marginTop: 8 },
  subheading: { color: MUTED, fontSize: 12, lineHeight: 18, marginTop: 7 },
  phaseRow: { flexDirection: "row", justifyContent: "space-between", gap: 6, marginTop: 19 },
  phasePill: { flex: 1, borderRadius: 8, backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#263321", paddingVertical: 8, alignItems: "center" },
  incompleteCard: { backgroundColor: "#24180C", borderWidth: 1, borderColor: "#8D642D", borderRadius: 14, padding: 16, marginTop: 20 },
  incompleteTitle: { color: "#FFD27A", fontSize: 10, fontWeight: "900", letterSpacing: 0.9, marginBottom: 8 },
  incompleteText: { color: "#E3D4BA", fontSize: 11, lineHeight: 17 },
  phasePillActive: { borderColor: "#4D7137", backgroundColor: "#13200F" },
  phaseText: { color: MUTED, fontSize: 7, fontWeight: "900", letterSpacing: 0.2 },
  phaseTextActive: { color: GREEN },
  quizCard: { backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 18, padding: 16, marginTop: 21 },
  questionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  questionNumber: { color: GREEN, fontSize: 25, fontWeight: "900", marginRight: 12 },
  questionMeta: { flex: 1 },
  questionType: { color: MUTED, fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
  questionCount: { color: "#D2E0CB", fontSize: 9, fontWeight: "800", marginTop: 4 },
  questionProgressTrack: { height: 4, borderRadius: 4, overflow: "hidden", backgroundColor: "#202B1C", marginBottom: 17 },
  questionProgressFill: { height: 4, backgroundColor: GREEN, borderRadius: 4 },
  question: { color: "#F3F8EF", fontSize: 19, lineHeight: 27, fontWeight: "800", marginBottom: 17 },
  option: { minHeight: 58, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#2B3A25", backgroundColor: "#080D07", borderRadius: 12, paddingHorizontal: 11, marginBottom: 9 },
  optionSelected: { borderColor: GREEN, backgroundColor: "#15230F" },
  letter: { width: 29, height: 29, borderRadius: 9, borderWidth: 1, borderColor: "#43533B", alignItems: "center", justifyContent: "center", marginRight: 11 },
  letterSelected: { backgroundColor: GREEN, borderColor: GREEN },
  letterText: { color: "#B4C2AD", fontSize: 11, fontWeight: "900" },
  letterTextSelected: { color: "#091006" },
  optionText: { color: "#E7EEE2", fontSize: 12, lineHeight: 18, fontWeight: "600", flex: 1 },
  radio: { color: GREEN, fontSize: 16, marginLeft: 8 },
  button: { minHeight: 48, borderRadius: 12, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", paddingHorizontal: 14, marginTop: 10 },
  buttonText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  secondaryButton: { backgroundColor: "#111A0E", borderWidth: 1, borderColor: "#4B7134" },
  secondaryButtonText: { color: GREEN },
  disabled: { opacity: 0.35 },
  success: { color: GREEN, fontSize: 12, fontWeight: "800", marginTop: 12, lineHeight: 18 },
  tryAgain: { color: "#FFC36C", fontSize: 12, fontWeight: "700", marginTop: 12, lineHeight: 18 },
  completed: { color: MUTED, fontSize: 10, marginTop: 10, lineHeight: 16 },
  feedbackCard: { borderRadius: 12, padding: 13, marginTop: 12, borderWidth: 1 },
  feedbackCorrect: { backgroundColor: "#111D0D", borderColor: "#4A7032" },
  feedbackTry: { backgroundColor: "#20170A", borderColor: "#77582B" },
  feedbackTitle: { color: GREEN, fontSize: 10, fontWeight: "900", letterSpacing: 0.8, marginBottom: 6 },
  feedbackRetryTitle: { color: "#FFD27A", fontSize: 10, fontWeight: "900", letterSpacing: 0.8, marginBottom: 6 },
  feedbackText: { color: "#D5E0CF", fontSize: 11, lineHeight: 17 },
  explanationLabel: { color: GREEN, fontSize: 8, fontWeight: "900", marginTop: 12, marginBottom: 4, letterSpacing: 1 },
  revealRow: { minHeight: 54, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#263321", marginTop: 7 },
  revealTitle: { color: "#EAF1E4", fontSize: 12, fontWeight: "800" },
  revealAction: { color: GREEN, fontSize: 9, fontWeight: "900" },
  keyIdeaCard: { backgroundColor: "#0B1209", borderRadius: 12, borderWidth: 1, borderColor: "#263820", padding: 14, marginTop: 18 },
  exampleCard: { backgroundColor: "#0B1209", borderRadius: 12, borderWidth: 1, borderColor: "#263820", padding: 14, marginTop: 10 },
  exampleCode: { color: "#D6F8C4", backgroundColor: "#060A05", padding: 12, borderRadius: 9, fontFamily: "monospace", fontSize: 10, lineHeight: 16 },
  exampleTargetLabel: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1, marginTop: 13, marginBottom: 6 },
  exampleNote: { color: "#81917A", fontSize: 9, lineHeight: 14, marginTop: 10 },
  timeEstimate: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1, marginTop: 12 },
  infoCard: { backgroundColor: "#0B1209", borderRadius: 12, borderWidth: 1, borderColor: "#263820", padding: 14, marginTop: 9 },
  infoText: { color: "#B9C5B3", fontSize: 12, lineHeight: 19 },
  practiceCard: { backgroundColor: "#0B1209", borderRadius: 12, borderWidth: 1, borderColor: "#263820", padding: 14, marginTop: 9 },
  cardLabel: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1.1, marginBottom: 8 },
  editor: { minHeight: 150, backgroundColor: "#060A05", borderColor: "#2B3A25", borderWidth: 1, borderRadius: 10, padding: 12, color: "#D6F8C4", fontFamily: "monospace", fontSize: 11, marginTop: 7 },
  runnerNote: { color: "#81917A", fontSize: 9, lineHeight: 14, marginTop: 9 },
  footer: { color: MUTED, fontSize: 10, textAlign: "center", lineHeight: 15, marginTop: 24 }
});
