import React from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function LessonComplete({ trackName, lessonTitle, xp, onContinue }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <View style={styles.medal}><Text style={styles.medalText}>✓</Text></View>
        <Text style={styles.eyebrow}>LESSON COMPLETED</Text>
        <Text style={styles.heading}>Nice work.</Text>
        <Text style={styles.lesson}>{lessonTitle}</Text>
        <Text style={styles.track}>{trackName}</Text>
        <View style={styles.xpCard}>
          <Text style={styles.xpValue}>{xp > 0 ? "+" : ""}{xp} XP</Text>
          <Text style={styles.xpLabel}>{xp > 0 ? "LEARNING POINTS EARNED" : "PRACTICE COMPLETED"}</Text>
        </View>
        <Text style={styles.message}>XP is just a progress score. You never need XP, a purchase, or an ad to open a core Fish_It lesson.</Text>
        <TouchableOpacity accessibilityRole="button" onPress={onContinue} style={styles.continueButton}>
          <Text style={styles.continueText}>CONTINUE LEARNING  →</Text>
        </TouchableOpacity>
        <Text style={styles.footer}>Keep practicing. The skills you build matter more than the points.</Text>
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
  medalText: { color: "#091006", fontSize: 42, fontWeight: "900" },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 2 },
  heading: { color: "#F4F8F0", fontSize: 34, fontWeight: "900", marginTop: 9 },
  lesson: { color: "#E7EEE2", fontSize: 16, fontWeight: "800", textAlign: "center", marginTop: 12 },
  track: { color: MUTED, fontSize: 11, marginTop: 5 },
  xpCard: { width: "100%", backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 16, padding: 18, alignItems: "center", marginTop: 26 },
  xpValue: { color: "#FFD27A", fontSize: 30, fontWeight: "900" },
  xpLabel: { color: MUTED, fontSize: 8, fontWeight: "900", letterSpacing: 1.3, marginTop: 5 },
  message: { color: "#B9C5B3", fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 18 },
  continueButton: { width: "100%", minHeight: 52, borderRadius: 13, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", marginTop: 24 },
  continueText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  footer: { color: MUTED, fontSize: 9, textAlign: "center", lineHeight: 14, marginTop: 18 }
});
