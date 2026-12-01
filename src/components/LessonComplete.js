import React, { useEffect, useRef, useState } from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useInterstitialAd, useRewardedAd } from "react-native-google-mobile-ads";
import { AD_UNIT_IDS, initializeAdsAfterConsent } from "../services/ads";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function LessonComplete({ trackName, lessonTitle, xp, canEarnRewardedBonus, onRewardEarned, onContinue }) {
  const [adsReady, setAdsReady] = useState(false);
  const [adNote, setAdNote] = useState("");
  const interstitialShown = useRef(false);
  const rewardGranted = useRef(false);
  const interstitial = useInterstitialAd(AD_UNIT_IDS.interstitial || null, { requestNonPersonalizedAdsOnly: true });
  const rewarded = useRewardedAd(AD_UNIT_IDS.rewarded || null, { requestNonPersonalizedAdsOnly: true });

  useEffect(() => {
    let active = true;
    initializeAdsAfterConsent().then(() => {
      if (!active) return;
      setAdsReady(true);
      if (AD_UNIT_IDS.interstitial) interstitial.load();
      if (AD_UNIT_IDS.rewarded) rewarded.load();
    }).catch(() => {
      if (active) setAdNote("Ads are currently unavailable. You can continue learning.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (adsReady && interstitial.isLoaded && !interstitialShown.current) {
      interstitialShown.current = true;
      try {
        const showing = interstitial.show();
        if (showing?.catch) showing.catch(() => setAdNote("The full-screen ad could not be shown. You can continue learning."));
      } catch {
        setAdNote("The full-screen ad could not be shown. You can continue learning.");
      }
    }
  }, [adsReady, interstitial.isLoaded]);

  useEffect(() => {
    if (rewarded.isEarnedReward && !rewardGranted.current) {
      rewardGranted.current = true;
      onRewardEarned();
      setAdNote("Reward unlocked: +20 XP and the Builder badge!");
    }
  }, [rewarded.isEarnedReward, onRewardEarned]);

  const watchForBonus = () => {
    if (!canEarnRewardedBonus) return;
    if (!rewarded.isLoaded) {
      setAdNote("The bonus video is not ready yet. You can continue without it.");
      return;
    }
    setAdNote("Watch the optional video to earn +20 XP and a Builder badge. You do not need to click the ad.");
    try {
      const showing = rewarded.show();
      if (showing?.catch) showing.catch(() => setAdNote("The bonus video could not be shown. You can continue learning."));
    } catch {
      setAdNote("The bonus video could not be shown. You can continue learning.");
    }
  };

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
          <Text style={styles.xpValue}>+{xp} XP</Text>
          <Text style={styles.xpLabel}>LESSON REWARD</Text>
        </View>
        {canEarnRewardedBonus && AD_UNIT_IDS.rewarded ? (
          <TouchableOpacity onPress={watchForBonus} style={styles.rewardButton}>
            <Text style={styles.rewardTitle}>▶  WATCH OPTIONAL VIDEO</Text>
            <Text style={styles.rewardSub}>Earn +20 XP and unlock the Builder badge</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.dailyNote}>Your daily video bonus has already been claimed. Come back tomorrow.</Text>
        )}
        {adNote ? <Text style={styles.adNote}>{adNote}</Text> : null}
        <TouchableOpacity onPress={onContinue} style={styles.continueButton}>
          <Text style={styles.continueText}>CONTINUE LEARNING  →</Text>
        </TouchableOpacity>
        <Text style={styles.footer}>A full-screen ad may appear at this lesson break. You can continue when it closes; watching the bonus video is optional.</Text>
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
  rewardButton: { width: "100%", borderWidth: 1, borderColor: "#4C7532", borderRadius: 13, padding: 14, marginTop: 15, alignItems: "center", backgroundColor: "#101A0D" },
  rewardTitle: { color: GREEN, fontSize: 11, fontWeight: "900" },
  rewardSub: { color: MUTED, fontSize: 10, marginTop: 5, textAlign: "center" },
  dailyNote: { color: MUTED, fontSize: 10, marginTop: 15, textAlign: "center" },
  adNote: { color: "#B8C5B1", fontSize: 10, textAlign: "center", lineHeight: 15, marginTop: 12 },
  continueButton: { width: "100%", minHeight: 52, borderRadius: 13, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", marginTop: 20 },
  continueText: { color: "#091006", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  footer: { color: MUTED, fontSize: 9, textAlign: "center", lineHeight: 14, marginTop: 18 }
});
