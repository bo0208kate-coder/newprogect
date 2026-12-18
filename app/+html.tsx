import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";

// Web公開時のHTMLシェル。タイトル・メタ説明・OGPはここで設定する。
// 公開URLが決まったら SITE_URL に入れる（OGPの絶対URL用）。空でも表示は壊れない。
const SITE_URL = "";
const TITLE = "K-POP私服コーデ帳 | 推しの私服を、自分の身長で着る";
const DESCRIPTION =
  "K-POPアイドルの私服コーデを、自分の身長・性別に合わせて探せるコーデ帳。プチプラ再現アイテムの価格・直リンク、手持ち服の代用判定、毎週月曜の新着コーデ更新つき。";
const BASE = process.env.EXPO_BASE_URL ?? "";

export default function Root({ children }: PropsWithChildren) {
  // SDK58: これを描画しないとJSバンドルがHTMLに入らず、操作できない静的表示になる
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html lang="ja" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="theme-color" content="#111111" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="K-POP私服コーデ帳" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:locale" content="ja_JP" />
        {!!SITE_URL && <meta property="og:url" content={SITE_URL} />}
        <meta property="og:image" content={`${SITE_URL || BASE}/favicon.ico`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body, #root { height: 100%; }
              body { margin: 0; background: #ecece6; }
              /* PCでもスマホ幅で中央寄せ（アプリ本体はモバイル前提のレイアウト） */
              @media (min-width: 640px) {
                #root { max-width: 560px; margin: 0 auto; background: #ffffff;
                        box-shadow: 0 0 0 1px #dddddd, 0 12px 40px rgba(0,0,0,0.12); }
              }
            `,
          }}
        />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
