/* ==================== レーシングインテリジェンス: データ定義 ==================== */
// すべて架空のサンプルデータです。

export type Surface = "芝" | "ダート";

export interface Horse {
  no: number;          // 馬番
  name: string;
  jockey: string;
  jockeyWinRate: number; // 騎手勝率 (0-1)
  odds: number;        // 単勝オッズ
  recent: number[];    // 直近着順 (新しい順)
  speed: number[];     // 直近スピード指数 (新しい順)
  bestDist: number;    // 得意距離 (m)
  surface: Surface;    // 得意馬場
  weightChange: number; // 馬体重増減 (kg)
}

export interface Race {
  id: string;
  name: string;
  course: string;
  surface: Surface;
  distance: number;
  going: "良" | "稍重" | "重" | "不良";
  innerBias: number; // 内枠有利度 (0 = フラット, 1 = 強い内有利)
  horses: Horse[];
}

export const RACES: Race[] = [
  {
    id: "r1", name: "宵闇ステークス", course: "黒曜競馬場", surface: "芝", distance: 1600, going: "良", innerBias: 0.6,
    horses: [
      { no: 1, name: "ノクターンブレイズ", jockey: "黒崎", jockeyWinRate: 0.18, odds: 4.2, recent: [1, 3, 2], speed: [98, 95, 96], bestDist: 1600, surface: "芝", weightChange: 2 },
      { no: 2, name: "アッシュリーパー", jockey: "灰原", jockeyWinRate: 0.09, odds: 18.5, recent: [6, 4, 9], speed: [88, 91, 86], bestDist: 1800, surface: "芝", weightChange: -4 },
      { no: 3, name: "クリムゾンヴェイル", jockey: "紅林", jockeyWinRate: 0.15, odds: 3.1, recent: [2, 1, 1], speed: [97, 99, 94], bestDist: 1400, surface: "芝", weightChange: 10 },
      { no: 4, name: "シャドウレクイエム", jockey: "影山", jockeyWinRate: 0.12, odds: 9.8, recent: [3, 5, 2], speed: [94, 90, 93], bestDist: 1600, surface: "芝", weightChange: 0 },
      { no: 5, name: "ルナティックゲイル", jockey: "月島", jockeyWinRate: 0.07, odds: 32.0, recent: [8, 7, 11], speed: [84, 86, 85], bestDist: 2000, surface: "芝", weightChange: 6 },
      { no: 6, name: "ヴォイドランナー", jockey: "虚空", jockeyWinRate: 0.11, odds: 12.4, recent: [4, 2, 6], speed: [93, 94, 89], bestDist: 1600, surface: "ダート", weightChange: -2 },
      { no: 7, name: "エンバーナイト", jockey: "炎堂", jockeyWinRate: 0.14, odds: 7.6, recent: [5, 3, 3], speed: [92, 95, 95], bestDist: 1600, surface: "芝", weightChange: 4 },
      { no: 8, name: "グリムスパーク", jockey: "雷電", jockeyWinRate: 0.05, odds: 55.0, recent: [12, 10, 8], speed: [80, 83, 84], bestDist: 1200, surface: "芝", weightChange: -12 },
    ],
  },
  {
    id: "r2", name: "冥府カップ", course: "深淵競馬場", surface: "ダート", distance: 1800, going: "重", innerBias: 0.2,
    horses: [
      { no: 1, name: "アビスウォーカー", jockey: "深町", jockeyWinRate: 0.16, odds: 5.0, recent: [2, 2, 4], speed: [95, 94, 92], bestDist: 1800, surface: "ダート", weightChange: 0 },
      { no: 2, name: "ブラッドムーン", jockey: "紅林", jockeyWinRate: 0.15, odds: 2.6, recent: [1, 1, 3], speed: [99, 97, 96], bestDist: 1700, surface: "ダート", weightChange: 8 },
      { no: 3, name: "スティールファング", jockey: "鋼田", jockeyWinRate: 0.08, odds: 21.0, recent: [7, 5, 6], speed: [87, 90, 88], bestDist: 1800, surface: "ダート", weightChange: -6 },
      { no: 4, name: "ファントムロア", jockey: "黒崎", jockeyWinRate: 0.18, odds: 6.8, recent: [3, 6, 1], speed: [93, 89, 97], bestDist: 2000, surface: "ダート", weightChange: 2 },
      { no: 5, name: "ダスクトレイル", jockey: "夕霧", jockeyWinRate: 0.10, odds: 14.2, recent: [4, 4, 5], speed: [91, 91, 90], bestDist: 1800, surface: "芝", weightChange: -2 },
      { no: 6, name: "オブシディアン", jockey: "影山", jockeyWinRate: 0.12, odds: 8.9, recent: [5, 3, 2], speed: [92, 94, 93], bestDist: 1600, surface: "ダート", weightChange: 4 },
      { no: 7, name: "ネクロスピード", jockey: "雷電", jockeyWinRate: 0.05, odds: 40.0, recent: [10, 9, 12], speed: [82, 84, 81], bestDist: 1400, surface: "ダート", weightChange: 14 },
    ],
  },
  {
    id: "r3", name: "黎明記念", course: "黒曜競馬場", surface: "芝", distance: 2400, going: "稍重", innerBias: 0.4,
    horses: [
      { no: 1, name: "ドーンブリンガー", jockey: "朝比奈", jockeyWinRate: 0.13, odds: 6.4, recent: [2, 4, 1], speed: [96, 92, 97], bestDist: 2400, surface: "芝", weightChange: 0 },
      { no: 2, name: "セレスティアル", jockey: "月島", jockeyWinRate: 0.07, odds: 25.0, recent: [6, 8, 5], speed: [88, 86, 90], bestDist: 2200, surface: "芝", weightChange: -4 },
      { no: 3, name: "アグニスフレア", jockey: "炎堂", jockeyWinRate: 0.14, odds: 3.4, recent: [1, 2, 2], speed: [98, 96, 95], bestDist: 2000, surface: "芝", weightChange: 2 },
      { no: 4, name: "ミッドナイトオース", jockey: "黒崎", jockeyWinRate: 0.18, odds: 4.8, recent: [3, 1, 4], speed: [95, 98, 93], bestDist: 2400, surface: "芝", weightChange: -2 },
      { no: 5, name: "アイアンレイヴン", jockey: "鋼田", jockeyWinRate: 0.08, odds: 16.0, recent: [5, 3, 7], speed: [90, 93, 88], bestDist: 2500, surface: "芝", weightChange: 6 },
      { no: 6, name: "フロストヴェール", jockey: "氷室", jockeyWinRate: 0.10, odds: 11.5, recent: [4, 5, 3], speed: [92, 91, 94], bestDist: 2400, surface: "芝", weightChange: 0 },
      { no: 7, name: "エクリプスロード", jockey: "影山", jockeyWinRate: 0.12, odds: 9.2, recent: [7, 2, 3], speed: [89, 95, 94], bestDist: 2400, surface: "ダート", weightChange: -8 },
      { no: 8, name: "ソウルハーヴェスト", jockey: "灰原", jockeyWinRate: 0.09, odds: 30.0, recent: [9, 6, 10], speed: [85, 88, 84], bestDist: 1800, surface: "芝", weightChange: 4 },
      { no: 9, name: "ヘルファイアラン", jockey: "紅林", jockeyWinRate: 0.15, odds: 13.0, recent: [8, 4, 2], speed: [87, 93, 96], bestDist: 2400, surface: "芝", weightChange: 10 },
    ],
  },
];

/* ==================== 予想モデル ==================== */

export type FactorKey = "speed" | "form" | "jockey" | "aptitude" | "draw" | "condition";

export const FACTORS: { key: FactorKey; label: string; desc: string }[] = [
  { key: "speed", label: "スピード指数", desc: "直近3走の指数（新しい走ほど重視）" },
  { key: "form", label: "近走成績", desc: "直近3走の着順" },
  { key: "jockey", label: "騎手", desc: "騎手の勝率" },
  { key: "aptitude", label: "距離・馬場適性", desc: "得意距離との差と得意馬場" },
  { key: "draw", label: "枠順", desc: "コースの内枠有利度×馬番" },
  { key: "condition", label: "馬体重", desc: "大きな増減を減点" },
];

export const DEFAULT_WEIGHTS: Record<FactorKey, number> = {
  speed: 35, form: 25, jockey: 10, aptitude: 15, draw: 5, condition: 10,
};

export interface Analysis {
  horse: Horse;
  factors: Record<FactorKey, number>; // 各ファクターのz値
  score: number;
  prob: number;       // AI勝率
  marketProb: number; // オッズから見た勝率
  ev: number;         // 期待値 (prob × odds)
  mark: string;
}

const RECENCY = [0.5, 0.3, 0.2];
const wavg = (xs: number[]) => xs.reduce((s, x, i) => s + x * (RECENCY[i] ?? 0), 0);

function zscore(xs: number[]): number[] {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length) || 1;
  return xs.map(x => (x - m) / sd);
}

export function analyze(race: Race, weights: Record<FactorKey, number>): Analysis[] {
  const hs = race.horses;
  const n = hs.length;
  const raw: Record<FactorKey, number[]> = {
    speed: hs.map(h => wavg(h.speed)),
    form: hs.map(h => -wavg(h.recent)),
    jockey: hs.map(h => h.jockeyWinRate),
    aptitude: hs.map(h => -Math.abs(h.bestDist - race.distance) / 200 + (h.surface === race.surface ? 1 : -1)),
    draw: hs.map(h => -race.innerBias * (h.no - 1) / Math.max(1, n - 1)),
    condition: hs.map(h => -Math.max(0, Math.abs(h.weightChange) - 6)),
  };
  const z = Object.fromEntries(
    (Object.keys(raw) as FactorKey[]).map(k => [k, zscore(raw[k])]),
  ) as Record<FactorKey, number[]>;

  const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const scores = hs.map((_, i) =>
    (Object.keys(weights) as FactorKey[]).reduce((s, k) => s + (weights[k] / totalW) * z[k][i], 0),
  );

  // ソフトマックスで勝率に変換（温度は経験的な値）
  const T = 1.6;
  const exps = scores.map(s => Math.exp(s * T));
  const sumE = exps.reduce((a, b) => a + b, 0);
  const inv = hs.map(h => 1 / h.odds);
  const sumInv = inv.reduce((a, b) => a + b, 0);

  const res: Analysis[] = hs.map((h, i) => ({
    horse: h,
    factors: Object.fromEntries((Object.keys(z) as FactorKey[]).map(k => [k, z[k][i]])) as Record<FactorKey, number>,
    score: scores[i],
    prob: exps[i] / sumE,
    marketProb: inv[i] / sumInv,
    ev: (exps[i] / sumE) * h.odds,
    mark: "",
  }));

  const MARKS = ["◎", "○", "▲", "△", "△"];
  [...res].sort((a, b) => b.prob - a.prob).forEach((a, i) => { a.mark = MARKS[i] ?? ""; });
  return res;
}
