import type { GenderSetting, TargetGender } from "../lib/types";
export type IdolCandidate = { name: string; groupName: string; gender: TargetGender };
export type GroupCandidate = { name: string; gender: TargetGender; aliases: string[]; members: string[] };
// 主要K-POPグループの候補一覧（静的データ）。写真は登録時に既存の自動取得で付きます。
export const GROUP_CANDIDATES: GroupCandidate[] = [
  { name: "RIIZE", gender: "male", aliases: ["ライズ"], members: ["ショウタロウ", "ウンソク", "ソンチャン", "ウォンビン", "ソヒ", "アントン"] },
  { name: "TXT", gender: "male", aliases: ["TOMORROW X TOGETHER", "トゥバ", "トゥモローバイトゥギャザー"], members: ["スビン", "ヨンジュン", "ボムギュ", "テヒョン", "ヒュニンカイ"] },
  { name: "NCT", gender: "male", aliases: ["エヌシーティー"], members: ["テヨン", "ジャニー", "ユウタ", "クン", "ドヨン", "テン", "ジェヒョン", "ウィンウィン", "ジョンウ", "マーク", "シャオジュン", "ヘンドリー", "ロンジュン", "ジェノ", "ヘチャン", "ジェミン", "ヤンヤン", "チョンロ", "チソン"] },
  { name: "NCT 127", gender: "male", aliases: ["イリチル"], members: ["テヨン", "ジャニー", "ユウタ", "ドヨン", "ジェヒョン", "ジョンウ", "マーク", "ヘチャン"] },
  { name: "NCT DREAM", gender: "male", aliases: ["ドリム"], members: ["マーク", "ロンジュン", "ジェノ", "ヘチャン", "ジェミン", "チョンロ", "チソン"] },
  { name: "NCT WISH", gender: "male", aliases: ["ウィッシュ"], members: ["シオン", "リク", "ユウシ", "ジェヒ", "リョウ", "サクヤ"] },
  { name: "WayV", gender: "male", aliases: ["ウェイブイ", "威神V"], members: ["クン", "テン", "ウィンウィン", "シャオジュン", "ヘンドリー", "ヤンヤン"] },
  { name: "Hearts2Hearts", gender: "female", aliases: ["ハツハツ", "H2H"], members: ["ジウ", "カルメン", "ユハ", "ステラ", "ジュウン", "エイナ", "イアン", "イェオン"] },
  { name: "ENHYPEN", gender: "male", aliases: ["エンハイフン", "エナプ"], members: ["ジョンウォン", "ヒスン", "ジェイ", "ジェイク", "ソンフン", "ソヌ", "ニキ"] },
  { name: "SEVENTEEN", gender: "male", aliases: ["セブチ", "セブンティーン"], members: ["エスクプス", "ジョンハン", "ジョシュア", "ジュン", "ホシ", "ウォヌ", "ウジ", "ディエイト", "ミンギュ", "ドギョム", "スングァン", "バーノン", "ディノ"] },
  { name: "Stray Kids", gender: "male", aliases: ["スキズ", "ストレイキッズ"], members: ["バンチャン", "リノ", "チャンビン", "ヒョンジン", "ハン", "フィリックス", "スンミン", "アイエン"] },
  { name: "BTS", gender: "male", aliases: ["防弾少年団", "バンタン"], members: ["RM", "ジン", "SUGA", "J-HOPE", "ジミン", "V", "ジョングク"] },
  { name: "aespa", gender: "female", aliases: ["エスパ"], members: ["カリナ", "ジゼル", "ウィンター", "ニンニン"] },
  { name: "IVE", gender: "female", aliases: ["アイヴ"], members: ["ユジン", "ガウル", "レイ", "ウォニョン", "リズ", "イソ"] },
  { name: "LE SSERAFIM", gender: "female", aliases: ["ルセラフィム", "ルセラ"], members: ["サクラ", "チェウォン", "ユンジン", "カズハ", "ウンチェ"] },
  { name: "NewJeans", gender: "female", aliases: ["ニュージーンズ", "ニュジ"], members: ["ミンジ", "ハニ", "ダニエル", "ヘリン", "ヘイン"] },
  { name: "TWICE", gender: "female", aliases: ["トゥワイス"], members: ["ナヨン", "ジョンヨン", "モモ", "サナ", "ジヒョ", "ミナ", "ダヒョン", "チェヨン", "ツウィ"] },
  { name: "BLACKPINK", gender: "female", aliases: ["ブラックピンク", "ブルピン"], members: ["ジス", "ジェニー", "ロゼ", "リサ"] },
  { name: "ZEROBASEONE", gender: "male", aliases: ["ゼベワン", "ZB1"], members: ["ソンハンビン", "キムジウン", "ジャンハオ", "ソクマシュー", "キムテレ", "リッキー", "キムギュビン", "パクゴヌク", "ハンユジン"] },
  { name: "BOYNEXTDOOR", gender: "male", aliases: ["ボネクド", "ボイネク"], members: ["ソンホ", "リウ", "ジェヒョン", "テサン", "イハン", "ウナク"] },
  { name: "TWS", gender: "male", aliases: ["トゥアス"], members: ["シニュ", "ドフン", "ヨンジェ", "ハンジン", "ジフン", "ギョンミン"] },
  { name: "ILLIT", gender: "female", aliases: ["アイリット"], members: ["ユナ", "ミンジュ", "モカ", "ウォンヒ", "イロハ"] },
  { name: "EXO", gender: "male", aliases: ["エクソ"], members: ["シウミン", "スホ", "レイ", "ベクヒョン", "チェン", "チャニョル", "ディオ", "カイ", "セフン"] },
  { name: "SHINee", gender: "male", aliases: ["シャイニー"], members: ["オンユ", "ジョンヒョン", "キー", "ミンホ", "テミン"] },
  { name: "SUPER JUNIOR", gender: "male", aliases: ["スジュ"], members: ["イトゥク", "ヒチョル", "イェソン", "シンドン", "ウニョク", "ドンへ", "シウォン", "リョウク", "キュヒョン"] },
  { name: "BIGBANG", gender: "male", aliases: ["ビッグバン"], members: ["G-DRAGON", "SOL", "D-LITE"] },
  { name: "GOT7", gender: "male", aliases: ["ガッセ"], members: ["ジェイビー", "マーク", "ジャクソン", "ジニョン", "ヨンジェ", "ベンベン", "ユギョム"] },
  { name: "MONSTA X", gender: "male", aliases: ["モネク"], members: ["ショヌ", "ミンヒョク", "キヒョン", "ヒョンウォン", "ジュホン", "アイエム"] },
  { name: "ATEEZ", gender: "male", aliases: ["エイティーズ", "アチズ"], members: ["ホンジュン", "ソンファ", "ユンホ", "ヨサン", "サン", "ミンギ", "ウヨン", "ジョンホ"] },
  { name: "THE BOYZ", gender: "male", aliases: ["ドボイズ"], members: ["サンヨン", "ジェイコブ", "ヨンフン", "ヒョンジェ", "ジュヨン", "ケビン", "ニュー", "キュー", "ソヌ", "エリック"] },
  { name: "TREASURE", gender: "male", aliases: ["トレジャー", "トレジャ"], members: ["チェ・ヒョンソク", "ジフン", "ヨシ", "ジュンギュ", "ユン・ジェヒョク", "アサヒ", "ドヨン", "ハルト", "パク・ジョンウ", "ソ・ジョンファン"] },
  { name: "&TEAM", gender: "male", aliases: ["エンティーム"], members: ["ケイ", "フウマ", "ニコラス", "ウィジュ", "ユウマ", "ジョウ", "ハルア", "タキ", "マキ"] },
  { name: "P1Harmony", gender: "male", aliases: ["ピーワンハーモニー", "ピワン"], members: ["ギホ", "テオ", "ジウン", "インタク", "ソウル", "ジョンソプ"] },
  { name: "CRAVITY", gender: "male", aliases: ["クレビティ"], members: ["セリム", "アレン", "ジョンモ", "ウビン", "ウォンジン", "ミニ", "ヒョンジュン", "テヨン", "ソンミン"] },
  { name: "xikers", gender: "male", aliases: ["サイカース"], members: ["ミンジェ", "ジュンミン", "スミン", "ジンスク", "ヒョヌ", "ジョンフン", "セウン", "ユジュン", "ハンター", "イェチャン"] },
  { name: "EVNNE", gender: "male", aliases: ["イブン"], members: ["ケイタ", "パク・ハンビン", "イ・ジョンヒョン", "ユ・スンオン", "チ・ユンソ", "ムン・ジョンヒョン", "パク・ジフ"] },
  { name: "KickFlip", gender: "male", aliases: ["キックフリップ"], members: ["ケイフン", "ドンファ", "ミンジェ", "ドンヒョン", "ジュワン", "アマル", "ケイジュ"] },
  { name: "ASTRO", gender: "male", aliases: ["アストロ"], members: ["MJ", "ジンジン", "チャ・ウヌ", "ムンビン", "ラキ", "ユンサナ"] },
  { name: "SF9", gender: "male", aliases: ["エスエフナイン"], members: ["ヨンビン", "インソン", "ジェユン", "ダウォン", "ロウン", "ジュホ", "ユテヤン", "フィヨン", "チャニ"] },
  { name: "PENTAGON", gender: "male", aliases: ["ペンタゴン"], members: ["フイ", "ジノ", "ホンソク", "シノン", "ヨウォン", "イェナン", "ユウト", "キノ", "ウソク"] },
  { name: "Golden Child", gender: "male", aliases: ["ゴールデンチャイルド", "ゴルチャ"], members: ["デヨル", "Y", "ジャンジュン", "TAG", "スンミン", "ジェヒョン", "ドンヒョン", "ジュチャン", "ボミン"] },
  { name: "ONEUS", gender: "male", aliases: ["ワンアス"], members: ["ソホ", "イド", "ゴニ", "ファヌン", "シオン"] },
  { name: "VERIVERY", gender: "male", aliases: ["ベリベリ"], members: ["ドンホン", "ホヨン", "ミンチャン", "ゲヒョン", "ヨンスン", "カンミン"] },
  { name: "AB6IX", gender: "male", aliases: ["エイビーシックス"], members: ["チョン・ウン", "キム・ドンヒョン", "パク・ウジン", "イ・デフィ"] },
  { name: "CIX", gender: "male", aliases: ["シーアイエックス"], members: ["BX", "スンフン", "ヨンヒ", "ヒョンソク"] },
  { name: "WEi", gender: "male", aliases: ["ウィーアイ"], members: ["チャン・デヒョン", "キム・ドンハン", "ユ・ヨンハ", "キム・ヨハン", "カン・ソクファ", "キム・ジュンソ"] },
  { name: "EPEX", gender: "male", aliases: ["イーペックス"], members: ["ウィシ", "グム・ドンヒョン", "ミュー", "アミン", "ベクスン", "エイデン", "イェワン", "ジェフ"] },
  { name: "TEMPEST", gender: "male", aliases: ["テンペスト"], members: ["ハンビン", "ヒョンソプ", "ヒョク", "ウンソプ", "LEW", "テレ", "ファラン"] },
  { name: "DRIPPIN", gender: "male", aliases: ["ドリッピン"], members: ["ファン・ユンソン", "イ・ヒョプ", "チュ・チャンウク", "キム・ドンユン", "キム・ミンソ", "チャ・ジュノ", "アレックス"] },
  { name: "TNX", gender: "male", aliases: ["ティーエヌエックス"], members: ["チェ・テフン", "ウ・ギョンジュン", "チャン・ヒョンス", "チョン・ジュニョク", "ウン・フィ", "オ・ソンジュン"] },
  { name: "8TURN", gender: "male", aliases: ["エイトターン"], members: ["ジェユン", "ミョンホ", "ミンソン", "ユンソン", "ヘミン", "ギョンミン", "ヨンギュ", "スンホン"] },
  { name: "LUN8", gender: "male", aliases: ["ルネイト"], members: ["ジン・スー", "チャエル", "タクマ", "ジュンウ", "ドヒョン", "イアン", "ジウン", "ウンソプ"] },
  { name: "POW", gender: "male", aliases: ["パウ"], members: ["ヨチ", "ヒョンビン", "ジョン빈", "ドンヨン", "ホン"] },
  { name: "AMPERS&ONE", gender: "male", aliases: ["アンパサンドワン"], members: ["カムデン", "ブライアン", "チェ・ジホ", "ユン・シユン", "カイレル", "マカヤ", "キム・スンモ"] },
  { name: "PLAVE", gender: "male", aliases: ["プレイブ"], members: ["イェジュン", "ノア", "バンビ", "ウノ", "ハミン"] },
  { name: "Red Velvet", gender: "female", aliases: ["レドベル"], members: ["アイリーン", "スルギ", "ウェンディ", "ジョイ", "イェリ"] },
  { name: "(G)I-DLE", gender: "female", aliases: ["アイドゥル", "i-dle"], members: ["ミヨン", "ミンニ", "ソヨン", "ウギ", "シュファ"] },
  { name: "ITZY", gender: "female", aliases: ["イッチ"], members: ["イェジ", "リア", "リュジン", "チェリョン", "ユナ"] },
  { name: "NMIXX", gender: "female", aliases: ["エンミックス"], members: ["リリー", "ヘウォン", "ソリュン", "ベイ", "ジウ", "ギュジン"] },
  { name: "Kep1er", gender: "female", aliases: ["ケプラー"], members: ["チェ・ユジン", "シャオティン", "マシロ", "キム・チェヒョン", "キム・ダヨン", "ヒカル", "ヒュニンバヒエ", "ソ・ヨンウン", "カン・イェソ"] },
  { name: "STAYC", gender: "female", aliases: ["ステイシー"], members: ["スミン", "シウン", "アイサ", "セウン", "ユン", "ジェイ"] },
  { name: "fromis_9", gender: "female", aliases: ["フロミスナイン", "プロミ"], members: ["イ・セロム", "ソン・ハヨン", "パク・ジウォン", "ノ・ジソン", "イ・ソヨン", "イ・チェヨン", "イ・ナギョン", "ペク・ジホン", "チャン・ギュリ"] },
  { name: "tripleS", gender: "female", aliases: ["トリプルエス"], members: ["ソヨン", "ヒェリン", "ジウ", "チェヨン", "ユヨン", "スミン", "ナギョン", "ユビン", "カエデ", "ダヒョン", "コトネ", "ヨンジ", "ニエン", "ソヒョン", "シンユ", "マユ", "リン", "ジュビン", "ハヨン", "シオン", "チェウォン", "ソルリン", "ソア", "ジヨン"] },
  { name: "KISS OF LIFE", gender: "female", aliases: ["キオプ", "キスオブライフ"], members: ["ジュリー", "ナッティ", "ベル", "ハヌル"] },
  { name: "BABYMONSTER", gender: "female", aliases: ["ベビモン", "ベイビーモンスター"], members: ["ルカ", "パリタ", "アサ", "アヒョン", "ラミ", "ローラ", "チキータ"] },
  { name: "MEOVV", gender: "female", aliases: ["ミヤオ"], members: ["スイン", "ガウォン", "アンナ", "ナリン", "エラ"] },
  { name: "izna", gender: "female", aliases: ["イズナ"], members: ["マイ", "バン・ジミン", "ココ", "ユ・サラン", "チェ・ジョンウン", "チョン・セビ", "チョン・イヨン"] },
  { name: "UNIS", gender: "female", aliases: ["ユニス"], members: ["ジン・ヒョンジュ", "ナナ", "ジェリー・ダンカ", "コトコ", "パン・ユナ", "エリシア", "オ・ユナ", "イム・ソウォン"] },
  { name: "SAY MY NAME", gender: "female", aliases: ["セイマイネーム"], members: ["ヒトミ", "メイ", "カンニー", "ドヒ", "ジュニ", "ソハ", "スンジュ"] },
  { name: "FIFTY FIFTY", gender: "female", aliases: ["フィフティフィフティ"], members: ["キナ", "ムン・シャネル", "イェウォン", "ハナ", "アテナ"] },
  { name: "QWER", gender: "female", aliases: ["キューダブリューイーアール"], members: ["チョダン", "マゼンタ", "ヒナ", "シヨン"] },
  { name: "VIVIZ", gender: "female", aliases: ["ビビジ"], members: ["ウナ", "シンビ", "オムジ"] },
  { name: "MAMAMOO", gender: "female", aliases: ["ママム"], members: ["ソラ", "ムンビョル", "フィイン", "ファサ"] },
  { name: "Apink", gender: "female", aliases: ["エーピンク"], members: ["パク・チョロン", "ユン・ボミ", "チョン・ウンジ", "キム・ナムジュ", "オ・ハヨン"] },
  { name: "Girls' Generation", gender: "female", aliases: ["少女時代", "ソシ", "SNSD"], members: ["テヨン", "サニー", "ティファニー", "ヒョヨン", "ユリ", "スヨン", "ユナ", "ソヒョン"] },
  { name: "KARA", gender: "female", aliases: ["カラ"], members: ["パク・ギュリ", "ハン・スンヨン", "ニコル", "カン・ジヨン", "ホ・ヨンジ"] },
  { name: "2NE1", gender: "female", aliases: ["トゥエニィワン"], members: ["CL", "パク・ボム", "サンダラ・パク", "ミンジ"] },
  { name: "f(x)", gender: "female", aliases: ["エフエックス"], members: ["ビクトリア", "アンバー", "ルナ", "クリスタル"] },
  { name: "WJSN", gender: "female", aliases: ["宇宙少女", "ウジュソニョ"], members: ["ソラ", "ソンソ", "エクシ", "スビン", "ルダ", "ダウォン", "ウンス", "ソンイ", "ヨルム", "ダヨン", "ヨンジョン", "ボナ", "ルアン"] },
  { name: "Dreamcatcher", gender: "female", aliases: ["ドリームキャッチャー", "ドゥケ"], members: ["ジユ", "スア", "シヨン", "ハンドン", "ユヒョン", "ダミ", "ガヒョン"] },
  { name: "EVERGLOW", gender: "female", aliases: ["エバーグロー"], members: ["イユ", "シヒョン", "ミア", "オンダ", "アシャ", "イロン"] },
  { name: "Billlie", gender: "female", aliases: ["ビリー"], members: ["ムン・スア", "スヒョン", "ハラム", "ツキ", "ション", "シユン", "ハルナ"] },
  { name: "H1-KEY", gender: "female", aliases: ["ハイキー"], members: ["ソイ", "リイナ", "ヘウォン", "イェル"] },
  { name: "PURPLE KISS", gender: "female", aliases: ["パープルキス", "パキ"], members: ["パク・ジユン", "ナ・ゴウン", "ドシ", "イレ", "ユキ", "チェイン", "スアン"] },
  { name: "ARTMS", gender: "female", aliases: ["アルテミス"], members: ["ジンソル", "ハスル", "キムリップ", "ヒジン", "チェリ"] },
  { name: "LOOSSEMBLE", gender: "female", aliases: ["ルセンブル"], members: ["ヒョンジン", "ヨジン", "ビビ", "ゴウォン", "ヘジュ"] },
  { name: "MADEIN", gender: "female", aliases: ["メイディン"], members: ["マシロ", "ミユ", "スヘ", "イェソ", "ガウン", "セリナ", "ナゴミ"] },
  { name: "RESCENE", gender: "female", aliases: ["リセンヌ"], members: ["ウォニ", "リブ", "ミナミ", "メイ", "ゼナ"] },
  { name: "BADVILLAIN", gender: "female", aliases: ["バッドヴィラン"], members: ["エマ", "クロエ・ヤン", "フーイーイン", "イナ", "ユンソ", "ビン", "ケリー"] },
  { name: "KATSEYE", gender: "female", aliases: ["キャッツアイ"], members: ["ソフィア", "マノン", "ダニエラ", "ララ", "メーガン", "ユンチェ"] },
  { name: "CLOSE YOUR EYES", gender: "male", aliases: ["クローズユアアイズ", "クルユア"], members: ["チョン・ミヌク", "マ・ジンシャン", "チャン・ヨジュン", "キム・ソンジュン", "ソン・スンホ", "ケンシン", "ソ・ギョンべ"] },
  { name: "AHOF", gender: "male", aliases: ["アホフ"], members: ["スティーブン", "ソ・ジョンファン", "チャ・ウンギ", "チャン・シュアイボ", "パク・ハン", "JL", "パク・ジュウォン", "ズエン", "ダイスケ"] },
  { name: "NEXZ", gender: "male", aliases: ["ネクスジ"], members: ["トモヤ", "ユウ", "ハル", "ソゴン", "セイタ", "ヒュイ", "ユウキ"] },
  { name: "NOWADAYS", gender: "male", aliases: ["ナウアデイズ"], members: ["ヒョンビン", "ユン", "ヨンウ", "ジニョク", "シユン"] },
  { name: "ARrC", gender: "male", aliases: ["アーク"], members: ["ヒョンミン", "キエン", "ジアン", "リオト", "ドビン", "チョイ・ハン", "ジビン"] },
  { name: "82MAJOR", gender: "male", aliases: ["エイティートゥーメジャー"], members: ["ナム・ソンモ", "パク・ソクジュン", "ユン・イェチャン", "チョ・ソンイル", "ファン・ソンギン", "キム・ドギュン"] },
  { name: "ONE PACT", gender: "male", aliases: ["ワンパクト"], members: ["ジョンウ", "ジェイ", "ソンミン", "テグ", "イェダム"] },
  { name: "FANTASY BOYS", gender: "male", aliases: ["ファンタジーボーイズ"], members: ["カン・ミニョク", "イ・ハンギョル", "キム・ウソク", "ホン・ソンジュン", "ユ・ジュンウォン", "ヒカリ", "ソウル", "キム・ギュレ", "オ・ヒョンテ", "リ・ヒョニ", "ヒカル"] },
  { name: "YOUNG POSSE", gender: "female", aliases: ["ヤングパッセ"], members: ["ハン・ジウン", "ウィ・ヨンジョン", "チョン・ソネ", "マ・ドウン", "チ・ドヘ"] },
  { name: "Candy Shop", gender: "female", aliases: ["キャンディショップ"], members: ["ソラム", "スイ", "サラ", "ジュリア"] },
  { name: "VVUP", gender: "female", aliases: ["ブイブイアップ"], members: ["キム", "パン", "スヨン", "ジユン"] },
  { name: "Geenius", gender: "female", aliases: ["ジーニアス"], members: ["ユジョン", "シオン", "ミカ", "ゾーイ", "アンダミロ"] },
  { name: "WOOAH", gender: "female", aliases: ["ウア", "woo!ah!"], members: ["ナナ", "ウヨン", "ソラ", "ルーシー", "ミンソ"] },
  { name: "LIGHTSUM", gender: "female", aliases: ["ライトサム"], members: ["サンア", "チョウォン", "ナヨン", "ヒナ", "ジュヒョン", "ユジョン"] },
  { name: "CLASS:y", gender: "female", aliases: ["クラッシー"], members: ["ミョン・ヒョンソ", "ユン・チェウォン", "ホン・ヘジュ", "キム・リウォン", "ウォン・ジミン", "パク・ボウン", "キム・ソンユ"] },
  { name: "CSR", gender: "female", aliases: ["チョッサラン"], members: ["クム・ヒョヌ", "ハン・ジョンヒョン", "ユ・スア", "アン・ダニ", "イ・ドゥナ", "イ・ユナ", "チョン・ソヨン"] },
  { name: "ILY:1", gender: "female", aliases: ["アイリーワン"], members: ["アラ", "リリカ", "ハナ", "ロナ", "ナユ", "エルバ"] },
  { name: "LIMELIGHT", gender: "female", aliases: ["ライムライト"], members: ["ミユ", "スヘ", "ガウン"] },
  { name: "mimiirose", gender: "female", aliases: ["ミミローズ"], members: ["イン・ヒョリ", "チェ・ヨンジェ", "ハン・イェウォン", "ユン・ジア", "ソ・ユンジュ"] },
  { name: "PIXY", gender: "female", aliases: ["ピクシー"], members: ["エラ", "ローラ", "サトゥビョル", "ディア", "スア", "ダジョン"] },
  { name: "TRI.BE", gender: "female", aliases: ["トライビー"], members: ["ソンソン", "ケリー", "ジナ", "ヒョンソン", "ジア", "ソウン", "ミレ"] },
  { name: "Secret Number", gender: "female", aliases: ["シークレットナンバー"], members: ["レア", "ディタ", "ジニ", "ミンジ", "スダム", "ジュ"] },
  { name: "AleXa", gender: "female", aliases: ["アレクサ"], members: ["AleXa"] },
];
export const GROUP_MEMBERS: Record<string, string[]> = Object.fromEntries(GROUP_CANDIDATES.map((g) => [g.name, g.members]));
export const GROUP_GENDER: Record<string, TargetGender> = Object.fromEntries(GROUP_CANDIDATES.map((g) => [g.name, g.gender]));

const norm = (s: string) => s.trim().toLowerCase().replace(/[\s_\-・()]/g, "");
// グループ名入力で候補グループを絞り込む。性別設定に合うグループを優先。
export function searchGroups(query: string, gender?: GenderSetting, limit = 30): GroupCandidate[] {
  const q = norm(query);
  const matched = GROUP_CANDIDATES.filter((g) =>
    !q || norm(g.name).includes(q) || g.aliases.some((a) => norm(a).includes(q)) || g.members.some((m) => norm(m) === q));
  const score = (g: GroupCandidate) => {
    let s = 0;
    if (q && norm(g.name).startsWith(q)) s -= 2;
    if (q && norm(g.name) === q) s -= 4;
    if (gender && gender !== "none" && g.gender === gender) s -= 1;
    return s;
  };
  return [...matched].sort((a, b) => score(a) - score(b)).slice(0, limit);
}
export function findGroup(name: string): GroupCandidate | undefined {
  return GROUP_CANDIDATES.find((g) => norm(g.name) === norm(name));
}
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
  const groups = Object.keys(GROUP_MEMBERS);
  const targetGroups: string[] = [];
  if (opts.groupName) { const g = groups.find((x) => norm(x) === norm(opts.groupName!)); if (g) targetGroups.push(g); }
  if (opts.name) { const g = groups.find((x) => GROUP_MEMBERS[x].some((m) => norm(m) === norm(opts.name!))); if (g && !targetGroups.includes(g)) targetGroups.push(g); }
  for (const r of opts.registered) {
    const g = groups.find((x) => norm(x) === norm(r.groupName) || GROUP_MEMBERS[x].some((m) => norm(m) === norm(r.name)));
    if (g && !targetGroups.includes(g)) targetGroups.push(g);
  }
  for (const g of targetGroups) GROUP_MEMBERS[g].forEach((m) => push(m, g));
  if (out.length < (opts.limit ?? 8)) {
    const rest = groups.filter((g) => !targetGroups.includes(g));
    const ordered = opts.gender && opts.gender !== "none"
      ? [...rest.filter((g) => GROUP_GENDER[g] === opts.gender), ...rest.filter((g) => GROUP_GENDER[g] !== opts.gender)] : rest;
    for (const g of ordered) GROUP_MEMBERS[g].slice(0, 2).forEach((m) => push(m, g));
  }
  const filtered = opts.gender && opts.gender !== "none" ? out.filter((c) => c.gender === opts.gender || c.gender === "unisex") : out;
  return filtered.slice(0, opts.limit ?? 8);
}

