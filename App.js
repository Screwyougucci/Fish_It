import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput,
  TouchableOpacity, View
} from "react-native";
import { TRACKS, LESSONS } from "./src/lessons/lessons";
import { checkCodeLesson, checkQuiz } from "./src/engine/checker";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function App() {
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [code, setCode] = useState("");
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [codeResult, setCodeResult] = useState(null);
  const [completed, setCompleted] = useState({});
  const [progressLoaded, setProgressLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem("fish-it-progress")
      .then((saved) => {
        if (active && saved) setCompleted(JSON.parse(saved));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setProgressLoaded(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!progressLoaded) return;
    AsyncStorage.setItem("fish-it-progress", JSON.stringify(completed)).catch(() => {});
  }, [completed, progressLoaded]);

  const lessons = selectedTrack ? (LESSONS[selectedTrack.id] || []) : [];
  const lesson = lessons[lessonIndex];
  const completedCount = Object.keys(completed).length;
  const progress = Math.round((completedCount / TRACKS.length) * 100);

  const openTrack = (track) => {
    setSelectedTrack(track);
    setLessonIndex(0);
    setCode(LESSONS[track.id]?.[0]?.starterCode || "");
    setSelectedAnswer(null);
    setQuizResult(null);
    setCodeResult(null);
  };



  const submitQuiz = () => {
    const result = checkQuiz(selectedAnswer, lesson.quiz);
    setQuizResult(result);
    if (result.ok) setCompleted((current) => ({ ...current, [lesson.id]: true }));
  };

  const runCode = async () => {
    const result = await checkCodeLesson({
      code,
      expectedOutput: lesson.expectedOutput,
      runner: null
    });
    setCodeResult(result);
  };

  if (selectedTrack && lesson) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => setSelectedTrack(null)} style={styles.backButton}>
            <Text style={styles.backText}>‹  TRACKS</Text>
          </TouchableOpacity>
          <Text style={styles.brandSmall}>FISH<Text style={styles.green}>_IT</Text></Text>
        </View>
        <ScrollView contentContainerStyle={styles.lessonContent}>
          <Text style={styles.eyebrow}>{selectedTrack.name.toUpperCase()}  /  LESSON {lessonIndex + 1}</Text>
          <Text style={styles.lessonTitle}>{lesson.title}</Text>
          <Text style={styles.level}>{lesson.level} lesson</Text>

          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>LEARN</Text>
            <Text style={styles.body}>{lesson.explanation}</Text>
          </View>

          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>YOUR TASK</Text>
            <Text style={styles.body}>{lesson.task}</Text>
          </View>

          <View style={styles.panel}>
            <View style={styles.codeHeader}>
              <Text style={styles.sectionTitle}>CODE EDITOR</Text>
              <Text style={styles.languageTag}>{selectedTrack.name}</Text>
            </View>
            <TextInput
              value={code}
              onChangeText={(value) => { setCode(value); setCodeResult(null); }}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              textAlignVertical="top"
              style={styles.editor}
              accessibilityLabel="Code editor"
            />
            <TouchableOpacity style={styles.runButton} onPress={runCode}>
              <Text style={styles.runButtonText}>▶  CHECK CODE</Text>
            </TouchableOpacity>
            {codeResult && (
              <Text style={codeResult.ok ? styles.successText : styles.noticeText}>
                {codeResult.message}
              </Text>
            )}
          </View>

          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>QUICK QUIZ</Text>
            <Text style={styles.question}>{lesson.quiz.question}</Text>
            {lesson.quiz.options.map((option, index) => {
              const active = selectedAnswer === index;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => { setSelectedAnswer(index); setQuizResult(null); }}
                  style={[styles.option, active && styles.optionActive]}
                >
                  <Text style={[styles.optionLetter, active && styles.green]}>{String.fromCharCode(65 + index)}</Text>
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={styles.primaryButton} onPress={submitQuiz}>
              <Text style={styles.primaryButtonText}>SUBMIT ANSWER</Text>
            </TouchableOpacity>
            {quizResult && (
              <Text style={quizResult.ok ? styles.successText : styles.noticeText}>{quizResult.message}</Text>
            )}
          </View>
          <Text style={styles.footerNote}>Your progress is saved on this device.</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.homeContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
            <Text style={styles.tagline}>LEARN TO CODE. ONE STEP AT A TIME.</Text>
          </View>
          <View style={styles.lighthouseMark}><Text style={styles.lighthouseIcon}>⌁</Text></View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>WELCOME, BUILDER</Text>
          <Text style={styles.heroTitle}>Your next skill{ "\n" }starts <Text style={styles.green}>here.</Text></Text>
          <Text style={styles.heroCopy}>Pick a track. Learn the basics. Write real code.</Text>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>YOUR LEARNING JOURNEY</Text>
            <Text style={styles.progressValue}>{progress}%</Text>
          </View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: progress + "%" }]} /></View>
          <Text style={styles.progressCaption}>{completedCount} lessons completed</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeading}>CHOOSE YOUR TRACK</Text>
          <Text style={styles.trackCount}>08 TRACKS</Text>
        </View>
        <View style={styles.trackGrid}>
          {TRACKS.map((track) => {
            const count = (LESSONS[track.id] || []).length;
            return (
              <TouchableOpacity key={track.id} style={styles.trackCard} onPress={() => openTrack(track)}>
                <View style={[styles.trackSymbol, { borderColor: track.color + "70" }]}>
                  <Text style={[styles.trackSymbolText, { color: track.color }]}>{track.symbol}</Text>
                </View>
                <Text style={styles.trackName}>{track.name}</Text>
                <Text style={styles.trackDescription}>{track.description}</Text>
                <View style={styles.trackBottom}>
                  <Text style={styles.lessonCount}>{count} {count === 1 ? "LESSON" : "LESSONS"}</Text>
                  <Text style={styles.arrow}>↗</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.footerNote}>FISH_IT • BUILT FOR CURIOUS MINDS</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  homeContent: { padding: 22, paddingBottom: 44 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 28, marginTop: 8 },
  brand: { color: "#F3F8EF", fontSize: 28, fontWeight: "900", letterSpacing: 1.5 },
  brandSmall: { color: "#F3F8EF", fontSize: 16, fontWeight: "900", letterSpacing: 1 },
  green: { color: GREEN },
  tagline: { color: MUTED, fontSize: 9, letterSpacing: 1.5, marginTop: 4, fontWeight: "700" },
  lighthouseMark: { width: 48, height: 48, borderWidth: 1, borderColor: "#35502B", borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: "#101B0D" },
  lighthouseIcon: { color: GREEN, fontSize: 31, fontWeight: "900" },
  hero: { borderWidth: 1, borderColor: "#263923", backgroundColor: "#0B1209", borderRadius: 22, padding: 20, marginBottom: 30 },
  eyebrow: { color: GREEN, fontSize: 10, fontWeight: "900", letterSpacing: 2 },
  heroTitle: { color: "#F4F8F0", fontSize: 37, fontWeight: "900", lineHeight: 42, marginTop: 12 },
  heroCopy: { color: "#AAB7A4", fontSize: 13, marginTop: 10, lineHeight: 20 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginTop: 24, marginBottom: 9 },
  progressLabel: { color: MUTED, fontSize: 9, fontWeight: "800", letterSpacing: 1.2 },
  progressValue: { color: GREEN, fontWeight: "900", fontSize: 11 },
  progressTrack: { height: 6, borderRadius: 6, backgroundColor: "#243021", overflow: "hidden" },
  progressFill: { height: 6, backgroundColor: GREEN, borderRadius: 6 },
  progressCaption: { color: MUTED, fontSize: 10, marginTop: 8 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sectionHeading: { color: "#F0F5EC", fontSize: 13, fontWeight: "900", letterSpacing: 1.3 },
  trackCount: { color: GREEN, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  trackGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  trackCard: { width: "48.2%", minHeight: 177, backgroundColor: "#0C110B", borderWidth: 1, borderColor: "#202D1D", borderRadius: 17, padding: 14, marginBottom: 12 },
  trackSymbol: { width: 38, height: 38, borderWidth: 1, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: "#111A0F", marginBottom: 12 },
  trackSymbolText: { fontSize: 13, fontWeight: "900" },
  trackName: { color: "#F0F5EC", fontSize: 15, fontWeight: "800" },
  trackDescription: { color: "#91A18D", fontSize: 10, lineHeight: 15, marginTop: 6, minHeight: 31 },
  trackBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  lessonCount: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1 },
  arrow: { color: GREEN, fontSize: 17 },
  footerNote: { color: "#52604E", textAlign: "center", fontSize: 9, letterSpacing: 1.1, marginTop: 22 },
  topBar: { height: 56, paddingHorizontal: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#1A2518" },
  backButton: { paddingVertical: 8, paddingRight: 16 },
  backText: { color: GREEN, fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  lessonContent: { padding: 20, paddingBottom: 48 },
  lessonTitle: { color: "#F4F8F0", fontSize: 30, fontWeight: "900", marginTop: 10 },
  level: { color: MUTED, fontSize: 12, marginTop: 5, marginBottom: 22 },
  panel: { backgroundColor: "#0B1109", borderWidth: 1, borderColor: "#23321F", borderRadius: 17, padding: 16, marginBottom: 14 },
  sectionTitle: { color: GREEN, fontSize: 10, fontWeight: "900", letterSpacing: 1.5, marginBottom: 11 },
  body: { color: "#D3DDD0", fontSize: 14, lineHeight: 22 },
  codeHeader: { flexDirection: "row", justifyContent: "space-between" },
  languageTag: { color: MUTED, fontSize: 10 },
  editor: { minHeight: 145, backgroundColor: "#050805", borderWidth: 1, borderColor: "#263723", borderRadius: 10, color: "#C9F99D", padding: 13, fontSize: 13, lineHeight: 20, fontFamily: "monospace" },
  runButton: { backgroundColor: "#24391A", borderWidth: 1, borderColor: "#537D35", borderRadius: 10, padding: 13, alignItems: "center", marginTop: 11 },
  runButtonText: { color: GREEN, fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  question: { color: "#F1F5ED", fontSize: 15, fontWeight: "700", lineHeight: 22, marginBottom: 13 },
  option: { flexDirection: "row", alignItems: "center", padding: 12, borderWidth: 1, borderColor: "#263322", borderRadius: 10, marginBottom: 8, backgroundColor: "#080D07" },
  optionActive: { borderColor: GREEN, backgroundColor: "#14200F" },
  optionLetter: { color: MUTED, fontSize: 11, fontWeight: "900", width: 25 },
  optionText: { color: "#D6E0D2", fontSize: 12, flex: 1 },
  primaryButton: { backgroundColor: GREEN, borderRadius: 10, padding: 14, alignItems: "center", marginTop: 8 },
  primaryButtonText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  successText: { color: GREEN, fontSize: 12, lineHeight: 19, marginTop: 12 },
  noticeText: { color: "#F2C77B", fontSize: 12, lineHeight: 19, marginTop: 12 },
});
