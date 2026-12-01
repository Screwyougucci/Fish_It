import React from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#A7FF35";
const OPTIONS = [
  { value: "under13", title: "Under 13", detail: "No ads" },
  { value: "teen", title: "13–17", detail: "No ads" },
  { value: "adult", title: "18 or older", detail: "Limited ads may appear" },
  { value: "unspecified", title: "Prefer not to say", detail: "No ads" }
];

export default function AudienceGate({ onSelect }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <Text style={styles.eyebrow}>WELCOME TO YOUR LEARNING SPACE</Text>
        <Text style={styles.heading}>One quick age setting.</Text>
        <Text style={styles.copy}>Fish_It is built for learners of every age. Choose the age group that applies so we can use the right advertising settings.</Text>
        <Text style={styles.note}>Every course, lesson, project, and core feature stays available. We do not ask for your birthday.</Text>
        <View style={styles.options}>
          {OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              accessibilityRole="button"
              onPress={() => onSelect(option.value)}
              style={styles.option}
            >
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDetail}>{option.detail}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.footer}>Your selection is saved on this device and can be changed in Account settings.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  content: { flex: 1, justifyContent: "center", padding: 22 },
  brand: { color: "#F3F8EF", fontSize: 19, fontWeight: "900", letterSpacing: 1, textAlign: "center", marginBottom: 44 },
  green: { color: GREEN },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.5, textAlign: "center" },
  heading: { color: "#F4F8F0", fontSize: 28, lineHeight: 34, fontWeight: "900", textAlign: "center", marginTop: 10 },
  copy: { color: "#B9C5B3", fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 12 },
  note: { color: "#91A18D", fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 12 },
  options: { gap: 10, marginTop: 26 },
  option: { minHeight: 66, borderRadius: 13, borderWidth: 1, borderColor: "#33432B", backgroundColor: "#0B1209", paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  optionText: { flex: 1 },
  optionTitle: { color: "#F0F5EC", fontSize: 14, fontWeight: "800" },
  optionDetail: { color: "#91A18D", fontSize: 10, marginTop: 4 },
  arrow: { color: GREEN, fontSize: 22, fontWeight: "800" },
  footer: { color: "#71806B", fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 24 }
});
