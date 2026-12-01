import React, { useState } from "react";
import {
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text,
  TextInput, TouchableOpacity, View
} from "react-native";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

function ActionButton({ title, onPress, disabled = false, secondary = false }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.button, secondary && styles.secondaryButton, disabled && styles.disabled]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function QuizLesson({
  track, lesson, lessonIndex, totalLessons, xp, selectedAnswer, quizResult,
  onSelectAnswer, onSubmit, code, onChangeCode, codeResult, onRunCode,
  onCreateProject, alreadyCompleted
}) {
  const [hintOpen, setHintOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.topBar}>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <Text style={styles.xp}>⚡ {xp || 0} XP</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>{track.name.toUpperCase()}  •  LESSON {lessonIndex + 1} OF {totalLessons}</Text>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: (((lessonIndex + 1) / Math.max(totalLessons, 1)) * 100) + "%" }]} /></View>
        <Text style={styles.step}>QUICK CHALLENGE</Text>
        <Text style={styles.heading}>{lesson.title}</Text>
        <Text style={styles.subheading}>Choose the best answer to master this skill.</Text>

        <View style={styles.quizCard}>
          <View style={styles.questionHeader}>
            <Text style={styles.questionNumber}>01</Text>
            <Text style={styles.questionType}>KNOWLEDGE CHECK</Text>
          </View>
          <Text style={styles.question}>{lesson.quiz.question}</Text>
          {lesson.quiz.options.map((option, index) => {
            const selected = selectedAnswer === index;
            return (
              <TouchableOpacity
                key={index}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => onSelectAnswer(index)}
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
          {quizResult ? <Text style={quizResult.ok ? styles.success : styles.tryAgain}>{quizResult.message}</Text> : null}
          {alreadyCompleted ? <Text style={styles.completed}>✓ Previously completed</Text> : null}
          <ActionButton title="CHECK MY ANSWER  →" onPress={onSubmit} disabled={selectedAnswer === null} />
        </View>

        <TouchableOpacity style={styles.revealRow} onPress={() => setHintOpen((value) => !value)}>
          <Text style={styles.revealTitle}>💡  Need a hint?</Text>
          <Text style={styles.revealAction}>{hintOpen ? "HIDE  −" : "SHOW  +"}</Text>
        </TouchableOpacity>
        {hintOpen ? <View style={styles.infoCard}><Text style={styles.infoText}>{lesson.explanation}</Text></View> : null}

        <TouchableOpacity style={styles.revealRow} onPress={() => setPracticeOpen((value) => !value)}>
          <Text style={styles.revealTitle}>⌨  Practice the skill</Text>
          <Text style={styles.revealAction}>{practiceOpen ? "HIDE  −" : "OPEN  +"}</Text>
        </TouchableOpacity>
        {practiceOpen ? (
          <View style={styles.practiceCard}>
            <Text style={styles.cardLabel}>YOUR MINI MISSION</Text>
            <Text style={styles.infoText}>{lesson.task}</Text>
            {lesson.project ? <ActionButton title="＋  SAVE AS MY PROJECT" onPress={onCreateProject} secondary /> : null}
            <Text style={[styles.cardLabel, { marginTop: 18 }]}>STARTER CODE</Text>
            <TextInput
              value={code}
              onChangeText={onChangeCode}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              textAlignVertical="top"
              style={styles.editor}
              accessibilityLabel="Code editor"
            />
            <ActionButton title="CHECK MY CODE" onPress={onRunCode} secondary />
            {codeResult ? <Text style={codeResult.ok ? styles.success : styles.tryAgain}>{codeResult.message}</Text> : null}
          </View>
        ) : null}
        <Text style={styles.footer}>One question at a time. Learn it, prove it, move forward.</Text>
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
  step: { color: "#FFD27A", fontSize: 9, fontWeight: "900", letterSpacing: 1.5, marginTop: 27 },
  heading: { color: "#F4F8F0", fontSize: 27, lineHeight: 33, fontWeight: "900", marginTop: 8 },
  subheading: { color: MUTED, fontSize: 12, lineHeight: 18, marginTop: 7 },
  quizCard: { backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 18, padding: 16, marginTop: 21 },
  questionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 13 },
  questionNumber: { color: GREEN, fontSize: 20, fontWeight: "900", marginRight: 9 },
  questionType: { color: MUTED, fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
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
  completed: { color: MUTED, fontSize: 10, marginTop: 10 },
  revealRow: { minHeight: 54, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#263321", marginTop: 7 },
  revealTitle: { color: "#EAF1E4", fontSize: 12, fontWeight: "800" },
  revealAction: { color: GREEN, fontSize: 9, fontWeight: "900" },
  infoCard: { backgroundColor: "#0B1209", borderRadius: 12, borderWidth: 1, borderColor: "#263820", padding: 14, marginTop: 9 },
  infoText: { color: "#B9C5B3", fontSize: 12, lineHeight: 19 },
  practiceCard: { backgroundColor: "#0B1209", borderRadius: 12, borderWidth: 1, borderColor: "#263820", padding: 14, marginTop: 9 },
  cardLabel: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1.1, marginBottom: 8 },
  editor: { minHeight: 150, backgroundColor: "#060A05", borderColor: "#2B3A25", borderWidth: 1, borderRadius: 10, padding: 12, color: "#D6F8C4", fontFamily: "monospace", fontSize: 11, marginTop: 7 },
  footer: { color: MUTED, fontSize: 10, textAlign: "center", marginTop: 24 }
});
