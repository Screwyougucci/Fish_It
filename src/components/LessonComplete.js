import React from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function LessonComplete({
  trackName,
  lessonTitle,
  xp,
  masterySummary,
  alreadyCompleted = false,
  onContinue,
  onRetry
}) {
  const passed = masterySummary?.passed === true;
  const replay = alreadyCompleted && !passed;
  const canContinue = passed || replay;
  const score = masterySummary?.percentage ?? null;
  const correct = masterySummary?.correctFirstTry ?? null;
  const total = masterySummary?.totalQuestions ?? null;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <View style={[styles.medal, !passed && styles.reviewMedal]}>
          <Text style={styles.medalText}>{passed ? "✓" : "↻"}</Text>
        </View>
        <Text style={styles.eyebrow}>{passed ? "MASTERY CHECK PASSED" : replay ? "PRACTICE REPLAY" : "MORE PRACTICE NEEDED"}</Text>
        <Text style={styles.heading}>{passed ? "Nice work." : replay ? "Good practice." : "Keep learning."}</Text>
        <Text style={styles.lesson}>{lessonTitle}</Text>
        <Text style={styles.track}>{trackName}</Text>

        {score !== null && (
          <View style={styles.scoreCard}>
            <Text style={styles.scoreValue}>{score}%</Text>
            <Text style={styles.scoreLabel}>FIRST-TRY MASTERY SCORE</Text>
            <Text style={styles.scoreDetail}>{correct} of {total} correct on the first attempt · 75% required</Text>
          </View>
        )}

        {Array.isArray(masterySummary?.missedQuestions) && masterySummary.missedQuestions.length > 0 ? (
          <View style={styles.reviewList}>
            <Text style={styles.reviewHeading}>REVIEW THESE CONCEPTS</Text>
            {masterySummary.missedQuestions.map((item) => (
              <View key={item.id} style={styles.reviewItem}>
                <Text style={styles.reviewQuestion}>{item.question}</Text>
                <Text style={styles.reviewExplanation}>{item.explanation}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {canContinue ? (
          <View style={styles.xpCard}>
            <Text style={styles.xpValue}>{xp > 0 ? "+" : ""}{xp} XP</Text>
            <Text style={styles.xpLabel}>{xp > 0 ? "LEARNING POINTS EARNED" : replay ? "NO DUPLICATE XP FOR REPLAYS" : "PRACTICE COMPLETED"}</Text>
          </View>
        ) : (
          <Text style={styles.message}>
            Your lesson is not marked complete yet. Review the key idea and practice examples, then try the mastery quiz again. Replays do not use another daily lesson slot.
          </Text>
        )}

        {canContinue ? (
          <TouchableOpacity accessibilityRole="button" onPress={onContinue} style={styles.continueButton}>
            <Text style={styles.continueText}>CONTINUE LEARNING  →</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity accessibilityRole="button" onPress={onRetry} style={styles.continueButton}>
              <Text style={styles.continueText}>RETRY MASTERY QUIZ  →</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={onContinue} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>BACK TO COURSE</Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.footer}>XP tracks progress, but mastery comes from understanding and applying the skill.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  brand: { color: "#F3F8EF", fontSize: 18, fontWeight: "900", letterSpacing: 1 },
  green: { color: GREEN },
  medal: { width: 82, height: 82, borderRadius: 42, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", marginTop: 35, marginBottom: 23 },
  reviewMedal: { backgroundColor: "#FFD27A" },
  medalText: { color: "#091006", fontSize: 42, fontWeight: "900" },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 2 },
  heading: { color: "#F4F8F0", fontSize: 34, fontWeight: "900", marginTop: 9 },
  lesson: { color: "#E7EEE2", fontSize: 16, fontWeight: "800", textAlign: "center", marginTop: 12 },
  track: { color: MUTED, fontSize: 11, marginTop: 5 },
  scoreCard: { width: "100%", backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 16, padding: 18, alignItems: "center", marginTop: 24 },
  reviewList: { width: "100%", marginTop: 14, maxHeight: 210, backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38432E", borderRadius: 12, padding: 12 },
  reviewHeading: { color: "#FFD27A", fontSize: 8, fontWeight: "900", letterSpacing: 1.1, marginBottom: 8 },
  reviewItem: { borderTopWidth: 1, borderTopColor: "#263321", paddingTop: 8, marginTop: 6 },
  reviewQuestion: { color: "#E7EEE2", fontSize: 10, fontWeight: "800", lineHeight: 15 },
  reviewExplanation: { color: MUTED, fontSize: 9, lineHeight: 14, marginTop: 4 },
  scoreValue: { color: GREEN, fontSize: 34, fontWeight: "900" },
  scoreLabel: { color: MUTED, fontSize: 8, fontWeight: "900", letterSpacing: 1.3, marginTop: 5 },
  scoreDetail: { color: "#D0DBCA", fontSize: 10, lineHeight: 16, textAlign: "center", marginTop: 8 },
  xpCard: { width: "100%", backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 16, padding: 18, alignItems: "center", marginTop: 14 },
  xpValue: { color: "#FFD27A", fontSize: 30, fontWeight: "900" },
  xpLabel: { color: MUTED, fontSize: 8, fontWeight: "900", letterSpacing: 1.3, marginTop: 5 },
  message: { color: "#B9C5B3", fontSize: 11, lineHeight: 18, textAlign: "center", marginTop: 19 },
  continueButton: { width: "100%", minHeight: 52, borderRadius: 13, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", marginTop: 24 },
  continueText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  secondaryButton: { width: "100%", minHeight: 46, borderRadius: 12, borderWidth: 1, borderColor: "#33432B", alignItems: "center", justifyContent: "center", marginTop: 9 },
  secondaryText: { color: "#DBE6D6", fontSize: 10, fontWeight: "800" },
  footer: { color: MUTED, fontSize: 9, textAlign: "center", lineHeight: 14, marginTop: 18 }
});
