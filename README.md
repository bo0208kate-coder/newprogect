# K-POP私服コーデ帳（Expo / App Store版）

推しの私服コーデを、利用者自身の身長で着られる形に変えて見せるiOSアプリ。
既存のMuse Space版は試作・仕様の土台で、本番はこのExpoプロジェクトとして作る。既存Spaceは変更・削除しない。

## 現在の状態
- 画面：初期設定（身長150〜185cm、初期値170cm、ゲージなし）／トップ（ランキング20コーデ、メンバー絞り込み）／コーデ詳細（採点内訳、商品・価格・直リンク・出典）／アイドル登録（写真自動取得＋出典、失敗時手入力）
- 保存：AsyncStorage（身長設定・登録アイドル）。アプリを閉じても残る
- 写真：コーデ20枚・商品33枚をdata URI同梱（原本JPEGはローカル控え assets/）
- 検証済み（2026-12-18）：`npm install` 成功、`tsc --noEmit` 通過、`expo export --platform ios` バンドル成功
- 未確認：iPhone実機（Expo Go）での表示・操作、写真自動取得の実挙動

## iPhone実機確認（Expo Go）
ユーザーがやるのは最小限：
1. iPhoneに App Store から「Expo Go」をインストールする（無料）
2. 開発側が `npm start`（または `npx expo start --tunnel`）で表示したQRコードを、iPhoneのカメラで読み取る
3. Expo Goでアプリが開いたら、初期設定→トップ→コーデ詳細→アイドル登録の順に触って確認する
4. アプリを閉じて開き直し、身長と登録アイドルが残っているか確認する

開発側の起動：
```bash
npm install
npm start          # 同じWi-Fi内ならQRをそのまま読める
npx expo start --tunnel   # 別ネットワーク／つながらないとき
npm run typecheck  # 型チェック
```
注意：QRは開発サーバーが起動している間だけ有効。サーバーを止めると開けない。恒常的に配る段階になったらEAS Build→TestFlightへ進む（Apple Developer登録が必要なため、その前に確認する）。

## デザイン原則
- ファッション誌ルックブック風、モノクロ＋ライムグリーン、写真主役
- 紫・青グラデーション、ガラス風カード、汎用丸型カード、絵文字アイコン列は禁止

## 色チェック（必須）
写真と商品画像を並べて色・明度を確認するまで公開しない。カラー名だけで商品を選ばない。
色が合う商品を確認できなければ入れないか「アレンジ提案」と明記する。

## Webサイトとして公開する

App Store年会費なしで、まずWebで公開する方針。詳細は `docs/WEB-PUBLISH.md`。

```bash
bun install
bun run export:web   # dist/ に静的サイトを生成
bun run web          # ローカルでWeb版を確認
```

- GitHub Pages: Settings > Pages > Source を「GitHub Actions」にするだけで、
  `.github/workflows/deploy-web.yml`（要・GitHub画面で1回追加、内容は docs/WEB-PUBLISH.md）が push のたびに自動公開する
  （URL: https://bo0208kate-coder.github.io/newprogect/）
- 広告枠は探す画面下部に用意済み（`src/lib/ads.ts`、審査後に有効化）
- タイトル・メタ・OGPは `app/+html.tsx`、公開URL確定後に `SITE_URL` を入れる
