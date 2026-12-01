import React from "react";
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { buildSkillTree } from "../engine/skillTree";

const GREEN = "#A7FF35";
const MUTED = "#91A18D";

export default function SkillTree({ tracks, lessonsByTrack, completed, xp, onOpenTrack, onBack }) {
  const trees = buildSkillTree(tracks, lessonsByTrack, completed);
  const total = trees.reduce((sum, tree) => sum + tree.totalCount, 0);
  const done = trees.reduce((sum, tree) => sum + tree.completedCount, 0);
  const available = trees.reduce((sum, tree) => sum + tree.nodes.filter((node) => node.status === "available").length, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>‹  HOME</Text></TouchableOpacity>
        <Text style={styles.brand}>FISH<Text style={styles.green}>_IT</Text></Text>
        <Text style={styles.xp}>⚡ {xp || 0} XP</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>YOUR DEVELOPER ROADMAP</Text>
        <Text style={styles.heading}>Skill tree</Text>
        <Text style={styles.description}>Choose a career, master each skill, and unlock the next milestone. Complete the previous skill to open the next node.</Text>
        <View style={styles.summary}>
          <View><Text style={styles.statValue}>{done}/{total}</Text><Text style={styles.statLabel}>SKILLS MASTERED</Text></View>
          <View><Text style={styles.statValue}>{available}</Text><Text style={styles.statLabel}>READY TO LEARN</Text></View>
          <View><Text style={styles.statValue}>{trees.length}</Text><Text style={styles.statLabel}>CAREER PATHS</Text></View>
        </View>
        {trees.map((tree) => (
          <View key={tree.id} style={styles.trackCard}>
            <TouchableOpacity onPress={() => onOpenTrack(tree)} style={styles.trackHeader}>
              <View style={[styles.trackIcon, { borderColor: (tree.color || GREEN) + "99" }]}><Text style={[styles.trackSymbol, { color: tree.color || GREEN }]}>{tree.symbol}</Text></View>
              <View style={styles.trackInfo}>
                <Text style={styles.trackName}>{tree.name}</Text>
                <Text style={styles.trackDescription}>{tree.description}</Text>
                <View style={styles.progressTrack}><View style={[styles.progressFill, { width: tree.progress + "%", backgroundColor: tree.color || GREEN }]} /></View>
                <Text style={styles.progressLabel}>{tree.completedCount}/{tree.totalCount} skills • {tree.progress}% complete</Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
            {tree.stages.map((stage) => (
              <View key={stage.title} style={styles.stage}>
                <Text style={styles.stageTitle}>{stage.title}</Text>
                {stage.nodes.map((node) => (
                  <View key={node.id} style={styles.nodeRow}>
                    <View style={[styles.node, node.status === "completed" && styles.nodeDone, node.status === "locked" && styles.nodeLocked]}>
                      <Text style={[styles.nodeMark, node.status === "completed" && styles.nodeMarkDone]}>{node.status === "completed" ? "✓" : node.status === "locked" ? "·" : "◆"}</Text>
                    </View>
                    <View style={styles.nodeText}>
                      <Text style={[styles.nodeName, node.status === "locked" && styles.lockedText]}>{node.title}</Text>
                      <Text style={styles.nodeStatus}>{node.status === "completed" ? "MASTERED" : node.status === "available" ? "AVAILABLE NOW" : "LOCKED • COMPLETE THE PREVIOUS SKILL"}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ))}
            <TouchableOpacity style={styles.openButton} onPress={() => onOpenTrack(tree)}>
              <Text style={styles.openButtonText}>OPEN {tree.name.toUpperCase()} PATH  ›</Text>
            </TouchableOpacity>
          </View>
        ))}
        <Text style={styles.footer}>Skill progress follows completed lessons and is included in your existing saved progress.</Text>
      </ScrollView>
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
  content: { padding: 18, paddingBottom: 36 },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.5 },
  heading: { color: "#F4F8F0", fontSize: 30, fontWeight: "900", marginTop: 9 },
  description: { color: "#AAB7A4", fontSize: 12, lineHeight: 19, marginTop: 6 },
  summary: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#263820", borderRadius: 14, padding: 15, marginTop: 18, marginBottom: 18 },
  statValue: { color: "#F4F8F0", fontSize: 20, fontWeight: "900" },
  statLabel: { color: MUTED, fontSize: 8, fontWeight: "800", marginTop: 4 },
  trackCard: { backgroundColor: "#0B1209", borderWidth: 1, borderColor: "#263820", borderRadius: 16, padding: 14, marginBottom: 14 },
  trackHeader: { flexDirection: "row", alignItems: "center" },
  trackIcon: { width: 42, height: 42, borderWidth: 1, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 11 },
  trackSymbol: { fontSize: 12, fontWeight: "900" },
  trackInfo: { flex: 1 },
  trackName: { color: "#F4F8F0", fontSize: 15, fontWeight: "900" },
  trackDescription: { color: MUTED, fontSize: 10, lineHeight: 15, marginTop: 4 },
  progressTrack: { height: 5, backgroundColor: "#202B1C", borderRadius: 4, overflow: "hidden", marginTop: 9 },
  progressFill: { height: 5, borderRadius: 4 },
  progressLabel: { color: MUTED, fontSize: 8, marginTop: 4 },
  arrow: { color: GREEN, fontSize: 24, marginLeft: 8 },
  stage: { borderTopWidth: 1, borderTopColor: "#1B2818", marginTop: 13, paddingTop: 10 },
  stageTitle: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1, marginBottom: 8 },
  nodeRow: { flexDirection: "row", alignItems: "center", marginVertical: 6 },
  node: { width: 25, height: 25, borderRadius: 13, backgroundColor: "#1D3515", borderWidth: 1, borderColor: "#527A36", alignItems: "center", justifyContent: "center", marginRight: 9 },
  nodeDone: { backgroundColor: GREEN, borderColor: GREEN },
  nodeLocked: { backgroundColor: "#151A13", borderColor: "#30392B" },
  nodeMark: { color: "#D8F5C4", fontSize: 9, fontWeight: "900" },
  nodeMarkDone: { color: "#081006" },
  nodeText: { flex: 1 },
  nodeName: { color: "#EAF1E4", fontSize: 11, fontWeight: "700" },
  lockedText: { color: "#74806F" },
  nodeStatus: { color: MUTED, fontSize: 7, marginTop: 3, letterSpacing: 0.5 },
  openButton: { borderWidth: 1, borderColor: "#456B2F", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 14 },
  openButtonText: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  footer: { color: MUTED, fontSize: 10, lineHeight: 16, marginTop: 6, textAlign: "center" }
});
