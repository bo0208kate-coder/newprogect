// app.json を土台に、公開先に応じた baseUrl だけ環境変数で切り替える。
// GitHub Pages（プロジェクトサイト）: EXPO_BASE_URL=/newprogect
// Vercel / Netlify / 独自ドメイン直下: 未設定のまま
const base = require("./app.json");

module.exports = () => {
  const config = { ...base.expo };
  const baseUrl = process.env.EXPO_BASE_URL;
  if (baseUrl) {
    config.experiments = { ...(config.experiments ?? {}), baseUrl };
  }
  return { expo: config };
};
