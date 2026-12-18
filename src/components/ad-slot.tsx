import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { AD_CONFIG } from "../lib/ads";
import { LINE, MUTED } from "./ui";

// 広告枠。審査が通るまではプレースホルダー表示のみで、広告コードは読み込まない。
// TODO(審査後): AD_CONFIG.enabled を true にし、Webではここに
// AdSenseの <ins class="adsbygoogle"> 相当を差し込む（app/+html.tsx にスクリプト追加）。
export function AdSlot({ slot, label = "広告" }: { slot: string; label?: string }) {
  if (!AD_CONFIG.enabled && !AD_CONFIG.showPlaceholder) return null;
  return (
    <View style={styles.box} accessibilityLabel={`${label}枠`}>
      <Text style={styles.kicker}>AD</Text>
      <Text style={styles.text}>{AD_CONFIG.enabled ? label : `${label}枠（審査後に配信開始）`}</Text>
      {!!AD_CONFIG.slots[slot] && <Text style={styles.slot}>{slot}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({
  box: {
    borderWidth: 1, borderColor: LINE, borderStyle: "dashed",
    alignItems: "center", justifyContent: "center",
    paddingVertical: 28, marginTop: 32, backgroundColor: "#fafafa",
  },
  kicker: { fontSize: 10, fontWeight: "800", letterSpacing: 3, color: MUTED },
  text: { fontSize: 12, color: MUTED, marginTop: 6 },
  slot: { fontSize: 10, color: MUTED, marginTop: 2 },
});
