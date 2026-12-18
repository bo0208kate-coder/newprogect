import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { INK, shared } from "../src/components/ui";

const SECTIONS: { title: string; body: string }[] = [
  { title: "使い方（チュートリアル）", body: "1. 設定タブで性別と身長を選ぶと、おすすめとサイズ表示が合います。\n2. アイドルタブで推しを登録すると、写真とおすすめコーデ（カタログ実商品のアレンジ提案）が自動で追加されます。\n3. 探すタブで検索・絞り込みをして、気に入ったコーデを保存します。\n4. コーデ詳細でアイテムごとに「持っている／欲しい」を付けると、あと買う分と買い物リストが自動で計算されます。\n5. コーデ帳で分類（未分類／着たい／試した／アーカイブ）して整理できます。比較は最大3件まで並べられます。" },
  { title: "コーデと写真について", body: "サンプルコーデは、写真の出典と色・明度チェックを通したものだけ掲載しています。自動追加コーデは本人の私服写真の再現ではなく、カタログの実商品で組んだアレンジ提案です。写真が表示されないコーデは、出典確認後に掲載します。無断で写真を取得することはありません。\nコーデ追加画面では、選んだ写真の色をアプリ内で解析して、トップス・ボトムス・シューズの色と色が近いカタログ商品を自動提案します。顔認識や人物の特定はせず、アイドル名の自動特定もできません。解析は端末内だけで行われ、写真は縮小して端末内に保存されます。" },
  { title: "コーデ自動更新について", body: "毎週月曜日がシステム一斉更新日です。登録アイドル全員分をまとめて更新し、月曜日以降に初めてアプリを開いたときに新着コーデが自動で追加されます。同じ週に二重更新はしません。今すぐ手動で更新することもできます。最終更新日と次回更新日（次の月曜日）も設定タブと探すタブに表示されます。\nこれは本人の新しい私服写真を取得するものではなく、カタログの実商品で組んだおすすめコーデ（アレンジ提案）の自動追加です。写真の無断取得や出典の捏造はしません。" },
  { title: "価格について", body: "価格は税込で、確認日を表示しています。確認から30日以上経過した商品には注意表示が出ます。購入前に商品ページで最新価格・在庫・サイズを確認してください。" },
  { title: "利用規約", body: "本アプリはコーデの保存・整理を目的とした個人利用向けツールです。掲載商品の購入は各店舗サイトで行われ、本アプリは販売を行いません。商品情報・価格・在庫の正確性を保証するものではありません。ユーザーが登録した写真URL・リンクの利用条件は、登録者自身で確認してください。" },
  { title: "プライバシー", body: "設定、登録アイドル、保存コーデ、手持ち状態、ブックマーク、着用記録、メモ・タグ、検索履歴はすべて端末内に保存されます。ログインは不要で、個人情報をサーバーへ送信しません。アイドル写真の自動取得では、名前とグループ名を使ってWikipedia等の公開APIを検索します。機種変更の際は、設定タブのバックアップ（JSONエクスポート／インポート）をご利用ください。" },
  { title: "アプリ情報", body: "K-POP私服コーデ帳 バージョン0.1.0\n推しの私服を、自分の身長で着るためのコーデ帳です。データは端末内保存のみで、ログイン不要です。" },
];

export default function Help() {
  const router = useRouter();
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="戻る"><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.kicker, { marginTop: 20 }]}>HELP</Text>
        <Text style={shared.title}>ヘルプ</Text>
        {SECTIONS.map((s) => (
          <View key={s.title}>
            <Text style={shared.section}>{s.title}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  body: { fontSize: 14, color: INK, lineHeight: 22 },
});
