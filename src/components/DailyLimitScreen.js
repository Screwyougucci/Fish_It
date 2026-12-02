import React from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function DailyLimitScreen({ completedCount = 5, limit = 5, isPro = false, onBackToCourse, onHome, onUpgrade }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <View style={styles.meter}>
          <Text style={styles.meterValue}>{Math.min(completedCount, limit)}/{limit}</Text>
          <Text style={styles.meterLabel}>FREE LESSONS COMPLETED TODAY</Text>
        </View>
        <Text style={styles.eyebrow}>DAILY LEARNING GOAL REACHED</Text>
        <Text style={styles.heading}>Great work today.</Text>
        <Text style={styles.copy}>You've finished today's five free lessons. Each lesson includes an eight-question mastery quiz and a hands-on practice mission, so take time to review what you've learned.</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>WHAT HAPPENS NEXT?</Text>
          <Text style={styles.infoText}>Your free lesson allowance refreshes daily. Your completed lessons, XP, streak, and projects stay saved.</Text>
        </View>
        <Text style={styles.plusTitle}>FISH_IT PRO</Text>
        <Text style={styles.plusCopy}>{isPro ? "Your Pro plan is active. Contact support if your account still shows a daily limit." : "Upgrade for unlimited daily lessons, no ads, extra mastery practice, and advanced project packs."}</Text>
        {!isPro ? <TouchableOpacity accessibilityRole="button" onPress={onUpgrade} style={styles.proButton}><Text style={styles.proButtonText}>VIEW PRO — TARGET PRICE $0.99/MONTH</Text></TouchableOpacity> : null}
        <TouchableOpacity accessibilityRole="button" onPress={onBackToCourse} style={styles.primary}>
          <Text style={styles.primaryText}>BACK TO MY COURSE</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={onHome} style={styles.secondary}>
          <Text style={styles.secondaryText}>RETURN HOME</Text>
        </TouchableOpacity>
        <Text style={styles.footer}>No ad, XP purchase, or video is required to refresh your free lessons.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  content: { flex: 1, justifyContent: "center", padding: 23 },
  brand: { color: "#F3F8EF", fontSize: 18, fontWeight: "900", textAlign: "center", letterSpacing: 1, marginBottom: 28 },
  green: { color: GREEN },
  meter: { width: 112, height: 112, borderRadius: 58, borderWidth: 5, borderColor: GREEN, alignSelf: "center", alignItems: "center", justifyContent: "center", marginBottom: 24, backgroundColor: "#10190D" },
  meterValue: { color: "#F4F8F0", fontSize: 29, fontWeight: "900" },
  meterLabel: { color: MUTED, fontSize: 7, fontWeight: "900", textAlign: "center", marginTop: 4 },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.5, textAlign: "center" },
  heading: { color: "#F4F8F0", fontSize: 31, fontWeight: "900", textAlign: "center", marginTop: 9 },
  copy: { color: "#B9C5B3", fontSize: 12, lineHeight: 19, textAlign: "center", marginTop: 12 },
  infoCard: { backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 14, padding: 15, marginTop: 23 },
  infoTitle: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1, marginBottom: 7 },
  infoText: { color: "#CFD9C9", fontSize: 11, lineHeight: 17 },
  plusTitle: { color: "#F4F8F0", fontSize: 12, fontWeight: "900", letterSpacing: 1, marginTop: 22 },
  plusCopy: { color: MUTED, fontSize: 10, lineHeight: 16, marginTop: 5 },
  proButton: { minHeight: 42, borderRadius: 10, borderWidth: 1, borderColor: GREEN, justifyContent: "center", alignItems: "center", marginTop: 10, paddingHorizontal: 8 },
  proButtonText: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 0.2 },
  primary: { minHeight: 50, borderRadius: 12, backgroundColor: GREEN, justifyContent: "center", alignItems: "center", marginTop: 22 },
  primaryText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 0.5 },
  secondary: { minHeight: 46, borderRadius: 12, borderWidth: 1, borderColor: "#33432B", justifyContent: "center", alignItems: "center", marginTop: 9 },
  secondaryText: { color: "#DBE6D6", fontSize: 10, fontWeight: "800" },
  footer: { color: "#71806B", fontSize: 9, textAlign: "center", marginTop: 15, lineHeight: 14 }
});
