# Web公開ガイド（無料）

App Storeの年会費を避け、まずWebサイトとして公開してSNSから人を集めるための手順。
実際の外部公開（アカウント作成・Pages有効化）は本人の操作が必要なため、ここでは準備まで。

## 静的サイトの生成

```bash
bun install            # または npm install
bun run export:web     # = expo export --platform web --output-dir dist
```

- 出力先: `dist/`（この中身をそのままホスティングに置く）
- ローカル確認: `bun run web`（開発サーバー）または `npx serve dist`
- GitHub Pages用にサブパスで出す場合: `EXPO_BASE_URL=/newprogect bun run export:web`

## 無料公開先の選択肢

| 公開先 | 費用 | 向き | 手順の要点 |
|---|---|---|---|
| GitHub Pages | 無料 | まず出すならこれ。リポジトリと一体 | Settings > Pages > Source を「GitHub Actions」に一度だけ設定。以後は `.github/workflows/deploy-web.yml` が push のたびに自動公開。URLは `https://bo0208kate-coder.github.io/newprogect/` |
| Vercel | 無料枠あり | 独自ドメイン・高速配信 | リポジトリをImportし、Build Command `bun run export:web` / Output `dist`。baseUrl不要 |
| Netlify | 無料枠あり | ドラッグ&ドロップでも可 | `dist/` をアップロード、またはリポジトリ連携で同上 |
| Cloudflare Pages | 無料枠あり | 帯域に強い | リポジトリ連携、Build `bun run export:web` / Output `dist` |

おすすめ: まずGitHub Pages（追加アカウント不要）。人が増えたら独自ドメイン＋Vercel/Cloudflareへ移す。

## 公開までの残り手順

1. GitHubのリポジトリ Settings > Pages で Source を「GitHub Actions」にする（本人の操作、1回だけ）
   - 注意: MuseのGitHub連携にはワークフローファイルをpushする権限がないため、
     `.github/workflows/deploy-web.yml` は未push。GitHubのWeb画面で新規ファイルとして
     下記の内容を貼って追加する必要がある（1回だけ）
2. main に push する（ワークフローが自動でビルド・公開）
3. 公開URLを開いて、初期設定・ランキング・写真・保存（再読み込み後も残るか）を確認する
4. `app/+html.tsx` の `SITE_URL` に公開URLを入れて再push（OGPが絶対URLになる）
5. SNS（TikTok / X / Instagram）のプロフィールにURLを貼って投稿を始める

## 広告の置き場所

- 枠: 探す画面の下部（`src/components/ad-slot.tsx`、スロット名 `exploreBottom`）
- 設定: `src/lib/ads.ts` の `AD_CONFIG`（審査前は `enabled: false`、プレースホルダー表示のみ）
- AdSense審査が通ったら: `publisherId` とスロットIDを設定し、`enabled: true` にして、
  `app/+html.tsx` にAdSenseスクリプト、`ad-slot.tsx` のTODO箇所に広告タグを差し込む
- 注意: 広告審査では独自ドメインの方が通りやすい場合がある。まず人を集めてからでも遅くない

## 公開前の注意

- コーデ写真・商品画像の権利整理が未完。公開範囲を広げる前に出典・利用条件を確認する
- 保存データはブラウザ内（localStorage相当）に残る。端末を変えると引き継がれない
  （設定タブのバックアップ書き出しで移行可能）
- 価格・在庫は変わる。価格確認日の古さ表示を維持する

## ワークフローファイル（GitHub画面で追加する内容）

`.github/workflows/deploy-web.yml` として追加する:

```yaml
# GitHub Pages へWeb版を公開するワークフロー。
# 事前に一度だけ: リポジトリ Settings > Pages > Source を「GitHub Actions」にする。
# それ以降は main への push（または手動実行）で自動公開される。
name: Deploy Web to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
      - name: Install dependencies
        run: bun install
      - name: Export web site
        env:
          # プロジェクトサイトは https://<user>.github.io/newprogect/ 配下になるため
          EXPO_BASE_URL: /newprogect
        run: bunx expo export --platform web --output-dir dist
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```
