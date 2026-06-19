"use client";
import { useState, useEffect } from "react";
import Image from "next/image";

/* ==================== 型定義 ==================== */
type Page = "home" | "battle" | "quest" | "gacha" | "chars" | "profile";
type Rarity = "ssr" | "sr" | "r";
interface Char {
  id: number; name: string; icon: string; rarity: Rarity;
  element: string; elemIcon: string; lv: number;
  atk: number; hp: number; spd: number;
  owned: boolean; skills: string[]; stars: number;
  bg: string; isAgnis: boolean;
}

/* ==================== キャラデータ ==================== */
const CHARS: Char[] = [
  { id:0, name:"炎皇アグニス", icon:"🔥", rarity:"ssr", element:"fire", elemIcon:"🔥",
    lv:42, atk:4820, hp:12400, spd:287, owned:true,
    skills:["炎撃LV3","炎嵐LV2","獄炎LV1"], stars:5,
    bg:"linear-gradient(135deg,#4A0000,#9B2020)", isAgnis:true },
  { id:1, name:"雷神ライガ", icon:"⚡", rarity:"sr", element:"thunder", elemIcon:"⚡",
    lv:35, atk:3210, hp:9800, spd:310, owned:true,
    skills:["雷迅LV3","落雷LV2"], stars:4,
    bg:"linear-gradient(135deg,#1A1200,#4A3800)", isAgnis:false },
  { id:2, name:"聖女ルミナ", icon:"✨", rarity:"sr", element:"heal", elemIcon:"💚",
    lv:30, atk:1850, hp:11200, spd:265, owned:true,
    skills:["回復LV3","聖盾LV2"], stars:3,
    bg:"linear-gradient(135deg,#001520,#003040)", isAgnis:false },
  { id:3, name:"闇騎士ダーク", icon:"🌑", rarity:"sr", element:"shadow", elemIcon:"🌑",
    lv:28, atk:3580, hp:8900, spd:295, owned:true,
    skills:["闇斬LV3","影分身LV2"], stars:4,
    bg:"linear-gradient(135deg,#100020,#2A0050)", isAgnis:false },
  { id:4, name:"見習い騎士", icon:"🛡️", rarity:"r", element:"fire", elemIcon:"🔥",
    lv:12, atk:1200, hp:5600, spd:220, owned:true,
    skills:["斬撃LV2","防御LV1"], stars:2,
    bg:"linear-gradient(135deg,#1A1A2E,#2D2D4E)", isAgnis:false },
  { id:5, name:"氷姫フロスト", icon:"❄️", rarity:"ssr", element:"thunder", elemIcon:"⚡",
    lv:0, atk:0, hp:0, spd:0, owned:false,
    skills:["???"], stars:0,
    bg:"linear-gradient(135deg,#001830,#003060)", isAgnis:false },
];

const GACHA_POOL = [
  { name:"炎皇アグニス", rarity:"ssr" as Rarity, icon:"🔥", isAgnis:true },
  { name:"雷神ライガ",   rarity:"sr"  as Rarity, icon:"⚡", isAgnis:false },
  { name:"氷姫フロスト", rarity:"sr"  as Rarity, icon:"❄️", isAgnis:false },
  { name:"見習い騎士",   rarity:"r"   as Rarity, icon:"🛡️", isAgnis:false },
  { name:"弓使い",       rarity:"r"   as Rarity, icon:"🏹", isAgnis:false },
];

/* ==================== スタイル定数 ==================== */
const S = {
  app: { background:"#0A0A18", maxWidth:400, margin:"0 auto", minHeight:"100vh", color:"#E2E8F0", position:"relative" as const, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  hdr: { background:"#10101E", padding:"11px 16px", borderBottom:"1px solid #1E1E3A", display:"flex", alignItems:"center", justifyContent:"space-between", minHeight:46 },
  bnav: { background:"#0D0D1E", borderTop:"1px solid #1E1E3A", display:"grid", gridTemplateColumns:"repeat(5,1fr)", padding:"7px 0 10px" },
  scroll: { flex:1, overflowY:"auto" as const, padding:14 },
  card: { background:"#12122A", border:"1px solid #1E1E3A", borderRadius:9 },
};

const rarityColor = { ssr:"#FFD700", sr:"#A78BFA", r:"#60A5FA" };

/* ==================== メインコンポーネント ==================== */
export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [gems, setGems] = useState(1200);
  const [pity, setPity] = useState(42);
  const [party, setParty] = useState<(Char|null)[]>([CHARS[0], CHARS[1], null]);
  const [selChar, setSelChar] = useState<Char|null>(null);
  const [charTab, setCharTab] = useState(0);
  const [cFlt, setCFlt] = useState<string>("all");
  const [gachaResults, setGachaResults] = useState<typeof GACHA_POOL>([]);
  const [showGachaResult, setShowGachaResult] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [histChips, setHistChips] = useState<{name:string;rarity:Rarity}[]>([
    {name:"SR 雷神ライガ",rarity:"sr"},{name:"R 見習い騎士",rarity:"r"},{name:"R 弓使い",rarity:"r"}
  ]);

  // バトル状態
  const [hp, setHp] = useState(780);
  const [mp, setMp] = useState(220);
  const [e1hp, setE1hp] = useState(65);
  const [e2hp, setE2hp] = useState(88);
  const [selectedSkill, setSelectedSkill] = useState<string>("thunder");
  const [turnMsg, setTurnMsg] = useState("あなたのターン");
  const [playerTurn, setPlayerTurn] = useState(true);

  const goPage = (p: Page) => { setPage(p); setSelChar(null); };

  /* ---------- ガチャ ---------- */
  function getRar(forceSr: boolean): Rarity {
    if (pity >= 100) { setPity(0); return "ssr"; }
    const r = Math.random() * 100;
    if (r < 3) return "ssr";
    if (r < 20 || forceSr) return "sr";
    return "r";
  }
  function pickCard(rar: Rarity) {
    const pool = GACHA_POOL.filter(c => c.rarity === rar);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function doPull(n: number) {
    const cost = n === 1 ? 150 : 1500;
    if (gems < cost) return;
    setGems(g => g - cost);
    const results: typeof GACHA_POOL = [];
    let newPity = pity;
    for (let i = 0; i < n; i++) {
      newPity++;
      const forceSr = n === 10 && i === n - 1 && !results.some(r => r.rarity !== "r");
      const rar = getRar(forceSr);
      if (rar === "ssr") newPity = 0;
      results.push(pickCard(rar));
    }
    setPity(newPity);
    setGachaResults(results);
    setShowGachaResult(true);
    setHistChips(prev => [
      ...results.slice().reverse().map(r => ({ name: `${r.rarity.toUpperCase()} ${r.name}`, rarity: r.rarity })),
      ...prev
    ].slice(0, 8));
  }

  /* ---------- バトル ---------- */
  const skillDmg: Record<string,number> = {fire:130,thunder:160,heal:0,shadow:180};
  const skillMp: Record<string,number>  = {fire:20,thunder:30,heal:40,shadow:35};
  function doAttack() {
    if (!playerTurn) return;
    const cost = skillMp[selectedSkill];
    if (mp < cost) { setTurnMsg("MPが足りない！"); setTimeout(()=>setTurnMsg("あなたのターン"),1200); return; }
    setMp(m => m - cost);
    setPlayerTurn(false);
    setTurnMsg("攻撃中...");
    if (selectedSkill === "heal") {
      setHp(h => Math.min(1000, h + 130));
    } else {
      const dmg = skillDmg[selectedSkill] + Math.floor(Math.random() * 50);
      if (e1hp > 0) setE1hp(h => Math.max(0, h - dmg / 3));
      else setE2hp(h => Math.max(0, h - dmg / 3));
    }
    setTimeout(() => {
      const e1dead = e1hp <= 0; const e2dead = e2hp <= 0;
      if (e1dead && e2dead) { setTurnMsg("⭐ 勝利！"); setPlayerTurn(true); return; }
      setTurnMsg("敵のターン");
      setTimeout(() => {
        const d = 35 + Math.floor(Math.random() * 25);
        setHp(h => { const next = Math.max(0, h - d); if (next <= 0) setTurnMsg("⚰ 敗北..."); else setTurnMsg("あなたのターン"); return next; });
        setPlayerTurn(true);
      }, 900);
    }, 700);
  }

  /* ==================== レンダリング ==================== */
  return (
    <div style={S.app}>
      {/* キャラ紹介オーバーレイ */}
      {showIntro && (
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg,#0D0010,#1A0030)", zIndex:30, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:10 }}>
          <div style={{ fontSize:10, color:"#8888AA", letterSpacing:".1em", textTransform:"uppercase" }}>新キャラクター解放</div>
          <Image src="/agnis.jpg" alt="炎皇アグニス" width={150} height={170} style={{ objectFit:"contain", filter:"drop-shadow(0 0 20px rgba(255,100,0,.7))" }} />
          <div style={{ fontSize:22, fontWeight:700, color:"#FFD700", textShadow:"0 0 12px rgba(255,215,0,.5)" }}>炎皇アグニス</div>
          <div style={{ fontSize:12, color:"#F87171" }}>🔥 SSR・炎属性・攻撃型</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, width:"100%", maxWidth:260 }}>
            {[["ATK","4820"],["HP","12400"],["SPD","287"],["レア度","SSR"]].map(([l,v])=>(
              <div key={l} style={{ background:"rgba(124,58,237,.15)", border:"1px solid rgba(124,58,237,.3)", borderRadius:8, padding:8, textAlign:"center" }}>
                <div style={{ fontSize:9, color:"#8888AA" }}>{l}</div>
                <div style={{ fontSize:16, fontWeight:700, color: l==="レア度"?"#FFD700":"#E2E8F0" }}>{v}</div>
              </div>
            ))}
          </div>
          <button onClick={() => setShowIntro(false)} style={{ background:"linear-gradient(135deg,#7C3AED,#9333EA)", border:"none", borderRadius:10, color:"#fff", fontSize:14, fontWeight:600, padding:"12px 32px", cursor:"pointer", boxShadow:"0 0 16px rgba(124,58,237,.5)" }}>
            出撃！
          </button>
        </div>
      )}

      {/* ======= HOME ======= */}
      {page === "home" && (
        <div style={{ display:"flex", flexDirection:"column", height:"100vh" }}>
          <div style={S.hdr}>
            <div style={{ fontSize:14, fontWeight:600 }}>⚔️ DarkRise RPG</div>
            <GemsChip gems={gems} />
          </div>
          <div style={{ ...S.scroll, paddingBottom:8 }}>
            {/* バナー */}
            <div style={{ borderRadius:12, background:"linear-gradient(135deg,#1A0A3A,#0D1A3A)", padding:14, marginBottom:14, display:"flex", alignItems:"center", gap:12 }}>
              <Image src="/agnis.jpg" alt="アグニス" width={80} height={90} style={{ objectFit:"contain", filter:"drop-shadow(0 0 10px rgba(255,100,0,.6))", flexShrink:0 }} />
              <div>
                <div style={{ fontSize:9, color:"#8888AA", letterSpacing:".1em", textTransform:"uppercase", marginBottom:3 }}>ピックアップ召喚</div>
                <div style={{ fontSize:16, fontWeight:700, color:"#FFD700", textShadow:"0 0 8px rgba(255,215,0,.4)", marginBottom:3 }}>炎皇アグニス</div>
                <div style={{ fontSize:10, color:"#A78BFA", marginBottom:8 }}>🔥 SSR・炎属性 — 期間限定</div>
                <div style={{ display:"flex", gap:7 }}>
                  <button onClick={() => goPage("gacha")} style={{ background:"linear-gradient(135deg,#7C3AED,#9333EA)", border:"none", borderRadius:7, color:"#fff", fontSize:11, fontWeight:600, padding:"6px 12px", cursor:"pointer" }}>ガチャを引く</button>
                  <button onClick={() => setShowIntro(true)} style={{ background:"transparent", border:"1px solid #4D4D8E", borderRadius:7, color:"#A78BFA", fontSize:11, padding:"6px 10px", cursor:"pointer" }}>詳細</button>
                </div>
              </div>
            </div>
            {/* クイックアクセス */}
            <div style={{ fontSize:10, color:"#555577", letterSpacing:".08em", textTransform:"uppercase", marginBottom:7 }}>クイックアクセス</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:7, marginBottom:14 }}>
              {[["⚔️","バトル","battle"],["✨","ガチャ","gacha"],["👥","キャラ","chars"],["🗺️","クエスト","quest"]].map(([ic,lb,pg])=>(
                <div key={pg} onClick={() => goPage(pg as Page)} style={{ ...S.card, padding:"9px 4px", display:"flex", flexDirection:"column", alignItems:"center", gap:4, cursor:"pointer" }}>
                  <span style={{ fontSize:20 }}>{ic}</span><span style={{ fontSize:9, color:"#8888AA" }}>{lb}</span>
                </div>
              ))}
            </div>
            {/* デイリー */}
            <div style={{ fontSize:10, color:"#555577", letterSpacing:".08em", textTransform:"uppercase", marginBottom:7 }}>デイリーミッション</div>
            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              {[["⚔️","バトル3回クリア","💎 ×50","battle"],["✨","ガチャを1回引く","💎 ×30","gacha"],["🎁","ログインボーナス受取","完了済み",""]].map(([ic,tx,sub,pg],i)=>(
                <div key={i} style={{ ...S.card, padding:"9px 11px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:16 }}>{ic}</span>
                    <div><div style={{ fontSize:10, color:"#C4B5FD" }}>{tx}</div><div style={{ fontSize:8, color:"#555577", marginTop:1 }}>{sub}</div></div>
                  </div>
                  {pg ? <button onClick={() => goPage(pg as Page)} style={{ fontSize:9, background:"#1E1E3A", border:"none", borderRadius:5, color:"#A78BFA", padding:"3px 8px", cursor:"pointer" }}>GO</button>
                       : <span style={{ fontSize:9, color:"#4ADE80" }}>✓ 完了</span>}
                </div>
              ))}
            </div>
          </div>
          <BottomNav page={page} goPage={goPage} />
        </div>
      )}

      {/* ======= BATTLE ======= */}
      {page === "battle" && (
        <div style={{ display:"flex", flexDirection:"column", height:"100vh" }}>
          <div style={S.hdr}>
            <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#A78BFA", cursor:"pointer" }} onClick={() => goPage("home")}>← ホーム</div>
            <div style={{ textAlign:"center" }}><div style={{ fontSize:9, color:"#666688" }}>Chapter 3-4</div><div style={{ fontSize:12, fontWeight:600, color:"#C4B5FD" }}>暗黒回廊 B2F</div></div>
            <div style={{ fontSize:10, color:"#FFD700", background:"rgba(255,215,0,.1)", border:"1px solid rgba(255,215,0,.25)", borderRadius:9, padding:"2px 7px" }}>Wave 1/2</div>
          </div>
          {/* フィールド */}
          <div style={{ height:210, background:"linear-gradient(180deg,#08080F 0%,#130820 60%,#08080F 100%)", display:"flex", alignItems:"flex-end", justifyContent:"space-between", padding:"0 20px 14px", position:"relative", flexShrink:0 }}>
            {/* 敵 */}
            <div style={{ display:"flex", gap:12, alignItems:"flex-end", zIndex:2 }}>
              {[{name:"闇の剣士",hpPct:e1hp,color:"#DC2626",emoji:"👹"},{name:"呪術師",hpPct:e2hp,color:"#9333EA",emoji:"🧙"}].map((e,i)=>(
                <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, opacity:e.hpPct<=0?.15:1 }}>
                  <span style={{ fontSize:28 }}>{e.emoji}</span>
                  <div style={{ width:48, height:4, background:"#1E1E3A", borderRadius:2, overflow:"hidden" }}><div style={{ width:`${e.hpPct}%`, height:"100%", background:e.color, borderRadius:2 }} /></div>
                  <div style={{ fontSize:9, color:"#9988AA" }}>{e.name}</div>
                </div>
              ))}
            </div>
            {/* アグニス */}
            <Image src="/agnis.jpg" alt="炎皇アグニス" width={72} height={160} style={{ objectFit:"contain", filter:"drop-shadow(0 0 14px rgba(255,100,0,.7))", marginBottom:-4, zIndex:2 }} />
          </div>
          {/* HP/MP */}
          <div style={{ background:"#0D0D1E", padding:"10px 14px", borderTop:"1px solid #1E1E3A", borderBottom:"1px solid #1E1E3A", flexShrink:0 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <div><span style={{ fontSize:9, background:"#5B21B6", color:"#fff", padding:"2px 5px", borderRadius:3, marginRight:5 }}>Lv.42</span><span style={{ fontSize:13, fontWeight:600 }}>歩希</span></div>
              <span style={{ fontSize:10, color:"#FFD700", background:"rgba(255,215,0,.1)", border:"1px solid rgba(255,215,0,.25)", borderRadius:4, padding:"2px 6px" }}>{turnMsg}</span>
            </div>
            {[{lbl:"HP",val:hp,max:1000,color:"#16A34A"},{lbl:"MP",val:mp,max:400,color:"#2563EB"}].map(b=>(
              <div key={b.lbl} style={{ display:"flex", alignItems:"center", gap:7, marginBottom:4 }}>
                <span style={{ fontSize:10, color:"#8888AA", minWidth:18 }}>{b.lbl}</span>
                <div style={{ flex:1, height:9, background:"#1E1E3A", borderRadius:5, overflow:"hidden" }}><div style={{ width:`${(b.val/b.max)*100}%`, height:"100%", background:b.color, borderRadius:5 }} /></div>
                <span style={{ fontSize:10, minWidth:58, textAlign:"right" }}>{b.val}/{b.max}</span>
              </div>
            ))}
          </div>
          {/* スキル */}
          <div style={{ padding:"10px 13px", background:"#08080F", flex:1 }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:7, marginBottom:8 }}>
              {[
                {k:"fire",  ic:"🔥",nm:"炎撃",mp:20,ac:"#F87171",bg:"rgba(220,38,38,.2)"},
                {k:"thunder",ic:"⚡",nm:"雷迅",mp:30,ac:"#FBBF24",bg:"rgba(234,179,8,.2)"},
                {k:"heal",  ic:"💚",nm:"回復",mp:40,ac:"#4ADE80",bg:"rgba(22,163,74,.2)"},
                {k:"shadow",ic:"🌑",nm:"闇斬",mp:35,ac:"#A78BFA",bg:"rgba(124,58,237,.2)"},
              ].map(s=>(
                <div key={s.k} onClick={() => setSelectedSkill(s.k)}
                  style={{ background: selectedSkill===s.k?"#1A1A2E":"#0F0F22", border:`1px solid ${selectedSkill===s.k?s.ac:"#1E1E3A"}`, borderRadius:8, padding:"7px 3px", display:"flex", flexDirection:"column", alignItems:"center", gap:3, cursor:"pointer", boxShadow: selectedSkill===s.k?`0 0 8px ${s.ac}40`:"none" }}>
                  <div style={{ background:s.bg, color:s.ac, width:30, height:30, borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>{s.ic}</div>
                  <div style={{ fontSize:9, color: selectedSkill===s.k?"#fff":"#8888AA" }}>{s.nm}</div>
                  <div style={{ fontSize:8, color:"#6366F1" }}>{s.mp}MP</div>
                </div>
              ))}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7 }}>
              <button onClick={doAttack} style={{ background:"linear-gradient(135deg,#5B21B6,#7C3AED)", border:"none", borderRadius:7, color:"#fff", fontSize:12, fontWeight:600, padding:"9px 0", cursor:"pointer" }}>⚔️ スキル発動</button>
              <button onClick={() => goPage("quest")} style={{ background:"#0F0F22", border:"1px solid #1E1E3A", borderRadius:7, color:"#8888AA", fontSize:11, padding:"9px 0", cursor:"pointer" }}>撤退 ↩</button>
            </div>
          </div>
          <BottomNav page={page} goPage={goPage} />
        </div>
      )}

      {/* ======= QUEST ======= */}
      {page === "quest" && (
        <div style={{ display:"flex", flexDirection:"column", height:"100vh" }}>
          <div style={S.hdr}>
            <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#A78BFA", cursor:"pointer" }} onClick={() => goPage("home")}>← ホーム</div>
            <div style={{ fontSize:14, fontWeight:600 }}>魔王の塔</div>
            <GemsChip gems={gems} />
          </div>
          <div style={{ flex:1, overflowY:"auto", padding:14, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
            <div style={{ fontSize:10, color:"#333355", letterSpacing:".1em", textTransform:"uppercase", marginBottom:10, alignSelf:"flex-start" }}>Chapter 3</div>
            {[
              {icon:"⚔️",name:"入門の門",state:"done"},
              {icon:"🗡️",name:"亡者の回廊",state:"done"},
              {icon:"🌑",name:"暗黒回廊 B2F",state:"active"},
              {icon:"🔒",name:"???",state:"locked"},
              {icon:"👑",name:"魔王ヴァルガ",state:"locked",boss:true},
            ].map((s,i,arr)=>(
              <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", width:"100%" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, width:"100%" }}>
                  <div style={{ flex:1 }} />
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, opacity:s.state==="locked"?.4:1, position:"relative" }}>
                    {s.state==="active" && <div style={{ position:"absolute", top:-13, left:"50%", transform:"translateX(-50%)", fontSize:13, animation:"bounce .8s infinite alternate" }}>▼</div>}
                    <div style={{
                      width: s.boss?60:52, height: s.boss?60:52, borderRadius:"50%",
                      background: s.state==="done"?"linear-gradient(135deg,#3B0F8A,#5B21B6)":s.state==="active"?"linear-gradient(135deg,#5B21B6,#9333EA)":s.boss?"linear-gradient(135deg,#4A0000,#8B0000)":"#0F0F1E",
                      border:`2px solid ${s.state==="active"?"#FFD700":s.state==="done"?"#7C3AED":s.boss?"#F87171":"#1E1E3A"}`,
                      boxShadow: s.state==="active"?"0 0 16px rgba(255,215,0,.5)":s.state==="done"?"0 0 10px rgba(124,58,237,.35)":"none",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      animation: s.state==="active"?"pulse 1.8s infinite":"none",
                    }}>
                      <span style={{ fontSize: s.boss?20:16 }}>{s.icon}</span>
                    </div>
                    <div style={{ fontSize:9, color:s.state==="active"?"#FFD700":s.state==="locked"?"#222240":"#AAAACC", fontWeight:s.state==="active"?600:400 }}>{s.name}</div>
                  </div>
                  <div style={{ flex:1 }} />
                </div>
                {i < arr.length-1 && <div style={{ width:2, height:22, background:s.state==="done"?"linear-gradient(180deg,#7C3AED,#5B21B6)":"#1E1E3A" }} />}
              </div>
            ))}
          </div>
          {/* 詳細パネル */}
          <div style={{ background:"#0D0D1E", borderTop:"1px solid #1E1E3A", padding:"11px 13px", flexShrink:0 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <div><div style={{ fontSize:13, fontWeight:600 }}>暗黒回廊 B2F</div><div style={{ fontSize:10, color:"#666688", marginTop:1 }}>通常｜スタミナ:5</div></div>
              <div style={{ textAlign:"right", fontSize:10, color:"#666688" }}><div>闇の剣士/呪術師</div><div style={{ color:"#A78BFA", marginTop:1 }}>推奨 Lv.40+</div></div>
            </div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" as const, marginBottom:8 }}>
              {["💎+150","⚗️EXP+420","📦SR確定"].map(r=>(
                <div key={r} style={{ background:"#12122A", border:"1px solid #1E1E3A", borderRadius:13, padding:"2px 8px", fontSize:10, color:"#C4B5FD" }}>{r}</div>
              ))}
            </div>
            <button onClick={() => goPage("battle")} style={{ width:"100%", background:"linear-gradient(135deg,#5B21B6,#7C3AED)", border:"none", borderRadius:8, color:"#fff", fontSize:13, fontWeight:600, padding:"10px 0", cursor:"pointer" }}>⚔️ バトル開始！</button>
          </div>
          <BottomNav page={page} goPage={goPage} />
        </div>
      )}

      {/* ======= GACHA ======= */}
      {page === "gacha" && (
        <div style={{ display:"flex", flexDirection:"column", height:"100vh" }}>
          <div style={S.hdr}>
            <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#A78BFA", cursor:"pointer" }} onClick={() => goPage("home")}>← ホーム</div>
            <div style={{ fontSize:14, fontWeight:600 }}>召喚</div>
            <GemsChip gems={gems} />
          </div>
          <div style={{ flex:1, overflowY:"auto" }}>
            {/* バナー */}
            <div style={{ background:"linear-gradient(135deg,#130828,#0A1830)", padding:16, textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#666688", letterSpacing:".1em", textTransform:"uppercase", marginBottom:3 }}>ピックアップ召喚</div>
              <Image src="/agnis.jpg" alt="炎皇アグニス" width={120} height={135} style={{ objectFit:"contain", margin:"0 auto 10px", display:"block", filter:"drop-shadow(0 0 16px rgba(255,100,0,.7))" }} />
              <div style={{ fontSize:18, fontWeight:700, color:"#FFD700", textShadow:"0 0 10px rgba(255,215,0,.5)", marginBottom:2 }}>🌟 炎皇アグニス</div>
              <div style={{ fontSize:11, color:"#A78BFA", marginBottom:7 }}>SSR・炎属性・攻撃型</div>
              <div style={{ display:"inline-flex", alignItems:"center", gap:3, background:"rgba(255,215,0,.1)", border:"1px solid rgba(255,215,0,.25)", borderRadius:9, padding:"3px 9px", fontSize:10, color:"#FFD700" }}>SSR確率 3.0%（PU 1.5%）</div>
            </div>
            <div style={{ padding:13 }}>
              {/* 単発/10連 */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:9, marginBottom:13 }}>
                {[
                  {n:1,label:"単発召喚",cost:150,note:"1回引く",cls:"single"},
                  {n:10,label:"10連召喚",cost:1500,note:"SR以上1体確定",cls:"ten"},
                ].map(b=>(
                  <button key={b.n} onClick={() => doPull(b.n)} style={{
                    borderRadius:9, padding:"12px 6px", display:"flex", flexDirection:"column", alignItems:"center", gap:3, cursor:"pointer", border:"none",
                    background: b.n===1?"linear-gradient(135deg,#1A1A2E,#2D1B5E)":"linear-gradient(135deg,#2A1A00,#3A2800)",
                    outline: b.n===1?"1px solid #7C3AED":"1px solid #FFD700",
                    boxShadow: b.n===10?"0 0 10px rgba(255,215,0,.18)":"none",
                  }}>
                    <div style={{ fontSize:12, fontWeight:600, color:"#E2E8F0" }}>{b.label}</div>
                    <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:10, color:b.n===1?"#A78BFA":"#FFD700" }}>
                      <div style={{ width:9, height:9, borderRadius:"50%", background:b.n===1?"#7C3AED":"#FFD700" }} />
                      <span>{b.cost}</span>
                    </div>
                    <div style={{ fontSize:8, color:"#555577" }}>{b.note}</div>
                  </button>
                ))}
              </div>
              {/* 天井 */}
              <div style={{ background:"#0F0F1E", borderRadius:8, padding:10, marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontSize:10, color:"#8888AA" }}>天井カウント</span>
                  <span style={{ fontSize:10, color:"#FFD700" }}>{pity}/100</span>
                </div>
                <div style={{ height:5, background:"#1E1E3A", borderRadius:3, overflow:"hidden" }}>
                  <div style={{ width:`${Math.min(100,pity)}%`, height:"100%", background:"linear-gradient(90deg,#7C3AED,#FFD700)", borderRadius:3 }} />
                </div>
              </div>
              {/* 履歴 */}
              <div style={{ fontSize:10, color:"#8888AA", marginBottom:6 }}>最近の召喚履歴</div>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap" as const }}>
                {histChips.map((h,i)=>(
                  <span key={i} style={{ fontSize:9, padding:"2px 6px", borderRadius:9, fontWeight:600, background:`rgba(${h.rarity==="ssr"?"255,215,0":h.rarity==="sr"?"124,58,237":"37,99,235"},.12)`, color: rarityColor[h.rarity], border:`1px solid rgba(${h.rarity==="ssr"?"255,215,0":h.rarity==="sr"?"124,58,237":"37,99,235"},.25)` }}>{h.name}</span>
                ))}
              </div>
            </div>
          </div>
          {/* 結果オーバーレイ */}
          {showGachaResult && (
            <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.93)", zIndex:50, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:20 }}>
              <div style={{ fontSize:13, color:"#8888AA", marginBottom:13, letterSpacing:".1em" }}>{gachaResults.some(r=>r.rarity==="ssr")?"✨ SSR獲得！":"召喚結果"}</div>
              <div style={{ display:"grid", gridTemplateColumns:`repeat(${gachaResults.length===1?1:gachaResults.length<=4?2:5},1fr)`, gap:7, width:"100%", marginBottom:16 }}>
                {gachaResults.map((c,i)=>(
                  <div key={i} style={{ background:c.rarity==="ssr"?"#1C1800":c.rarity==="sr"?"#12002E":"#12122A", border:`1px solid ${rarityColor[c.rarity]}`, borderRadius:8, padding:"7px 3px", display:"flex", flexDirection:"column", alignItems:"center", gap:3, animation:"cpop .3s ease forwards", opacity:0, animationDelay:`${i*.07}s`, animationFillMode:"forwards" }}>
                    {c.isAgnis
                      ? <Image src="/agnis.jpg" alt={c.name} width={42} height={48} style={{ objectFit:"contain" }} />
                      : <div style={{ fontSize:20 }}>{c.icon}</div>}
                    <div style={{ fontSize:8, color:"#8888AA", textAlign:"center" }}>{c.name}</div>
                    <div style={{ fontSize:9, fontWeight:700, color: rarityColor[c.rarity] }}>{c.rarity.toUpperCase()}</div>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowGachaResult(false)} style={{ background:"#2D2D4E", border:"none", borderRadius:8, color:"#E2E8F0", fontSize:13, padding:"9px 28px", cursor:"pointer" }}>閉じる</button>
            </div>
          )}
          <BottomNav page={page} goPage={goPage} />
        </div>
      )}

      {/* ======= CHARS ======= */}
      {page === "chars" && (
        <div style={{ display:"flex", flexDirection:"column", height:"100vh" }}>
          <div style={S.hdr}>
            <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#A78BFA", cursor:"pointer" }} onClick={() => goPage("home")}>← ホーム</div>
            <div style={{ fontSize:14, fontWeight:600 }}>キャラクター</div>
            <div style={{ fontSize:10, color:"#555577" }}>6/50</div>
          </div>
          {/* タブ */}
          <div style={{ display:"flex", background:"#0A0A18", borderBottom:"1px solid #1E1E3A" }}>
            {["図鑑","パーティ"].map((t,i)=>(
              <div key={t} onClick={() => { setCharTab(i); setSelChar(null); }} style={{ flex:1, padding:"8px 0", fontSize:11, textAlign:"center", color:charTab===i?"#A78BFA":"#444466", cursor:"pointer", borderBottom:charTab===i?"2px solid #7C3AED":"2px solid transparent" }}>{t}</div>
            ))}
          </div>

          {charTab === 0 ? (
            <div style={{ flex:1, overflowY:"auto", padding:11 }}>
              {/* フィルター */}
              <div style={{ display:"flex", gap:5, marginBottom:10, overflowX:"auto" }}>
                {["all","ssr","sr","r"].map(f=>(
                  <div key={f} onClick={() => setCFlt(f)} style={{ flexShrink:0, padding:"3px 10px", borderRadius:14, fontSize:10, border:"1px solid #2D2D4E", color:cFlt===f?"#fff":"#555577", cursor:"pointer", background:cFlt===f?"#7C3AED":"#0F0F1E" }}>{f==="all"?"すべて":f.toUpperCase()}</div>
                ))}
              </div>
              {/* グリッド */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:7 }}>
                {CHARS.filter(c => cFlt==="all" || c.rarity===cFlt).map(c=>{
                  const inP = party.findIndex(p=>p&&p.id===c.id);
                  return (
                    <div key={c.id} onClick={() => setSelChar(c)} style={{ ...S.card, padding:"0 5px 7px", display:"flex", flexDirection:"column", alignItems:"center", gap:3, cursor:"pointer", position:"relative", overflow:"hidden", border:`1px solid ${selChar?.id===c.id?"#FFD700":"#1E1E3A"}`, boxShadow:selChar?.id===c.id?"0 0 10px rgba(255,215,0,.25)":"none" }}>
                      <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${c.rarity==="ssr"?"#FFD700,#FF8C00":c.rarity==="sr"?"#A78BFA,#7C3AED":"#60A5FA,#2563EB"})` }} />
                      {inP>=0 && <div style={{ position:"absolute", top:3, right:3, background:"#7C3AED", color:"#fff", fontSize:7, padding:"1px 3px", borderRadius:4 }}>P{inP+1}</div>}
                      {c.isAgnis
                        ? <Image src="/agnis.jpg" alt={c.name} width={68} height={76} style={{ objectFit:"contain", marginTop:4, filter:"drop-shadow(0 0 4px rgba(255,100,0,.4))" }} />
                        : <div style={{ width:50, height:50, borderRadius:"50%", background:c.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, marginTop:8 }}>{c.owned?c.icon:"🔒"}</div>}
                      <div style={{ fontSize:9, fontWeight:600, textAlign:"center", color:"#C4B5FD", lineHeight:1.2 }}>{c.name}</div>
                      <div style={{ display:"flex", gap:1 }}>{[1,2,3,4,5].map(n=><span key={n} style={{ fontSize:8, color:n<=c.stars?"#FFD700":"#222244" }}>{n<=c.stars?"★":"☆"}</span>)}</div>
                      <div style={{ fontSize:8, fontWeight:700, color:rarityColor[c.rarity] }}>{c.rarity.toUpperCase()}</div>
                      <div style={{ fontSize:8, color:"#555577" }}>{c.owned?`Lv.${c.lv}`:"未所持"}</div>
                      {!c.owned && <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.55)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🔒</div>}
                    </div>
                  );
                })}
              </div>
              {/* 詳細パネル */}
              {selChar && (
                <div style={{ ...S.card, marginTop:12, padding:"11px 13px" }}>
                  <div style={{ display:"flex", gap:10, marginBottom:9, alignItems:"center" }}>
                    {selChar.isAgnis
                      ? <Image src="/agnis.jpg" alt={selChar.name} width={72} height={80} style={{ objectFit:"contain", flexShrink:0, filter:"drop-shadow(0 0 8px rgba(255,100,0,.5))" }} />
                      : <div style={{ width:64, height:64, borderRadius:10, background:selChar.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, flexShrink:0, border:"2px solid #2D2D4E" }}>{selChar.icon}</div>}
                    <div>
                      <div style={{ fontSize:14, fontWeight:700 }}>{selChar.name}</div>
                      <div style={{ fontSize:10, color:"#888899", marginTop:1 }}>{selChar.elemIcon} {selChar.element.toUpperCase()} 属性</div>
                      <div style={{ fontSize:11, fontWeight:700, color:rarityColor[selChar.rarity], marginTop:3 }}>{selChar.rarity.toUpperCase()}</div>
                    </div>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:5, marginBottom:9 }}>
                    {[["ATK",selChar.atk.toLocaleString()],["HP",selChar.hp.toLocaleString()],["SPD",String(selChar.spd)]].map(([l,v])=>(
                      <div key={l} style={{ background:"#12122A", border:"1px solid #1E1E3A", borderRadius:6, padding:5, textAlign:"center" }}>
                        <div style={{ fontSize:8, color:"#555577" }}>{l}</div><div style={{ fontSize:12, fontWeight:700, color:"#C4B5FD" }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display:"flex", gap:4, flexWrap:"wrap" as const, marginBottom:9 }}>
                    {selChar.skills.map(s=><div key={s} style={{ background:"#1A1A2E", border:"1px solid #2D2D4E", borderRadius:12, padding:"2px 8px", fontSize:9, color:"#A78BFA" }}>{s}</div>)}
                  </div>
                  <div style={{ display:"flex", gap:6 }}>
                    <button onClick={() => {
                      if (!selChar.owned) return;
                      const idx = party.findIndex(p=>p&&p.id===selChar.id);
                      if (idx >= 0) { const next=[...party]; next[idx]=null; const f=next.filter(Boolean) as Char[]; setParty([...f,...Array(3-f.length).fill(null)]); }
                      else { const s=party.findIndex(p=>!p); if(s>=0){const next=[...party];next[s]=selChar;setParty(next);} }
                    }} disabled={!selChar.owned || (!party.some(p=>p?.id===selChar.id) && party.filter(Boolean).length>=3)}
                    style={{ flex:1, background:"linear-gradient(135deg,#5B21B6,#7C3AED)", border:"none", borderRadius:7, color:"#fff", fontSize:11, fontWeight:600, padding:"7px 0", cursor:"pointer", opacity:(!selChar.owned||(!party.some(p=>p?.id===selChar.id)&&party.filter(Boolean).length>=3))?0.5:1 }}>
                      {!selChar.owned?"未所持":party.some(p=>p?.id===selChar.id)?"パーティから外す":"パーティに追加"}
                    </button>
                    <button onClick={() => setSelChar(null)} style={{ background:"#12122A", border:"1px solid #1E1E3A", borderRadius:7, color:"#8888AA", fontSize:11, padding:"7px 11px", cursor:"pointer" }}>閉じる</button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* パーティタブ */
            <div style={{ flex:1, overflowY:"auto", padding:12 }}>
              <div style={{ fontSize:10, color:"#555577", letterSpacing:".08em", marginBottom:9 }}>パーティ編成（最大3人）</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:9, marginBottom:14 }}>
                {party.map((c,i)=>(
                  <div key={i} style={{ background:"#0F0F1E", border:`2px ${c?"solid #7C3AED":"dashed #1E1E3A"}`, borderRadius:11, height:86, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:3, position:"relative" }}>
                    {c && <div onClick={() => { const f=party.filter((p,j)=>j!==i) as (Char|null)[]; setParty([...f,...Array(3-f.length).fill(null)]); }} style={{ position:"absolute", top:3, right:3, background:"#2D2D4E", color:"#888", fontSize:9, width:15, height:15, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>✕</div>}
                    {c ? (
                      <>
                        {c.isAgnis
                          ? <Image src="/agnis.jpg" alt={c.name} width={36} height={40} style={{ objectFit:"contain", filter:"drop-shadow(0 0 4px rgba(255,100,0,.4))" }} />
                          : <span style={{ fontSize:24 }}>{c.icon}</span>}
                        <div style={{ fontSize:9, color:"#C4B5FD", textAlign:"center", maxWidth:66, lineHeight:1.2 }}>{c.name}</div>
                        <div style={{ fontSize:8, color:"#555577" }}>Lv.{c.lv}</div>
                      </>
                    ) : (
                      <><div style={{ fontSize:8, color:"#222240" }}>スロット {i+1}</div><span style={{ fontSize:22, color:"#333355" }}>＋</span></>
                    )}
                  </div>
                ))}
              </div>
              {/* 合計 */}
              <div style={{ ...S.card, padding:11, marginBottom:12 }}>
                <div style={{ fontSize:10, color:"#555577", marginBottom:7 }}>パーティ合計ステータス</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:7 }}>
                  {[["ATK",party.filter(Boolean).reduce((s,c)=>s+(c?.atk||0),0).toLocaleString()],["HP",party.filter(Boolean).reduce((s,c)=>s+(c?.hp||0),0).toLocaleString()],["属性",[...new Set(party.filter(Boolean).map(c=>c?.elemIcon))].join("")]].map(([l,v])=>(
                    <div key={l} style={{ textAlign:"center" }}><div style={{ fontSize:8, color:"#444466" }}>{l}</div><div style={{ fontSize:14, fontWeight:700 }}>{v||"—"}</div></div>
                  ))}
                </div>
              </div>
              <button onClick={() => goPage("battle")} style={{ width:"100%", background:"linear-gradient(135deg,#5B21B6,#7C3AED)", border:"none", borderRadius:9, color:"#fff", fontSize:13, fontWeight:600, padding:"12px 0", cursor:"pointer" }}>⚔️ このパーティで出撃！</button>
            </div>
          )}
          <BottomNav page={page} goPage={goPage} />
        </div>
      )}

      {/* ======= PROFILE ======= */}
      {page === "profile" && (
        <div style={{ display:"flex", flexDirection:"column", height:"100vh" }}>
          <div style={S.hdr}>
            <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#A78BFA", cursor:"pointer" }} onClick={() => goPage("home")}>← ホーム</div>
            <div style={{ fontSize:14, fontWeight:600 }}>プロフィール</div>
            <GemsChip gems={gems} />
          </div>
          <div style={{ ...S.scroll }}>
            {/* プロフカード */}
            <div style={{ ...S.card, padding:14, display:"flex", gap:12, alignItems:"center", marginBottom:13 }}>
              <Image src="/agnis.jpg" alt="アグニス" width={64} height={72} style={{ objectFit:"contain", borderRadius:"50%", border:"2px solid #7C3AED", boxShadow:"0 0 12px rgba(124,58,237,.4)", flexShrink:0 }} />
              <div>
                <div style={{ fontSize:15, fontWeight:700 }}>歩希</div>
                <div style={{ fontSize:9, color:"#555577", marginTop:2 }}>ID: #ibuki_00000</div>
                <div style={{ display:"inline-flex", alignItems:"center", gap:4, background:"#1E1E3A", borderRadius:11, padding:"2px 9px", marginTop:5, fontSize:10, color:"#C4B5FD" }}>🏆 Lv.42</div>
              </div>
            </div>
            {/* ステータス */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:7, marginBottom:13 }}>
              {[["総バトル数","247","勝率 78%"],["所持キャラ","6","SSR 2体"],["総ガチャ回数","184","SSR 3体"],["クリアステージ","3-3","進行中"]].map(([l,v,s])=>(
                <div key={l} style={{ ...S.card, padding:10 }}>
                  <div style={{ fontSize:8, color:"#555577", marginBottom:2 }}>{l}</div>
                  <div style={{ fontSize:17, fontWeight:700 }}>{v}</div>
                  <div style={{ fontSize:8, color:"#8888AA", marginTop:1 }}>{s}</div>
                </div>
              ))}
            </div>
            {/* 実績 */}
            <div style={{ fontSize:10, color:"#555577", letterSpacing:".08em", textTransform:"uppercase", marginBottom:7 }}>実績</div>
            <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:13 }}>
              {[["⚔️","初陣の勇士","初めてバトルに勝利",true],["✨","召喚師の道","ガチャを10回引く",true],["👑","魔王討伐","Ch.3 ボスを倒す",false],["💎","大富豪","ジェムを5000個貯める",false]].map(([ic,nm,desc,done])=>(
                <div key={nm as string} style={{ ...S.card, padding:"8px 10px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:16 }}>{ic}</span>
                    <div><div style={{ fontSize:10, color:"#C4B5FD" }}>{nm as string}</div><div style={{ fontSize:8, color:"#555577", marginTop:1 }}>{desc as string}</div></div>
                  </div>
                  <span style={{ fontSize:8, padding:"2px 7px", borderRadius:8, fontWeight:700, background:done?"rgba(74,222,128,.12)":"rgba(255,215,0,.1)", color:done?"#4ADE80":"#FFD700", border:`1px solid ${done?"rgba(74,222,128,.25)":"rgba(255,215,0,.2)"}` }}>{done?"達成":"進行中"}</span>
                </div>
              ))}
            </div>
            {["⚙️ 設定","📢 お知らせ","🔗 フレンド"].map(t=>(
              <div key={t} style={{ ...S.card, padding:"10px 12px", display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer", marginBottom:6, fontSize:11, color:"#C4B5FD" }}><span>{t}</span><span>›</span></div>
            ))}
          </div>
          <BottomNav page={page} goPage={goPage} />
        </div>
      )}
    </div>
  );
}

/* ==================== サブコンポーネント ==================== */
function GemsChip({ gems }: { gems: number }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:5, background:"#0A0A18", border:"1px solid #2D2D4E", borderRadius:16, padding:"3px 10px" }}>
      <div style={{ width:11, height:11, background:"#7C3AED", borderRadius:"50%", boxShadow:"0 0 5px rgba(124,58,237,.8)" }} />
      <span style={{ fontSize:11, fontWeight:600, color:"#C4B5FD" }}>{gems}</span>
    </div>
  );
}

function BottomNav({ page, goPage }: { page: Page; goPage: (p: Page) => void }) {
  const items: [string,string,Page][] = [["🏠","ホーム","home"],["👥","キャラ","chars"],["🗺️","クエスト","quest"],["✨","ガチャ","gacha"],["👤","プロフ","profile"]];
  return (
    <div style={{ background:"#0D0D1E", borderTop:"1px solid #1E1E3A", display:"grid", gridTemplateColumns:"repeat(5,1fr)", padding:"7px 0 10px", flexShrink:0 }}>
      {items.map(([ic,lb,pg])=>(
        <div key={pg} onClick={() => goPage(pg)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, cursor:"pointer", padding:"3px 0" }}>
          <span style={{ fontSize:19, color:page===pg?"#7C3AED":"#333355" }}>{ic}</span>
          <span style={{ fontSize:9, color:page===pg?"#9D7BFF":"#333355" }}>{lb}</span>
        </div>
      ))}
    </div>
  );
}
