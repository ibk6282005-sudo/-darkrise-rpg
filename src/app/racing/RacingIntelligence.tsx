"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { RACES, FACTORS, DEFAULT_WEIGHTS, analyze, type FactorKey, type Analysis } from "./data";

/* ==================== スタイル ==================== */
const C = {
  bg: "#0A0A18", panel: "#12122A", border: "#1E1E3A", text: "#E2E8F0", sub: "#8B8BA7",
  accent: "#E0B341", ai: "#A78BFA", market: "#475569", good: "#34D399", bad: "#F87171",
};
const card: React.CSSProperties = { background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 14 };
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const markColor: Record<string, string> = { "◎": "#F87171", "○": "#60A5FA", "▲": "#34D399", "△": "#E0B341" };

type SortKey = "no" | "prob" | "ev" | "odds";

export default function RacingIntelligence() {
  const [raceId, setRaceId] = useState(RACES[0].id);
  const [weights, setWeights] = useState<Record<FactorKey, number>>(DEFAULT_WEIGHTS);
  const [oddsOverride, setOddsOverride] = useState<Record<string, number>>({});
  const [sortKey, setSortKey] = useState<SortKey>("prob");
  const [selected, setSelected] = useState<number | null>(null);

  const race = useMemo(() => {
    const r = RACES.find(r => r.id === raceId)!;
    return { ...r, horses: r.horses.map(h => ({ ...h, odds: oddsOverride[`${r.id}-${h.no}`] ?? h.odds })) };
  }, [raceId, oddsOverride]);

  const results = useMemo(() => analyze(race, weights), [race, weights]);
  const sorted = useMemo(() => {
    const xs = [...results];
    if (sortKey === "no") xs.sort((a, b) => a.horse.no - b.horse.no);
    if (sortKey === "prob") xs.sort((a, b) => b.prob - a.prob);
    if (sortKey === "ev") xs.sort((a, b) => b.ev - a.ev);
    if (sortKey === "odds") xs.sort((a, b) => a.horse.odds - b.horse.odds);
    return xs;
  }, [results, sortKey]);

  const byProb = [...results].sort((a, b) => b.prob - a.prob);
  const honmei = byProb[0];
  const values = results.filter(r => r.ev >= 1.15).sort((a, b) => b.ev - a.ev);
  const detail = results.find(r => r.horse.no === selected) ?? honmei;
  const maxProb = Math.max(...results.map(r => Math.max(r.prob, r.marketProb)));

  return (
    <div style={{ background: C.bg, color: C.text, width: "100%", maxWidth: 1100, minHeight: "100vh", padding: "20px 16px 40px", fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      {/* ヘッダー */}
      <header style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: C.accent }}>DARKRISE</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Racing Intelligence</h1>
          <div style={{ fontSize: 12, color: C.sub }}>AIが出走馬を分析して勝率・期待値・買い目を出します（データは架空です）</div>
        </div>
        <Link href="/" style={{ fontSize: 12, color: C.sub }}>← RPGに戻る</Link>
      </header>

      {/* レース選択 */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {RACES.map(r => (
          <button key={r.id} onClick={() => { setRaceId(r.id); setSelected(null); }}
            style={{ ...card, padding: "8px 14px", cursor: "pointer", color: C.text, textAlign: "left",
              borderColor: r.id === raceId ? C.accent : C.border }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
            <div style={{ fontSize: 11, color: C.sub }}>{r.course} {r.surface}{r.distance}m・{r.going}・{r.horses.length}頭</div>
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 14 }}>
        {/* AI予想サマリー */}
        <section style={card}>
          <h2 style={h2}>AI予想</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 40, color: markColor["◎"], fontWeight: 800 }}>◎</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{honmei.horse.no} {honmei.horse.name}</div>
              <div style={{ fontSize: 12, color: C.sub }}>AI勝率 {pct(honmei.prob)}・単勝 {honmei.horse.odds.toFixed(1)}倍・期待値 {honmei.ev.toFixed(2)}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {byProb.slice(1, 5).map(a => (
              <span key={a.horse.no} style={{ fontSize: 12, padding: "4px 8px", borderRadius: 6, background: "#1A1A36" }}>
                <b style={{ color: markColor[a.mark] }}>{a.mark}</b> {a.horse.no} {a.horse.name}
              </span>
            ))}
          </div>
          <h3 style={h3}>推奨買い目</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
            <li>単勝 {honmei.horse.no}</li>
            <li>馬連 {honmei.horse.no} - {byProb.slice(1, 4).map(a => a.horse.no).join("・")}（流し）</li>
            <li>三連複 {byProb.slice(0, 2).map(a => a.horse.no).join("・")} - {byProb.slice(2, 5).map(a => a.horse.no).join("・")}（2頭軸）</li>
            {values.filter(v => v.horse.no !== honmei.horse.no).slice(0, 2).map(v => (
              <li key={v.horse.no} style={{ color: C.good }}>穴：単勝 {v.horse.no} {v.horse.name}（期待値 {v.ev.toFixed(2)}）</li>
            ))}
          </ul>
        </section>

        {/* モデルの重み */}
        <section style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={h2}>分析の重み</h2>
            <button onClick={() => setWeights(DEFAULT_WEIGHTS)} style={btn}>初期値に戻す</button>
          </div>
          {FACTORS.map(f => (
            <label key={f.key} style={{ display: "block", marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>{f.label} <span style={{ color: C.sub, fontSize: 11 }}>{f.desc}</span></span>
                <b>{weights[f.key]}</b>
              </div>
              <input type="range" min={0} max={50} value={weights[f.key]} style={{ width: "100%", accentColor: C.ai }}
                onChange={e => setWeights(w => ({ ...w, [f.key]: Number(e.target.value) }))} />
            </label>
          ))}
        </section>
      </div>

      {/* 勝率比較チャート */}
      <section style={{ ...card, marginTop: 14 }}>
        <h2 style={h2}>AI勝率 と オッズ上の勝率</h2>
        <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.sub, marginBottom: 8 }}>
          <span><i style={{ ...swatch, background: C.ai }} />AI勝率</span>
          <span><i style={{ ...swatch, background: C.market }} />オッズ上の勝率</span>
          <span>AIの方が高い馬は「過小評価されている」可能性があります</span>
        </div>
        {[...results].sort((a, b) => a.horse.no - b.horse.no).map(a => (
          <div key={a.horse.no} onClick={() => setSelected(a.horse.no)}
            style={{ display: "grid", gridTemplateColumns: "150px 1fr 56px", alignItems: "center", gap: 8, padding: "3px 0", cursor: "pointer" }}>
            <div style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.horse.no} {a.horse.name}</div>
            <div>
              <div style={{ height: 8, width: `${(a.prob / maxProb) * 100}%`, background: C.ai, borderRadius: 4 }} />
              <div style={{ height: 6, width: `${(a.marketProb / maxProb) * 100}%`, background: C.market, borderRadius: 4, marginTop: 2 }} />
            </div>
            <div style={{ fontSize: 12, textAlign: "right", color: a.prob > a.marketProb ? C.good : C.sub }}>{pct(a.prob)}</div>
          </div>
        ))}
      </section>

      {/* 出馬表 */}
      <section style={{ ...card, marginTop: 14, overflowX: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <h2 style={h2}>出馬表・分析</h2>
          <div style={{ display: "flex", gap: 4 }}>
            {([["prob", "勝率順"], ["ev", "期待値順"], ["odds", "人気順"], ["no", "馬番順"]] as [SortKey, string][]).map(([k, l]) => (
              <button key={k} onClick={() => setSortKey(k)} style={{ ...btn, borderColor: sortKey === k ? C.accent : C.border }}>{l}</button>
            ))}
          </div>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 720 }}>
          <thead>
            <tr style={{ color: C.sub, fontSize: 11, textAlign: "left" }}>
              {["印", "馬番", "馬名", "騎手", "近走", "指数", "体重", "単勝", "AI勝率", "期待値"].map(h => <th key={h} style={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {sorted.map(a => (
              <tr key={a.horse.no} onClick={() => setSelected(a.horse.no)}
                style={{ borderTop: `1px solid ${C.border}`, cursor: "pointer", background: detail.horse.no === a.horse.no ? "#1A1A36" : undefined }}>
                <td style={{ ...td, color: markColor[a.mark], fontWeight: 800 }}>{a.mark}</td>
                <td style={td}>{a.horse.no}</td>
                <td style={{ ...td, fontWeight: 700 }}>{a.horse.name}</td>
                <td style={td}>{a.horse.jockey}</td>
                <td style={td}>{a.horse.recent.join("-")}</td>
                <td style={td}>{a.horse.speed[0]}</td>
                <td style={{ ...td, color: Math.abs(a.horse.weightChange) > 6 ? C.bad : C.text }}>{a.horse.weightChange > 0 ? "+" : ""}{a.horse.weightChange}</td>
                <td style={td} onClick={e => e.stopPropagation()}>
                  <input type="number" step={0.1} min={1} value={a.horse.odds} aria-label={`${a.horse.name}の単勝オッズ`}
                    onChange={e => {
                      const v = Number(e.target.value);
                      if (v >= 1) setOddsOverride(o => ({ ...o, [`${race.id}-${a.horse.no}`]: v }));
                    }}
                    style={{ width: 64, background: "#0D0D1E", color: C.text, border: `1px solid ${C.border}`, borderRadius: 4, padding: "2px 4px" }} />
                </td>
                <td style={td}>{pct(a.prob)}</td>
                <td style={{ ...td, fontWeight: 700, color: a.ev >= 1.15 ? C.good : a.ev < 0.8 ? C.bad : C.text }}>{a.ev.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ fontSize: 11, color: C.sub, marginTop: 8 }}>単勝オッズは編集できます。期待値 = AI勝率 × 単勝オッズ（1.15以上を緑で表示）</div>
      </section>

      {/* 馬の詳細 */}
      <section style={{ ...card, marginTop: 14 }}>
        <h2 style={h2}>{detail.horse.no} {detail.horse.name} の評価内訳</h2>
        <FactorBars a={detail} weights={weights} />
        <div style={{ fontSize: 12, color: C.sub, marginTop: 8 }}>
          得意：{detail.horse.surface}{detail.horse.bestDist}m ／ 今回：{race.surface}{race.distance}m ／ 騎手勝率 {pct(detail.horse.jockeyWinRate)}
        </div>
      </section>

      <p style={{ fontSize: 11, color: C.sub, marginTop: 16 }}>※ 予想は娯楽目的です。実際の馬券購入の判断は自己責任でお願いします。</p>
    </div>
  );
}

function FactorBars({ a, weights }: { a: Analysis; weights: Record<FactorKey, number> }) {
  return (
    <div>
      {FACTORS.map(f => {
        const z = Math.max(-2.5, Math.min(2.5, a.factors[f.key]));
        const w = (Math.abs(z) / 2.5) * 50;
        return (
          <div key={f.key} style={{ display: "grid", gridTemplateColumns: "120px 1fr 48px", alignItems: "center", gap: 8, fontSize: 12, padding: "3px 0", opacity: weights[f.key] === 0 ? 0.4 : 1 }}>
            <span>{f.label}</span>
            <div style={{ position: "relative", height: 10, background: "#1A1A36", borderRadius: 5 }}>
              <div style={{ position: "absolute", left: "50%", top: -2, bottom: -2, width: 1, background: C.sub }} />
              <div style={{ position: "absolute", top: 0, bottom: 0, borderRadius: 5, width: `${w}%`,
                left: z >= 0 ? "50%" : `${50 - w}%`, background: z >= 0 ? C.good : C.bad }} />
            </div>
            <span style={{ textAlign: "right", color: z >= 0 ? C.good : C.bad }}>{z >= 0 ? "+" : ""}{a.factors[f.key].toFixed(2)}</span>
          </div>
        );
      })}
      <div style={{ fontSize: 11, color: C.sub }}>中央線 = このレースの平均。右に伸びるほど他馬より優れています。</div>
    </div>
  );
}

const h2: React.CSSProperties = { fontSize: 15, fontWeight: 700, margin: "0 0 10px" };
const h3: React.CSSProperties = { fontSize: 13, fontWeight: 700, margin: "0 0 4px", color: C.accent };
const th: React.CSSProperties = { padding: "6px 6px", fontWeight: 600 };
const td: React.CSSProperties = { padding: "7px 6px", whiteSpace: "nowrap" };
const btn: React.CSSProperties = { background: "#1A1A36", color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer" };
const swatch: React.CSSProperties = { display: "inline-block", width: 10, height: 10, borderRadius: 2, marginRight: 4, verticalAlign: "middle" };
