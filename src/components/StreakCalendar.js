import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { localDateKey } from "../engine/streaks";

export default function StreakCalendar({ activityDates = [] }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return { key: localDateKey(date), label: date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2) };
  });
  return (
    <View style={styles.row}>
      {days.map((day) => {
        const active = activityDates.includes(day.key);
        return (
          <View key={day.key} style={styles.day}>
            <View style={[styles.dot, active && styles.active]}><Text style={[styles.check, active && styles.checkActive]}>{active ? "✓" : "·"}</Text></View>
            <Text style={styles.label}>{day.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 14, marginBottom: 16 },
  day: { alignItems: "center", minWidth: 30 },
  dot: { width: 27, height: 27, borderRadius: 14, backgroundColor: "#202A1B", borderWidth: 1, borderColor: "#34432C", alignItems: "center", justifyContent: "center" },
  active: { backgroundColor: "#A7FF35", borderColor: "#A7FF35" },
  check: { color: "#819078", fontSize: 13, fontWeight: "900" },
  checkActive: { color: "#091006" },
  label: { color: "#91A18D", fontSize: 8, marginTop: 5, fontWeight: "700" }
});
