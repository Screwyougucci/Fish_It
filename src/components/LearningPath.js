import React from "react";
import AdBanner from "./AdBanner";
import { ADS_ENABLED, canRequestAdsForAgeGroup } from "../services/ads";
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function LearningPath({ track, lessons, completed, xp, onOpen, onBack, BottomNav, ageGroup, dailyLessonsRemaining = 5, proActive = false }) {
  const count = lessons.filter((lesson) => completed?.[lesson.id]).length;
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>‹  ALL TRACKS</Text></TouchableOpacity>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <Text style={styles.xp}>⚡ {xp} XP</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>YOUR LEARNING ADVENTURE</Text>
        <Text style={styles.heading}>{track.name}</Text>
        <Text style={styles.description}>{track.description}</Text>
        <Text style={styles.dailyAllowance}>{proActive ? "PRO ACTIVE · UNLIMITED LESSONS · NO ADS" : dailyLessonsRemaining + " OF 5 FREE LESSONS LEFT TODAY"}</Text>
        <View style={styles.unit}><Text style={styles.eyebrow}>UNIT 1 • THE BASICS</Text><Text style={styles.muted}>{count}/{lessons.length} COMPLETE</Text></View>
        {lessons.map((lesson, index) => {
          const done = Boolean(completed?.[lesson.id]);
          const locked = index > 0 && !completed?.[lessons[index - 1].id];\n          const questionCount = Array.isArray(lesson.quiz?.questions) ? lesson.quiz.questions.length : (lesson.quiz?.question ? 1 : 0);
          return (
            <View key={lesson.id} style={styles.nodeRow}>
              <View style={[styles.circle, done && styles.done, locked && styles.locked]}><Text style={styles.circleText}>{done ? "✓" : locked ? "·" : index + 1}</Text></View>
              <TouchableOpacity disabled={locked} onPress={() => onOpen(index)} style={[styles.card, locked && styles.cardLocked]}>
                <Text style={styles.kicker}>{done ? "COMPLETED" : locked ? "COMPLETE THE PREVIOUS LESSON" : index === 0 ? "START HERE" : "NEXT LESSON"}</Text>
                <Text style={styles.title}>{lesson.title}</Text>
                <Text style={styles.lessonDescription}>{lesson.explanation}</Text>
                <Text style={styles.lessonMeta}>{questionCount} {questionCount === 1 ? "PRACTICE QUESTION" : "PRACTICE QUESTIONS"}</Text>
              </TouchableOpacity>
            </View>
          );
        })}
        {ADS_ENABLED && canRequestAdsForAgeGroup(ageGroup, proActive) ? <View style={styles.adSlot}><Text style={styles.adLabel}>ADVERTISEMENT</Text><AdBanner ageGroup={ageGroup} isPro={proActive} placement="course_banner" /></View> : null}
      </ScrollView>
      {BottomNav ? <BottomNav screen="path" /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  topBar: { minHeight: 58, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#1A2518" },
  back: { color: GREEN, fontSize: 10, fontWeight: "900" },
  brand: { color: "#F3F8EF", fontSize: 17, fontWeight: "900" },
  green: { color: GREEN },
  xp: { color: "#FFD27A", fontSize: 10, fontWeight: "900" },
  content: { padding: 19, paddingBottom: 36 },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.5 },
  heading: { color: "#F4F8F0", fontSize: 30, fontWeight: "900", marginTop: 9 },
  description: { color: "#AAB7A4", fontSize: 12, lineHeight: 19, marginTop: 6 },
  dailyAllowance: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1, marginTop: 12 },
  unit: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 27, marginBottom: 14 },
  muted: { color: MUTED, fontSize: 9 },
  nodeRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  circle: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#203419", borderWidth: 1, borderColor: "#547A35", alignItems: "center", justifyContent: "center", marginRight: 11 },
  done: { backgroundColor: GREEN, borderColor: GREEN },
  locked: { backgroundColor: "#151A13", borderColor: "#30392B" },
  circleText: { color: "#F4F8F0", fontSize: 12, fontWeight: "900" },
  card: { flex: 1, borderWidth: 1, borderColor: "#314A27", backgroundColor: "#0B1209", borderRadius: 14, padding: 13 },
  cardLocked: { opacity: 0.5 },
  kicker: { color: GREEN, fontSize: 8, fontWeight: "900", letterSpacing: 1.1 },
  title: { color: "#F1F5ED", fontSize: 14, fontWeight: "800", marginTop: 5 },
  lessonDescription: { color: MUTED, fontSize: 10, lineHeight: 15, marginTop: 5 },
  lessonMeta: { color: "#D4C58D", fontSize: 8, fontWeight: "900", marginTop: 9, letterSpacing: 0.5 },
  adSlot: { borderWidth: 1, borderColor: "#263321", borderRadius: 12, padding: 10, marginTop: 18, alignItems: "center" },
  adLabel: { color: MUTED, fontSize: 8, fontWeight: "900", letterSpacing: 1 }
});
