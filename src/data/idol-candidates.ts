import type { GenderSetting, TargetGender } from "../lib/types";
export type IdolCandidate = { name: string; groupName: string; gender: TargetGender };
export const GROUP_GENDER: Record<string, TargetGender> = {
  RIIZE: "male", TXT: "male", NCT: "male", Hearts2Hearts: "female", ENHYPEN: "male",
  SEVENTEEN: "male", "Stray Kids": "male", BTS: "male", aespa: "female", IVE: "female",
  LE_SSERAFIM: "female", NewJeans: "female", TWICE: "female", BLACKPINK: "female",
  ZEROBASEONE: "male", BOYNEXTDOOR: "male", TWS: "male", ILLIT: "female",
};
// 主要K-POPグループのメンバー一覧（静的データ）。写真は登録時に既存の自動取得で付きます。
export const GROUP_MEMBERS: Record<string, string[]> = {
  RIIZE: ["ショウタロウ", "ウンソク", "ソンチャン", "ウォンビン", "ソヒ", "アントン"],
  TXT: ["スビン", "ヨンジュン", "ボムギュ", "テヒョン", "ヒュニンカイ"],
  NCT: ["テヨン", "ジャニー", "ユウタ", "ドヨン", "ジェヒョン", "ジョンウ", "マーク", "ヘチャン", "ロンジュン", "ジェノ", "ジェミン", "チョンロ", "チソン"],
  Hearts2Hearts: ["ジウ", "カルメン", "ユハ", "ステラ", "ジュウン", "エイナ", "イアン", "イェオン"],
  ENHYPEN: ["ジョンウォン", "ヒスン", "ジェイ", "ジェイク", "ソンフン", "ソヌ", "ニキ"],
  SEVENTEEN: ["エスクプス", "ジョンハン", "ジョシュア", "ジュン", "ホシ", "ウォヌ", "ウジ", "ディエイト", "ミンギュ", "ドギョム", "スングァン", "バーノン", "ディノ"],
  "Stray Kids": ["バンチャン", "リノ", "チャンビン", "ヒョンジン", "ハン", "フィリックス", "スンミン", "アイエン"],
  BTS: ["RM", "ジン", "SUGA", "J-HOPE", "ジミン", "V", "ジョングク"],
  aespa: ["カリナ", "ジゼル", "ウィンター", "ニンニン"],
  IVE: ["ユジン", "ガウル", "レイ", "ウォニョン", "リズ", "イソ"],
  LE_SSERAFIM: ["サクラ", "チェウォン", "ユンジン", "カズハ", "ウンチェ"],
  NewJeans: ["ミンジ", "ハニ", "ダニエル", "ヘリン", "ヘイン"],
  TWICE: ["ナヨン", "ジョンヨン", "モモ", "サナ", "ジヒョ", "ミナ", "ダヒョン", "チェヨン", "ツウィ"],
  BLACKPINK: ["ジス", "ジェニー", "ロゼ", "リサ"],
  ZEROBASEONE: ["ソンハンビン", "キムジウン", "ジャンハオ", "ソクマシュー", "キムテレ", "リッキー", "キムギュビン", "パクゴヌク", "ハンユジン"],
  BOYNEXTDOOR: ["ソンホ", "リウ", "ジェヒョン", "テサン", "イハン", "ウナク"],
  TWS: ["シニュ", "ドフン", "ヨンジェ", "ハンジン", "ジフン", "ギョンミン"],
  ILLIT: ["ユナ", "ミンジュ", "モカ", "ウォンヒ", "イロハ"],
};
const norm = (s: string) => s.trim().toLowerCase().replace(/[\s_-]/g, "");
export function suggestIdols(opts: {
  name?: string; groupName?: string;
  registered: { name: string; groupName: string }[];
  limit?: number; gender?: GenderSetting;
}): IdolCandidate[] {
  const taken = new Set(opts.registered.map((r) => norm(r.name)));
  const out: IdolCandidate[] = []; const seen = new Set<string>();
  const push = (name: string, groupName: string) => {
    const k = norm(name);
    if (taken.has(k) || seen.has(k) || k === norm(opts.name ?? "")) return;
    seen.add(k); out.push({ name, groupName, gender: GROUP_GENDER[groupName] ?? "unisex" });
  };
  // 1) 入力中のグループ / 入力中の名前が属するグループの他メンバー
  const groups = Object.keys(GROUP_MEMBERS);
  const targetGroups: string[] = [];
  if (opts.groupName) {
    const g = groups.find((x) => norm(x) === norm(opts.groupName!));
    if (g) targetGroups.push(g);
  }
  if (opts.name) {
    const g = groups.find((x) => GROUP_MEMBERS[x].some((m) => norm(m) === norm(opts.name!)));
    if (g && !targetGroups.includes(g)) targetGroups.push(g);
  }
  // 2) 登録済みアイドルのグループの他メンバー
  for (const r of opts.registered) {
    const g = groups.find((x) => norm(x) === norm(r.groupName) || GROUP_MEMBERS[x].some((m) => norm(m) === norm(r.name)));
    if (g && !targetGroups.includes(g)) targetGroups.push(g);
  }
  for (const g of targetGroups) GROUP_MEMBERS[g].forEach((m) => push(m, g));
  // 3) 足りなければ他の主要グループから（性別設定に合うグループを優先）
  if (out.length < (opts.limit ?? 8)) {
    const rest = groups.filter((g) => !targetGroups.includes(g));
    const ordered = opts.gender && opts.gender !== "none"
      ? [...rest.filter((g) => GROUP_GENDER[g] === opts.gender), ...rest.filter((g) => GROUP_GENDER[g] !== opts.gender)]
      : rest;
    for (const g of ordered) GROUP_MEMBERS[g].slice(0, 2).forEach((m) => push(m, g));
  }
  // 性別設定に合う候補を前に（入力グループ由来の順序は保ちつつ安定ソート）
  if (opts.gender && opts.gender !== "none") {
    const score = (c: IdolCandidate) => (c.gender === opts.gender ? 0 : c.gender === "unisex" ? 1 : 2);
    out.sort((a, b) => score(a) - score(b));
  }
  return out.slice(0, opts.limit ?? 8);
}
