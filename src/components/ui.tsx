import React from "react";
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
export const INK = "#111111"; export const PAPER = "#ffffff";
export const LIME = "#b6e61e"; export const LINE = "#dddddd"; export const MUTED = "#666666";
export function PhotoBlock({ uri, source, label, height = 220 }: { uri?: string; source?: ImageSourcePropType; label: string; height?: number }) {
  if (source) return <Image source={source} style={{ width: "100%", height }} resizeMode="cover" />;
  if (uri) return <Image source={{ uri }} style={{ width: "100%", height }} resizeMode="cover" />;
  return (
    <View style={[styles.placeholder, { height }]}>
      <Text style={styles.placeholderLabel}>{label}</Text>
      <Text style={styles.placeholderSub}>写真は出典確認後に掲載</Text>
    </View>
  );
}
export function LimeButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.btn}><Text style={styles.btnText}>{label}</Text></Pressable>;
}
export function HeightPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const heights = Array.from({ length: 36 }, (_, i) => 150 + i);
  return (
    <View>
      <View style={styles.heightRow}>
        <Pressable style={styles.step} onPress={() => onChange(Math.max(150, value - 1))}><Text style={styles.stepText}>−</Text></Pressable>
        <Text style={styles.heightNum}>{value}<Text style={styles.heightUnit}> cm</Text></Text>
        <Pressable style={styles.step} onPress={() => onChange(Math.min(185, value + 1))}><Text style={styles.stepText}>＋</Text></Pressable>
      </View>
      <View style={styles.grid}>
        {heights.map((h) => (
          <Pressable key={h} onPress={() => onChange(h)} style={[styles.cell, h === value && styles.cellOn]}>
            <Text style={[styles.cellText, h === value && styles.cellTextOn]}>{h}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  placeholder: { width: "100%", backgroundColor: INK, justifyContent: "flex-end", padding: 16 },
  placeholderLabel: { color: PAPER, fontSize: 22, fontWeight: "700" },
  placeholderSub: { color: LIME, fontSize: 12, marginTop: 4 },
  btn: { backgroundColor: INK, paddingVertical: 16, alignItems: "center" },
  btnText: { color: LIME, fontSize: 16, fontWeight: "700" },
  heightRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 16 },
  step: { borderWidth: 1, borderColor: INK, width: 56, height: 56, alignItems: "center", justifyContent: "center" },
  stepText: { fontSize: 26, fontWeight: "700", color: INK },
  heightNum: { fontSize: 56, fontWeight: "800", fontStyle: "italic", color: INK },
  heightUnit: { fontSize: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: "16.66%", paddingVertical: 10, alignItems: "center", borderTopWidth: 1, borderColor: LINE },
  cellOn: { backgroundColor: LIME },
  cellText: { fontSize: 14, color: INK }, cellTextOn: { fontWeight: "800" },
});
