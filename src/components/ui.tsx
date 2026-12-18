import React from "react";
import { GENDER_OPTIONS, TARGET_GENDER_OPTIONS, type GenderSetting, type TargetGender } from "../lib/types";
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
export const INK = "#111111"; export const PAPER = "#ffffff";
export const LIME = "#b6e61e"; export const LINE = "#dddddd"; export const MUTED = "#666666";
export function PhotoBlock({ uri, source, label, height = 220 }: { uri?: string; source?: ImageSourcePropType; label: string; height?: number }) {
  if (source) return <Image source={source} style={{ width: "100%", height }} resizeMode="cover" accessibilityLabel={label} />;
  if (uri) return <Image source={{ uri }} style={{ width: "100%", height }} resizeMode="cover" accessibilityLabel={label} />;
  return (
    <View style={[styles.placeholder, { height }]}>
      <Text style={styles.placeholderLabel}>{label}</Text>
      <Text style={styles.placeholderSub}>写真は出典確認後に掲載</Text>
    </View>
  );
}
export function LimeButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.btn} accessibilityRole="button" accessibilityLabel={label}><Text style={styles.btnText}>{label}</Text></Pressable>;
}
export function HeightPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const heights = Array.from({ length: 36 }, (_, i) => 150 + i);
  return (
    <View>
      <View style={styles.heightRow}>
        <Pressable style={styles.step} accessibilityRole="button" accessibilityLabel="身長を1cm下げる" onPress={() => onChange(Math.max(150, value - 1))}><Text style={styles.stepText}>−</Text></Pressable>
        <Text style={styles.heightNum}>{value}<Text style={styles.heightUnit}> cm</Text></Text>
        <Pressable style={styles.step} accessibilityRole="button" accessibilityLabel="身長を1cm上げる" onPress={() => onChange(Math.min(185, value + 1))}><Text style={styles.stepText}>＋</Text></Pressable>
      </View>
      <View style={styles.grid}>
        {heights.map((h) => (
          <Pressable key={h} onPress={() => onChange(h)} accessibilityRole="button" accessibilityLabel={`身長${h}cm`} accessibilityState={{ selected: h === value }} style={[styles.cell, h === value && styles.cellOn]}>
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

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} style={[shared.chip, on && shared.chipOn]}>
      <Text style={[shared.chipText, on && shared.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}
export function EmptyNote({ text, actionLabel, onAction }: { text: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View>
      <Text style={shared.empty}>{text}</Text>
      {!!actionLabel && !!onAction && (
        <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={actionLabel} style={{ marginTop: 12 }}>
          <Text style={shared.link}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
export const shared = StyleSheet.create({
  page: { flex: 1, backgroundColor: PAPER },
  inner: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  kicker: { fontSize: 12, letterSpacing: 3, fontWeight: "800", fontStyle: "italic", color: INK },
  title: { fontSize: 34, fontWeight: "800", color: INK, marginTop: 10, lineHeight: 42 },
  section: { fontSize: 20, fontWeight: "800", color: INK, marginTop: 32, marginBottom: 12 },
  meta: { fontSize: 13, color: MUTED, marginTop: 6, lineHeight: 19 },
  empty: { fontSize: 14, color: MUTED, marginTop: 16, lineHeight: 21 },
  chip: { borderWidth: 1, borderColor: INK, paddingHorizontal: 14, paddingVertical: 9, marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: INK },
  chipText: { fontSize: 14, fontWeight: "700", color: INK },
  chipTextOn: { color: LIME },
  link: { fontSize: 14, fontWeight: "700", textDecorationLine: "underline", color: INK },
  input: { borderBottomWidth: 1, borderColor: INK, paddingVertical: 14, fontSize: 16, marginBottom: 8, color: INK },
});

export function GenderPicker({ value, onChange }: { value: GenderSetting; onChange: (g: GenderSetting) => void }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {GENDER_OPTIONS.map((o) => <Chip key={o.value} label={o.label} on={value === o.value} onPress={() => onChange(o.value)} />)}
    </View>
  );
}
export function TargetGenderPicker({ value, onChange, only }: { value: TargetGender; onChange: (g: TargetGender) => void; only?: TargetGender }) {
  const options = only ? TARGET_GENDER_OPTIONS.filter((o) => o.value === only) : TARGET_GENDER_OPTIONS;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {options.map((o) => <Chip key={o.value} label={o.label} on={value === o.value} onPress={() => onChange(o.value)} />)}
    </View>
  );
}
