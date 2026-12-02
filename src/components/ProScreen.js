import React from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function ProScreen({
  onBack,
  isConfigured,
  isPro,
  priceString,
  loading,
  error,
  ageGroup,
  onPurchase,
  onRestore
}) {
  const needsGuardian = ageGroup !== "adult";
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>‹  BACK</Text></TouchableOpacity>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <Text style={styles.proTag}>PRO</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>MORE ROOM TO BUILD</Text>
        <Text style={styles.heading}>{isPro ? "You're Pro." : "Go further with Pro."}</Text>
        <Text style={styles.subheading}>A small monthly plan that supports Fish_It and gives serious learners more space to practice.</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>FISH_IT PRO</Text>
          <Text style={styles.price}>{priceString || "$0.99 USD / month"}</Text>
          <Text style={styles.priceNote}>{priceString ? "Price shown by your app store" : "Target price; final price must be configured in Google Play or Apple App Store."}</Text>
          {[
            "Unlimited new lesson completions",
            "No Fish_It ads",
            "Extra mastery and review packs",
            "Advanced project challenges",
            "Offline course packs when available"
          ].map((item) => (
            <View key={item} style={styles.benefitRow}>
              <Text style={styles.check}>✓</Text>
              <Text style={styles.benefit}>{item}</Text>
            </View>
          ))}
        </View>

        {isPro ? (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>PRO IS ACTIVE</Text>
            <Text style={styles.statusCopy}>Your subscription is verified by the app store. Fish_It ads and the free daily lesson cap are disabled for this account.</Text>
          </View>
        ) : needsGuardian ? (
          <Text style={styles.guardianNote}>
            Purchases are not offered from under-18 or undisclosed-age learner profiles. Ask a parent or guardian to review purchases and use their own adult store account and payment settings. This age choice is self-selected, not verified.
          </Text>
        ) : (
          <>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={onPurchase}
              disabled={!isConfigured || loading}
              style={[styles.primary, (!isConfigured || loading) && styles.disabled]}
            >
              <Text style={styles.primaryText}>{loading ? "CHECKING STORE…" : "SUBSCRIBE TO PRO  →"}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={onRestore} disabled={!isConfigured || loading} style={styles.restore}>
              <Text style={styles.restoreText}>RESTORE PURCHASES</Text>
            </TouchableOpacity>
          </>
        )}

        {!isConfigured ? (
          <Text style={styles.setupNote}>Store checkout is not connected yet. The publisher must create the Fish_It Pro monthly product, configure the RevenueCat entitlement, and add the public SDK keys before adult-profile purchases can be made.</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.legal}>Renews monthly until cancelled. The store displays the final price and renewal terms before purchase. Manage or cancel through your Google Play or Apple account settings.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  header: { minHeight: 58, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#1A2518" },
  back: { color: MUTED, fontSize: 10, fontWeight: "900" },
  brand: { color: "#F3F8EF", fontSize: 17, fontWeight: "900" },
  green: { color: GREEN },
  proTag: { color: "#091006", backgroundColor: GREEN, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 8, fontWeight: "900" },
  content: { flex: 1, justifyContent: "center", padding: 21 },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.4, textAlign: "center" },
  heading: { color: "#F4F8F0", fontSize: 29, lineHeight: 35, fontWeight: "900", textAlign: "center", marginTop: 9 },
  subheading: { color: MUTED, fontSize: 12, lineHeight: 18, textAlign: "center", marginTop: 8 },
  card: { backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#38552A", borderRadius: 18, padding: 18, marginTop: 22 },
  cardTitle: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.2 },
  price: { color: "#F4F8F0", fontSize: 30, fontWeight: "900", marginTop: 7 },
  priceNote: { color: MUTED, fontSize: 9, marginBottom: 14 },
  benefitRow: { flexDirection: "row", alignItems: "center", marginTop: 11 },
  check: { color: GREEN, fontWeight: "900", fontSize: 14, marginRight: 10 },
  benefit: { color: "#DDE7D7", fontSize: 11, lineHeight: 16, flex: 1 },
  primary: { minHeight: 52, borderRadius: 12, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", marginTop: 18 },
  primaryText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 0.5 },
  disabled: { opacity: 0.35 },
  restore: { minHeight: 42, alignItems: "center", justifyContent: "center", marginTop: 4 },
  restoreText: { color: MUTED, fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  statusCard: { borderRadius: 13, borderWidth: 1, borderColor: "#38552A", backgroundColor: "#0B1209", padding: 14, marginTop: 18 },
  statusTitle: { color: GREEN, fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  statusCopy: { color: "#C2CEBB", fontSize: 10, lineHeight: 16, marginTop: 6 },
  guardianNote: { color: "#FFD27A", fontSize: 10, lineHeight: 15, marginTop: 14, textAlign: "center" },
  setupNote: { color: MUTED, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 11 },
  error: { color: "#FFC36C", fontSize: 10, lineHeight: 15, textAlign: "center", marginTop: 11 },
  legal: { color: "#71806B", fontSize: 8, lineHeight: 13, textAlign: "center", marginTop: 14 }
});
