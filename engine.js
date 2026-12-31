// SBT Umair engine — Lectures 1-33 rules as-is (web engine port + Lecture 26-33 additions).
// Rules source of truth: ~/workspace/trading-course/MODELS.md Lecture 1-33 entries.
// Lecture 26: inducement sequencing, breakeven clarifications, doji wick-to-wick har jagah
// (QML samet), FVG IDM nahi (8B exception neeche document hai), mini-minor excluded,
// daily support par smaller-TF guidance. Lecture 27: trading styles, SL ek step mazeed
// down, directional 1-2 par M30/M15 guidance. Lecture 28: MSS setups as-is + half risk,
// Advance New Method (target 3 ke baad return). Lecture 29: trade between 1-2
// B-grade half risk, H2 sirf H4 aligned, valid/invalid zones. Lecture 30-32:
// fundamentals scoring/risk/VIX/inflation/bond — information sirf, signal nahi.
// Lecture 33: COT information sirf, momentum warning, trade plan. Profit
// guarantee nahi — teacher ke daaway daaway hain.
// Checklist audit fixes port me hain (two-candle, history dedupe, five-waves d-leg, fib just-formed, supply/demand series, zone2/breaker marking, RR sakht 1:2, HTF block, entry next-open, per-level conditions, Model3 invalidation, Model4 last-candle, IDM A/B, sweep visibility).
(function (global) {
"use strict";
const bull = (c) => c.c > c.o;
const bear = (c) => c.c < c.o;
const isDoji = (c) => {
  const range = c.h - c.l;
  return range > 0 && Math.abs(c.c - c.o) <= range * 0.1;
};
const ext = (c, s) => s === 1 ? c.h : c.l;
const oppExt = (c, s) => s === 1 ? c.l : c.h;
const beyond = (a, b, s) => s === 1 ? a > b : a < b;
// Zone hamesha low-high order me: bottom <= top (screenshot bug 3700.80-3696.40 ulta tha)
const normZone = (z) => { if (z && z.bottom != null && z.top != null && z.bottom > z.top) { const t = z.bottom; z.bottom = z.top; z.top = t; } return z; };
// Lecture 26: doji jahan bhi aaye wick-to-wick — zone marking ka har kinara jo doji
// candle se bane, wahan body/open/close ki bajaye usi taraf ki wick li jayegi (QML samet).
const dojiEdge = (c, normal, wick) => c && isDoji(c) ? wick : normal;
// Lecture 28: MSS ke baad hamesha low risk — normally 1% ho to MSS trade par 0.5%.
const MSS_RISK_NOTE = "Lecture 28: MSS ke baad hamesha low risk — agar normally 1% risk lete ho to is MSS trade par aadha risk (0.5%) lo. Trend abhi start ho raha hai, targets chhote mil sakte hain, bare timeframe level par market ek se zyada dafa MSS bhi kar sakti hai.";
// ===== Lectures 29-33 (registry as-is; koi naya numbered model nahi) =====
// Lecture 29: trade between "1" and "2" B-grade half risk; H2 sirf H4 aligned;
// valid/invalid zones (entry invalid, breakeven valid).
const B_GRADE_RISK_NOTE = "Lecture 29: Ye B-category setup hai — risk kam rakho, normally 1% ho to aadha 0.5% risk lo. Ye kabhi kabhi hota hai, zyada tar nahi.";
const H2_NOTE = "Lecture 29: H2 sirf tab use karo jab H4 ke saath aligned/direction me ho. H4 impulse me H2 par 1-2-3/model bane to directional ki tarah follow karo, entry M5/M15 se; raste me H1 opposite level aaye to breakeven, dobara H2 level par trade.";
const VALID_INVALID_NOTE = "Lecture 29: Pehli dafa ek demand/supply/OB ko test karne ke nateejay me bani demand/supply/OB entry ke liye valid NAHI hai — us ke baad bani/independent zone valid hai. Invalid zone sirf entry ke liye invalid hai, breakeven ke liye valid rahegi. Aisi invalid zone \"2\" ke area par aa jaye to direct trade nahi — inducement ya turtle soup chahiye, warna MSS wait karo.";
// Lecture 30-32 fundamentals: information/scoring sirf, signal nahi.
const FUNDAMENTALS_NOTE = "Lecture 30-32: Fundamentals sirf information hai, signal NAHI. Ek single data/news (sirf GDP/CPI/interest rate) dekh kar direction nikalna sab se bari ghalti hai — saari cheezon ka combined/total impact hota hai aur asar long term (days/weeks/months) me aata hai. Direction Technical + COT + Risk Environment + Economic Health ke combination se nikalti hai; sirf ek cheez choose karni ho to technicals/structure sab se qareeb jawab deta hai.";
const COT_NOTE = "Lecture 30/33: COT (Commitment of Traders) sirf general information/extra confirmation hai, is par signal/trade NAHI leni. CFTC public data hai (free source: cftc.gov), data Tuesday tak ka hota hai aur Friday release hota hai — lag hai. Focus Non-Commercials (hedge funds/smart money) par hai, Commercials hedging ke liye hain. Net Position = buy minus sell; upar jaye accumulation, neeche jaye distribution/profit taking. Smart money hamesha sahi nahi hoti — COT method ke against jaye to ignore karo.";
const MOMENTUM_NOTE = "Lecture 33 Momentum Exhaustion warning: Market target hit kare to retracement/profit taking expected hai. BoS ke foran baad deep correction teen dafa (three drive / channel / diagonal) buyers ke thakne ki nishani hai, speed slow ho rahi hai. In patterns ki win ratio bohat kam hai — zyada focus na karo, har jagah reversal mat dhoondo, main structure/method par raho; MSS (five waves ya \"2\" paar do close) wazeh nazar aa jayega.";
const TRADE_PLAN_NOTE = "Lecture 33 Trade Plan: Market universe, timeframe, entry criteria (no exceptions), exit criteria (SL/TP pehle defined), position sizing typically 1-2%, maximum daily loss 3% (1% risk par zyada se zyada teen trades), trade review/journal (weekend review), drawdown 10-15% ho to risk aadha (0.5%) jab tak breakeven na ho. TP kam az kam 1:2, risk 1% ya 2% fix. Trade se pehle teen sawal: entry kahan, exit kahan, profit booking kahan — jawab na aaye to trade nahi. Plan likha samne lagao. Profit ki guarantee nahi.";
const FUNDAMENTAL_FACTORS = {
  growth: ["GDP Growth", "Manufacturing PMI", "Services PMI", "Retail Sales", "Consumer Confidence"],
  inflation: ["CPI (YoY, overall/harmonized)", "PPI (YoY)", "PCE Index (sirf US, baqi 0)"],
  labour: ["Non Farm Payrolls (sirf USD)", "Unemployment Rate", "Jobless Claims (sirf USD)", "ADP Employment (sirf USD)", "JOLTS Job Openings (sirf USD)"]
};
// Lecture 31 scoring: har positive data +1, negative -1, neutral 0.
// Input: {growth:[1,0,-1], inflation:[...], labour:[...]} ya {score} objects.
// Ek news par direction nahi: 2 se kam factors hon to direction null.
function scoreFundamentals(input) {
  const cats = ["growth", "inflation", "labour"];
  const totals = {}; let overall = 0, count = 0;
  for (const cat of cats) {
    const arr = (input && input[cat]) || [];
    let t = 0;
    for (const v of arr) {
      const s = typeof v === "object" && v !== null ? v.score : v;
      if (s === 1 || s === 0 || s === -1) { t += s; count++; }
    }
    totals[cat] = t; overall += t;
  }
  const enough = count >= 2;
  return {
    totals, overall, factorCount: count,
    direction: !enough ? null : overall > 0 ? "fundamentally bullish" : overall < 0 ? "fundamentally bearish" : "neutral",
    signal: false,
    note: !enough
      ? "Ek news/factor par direction NAHI nikalni (Lecture 30/31) — multiple factors ke scores jod kar judge karo. Ye information hai, signal nahi."
      : `Economic Health score ${overall > 0 ? "+" : ""}${overall} (growth ${totals.growth}, inflation ${totals.inflation}, labour ${totals.labour}) — combination ka overall impact matter karta hai, ek news ka nahi (Lecture 31). Ye information hai, signal nahi; direction technicals/structure ke combination se confirm karo (Lecture 30).`
  };
}
// Lecture 30 VIX usool: 20 se upar fear/Risk Off, 20 se neeche confidence/Risk On.
function vixRiskEnvironment(vix) {
  if (vix == null || !isFinite(vix)) return { regime: null, signal: false, note: "VIX value nahi di gayi — risk environment judge nahi ho sakta. VIX daily timeframe me dekho (Lecture 30)." };
  if (vix > 20) return { regime: "RISK_OFF", signal: false, note: `VIX ${vix} 20 se upar hai — fear, Risk Off (Lecture 30). Risk assets (stocks SP500/NAS100/US30, crypto BTC/ETH/SOL, AUD/NZD/CAD) par pressure, paisa safe havens (US 10Y bonds, gold, JPY, CHF, USD) ki taraf ja sakta hai. Ye information hai, signal nahi.` };
  if (vix < 20) return { regime: "RISK_ON", signal: false, note: `VIX ${vix} 20 se neeche hai — confidence, Risk On (Lecture 30). Risk appetite zyada, risky assets me paisa ja sakta hai. Ye information hai, signal nahi.` };
  return { regime: "NEUTRAL_20", signal: false, note: "VIX bilkul 20 par hai — Lecture 30 ka usool 20 se upar fear aur 20 se neeche confidence hai, 20 par wazeh regime nahi, direction ka faisla sirf VIX par mat karo. Ye information hai, signal nahi." };
}
// Lecture 32: inflation ideal target 2%; upar hawkish/QT, neeche dovish/QE.
function inflationPolicy(inflationPct) {
  if (inflationPct == null || !isFinite(inflationPct)) return { policy: null, signal: false, note: "Inflation % nahi di gayi — central bank policy judge nahi ho sakti (Lecture 32)." };
  if (inflationPct > 2) return { policy: "HAWKISH_QT", signal: false, note: `Inflation ${inflationPct}% target 2% se upar hai — hawkish policy / Quantitative Tightening (QT): interest rates barha kar spending kam, inflation wapas 2% par lana objective hai. Currency strong, gold/stocks down ho sakte hain; side effects unemployment barhna, GDP down (Lecture 32). Ye information hai, signal nahi.` };
  if (inflationPct < 2) return { policy: "DOVISH_QE", signal: false, note: `Inflation ${inflationPct}% target 2% se neeche hai — dovish policy / Quantitative Easing (QE): central bank bonds khareed kar money inject karta hai, spending barhana objective hai. Dollar weak, gold/stocks bullish ho sakte hain, GDP/jobs strong (Lecture 32). Ye information hai, signal nahi.` };
  return { policy: "AT_TARGET", signal: false, note: "Inflation bilkul 2% target par hai — central bank ka objective yahi level maintain karna hai (Lecture 32). Ye information hai, signal nahi." };
}
// Lecture 30/32 bond yield = coupon/value; price barhe yield kam, price gire yield barhe.
function bondYield(coupon, price) {
  if (!(coupon >= 0) || !(price > 0)) return { yieldPct: null, signal: false, note: "Bond coupon aur price (value) dono sahi numbers me do — yield = coupon/value (Lecture 32)." };
  const y = coupon / price * 100;
  return { yieldPct: y, signal: false, note: `Bond yield = coupon/value = ${coupon}/${price} = ${y.toFixed(2)}% (Lecture 32). Bond price barhne se yield kam hoti hai, price girne se yield barhti hai — ulta relation hai. Yields jump early sign hai ke future me interest rates barhanay par sakte hain, currency strong ho sakti hai (leading indicator, Lecture 32). Ye information hai, signal nahi.` };
}
// Lecture 33 COT: non-commercial net position, lag note, signal nahi.
function cotInfo(opts) {
  const o = opts || {};
  const net = o.net != null && isFinite(o.net) ? o.net
    : (isFinite(o.long) && isFinite(o.short) ? o.long - o.short : null);
  if (net == null) return { net: null, signal: false, note: COT_NOTE + " Non-Commercial long/short ya net position enter karo (CFTC public data, cftc.gov — free source)." };
  const prev = o.prevNet != null && isFinite(o.prevNet) ? o.prevNet : null;
  const trend = prev == null ? "" : net > prev ? " Net position upar gaya hai — accumulation ki taraf ishara." : net < prev ? " Net position neeche gaya hai — distribution/profit taking ki taraf ishara." : " Net position pichli report jaisa hi hai.";
  return { net, signal: false, note: `Non-Commercial net position = ${net} (buy minus sell).${trend} ` + COT_NOTE };
}
// Lecture 33 momentum exhaustion: three drive/deep corrections warning sirf.
function momentumExhaustion(opts) {
  const o = opts || {};
  const deep = o.deepCorrections != null ? o.deepCorrections : 0;
  const warn = deep >= 3;
  return {
    warning: warn, signal: false,
    note: warn
      ? `Momentum exhaustion warning: BoS ke baad ${deep} deep corrections (three drive pattern) — buyers/sellers thak rahe hain, speed slow hai, target par retracement/profit taking expected hai. ${MOMENTUM_NOTE}`
      : `Three drive/deep correction warning abhi nahi (deep corrections: ${deep}). ${MOMENTUM_NOTE}`
  };
}
// Lecture 33 trade plan check: daily loss max 3%, drawdown par risk aadha.
function tradePlanCheck(opts) {
  const o = opts || {};
  const baseRisk = o.baseRiskPct != null && isFinite(o.baseRiskPct) ? o.baseRiskPct : 1;
  const dailyLoss = o.dailyLossPct != null && isFinite(o.dailyLossPct) ? Math.abs(o.dailyLossPct) : 0;
  const drawdown = o.drawdownPct != null && isFinite(o.drawdownPct) ? Math.abs(o.drawdownPct) : 0;
  const notes = [];
  let allowed = true, riskPct = baseRisk;
  if (baseRisk > 2) { allowed = false; notes.push("Risk 2% se zyada hai — position sizing typically 1-2%, risk 1% ya 2% fix rakho (Lecture 33/25)."); }
  if (dailyLoss >= 3) { allowed = false; notes.push(`Aaj ka loss ${dailyLoss}% maximum daily loss 3% tak pahunch gaya hai — aaj mazeed trade NAHI leni (Lecture 33). Journal me review likho.`); }
  else notes.push(`Daily loss ${dailyLoss}% hai, maximum daily loss 3% hai (1% risk par zyada se zyada teen trades) — limit ke andar raho (Lecture 33).`);
  if (drawdown >= 10) { riskPct = baseRisk / 2; notes.push(`Drawdown ${drawdown}% hai (10-15% zone) — risk aadha karo (${baseRisk}% se ${riskPct}%) jab tak breakeven na ho jaye (Lecture 33).`); }
  notes.push("Har trade journal me record karo, weekend journal review karo. Trade se pehle teen sawal: entry kahan, exit kahan, profit booking kahan — jawab na aaye to trade nahi (Lecture 33).");
  return { allowed, riskPct, dailyLossMaxPct: 3, signal: false, note: notes.join(" ") };
}
// Lecture 29 valid/invalid: pehli dafa kisi demand/supply/OB ko test karne ke
// nateejay me bani zone entry-invalid (breakeven-valid), independent valid.
// Heuristic wazeh hai: zone usi waqt bani jab price pehle wali same-direction
// zone ko pehli dafa test kar rahi thi (formed candle earlier zone ko touch
// kare aur us se pehle earlier zone ka koi test na hua ho).
function annotateValidInvalid(cs, zones) {
  const list = (zones || []).filter((z) => z.kind === "DEMAND" || z.kind === "SUPPLY" || z.kind === "OB");
  for (const z of list) {
    z.entryValid = true; z.breakevenValid = true; z.invalidReason = null;
    const formed = z.formedIdx ?? z.fromIdx;
    for (const earlier of list) {
      if (earlier === z || earlier.dir !== z.dir) continue;
      const eFormed = earlier.formedIdx ?? earlier.fromIdx;
      if (eFormed >= formed) continue;
      const fc = cs[formed];
      if (!fc) continue;
      const touching = z.dir === 1 ? fc.l <= earlier.top && fc.h >= earlier.bottom
        : fc.h >= earlier.bottom && fc.l <= earlier.top;
      if (!touching) continue;
      // Earlier zone ka pehla test yehi ho: formation se pehle koi test na hua ho
      // (price pehle zone se nikal chuki ho, phir pehli dafa wapas aayi ho).
      let left = false, testedBefore = false;
      for (let i = eFormed + 1; i < formed; i++) {
        const c = cs[i]; if (!c) continue;
        if (!left) { if (z.dir === 1 ? c.c > earlier.top : c.c < earlier.bottom) left = true; continue; }
        if (z.dir === 1 ? c.l <= earlier.top : c.h >= earlier.bottom) { testedBefore = true; break; }
      }
      if (left && !testedBefore) {
        z.entryValid = false; z.breakevenValid = true;
        z.invalidReason = `Lecture 29: ye ${z.label} pehli dafa ${earlier.label} (${earlier.bottom.toFixed(2)}–${earlier.top.toFixed(2)}) ko test karne ke nateejay me bani hai — entry ke liye valid NAHI, breakeven ke liye valid hai`;
        break;
      }
    }
  }
  return zones;
}
// Lecture 29 trade between "1" and "2" classification (MB break, B-grade).
function classifyBetween12(o) {
  if (!o || !o.mbBroken) return "NO_CONDITION";
  if (!o.above2) return "WAIT_MSS";
  if (o.testingCloseBeyond) return "INVALID_WAIT";
  if (!o.ltfProper) return "WAIT_LTF";
  return "B_GRADE_ENTRY";
}
// Lecture 27 trading styles — exact partial % subjective hai, fixed % parhaya nahi gaya.
const TRADING_STYLES = {
  scalping: { id: "scalping", label: "Scalping", recommended: false, note: "Teacher recommend NAHI karta",
    timeframes: "H1/H4 model align/impulse ho to M1/M3/M5",
    target: "Usi chhote timeframe ka pehla \"3\" target le kar poori trade close, baar baar naye setups; H1 ka bara target nahi dekhna",
    partials: "Partial nahi — pehle \"3\" par poori close (Lecture 27)",
    breakeven: "Style-specific fixed breakeven rule nahi diya gaya; general rule: raste me demand/supply tap ho to breakeven (Lecture 26)",
    risk: "Bohat si trades aur chhota target hai is liye win rate at least 55% chahiye (teacher ka number, guarantee nahi); chhote timeframe messy/range walay hote hain" },
  intraday: { id: "intraday", label: "Intraday", recommended: true, note: "Recommended — main focus yehi rakho",
    timeframes: "H1/H4 model par M5/M15/M30 me ek setup (M3 ka zikr bhi hai, is se neeche na jao)",
    target: "Pehla target H1 ka \"3\", agla fib 141-161; minimum 1:2 RR par close",
    partials: "Start me partial closing ki bajaye 1:2 par focus — target par poori close (Lecture 25/27); exact partial % subjective hai",
    breakeven: "Breakeven lag jaye to re-enter karo lekin ek hi trade ka wait karo, baar baar scalp nahi (Lecture 27)",
    risk: "Roz ek aadhi achi trade kisi pair me mil jati hai; hassle-free approach (teacher ka daawa, guarantee nahi)" },
  swing: { id: "swing", label: "Swing", recommended: false, note: "Intraday ke baad, grip/emotional control ke saath incorporate karo",
    timeframes: "H1 model par M5/M15/M30 entry",
    target: "\"3\" target par partial close, baqi hold till H1 MSS; MSS ho to saari trades cut",
    partials: "\"3\" par partial close + breakeven, baqi hold; exact partial % subjective hai, fixed % nahi diya gaya (Lecture 27)",
    breakeven: "\"3\" par breakeven karke hold; cost ye hai ke breakeven baar baar hit hota hai, ye inevitable hai (Lecture 27)",
    risk: "Trend chale to bari waves capture hoti hain, range me breakeven baar baar lagega" },
  positional: { id: "positional", label: "Positional", recommended: false, note: "Daily/Weekly structure walay setups; investment banks ye style karte hain",
    timeframes: "Daily/Weekly level par H1 setup se entry",
    target: "Main target Daily/Weekly ka \"3\", phir fib 141-161; darmiyan ke H4/H1 ultay moves ignore",
    partials: "\"3\" par partial close + breakeven + hold till Daily/Weekly target; exact partial % subjective hai (Lecture 27)",
    breakeven: "Breakeven baar baar hit hona is style ki cost hai; targets ko mahine bhi lag sakte hain (Lecture 27)",
    risk: "Lamba hold hai — sirf Daily/Weekly level ke setup par, darmiyan me structure flip par trade na chhero" },
  hybrid: { id: "hybrid", label: "Hybrid Swing", recommended: false, note: "Recommended bilkul NAHI — teacher khud kabhi nahi karta",
    timeframes: "Scalping + intraday + swing mila kar, timeframes flip karte hue (M1 MSS to M3, M3 to M5, M5 to M15)",
    target: "Saare chhote setups \"3\" par partial close + breakeven hold till H1 MSS, MSS par sab close",
    partials: "\"3\" par partial + breakeven hold; exact partial % subjective hai (Lecture 27)",
    breakeven: "Bohat saare breakeven lagenge — psychological pressure ki wajah se recommended nahi (Lecture 27)",
    risk: "Practically bohat mushkil hai; intraday pehle, phir swing — hybrid se bacho" }
};
function styleGuidance(styleId) {
  const st = TRADING_STYLES[styleId] || TRADING_STYLES.intraday;
  return { ...st, text: `${st.label} (${st.note}): ${st.timeframes}. Target: ${st.target}. Partials: ${st.partials}. Breakeven: ${st.breakeven}. ${st.risk}` };
}
// Lecture 26 inducement sequencing: ek inducement ban jaye to jab tak us ka sweep
// nahi ho jata, nayi inducement count nahi hogi (khaas tor par 7A/8A, Lecture 28).
// Candidate sweep = price candidate ke far edge ke paar wick kare (buy: low < bottom).
function inducementSweepIdx(cs, cand, dir, uptoIdx) {
  const end = uptoIdx == null ? cs.length - 1 : Math.min(uptoIdx, cs.length - 1);
  for (let i = (cand.fromIdx ?? 0) + 1; i <= end; i++) {
    const c = cs[i];
    if (!c) continue;
    if (dir === 1 ? c.l < cand.bottom : c.h > cand.top) return i;
  }
  return null;
}
function firstUnsweptInducement(cs, candidates, dir, uptoIdx, beforeIdx) {
  const sorted = [...(candidates || [])].sort((a, b) => (a.fromIdx ?? 0) - (b.fromIdx ?? 0));
  for (const cand of sorted) {
    if (beforeIdx != null && (cand.fromIdx ?? 0) >= beforeIdx) continue;
    if (inducementSweepIdx(cs, cand, dir, uptoIdx) == null) return cand;
  }
  return null;
}
// Lecture 28 Advance New Method classification (whiteboard rules as-is):
// condition: market area of 3 par gayi aur wahan se return hui.
function classifyAdvance(o) {
  if (!o || !o.reachedTarget3) return "NO_CONDITION";
  if (!o.returned) return "FORMING";
  if (o.testingCloseBeyond) return "MODEL_7_8";
  if (o.mitigated && !o.sweepDone) return "WAIT_IDM_SWEEP";
  return "ENTRY_NEXT_OPEN";
}
// Advance detector: target 3 hit, phir testing ke waqt bani lowest/highest SnD par
// return. Unmitigated + testing candle paar close na kare -> next candle opening entry.
// Mitigated -> IDM/sweep wait (sweep + dobara test ho to entry). Paar close -> Model 7/8.
function detectAdvance(cs, opts) {
  const dir = opts.dir, snd = normZone({ ...opts.snd }), target3 = opts.target3Price;
  const from = opts.fromIdx ?? 0;
  let hitIdx = null;
  for (let i = from; i < cs.length; i++) {
    const c = cs[i];
    if (c && (dir === 1 ? c.h >= target3 : c.l <= target3)) { hitIdx = i; break; }
  }
  if (hitIdx == null) return { status: "NO_CONDITION", hitIdx: null, returnIdx: null, mitigated: false, snd };
  let returnIdx = null;
  for (let i = hitIdx + 1; i < cs.length; i++) {
    const c = cs[i];
    if (c && (dir === 1 ? c.l <= snd.top : c.h >= snd.bottom)) { returnIdx = i; break; }
  }
  // Mitigated = SnD se nikalne ke baad, return se pehle, ek dafa test ho chuki ho.
  let mitigated = false, left = false, mitigatedIdx = null;
  const mitEnd = returnIdx == null ? cs.length - 1 : returnIdx - 1;
  for (let i = (snd.formedIdx ?? snd.fromIdx ?? 0); i <= mitEnd; i++) {
    const c = cs[i];
    if (!c) continue;
    if (!left) { if (dir === 1 ? c.c > snd.top : c.c < snd.bottom) left = true; continue; }
    if (dir === 1 ? c.l <= snd.top : c.h >= snd.bottom) { mitigated = true; mitigatedIdx = i; break; }
  }
  if (returnIdx == null) return { status: "FORMING", hitIdx, returnIdx: null, mitigated, snd };
  const tc = cs[returnIdx];
  const testingCloseBeyond = dir === 1 ? tc.c < snd.bottom : tc.c > snd.top;
  // Mitigated case me sweep + dobara test: far edge ke paar wick, phir SnD test,
  // testing candle paar close na kare to entry (IDM/sweep complete).
  let sweepDone = false, retestIdx = null;
  if (mitigated && !testingCloseBeyond) {
    let sweepIdx = null;
    for (let i = returnIdx; i < cs.length; i++) {
      const c = cs[i];
      if (c && (dir === 1 ? c.l < snd.bottom : c.h > snd.top)) { sweepIdx = i; break; }
    }
    if (sweepIdx != null) {
      for (let i = sweepIdx; i < cs.length; i++) {
        const c = cs[i];
        if (c && (dir === 1 ? c.l <= snd.top && c.c >= snd.bottom : c.h >= snd.bottom && c.c <= snd.top)) { retestIdx = i; break; }
      }
      sweepDone = retestIdx != null;
    }
  }
  const cls = classifyAdvance({ reachedTarget3: true, returned: true, mitigated, testingCloseBeyond, sweepDone });
  return { status: cls, hitIdx, returnIdx, retestIdx, mitigated, mitigatedIdx, testingCloseBeyond, snd };
}
function retracementAt(cs, i, s) {
  if (i < 1)
    return null;
  const cur = cs[i], prev = cs[i - 1];
  if (!cur || !prev)
    return null;
  const against = (c) => s === 1 ? bear(c) : bull(c);
  const withTrend = (c) => s === 1 ? bull(c) : bear(c);
  if (against(cur) && against(prev) && beyond(cur.c, oppExt(prev, s), s * -1) && cur.c !== oppExt(prev, s)) {
    if (s === 1 ? cur.c < prev.l : cur.c > prev.h)
      return "Two Candle";
  }
  if (against(cur) && withTrend(prev) && (s === 1 ? cur.c < prev.l : cur.c > prev.h))
    return "Engulfing Bar";
  for (let m = i - 1;m >= Math.max(0, i - 12); m--) {
    const mother = cs[m];
    if (!mother)
      break;
    let allInside = true;
    for (let k = m + 1;k < i; k++) {
      const c = cs[k];
      if (!c || c.h > mother.h || c.l < mother.l) {
        allInside = false;
        break;
      }
    }
    if (allInside && i > m + 1 && (s === 1 ? cur.c < mother.l : cur.c > mother.h))
      return "Inside Bar";
    if (cs[m] && (ext(cs[m], s) !== mother.h && s === 1))
      break;
  }
  return null;
}
function mssLevels(cs, st) {
  const zones = [];
  const s = st.dir;
  if (!st.p1 || !st.p2 || !st.p3)
    return zones;
  const seg = cs.slice(st.p1.idx, (st.bosIdx ?? st.p3.idx) + 1);
  if (s === 1) {
    let lb = null;
    for (const c of seg)
      if (bear(c) && (!lb || c.c < lb.c))
        lb = c;
    if (lb)
      zones.push({ kind: "BREAKER", label: "Bearish Breaker (SBR)", top: dojiEdge(lb, lb.o, lb.h), bottom: Math.min(...seg.slice(seg.indexOf(lb)).map((c) => c.l)), fromIdx: st.p2.idx, dir: -1, mitigated: false, detail: "Lecture 4: lowest bearish close ki opening se lowest wick tak (doji ho to wick-to-wick, Lecture 26)" });
    let hb = -1 / 0, hbC = null;
    for (const c of cs.slice(st.legStartIdx, st.p1.idx + 1))
      if (bull(c) && c.c > hb) { hb = c.c; hbC = c; }
    if (hb > -1 / 0)
      zones.push({ kind: "QML", label: "QML", top: st.p1.price, bottom: dojiEdge(hbC, hb, hbC.l), fromIdx: st.p1.idx, dir: -1, mitigated: false, detail: "Lecture 4: level 1 aur highest bullish close ke darmiyan (doji ho to wick-to-wick, Lecture 26)" });
    let hb3 = null;
    for (const c of cs.slice(st.bosIdx ?? st.p1.idx, st.p3.idx + 1))
      if (bull(c) && (!hb3 || c.c > hb3.c))
        hb3 = c;
    if (hb3)
      zones.push({ kind: "DOUBLE", label: "Double Top", top: st.p3.price, bottom: dojiEdge(hb3, hb3.o, hb3.l), fromIdx: st.p3.idx, dir: -1, mitigated: false, detail: "Lecture 4: highest bullish close ki opening se level 3 tak (doji ho to wick-to-wick, Lecture 26)" });
  } else {
    let hb = null;
    for (const c of seg)
      if (bull(c) && (!hb || c.c > hb.c))
        hb = c;
    if (hb)
      zones.push({ kind: "BREAKER", label: "Bullish Breaker (RBS)", top: Math.max(...seg.slice(seg.indexOf(hb)).map((c) => c.h)), bottom: dojiEdge(hb, hb.o, hb.l), fromIdx: st.p2.idx, dir: 1, mitigated: false, detail: "Lecture 4: highest bullish close ki opening se highest wick tak (doji ho to wick-to-wick, Lecture 26)" });
    let lb = 1 / 0, lbC = null;
    for (const c of cs.slice(st.legStartIdx, st.p1.idx + 1))
      if (bear(c) && c.c < lb) { lb = c.c; lbC = c; }
    if (lb < 1 / 0)
      zones.push({ kind: "QML", label: "QML", top: dojiEdge(lbC, lb, lbC.h), bottom: st.p1.price, fromIdx: st.p1.idx, dir: 1, mitigated: false, detail: "Lecture 4: level 1 aur lowest bearish close ke darmiyan (doji ho to wick-to-wick, Lecture 26)" });
    let lb3 = null;
    for (const c of cs.slice(st.bosIdx ?? st.p1.idx, st.p3.idx + 1))
      if (bear(c) && (!lb3 || c.c < lb3.c))
        lb3 = c;
    if (lb3)
      zones.push({ kind: "DOUBLE", label: "Double Bottom", top: dojiEdge(lb3, lb3.o, lb3.h), bottom: st.p3.price, fromIdx: st.p3.idx, dir: 1, mitigated: false, detail: "Lecture 4: lowest bearish close ki opening se level 3 tak (doji ho to wick-to-wick, Lecture 26)" });
  }
  return zones;
}

// Lecture 6 Hidden Structure: mother candle (trend ke opposite) bani,
// retracement criteria abhi poora nahi, phir mother ki range (buy mother:
// opening se high; sell mother: opening se low) ke ANDAR rehte hue opposite
// direction me retracement criteria poora ho aur wapas close ho jaye, mother
// invalid na ho — to ye single wave nahi, anti-directional ABC hai.
// Sirf anti-directional five waves ke liye hai. Mother invalid = hidden nahi.
function detectHiddenStructure(cs, trendDir) {
  // Lecture 5/6/12: Hidden structure = "3" confirm hue baghair mother candle
  // ki range ke ANDAR banti hui proper anti-directional five waves
  // 1(a)-2(b)-3(c)-4(d)-5(e). Sirf a/b do point HS marking GHALAT hai
  // (Umair ne 16 Dec H1 screenshot par pakra). Wave tab valid jab candle
  // pichli wave ke high/low ke paar CLOSE kare (Lecture 12). Mother invalid
  // (range ke trend-side paar body close) ho jaye to hidden khatam — purani
  // marking chipki nahi rahegi. Kam az kam a,b,c teen confirm legs hon tab
  // hi marking hogi; warna null aur wajah summary me likhi jayegi.
  const s = trendDir;
  const opp = s * -1;
  let best = null;
  const from = Math.max(1, cs.length - 80);
  for (let m = from; m < cs.length - 3; m++) {
    const mother = cs[m];
    if (!mother) continue;
    if (s === -1 ? !bull(mother) : !bear(mother)) continue;
    const rangeTop = s === -1 ? mother.h : mother.o;
    const rangeBot = s === -1 ? mother.o : mother.l;
    if (!(rangeTop > rangeBot)) continue;
    const n1 = cs[m + 1];
    if (!n1 || (s === -1 ? n1.c > mother.h : n1.c < mother.l)) continue;
    // Mother baad me invalid ho gayi to ye hidden nahi raha (aakhir tak check)
    let invalid = false;
    for (let i = m + 1; i < cs.length; i++) {
      if (s === -1 ? cs[i].c < rangeBot : cs[i].c > rangeTop) { invalid = true; break; }
    }
    if (invalid) continue;
    // Range ke andar alternating wave legs: leg extreme confirm tab jab
    // retracement criteria lage AUR candle pichli leg ke paar close kare.
    const legs = [{ price: s === -1 ? mother.h : mother.l, idx: m }];
    let waveDir = s; // pehli leg trend ki taraf (b), phir alternate
    let extremeIdx = m;
    let eClose = null;
    for (let i = m + 1; i < Math.min(cs.length, m + 30) && legs.length < 5; i++) {
      const c = cs[i];
      if (beyond(ext(c, waveDir), ext(cs[extremeIdx], waveDir), waveDir)) extremeIdx = i;
      const legPrice = ext(cs[extremeIdx], waveDir);
      if (legPrice < rangeBot || legPrice > rangeTop) break; // range se bahar = hidden nahi
      // 5(e): d ke baad c ke paar close = five waves complete, MSS
      if (legs.length === 4 && beyond(c.c, legs[2].price, opp)) { eClose = { price: c.c, idx: i }; break; }
      if (extremeIdx < i && retracementAt(cs, i, waveDir)) {
        const prev = legs[legs.length - 1];
        // Lecture 12: wave valid sirf jab close pichli wave ke paar ho
        // (pehli b leg ke liye ye shart nahi, wo range ke andar retracement hai)
        if (legs.length >= 2 && !beyond(c.c, prev.price, waveDir * -1)) continue; // Lecture 12/31Dec: wave sirf BODY close paar honay par valid, wick paar jana valid NAHI
        legs.push({ price: legPrice, idx: extremeIdx });
        waveDir = waveDir * -1;
        extremeIdx = i;
      }
    }
    if (eClose) legs.push(eClose);
    if (legs.length < 3) continue; // a,b,c se kam = proper five waves nahi, marking nahi
    const names = ["1(a)", "2(b)", "3(c)", "4(d)", "5(e)"];
    const complete = legs.length >= 5;
    best = { motherIdx: m, rangeTop, rangeBot, points: legs, dir: opp, complete,
      status: complete
        ? `Hidden Structure five waves 1(a)-2(b)-3(c)-4(d)-5(e) COMPLETE (Lecture 5/6): mother range ${rangeBot.toFixed(2)}–${rangeTop.toFixed(2)} ke andar ${legs.map((w, k) => names[k] + " " + w.price.toFixed(2)).join(", ")} — 5(e) close 3(c) ke paar, MSS, 3(c) naya 1 aur 4(d) naya 2.`
        : `Hidden Structure five waves ban rahi hain (Lecture 5/6): mother range ${rangeBot.toFixed(2)}–${rangeTop.toFixed(2)} ke andar ${legs.map((w, k) => names[k] + " " + w.price.toFixed(2)).join(", ")} confirm — ${legs.length + 1}wi wave baqi hai, complete tab hogi jab 4(d) ke baad candle 3(c) ke paar close kare. Mother invalid hui to hidden khatam.` };
  }
  return best;
}
function trackStructure(cs, opts = {}) {
  const n = cs.length;
  const startIdx = Math.max(0, Math.min(opts.startIdx || 0, Math.max(0, n - 2)));
  const seed = Math.min(startIdx + 20, n - 1);
  let dir = opts.seedDir ? (opts.seedDir === 1 ? 1 : -1) : ((cs[seed]?.c ?? 0) >= (cs[startIdx]?.c ?? 0) ? 1 : -1);
  const st = {
    dir,
    phase: "impulse",
    p1: null,
    p2: null,
    p3: null,
    prevP1: null,
    prevP2: null,
    bosIdx: null,
    events: [],
    mssZones: [],
    legStartIdx: startIdx,
    bosCount: 0,
    bosSinceMss: 0,
    externalMss: null
  };
  let extremeIdx = startIdx;
  let oppIdx = startIdx;
  let closesBeyondP2 = 0;
  let closesBeyondB = 0;
  let waveLegs = [];
  let waveDir = dir * -1;
  let waveExtremeIdx = startIdx;
  let lastFiveWaves = null; // complete ABCDE points chart marking ke liye
  // Two-close MSS ke baad naya structure wahi se seed hoga jahan se MSS hua
  // (Lecture 3/4): purana "2" (jis ke paar do body close hue) naya "1" hai,
  // aur us "2" ke baad retracement ka trend-side extreme (valid protected
  // high/low) naya "2" hai — BoS/MSS confirm candle bosIdx hai. Pehle yahan
  // p1/p2 null reset ho jata tha, is liye engine baad wali minor bounce ki
  // wick ko naya "2" bana kar usi par MSS mark kar deta tha, halanke valid
  // protected level peeche wala tha (Umair M30 31 Dec screenshot: MSS 3537
  // minor wick par, valid protected high 3558.80 peeche tha).
  const seedAfterMss = (s, i) => {
    const oldP2 = st.p2;
    let oppExtreme = { price: ext(cs[oldP2.idx], s), idx: oldP2.idx };
    for (let k = oldP2.idx; k <= i; k++)
      if (beyond(ext(cs[k], s), oppExtreme.price, s))
        oppExtreme = { price: ext(cs[k], s), idx: k };
    st.prevP1 = st.p1;
    st.prevP2 = st.p2;
    st.dir = s * -1;
    st.p1 = { price: oldP2.price, idx: oldP2.idx };
    st.p2 = oppExtreme;
    st.p3 = null;
    st.bosIdx = i;
    st.legStartIdx = oldP2.idx;
    st.phase = "impulse2";
    extremeIdx = i;
    oppIdx = i;
    closesBeyondP2 = 0;
    closesBeyondB = 0;
    waveLegs = [];
    waveDir = st.dir * -1;
    waveExtremeIdx = i;
  };
  for (let i = startIdx + 1;i < n; i++) {
    const c = cs[i];
    if (!c)
      continue;
    const s = st.dir;
    if (st.phase === "impulse" || st.phase === "impulse2") {
      // Auto structure shift (har timeframe): "3" confirm honay ke baad
      // retracement bani ho aur phir candle "3" ke paar BODY CLOSE kar de to
      // ye naya BoS hai — naye 1/2/MB foran shift honay chahiye. Pehle ye
      // shift sirf corr2 phase me hota tha; "3" par wick sweep aate hi phase
      // impulse2 ho jata tha aur baad wala close-beyond BoS miss ho kar purane
      // levels chipke rehte thay (M15 screenshot bug). Ab impulse2 me bhi
      // BoS shift lazmi check hota hai.
      if (st.phase === "impulse2" && st.p3 && oppIdx > st.p3.idx &&
          beyond(oppExt(cs[oppIdx], s), st.p3.price, s * -1) &&
          beyond(c.c, st.p3.price, s)) {
        st.prevP1 = st.p1;
        st.prevP2 = st.p2;
        st.legStartIdx = st.bosIdx ?? st.p1?.idx ?? 0;
        st.p1 = st.p3;
        st.p2 = { price: oppExt(cs[oppIdx], s), idx: oppIdx };
        st.p3 = null;
        st.bosIdx = i;
        st.bosCount++; st.bosSinceMss++;
        const bosDegree = st.bosSinceMss <= 1 ? "external" : "internal";
        st.events.push({ kind: "BoS", idx: i, fromIdx: st.p1.idx, price: st.p1.price, dir: s, degree: bosDegree, label: bosDegree === "internal" ? (s === 1 ? "bos (i) ↑" : "bos (i) ↓") : (s === 1 ? "BoS ↑" : "BoS ↓") });
        extremeIdx = i;
        closesBeyondP2 = 0;
        closesBeyondB = 0;
        waveLegs = [];
        waveDir = s * -1;
        waveExtremeIdx = i;
        continue;
      }
      if (beyond(ext(c, s), ext(cs[extremeIdx], s), s))
        extremeIdx = i;
      // Retracement extreme track rakho taake BoS par naya "2" sahi bane.
      if (st.phase === "impulse2" && st.p3 && i > st.p3.idx &&
          beyond(oppExt(c, s), oppExt(cs[oppIdx], s), s * -1))
        oppIdx = i;
      const r = retracementAt(cs, i, s);
      if (r && extremeIdx < i) {
        if (st.phase === "impulse") {
          st.p1 = { price: ext(cs[extremeIdx], s), idx: extremeIdx };
          st.legStartIdx = Math.max(0, extremeIdx - 40);
          st.phase = "corr1";
        } else {
          st.p3 = { price: ext(cs[extremeIdx], s), idx: extremeIdx };
          st.phase = "corr2";
          waveLegs = [];
          waveDir = s * -1;
          waveExtremeIdx = i;
        }
        oppIdx = i;
        closesBeyondP2 = 0;
        waveLegs = [];
        waveDir = s * -1;
        waveExtremeIdx = i;
      }
    } else if (st.phase === "corr1" || st.phase === "awaitBos") {
      // Retracement extreme sirf corr1 me update hota hai. "2" confirm honay ke
      // baad wick ka paar jana sweep/fake out hai (Lecture 4) — protected level
      // wahi rehta hai, sirf do body closes paar honay par MSS hoga.
      if (st.phase === "corr1" && beyond(oppExt(c, s), oppExt(cs[oppIdx], s), s * -1))
        oppIdx = i;
      // Five waves yahan count NAHI hoti (Lecture 5/6: sirf "3" confirm ke
      // baad corr2 me). Pehle yahan bhi legs ginay ja rahe thay, is liye H1
      // par 20 purani legs chipki hui theen aur chart par ghalat marking aati thi.
      // Lecture 5/6: five waves sirf "3" confirm honay ke BAAD anti-directional
      // retracement me count hoti hain. Yahan abhi "3" confirm nahi hua, is liye
      // five-waves MSS NAHI hoga (hidden structure Lecture 6 ke mutabiq alag detect hoti hai).
      // "2" tab confirm hota hai jab retracement ke baad price trend ki taraf
      // murne ka criteria de (Lecture 3) — us se pehle retracement ke lower
      // lows/higher highs sirf retracement ka gehra hona hai, MSS nahi.
      if (st.phase === "corr1" && oppIdx < i && retracementAt(cs, i, s * -1)) {
        st.p2 = { price: oppExt(cs[oppIdx], s), idx: oppIdx };
        st.phase = "awaitBos";
        closesBeyondP2 = 0;
      }
      if (st.p1 && beyond(c.c, st.p1.price, s)) {
        st.p2 = { price: oppExt(cs[oppIdx], s), idx: oppIdx };
        st.bosIdx = i;
        st.bosCount++; st.bosSinceMss++;
        const bosDegree = st.bosSinceMss <= 1 ? "external" : "internal";
        st.events.push({ kind: "BoS", idx: i, fromIdx: st.p1.idx, price: st.p1.price, dir: s, degree: bosDegree, label: bosDegree === "internal" ? (s === 1 ? "bos (i) ↑" : "bos (i) ↓") : (s === 1 ? "BoS ↑" : "BoS ↓") });
        st.phase = "impulse2";
        extremeIdx = i;
        closesBeyondP2 = 0;
        closesBeyondB = 0;
        waveLegs = [];
        waveDir = s * -1;
        waveExtremeIdx = i;
      } else if (st.phase === "awaitBos" && st.p2 && beyond(c.c, st.p2.price, s * -1)) {
        // Lecture 4: confirm shuda "2" (protected low/high) ke paar lagataar
        // do candles close = MSS, side change. Ek close/wick = fake out.
        closesBeyondP2++;
        if (closesBeyondP2 >= 2 && st.bosSinceMss >= 2) {
          // Lecture 24: directional/internal structure me MSS count nahi
          // hota — ye sirf mss (i) hai, bias external direction hi rahega,
          // side change NAHI hoga.
          st.events.push({ kind: "MSSi", idx: i, fromIdx: st.p2.idx, price: st.p2.price, dir: s * -1, degree: "internal", label: s === 1 ? "mss (i) ↓" : "mss (i) ↑" });
          st.p1 = null; st.p2 = null; st.p3 = null; st.bosIdx = null;
          st.phase = "impulse"; extremeIdx = i; oppIdx = i;
          closesBeyondP2 = 0; closesBeyondB = 0; waveLegs = [];
          waveDir = st.dir * -1; waveExtremeIdx = i;
        } else if (closesBeyondP2 >= 2) {
          const mssEv = { kind: "MSS", idx: i, fromIdx: st.p2.idx, price: st.p2.price, dir: s * -1, degree: "external", label: s === 1 ? "MSS ↓" : "MSS ↑" };
          st.events.push(mssEv); st.externalMss = mssEv; st.bosSinceMss = 0;
          st.mssZones = [];
          seedAfterMss(s, i); // naya 1 = purana 2, naya 2 = valid protected extreme (minor wick nahi)
        }
      } else if (st.p1 && beyond(ext(c, s), st.p1.price, s)) {
        // Lecture 4 (31 Dec correction): "1" ke paar sirf WICK jaye aur body
        // close andar rahe to ye BoS NAHI, fake out / liquidity sweep hai.
        // "1" wick extreme par shift NAHI hoga; BoS sirf ek candle BODY
        // close "1"/"3" ke paar honay par hai (upar wali branch).
        closesBeyondP2 = 0;
      } else if (!(st.phase === "awaitBos" && st.p2 && beyond(c.c, st.p2.price, s * -1))) {
        closesBeyondP2 = 0;
      }
    } else if (st.phase === "corr2") {
      if (beyond(oppExt(c, s), oppExt(cs[oppIdx], s), s * -1))
        oppIdx = i;
      if (beyond(ext(c, waveDir), ext(cs[waveExtremeIdx], waveDir), waveDir))
        waveExtremeIdx = i;
      const cWavePre = waveLegs[2];
      const eCloseNow = waveLegs.length >= 4 && cWavePre && beyond(c.c, cWavePre.price, s * -1);
      if (retracementAt(cs, i, waveDir) && waveExtremeIdx < i && !eCloseNow) {
        if (waveLegs.length >= 4) {
          // a,b,c,d ban gaye lekin "c" ke paar close (e) nahi hua aur ek aur
          // leg ban gayi — five waves fail/range hai, counting naye sire se
          // (Lecture 5). Purani legs chipki nahi rahengi.
          waveLegs = [];
          waveDir = s * -1;
        } else {
          const leg = { price: ext(cs[waveExtremeIdx], waveDir), idx: waveExtremeIdx };
          // Wave progress lazmi hai (Lecture 3 HH/HL, Lecture 6 third wave):
          // c ko a ke paar, d ko b ke paar jana hai. Minor swing jo pichli
          // usi-direction wave ke paar na jaye wo alag wave NAHI hai — usi
          // leg se counting naye sire se shuru hogi, warna minor wick par
          // five-waves MSS ban jata hai (Umair M30 31 Dec: c 3527, a 3537
          // ke paar gaya hi nahi, phir bhi MSS mark ho raha tha).
          if (waveDir === s * -1 && waveLegs.length >= 2 && !beyond(leg.price, waveLegs[waveLegs.length - 2].price, waveDir)) {
            waveLegs = [leg];
          } else {
            waveLegs.push(leg);
          }
          waveDir = waveDir * -1;
        }
        waveExtremeIdx = i;
      }
      const cWave = waveLegs[2];
      const fiveWaveMSS = waveLegs.length >= 4 && cWave && beyond(c.c, cWave.price, s * -1); // Lecture 5: five waves + do-close dono hon to five waves follow, external nahi
      // Lecture 5/6 ABC invalidation: ABC banne ke baad "b" ke paar trend ki
      // direction me lagataar do normal candles close, ya ek bari (aas paas se
      // takreeban double) candle close ho jaye to ABC invalid/expire hai —
      // phir "c" ke paar close five waves NAHI mana jayega, naye sire se ginna hai.
      const bWave = waveLegs[1];
      let abcInvalid = false;
      if (waveLegs.length >= 3 && bWave && beyond(c.c, bWave.price, s)) {
        closesBeyondB++;
        const prevBodies = cs.slice(Math.max(0, i - 10), i).map((x) => Math.abs(x.c - x.o)).filter((x) => x > 0);
        const avgBody = prevBodies.length ? prevBodies.reduce((a, b) => a + b, 0) / prevBodies.length : 0;
        const bigCandle = avgBody > 0 && Math.abs(c.c - c.o) >= avgBody * 2;
        if (closesBeyondB >= 2 || bigCandle)
          abcInvalid = true;
      } else {
        closesBeyondB = 0;
      }
      if (st.p3 && beyond(c.c, st.p3.price, s)) {
        st.prevP1 = st.p1;
        st.prevP2 = st.p2;
        st.legStartIdx = st.bosIdx ?? st.p1?.idx ?? 0;
        st.p1 = st.p3;
        st.p2 = { price: oppExt(cs[oppIdx], s), idx: oppIdx };
        st.p3 = null;
        st.bosIdx = i;
        st.bosCount++; st.bosSinceMss++;
        const bosDegree = st.bosSinceMss <= 1 ? "external" : "internal";
        st.events.push({ kind: "BoS", idx: i, fromIdx: st.p1.idx, price: st.p1.price, dir: s, degree: bosDegree, label: bosDegree === "internal" ? (s === 1 ? "bos (i) ↑" : "bos (i) ↓") : (s === 1 ? "BoS ↑" : "BoS ↓") });
        st.phase = "impulse2";
        extremeIdx = i;
        closesBeyondP2 = 0;
        closesBeyondB = 0;
        waveLegs = [];
        waveDir = s * -1;
        waveExtremeIdx = i;
        oppIdx = i; // BoS ke baad naya retracement extreme yahin se track hoga, naye zones auto-shift
      } else if (st.p3 && beyond(ext(c, s), st.p3.price, s)) {
        // Lecture 4 (31 Dec correction): "3" ke paar sirf WICK = fake out /
        // liquidity sweep, BoS NAHI. Phase corr2 hi rahegi, five waves
        // counting khatam NAHI hogi, "3" shift NAHI hoga. BoS sirf BODY
        // close "3" ke paar honay par hai (upar wali branch).
        closesBeyondP2 = 0;
      } else if (abcInvalid) {
        st.abcInvalidated = true; st.abcInvalidatedIdx = i;
        waveLegs = [];
        waveDir = s * -1;
        waveExtremeIdx = i;
        closesBeyondB = 0;
        closesBeyondP2 = 0;
      } else if (fiveWaveMSS && cWave) {
        const mss5Ev = { kind: "MSS5", idx: i, fromIdx: cWave.idx, price: cWave.price, dir: s * -1, degree: "external", label: "MSS (5 waves)" };
        st.events.push(mss5Ev); st.externalMss = mss5Ev; st.bosSinceMss = 0;
        lastFiveWaves = { start: st.p3 ? { price: st.p3.price, idx: st.p3.idx } : null, legs: waveLegs.slice(), e: { price: c.c, idx: i }, dir: s * -1 };
        st.mssZones = [];
        st.dir = s * -1;
        st.prevP1 = st.p1;
        st.prevP2 = st.p2;
        const dWave = waveLegs[3];
        st.p1 = { price: cWave.price, idx: cWave.idx };
        st.p2 = dWave ? { price: dWave.price, idx: dWave.idx } : null;
        st.p3 = null;
        st.bosIdx = i;
        // MB leg asal b-wave se c-wave ("1") tak hai — arbitrary 40-candle
        // window purani closes utha kar MB bara kar deti thi (W1 bug).
        st.legStartIdx = waveLegs[1] ? waveLegs[1].idx : cWave.idx;
        st.phase = st.p2 ? "impulse2" : "impulse";
        extremeIdx = i;
        oppIdx = i;
        closesBeyondP2 = 0;
        closesBeyondB = 0;
        waveLegs = [];
        waveDir = st.dir * -1;
        waveExtremeIdx = i;
      } else if (st.p2 && beyond(c.c, st.p2.price, s * -1)) {
        // Five waves complete hon to upar wali branch pehle fire hoti hai
        // (Lecture 5 priority). Waves adhoori hon aur "2" paar do close ho
        // jayen to ye do-close MSS hai (Lecture 4) — pehle waveLegs gate ki
        // wajah se ye kabhi fire hi nahi hota tha.
        closesBeyondP2++;
        if (closesBeyondP2 >= 2 && st.bosSinceMss >= 2) {
          st.events.push({ kind: "MSSi", idx: i, fromIdx: st.p2.idx, price: st.p2.price, dir: s * -1, degree: "internal", label: s === 1 ? "mss (i) ↓" : "mss (i) ↑" });
          st.p1 = null; st.p2 = null; st.p3 = null; st.bosIdx = null;
          st.phase = "impulse"; extremeIdx = i; oppIdx = i;
          closesBeyondP2 = 0; closesBeyondB = 0; waveLegs = [];
          waveDir = st.dir * -1; waveExtremeIdx = i;
        } else if (closesBeyondP2 >= 2) {
          st.mssZones = mssLevels(cs, st);
          const mssEv = { kind: "MSS", idx: i, fromIdx: st.p2.idx, price: st.p2.price, dir: s * -1, degree: "external", label: s === 1 ? "MSS ↓" : "MSS ↑" };
          st.events.push(mssEv); st.externalMss = mssEv; st.bosSinceMss = 0;
          seedAfterMss(s, i); // naya 1 = purana 2, naya 2 = valid protected extreme (minor wick nahi)
        }
      } else {
        closesBeyondP2 = 0;
      }
    }
  }
  // Direction ki wajah — har timeframe par wazeh likha aaye ke bullish/bearish
  // kis buniyad par hai (Lecture 3/4/5): retracement reversal nahi hai, direction
  // sirf BoS (trend continuation) ya MSS (do candle close / five waves complete)
  // par badalti hai.
  st.waveLegs = waveLegs.slice();
  const lastEv = st.events.length ? st.events[st.events.length - 1] : null;
  st.lastEvent = lastEv;
  const side = st.dir === 1 ? "Bullish (buyer)" : "Bearish (seller)";
  const waveNames = ["a", "b", "c", "d"];
  const legsTxt = waveLegs.length ? waveLegs.map((w, k) => `${waveNames[k] || "?"} ${w.price.toFixed(2)}`).join(", ") : "koi wave leg confirm nahi";
  let reason;
  if (lastEv && lastEv.kind === "MSS5") {
    reason = `${side}: five waves (ABCDE) complete ho kar "c" ${lastEv.price.toFixed(2)} ke paar candle close hui — MSS ho gaya, side change (Lecture 5).`;
  } else if (lastEv && lastEv.kind === "MSS") {
    reason = `${side}: "2" ${lastEv.price.toFixed(2)} ke paar lagataar do candles close hui — MSS ho gaya, side change (Lecture 4).`;
  } else if (lastEv && lastEv.kind === "BoS") {
    reason = `${side}: aakhri BoS ${lastEv.price.toFixed(2)} ke paar close se trend ki direction qaim hai (Lecture 4). Opposite MSS (do candle close ya five waves complete) nahi hua, is liye direction nahi badli — retracement ko reversal samajhna sab se bari ghalti hai (Lecture 3).`;
  } else {
    reason = `${side}: abhi koi BoS/MSS event confirm nahi hua, ibtidai structure ki direction hai. MSS (do candle close ya five waves complete) honay par hi side change hogi (Lecture 4/5).`;
  }
  if (st.phase === "corr2") {
    const cW = waveLegs[2];
    reason += ` Correction chal rahi hai — anti-directional waves: ${legsTxt}. Five waves ${waveLegs.length >= 4 && cW ? `abhi complete NAHI hui: "c" ${cW.price.toFixed(2)} ke paar candle close chahiye (Lecture 5)` : "abhi complete NAHI hui (ABCDE ke liye a, b, c, d ke baad \"c\" ke paar close chahiye, Lecture 5)"}, is liye opposite MSS nahi hua aur direction yahi rahegi.`;
  } else if (st.phase === "corr1") {
    reason += ` Abhi "3" confirm nahi hua — five waves count nahi hongi (Lecture 5/6), direction purani hi hai.`;
  }
  if (st.abcInvalidated && (st.abcInvalidatedIdx ?? -1) > (lastEv ? lastEv.idx : -1))
    reason += ` ABC ek dafa invalid bhi hui thi ("b" ke paar do close / bari candle, Lecture 5/6) — us ke baad "c" ke paar close five waves nahi mana gaya.`;
  st.dirReason = reason;
  // Chart marking points (Lecture 5 ABCDE = user ke 1-2-3-4-5): start "3",
  // phir a=1, b=2, c=3, d=4 confirm shuda legs, aur maujooda banti hui leg
  // (current extreme) dashed — taake adhoori five waves bhi chart par wazeh
  // dikhe ke kitni waves bani hain aur agli kahan ban rahi hai.
  const waveCurrent = st.phase === "corr2" && cs[waveExtremeIdx]
    ? { price: ext(cs[waveExtremeIdx], waveDir), idx: waveExtremeIdx, dir: waveDir } : null;
  // Complete five waves sirf tab tak current marking hai jab tak usi se shuru
  // hua naya main structure aage nahi barhta. Naya BoS/MSS ho jaye ya naya
  // "3" confirm ho kar nayi correction (corr2) shuru ho jaye to purani
  // complete waves history hain — maujooda correction ki legs/current wave
  // mark hogi. Pehle purani complete waves hamesha chipki rehti theen aur
  // M30 par maujooda five waves mark hi nahi hoti theen (16 Dec bug).
  const fwSuperseded = !!lastFiveWaves && (
    st.events.some((e) => e.idx > lastFiveWaves.e.idx && (e.kind === "BoS" || e.kind === "MSS" || e.kind === "MSS5")) ||
    (st.phase === "corr2" && st.p3 && st.p3.idx > lastFiveWaves.e.idx));
  const fwComplete = !!(lastFiveWaves && !fwSuperseded);
  st.fiveWaves = {
    legs: waveLegs.length,
    legPrices: waveLegs.map((w) => w.price),
    complete: fwComplete,
    cPrice: waveLegs[2] ? waveLegs[2].price : null,
    start: st.phase === "corr2" && st.p3 ? { price: st.p3.price, idx: st.p3.idx } : (fwComplete && lastFiveWaves ? lastFiveWaves.start : null),
    points: fwComplete && lastFiveWaves ? lastFiveWaves.legs : waveLegs.slice(),
    current: fwComplete ? null : waveCurrent,
    e: fwComplete && lastFiveWaves ? lastFiveWaves.e : null,
    oppDir: st.dir * -1,
    previousComplete: !fwComplete && lastFiveWaves ? { legs: lastFiveWaves.legs, e: lastFiveWaves.e, dir: lastFiveWaves.dir } : null,
    status: fwComplete ? "Five Waves 1-2-3-4-5 (ABCDE) COMPLETE — MSS ho gaya, major structure ab inhi five waves se shuru hai, pichla structure applicable nahi (Lecture 5)"
      : st.phase === "corr2" ? `Five Waves adhoori: ${waveLegs.length} wave${waveLegs.length === 1 ? "" : "s"} confirm (${["1(a)", "2(b)", "3(c)", "4(d)"].slice(0, waveLegs.length).join(", ") || "abhi koi nahi"}), ${waveLegs.length + 1}wi wave ban rahi hai — complete tab hogi jab 4(d) ke baad candle 3(c) ${waveLegs[2] ? waveLegs[2].price.toFixed(2) : ""} ke paar close kare (Lecture 5)`
      : "Five Waves abhi count nahi hoti — pehle \"3\" confirm ho, phir opposite correction me ABCDE gini jayegi (Lecture 5)"
  };
  st.hiddenStructure = detectHiddenStructure(cs, st.dir);
  // External vs internal/directional degree (Lecture 5 + 24):
  // External/main structure woh hai jis par MSS hua tha (capital MSS/BoS/1-2-3).
  // Us ke baad dealing range ke andar retracement aati hai aur main direction
  // me dobara 1-2-3 banta hai — ye directional internal structure hai
  // (chhota label 1(i)-2(i)-3(i), bos (i)). Entries ke liye isi directional
  // internal ko follow karna hai (Lecture 24 rule 4: minor/directional aaye
  // to purana bhool jao), lekin bias external structure ki direction me hi
  // rahega (Lecture 24 rule 3). Directional me MSS count nahi hota.
  const extMss = st.externalMss || null;
  // Internal sirf tab jab external MSS ke BAAD do BoS ho chuke hon. Pehle
  // total bosCount gina jata tha, is liye five waves/MSS se shuru hua naya
  // MAJOR structure bhi 1(i)-2(i)-3(i) label ho jata tha (16 Dec bug).
  const internalActive = (st.bosSinceMss ?? st.bosCount) >= 2 && !!(st.p1 && st.p2);
  const aligned = extMss ? extMss.dir === st.dir : true;
  const sideWord = st.dir === 1 ? "buy" : "sell";
  let followNote;
  if (internalActive && extMss && aligned) {
    followNote = `Follow internal directional 1(i)-2(i)-3(i) ko kar rahe hain entries ke liye (Lecture 24 rule 4: minor/directional structure aaye to usi se entries lo, purana bhool jao). External MSS peeche ${extMss.price.toFixed(2)} par hua tha (capital MSS), us ke baad price ${sideWord} side gayi, retracement wapas aayi aur internal directional 1(i)-2(i)-3(i) dobara ${sideWord} side par ban gaya (Lecture 5/24). External direction bhi ${sideWord} hai aur bias external ke saath hi hai (Lecture 24 rule 3) — dono align hain, is liye peeche walay external ko nahi, ab internal directional ko follow karna hai.`;
  } else if (internalActive && extMss && !aligned) {
    followNote = `Internal directional 1(i)-2(i)-3(i) chal raha hai lekin external MSS direction is ke opposite hai — bias external structure ki direction me rahega (Lecture 24 rule 3), directional me MSS count nahi hota. Entries sirf external direction ke setups par, opposite internal setups ignore karo (Lecture 13/24).`;
  } else if (internalActive) {
    followNote = `Follow internal directional 1(i)-2(i)-3(i) ko kar rahe hain entries ke liye (Lecture 24 rule 4). External MSS is data window me nazar nahi aa raha (peeche ho chuka hai), lekin main direction ${sideWord} hai aur internal directional usi side par hai — dono align hain, bias main/external direction ke saath hai (Lecture 24 rule 3).`;
  } else {
    followNote = `Abhi main/external 1-2-3 hi follow ho raha hai (capital marking) — internal directional 1(i)-2(i)-3(i) abhi confirm nahi hua. Retracement ke baad main direction me dobara 1-2-3 bane to entries us directional internal se lenge (Lecture 5/24).`;
  }
  // Next minor directional candidate (Lecture 24): "3" target confirm honay
  // ke baad purana directional ignore hai, naye BoS/1-2-3 ka wait hai. Naya
  // minor 1(i) candidate = maujooda "3", 2(i) candidate = retracement
  // extreme. Candle "3" ke paar body close kare to BoS confirm aur levels
  // auto shift (naya 1/2/MB) — user ko baar baar batana nahi parega.
  st.opp = cs[oppIdx] ? { price: oppExt(cs[oppIdx], st.dir), idx: oppIdx } : null;
  st.nextMinor = (st.phase === "corr2" || st.phase === "impulse2") && st.p3 && oppIdx > st.p3.idx
    ? { p1: st.p3, p2: st.opp, bosPrice: st.p3.price,
        note: `Target "3" ${st.p3.price.toFixed(2)} confirm ho chuka hai — Lecture 24: "3" hit honay ke baad H1/M30/M15/M5 par purana directional ignore, naye BoS/1-2-3 ka wait. Naya minor 1(i) candidate ${st.p3.price.toFixed(2)}, 2(i) candidate (retracement extreme) ${st.opp.price.toFixed(2)} hai. Candle ${st.p3.price.toFixed(2)} ke paar body close karegi to naya BoS confirm hoga aur naya 1(i)/2(i)/MB auto shift ho jayega; wick sweep BoS nahi hai (Lecture 4).` }
    : null;
  // MSS/MSS(i) ke baad p1/p2/p3 null ho jate hain aur retracement criteria
  // aane tak chart/panel bilkul khaali (dashes) dikhta tha (M15, 16 Dec).
  // Impulse extreme ko "1 candidate" ke tor par mark karo — ye confirm shuda
  // "1" NAHI hai, setup/MB is par nahi banta, sirf marking wazeh rehti hai.
  st.candidate = (!st.p1 && st.phase === "impulse" && cs[extremeIdx])
    ? { p1: { price: ext(cs[extremeIdx], st.dir), idx: extremeIdx },
        note: `Naya structure ban raha hai: "1" candidate ${ext(cs[extremeIdx], st.dir).toFixed(2)} hai — retracement criteria (Lecture 3) aate hi "1" confirm hoga, phir "2" aur BoS par MB/Area of 2 auto mark honge. Tab tak is candidate par koi setup nahi.` }
    : null;
  st.structureInfo = {
    nextMinor: st.nextMinor,
    external: extMss ? { kind: extMss.kind, idx: extMss.idx, fromIdx: extMss.fromIdx, price: extMss.price, dir: extMss.dir, degree: "external", label: extMss.label + " (external)" } : null,
    internal: { active: internalActive, dir: st.dir, degree: internalActive ? "internal" : "external", label: internalActive ? "1(i)-2(i)-3(i)" : "1-2-3", p1: st.p1, p2: st.p2, p3: st.p3 },
    aligned,
    bosCount: st.bosCount,
    followNote
  };
  return st;
}
function findPDArrays(cs, fromIdx = 0) {
  const zones = [];
  const n = cs.length;
  for (let i = Math.max(2, fromIdx);i < n; i++) {
    const a = cs[i - 2], b = cs[i - 1], c = cs[i];
    if (!a || !b || !c)
      continue;
    if (bull(b) && c.l > a.h) {
      zones.push({ kind: "FVG", label: "Bullish FVG", top: c.l, bottom: a.h, fromIdx: i, dir: 1, mitigated: false, formedIdx: i, detail: "Lecture 9: pehli candle high aur teesri candle low ke darmiyan gap" });
      let j = i - 2;
      const run = [];
      while (j >= 0 && bear(cs[j])) {
        run.unshift(j);
        j--;
      }
      if (run.length > 0) {
        const first = cs[run[0]];
        const low = Math.min(...run.map((k) => cs[k].l));
        const lowC = cs[run.reduce((m,k)=>cs[k].l<cs[m].l?k:m,run[0])];
        zones.push({
          kind: "OB",
          label: run.length === 1 ? "Bullish OB (SCOB)" : "Bullish OB (MCOB)",
          top: isDoji(first) ? first.h : first.o,
          bottom: low,
          refinedTop: isDoji(lowC) ? lowC.h : lowC.o,
          refinedBottom: lowC.l,
          fromIdx: run[0],
          dir: 1,
          mitigated: false,
          formedIdx: i,
          detail: "Lecture 10: bullish FVG se pehle lagataar bearish candles, pehli ki opening se lowest wick"
        });
      }
    }
    if (bear(b) && c.h < a.l) {
      zones.push({ kind: "FVG", label: "Bearish FVG", top: a.l, bottom: c.h, fromIdx: i, dir: -1, mitigated: false, formedIdx: i, detail: "Lecture 9: pehli candle low aur teesri candle high ke darmiyan gap" });
      let j = i - 2;
      const run = [];
      while (j >= 0 && bull(cs[j])) {
        run.unshift(j);
        j--;
      }
      if (run.length > 0) {
        const first = cs[run[0]];
        const high = Math.max(...run.map((k) => cs[k].h));
        const highC = cs[run.reduce((m,k)=>cs[k].h>cs[m].h?k:m,run[0])];
        zones.push({
          kind: "OB",
          label: run.length === 1 ? "Bearish OB (SCOB)" : "Bearish OB (MCOB)",
          top: high,
          bottom: isDoji(first) ? first.l : first.o,
          refinedTop: highC.h,
          refinedBottom: isDoji(highC) ? highC.l : highC.o,
          fromIdx: run[0],
          dir: -1,
          mitigated: false,
          formedIdx: i,
          detail: "Lecture 10: bearish FVG se pehle lagataar bullish candles, pehli ki opening se highest wick"
        });
      }
    }
  }
  for (let i = Math.max(1, fromIdx);i < n; i++) {
    const cur = cs[i];
    if (!cur)
      continue;
    if (bear(cur)) {
      for (let j = i - 1;j >= Math.max(0, i - 20); j--) {
        const b = cs[j];
        if (!b || !bull(b)) {
          if (b && !bear(b))
            break;
          else
            continue;
        }
        let seriesOk = true;
        for (let k = j + 1;k < i; k++)
          if (!bear(cs[k]) || cs[k].c < b.l) {
            seriesOk = false;
            break;
          }
        if (seriesOk && cur.c < b.l) {
          const top = Math.max(...cs.slice(j, i + 1).map((c) => c.h));
          zones.push({ kind: "SUPPLY", label: "Supply", top, bottom: isDoji(b) ? b.l : b.o, fromIdx: j, dir: -1, mitigated: false, formedIdx: i, detail: "Lecture 7: bullish candle ki opening se closing tak ki highest wick (series bhi chalegi)" });
        }
        break;
      }
    }
    if (bull(cur)) {
      for (let j = i - 1;j >= Math.max(0, i - 20); j--) {
        const b = cs[j];
        if (!b || !bear(b)) {
          if (b && !bull(b))
            break;
          else
            continue;
        }
        let seriesOk = true;
        for (let k = j + 1;k < i; k++)
          if (!bull(cs[k]) || cs[k].c > b.h) {
            seriesOk = false;
            break;
          }
        if (seriesOk && cur.c > b.h) {
          const bottom = Math.min(...cs.slice(j, i + 1).map((c) => c.l));
          zones.push({ kind: "DEMAND", label: "Demand", top: isDoji(b) ? b.h : b.o, bottom, fromIdx: j, dir: 1, mitigated: false, formedIdx: i, detail: "Lecture 7: bearish candle ki opening se closing tak ki lowest wick (series bhi chalegi)" });
        }
        break;
      }
    }
  }
  for (const z of zones) {
    let left = false;
    for (let i = (z.formedIdx ?? z.fromIdx) + 1;i < n; i++) {
      const c = cs[i];
      if (!c)
        continue;
      if (!left) {
        if (z.dir === 1 && c.c > z.top)
          left = true;
        if (z.dir === -1 && c.c < z.bottom)
          left = true;
        continue;
      }
      if (z.dir === 1 && c.l <= z.top) {
        z.mitigated = true;
        break;
      }
      if (z.dir === -1 && c.h >= z.bottom) {
        z.mitigated = true;
        break;
      }
    }
  }
  return zones.sort((x, y) => x.fromIdx - y.fromIdx);
}
function mbZone(cs, st) {
  // Lecture 7: MB hamesha BoS ke BAAD banta hai — BoS se pehle MB nahi.
  if (!st.p1 || st.bosIdx == null)
    return null;
  const s = st.dir;
  // Leg wohi impulse hai jis ne "1" banaya: "2" (retracement extreme) agar
  // "1" se pehle hai to wahan se, warna legStartIdx se — arbitrary purani
  // candles ki close MB me shamil nahi hogi.
  const legStart = (st.p2 && st.p2.idx < st.p1.idx) ? st.p2.idx : Math.max(0, st.legStartIdx || 0);
  const leg = cs.slice(legStart, st.p1.idx + 1);
  if (s === 1) {
    // Highest bullish CLOSE (retracement criteria se pehle) se highest wick
    // tak — sirf wick, body shamil NAHI. Doji ho to bhi MB par closing hi
    // lenge (Lecture 18: MB ke ilawa har jagah doji wick-to-wick, MB par
    // doji ki closing + high/wick). Wick na ho to sirf closing line (L12).
    let hb = -1 / 0;
    for (const c of leg)
      if (bull(c) && c.c > hb) hb = c.c;
    if (hb === -1 / 0)
      return null;
    const bottom = Math.min(hb, st.p1.price);
    return { kind: "MB", label: "Mitigation Block (1)", top: st.p1.price, bottom, fromIdx: st.p1.idx, dir: 1, mitigated: false, detail: "Lecture 7: highest bullish close se highest wick tak — wick-only, body shamil nahi (MB par doji ho to bhi closing + wick, Lecture 18)" };
  }
  let lb = 1 / 0;
  for (const c of leg)
    if (bear(c) && c.c < lb) lb = c.c;
  if (lb === 1 / 0)
    return null;
  const top = Math.max(lb, st.p1.price);
  return { kind: "MB", label: "Mitigation Block (1)", top, bottom: st.p1.price, fromIdx: st.p1.idx, dir: -1, mitigated: false, detail: "Lecture 7: lowest bearish close se lowest wick tak — wick-only, body shamil nahi (MB par doji ho to bhi closing + wick, Lecture 18)" };
}
function zoneAt2(cs, st) {
  if (!st.p1 || !st.p2 || st.bosIdx == null)
    return null;
  const s = st.dir;
  const segStart = st.p1.idx;
  const seg = cs.slice(segStart, st.bosIdx + 1);
  if (s === 1) {
    let lb = null;
    for (const c of seg)
      if (bear(c) && (!lb || c.c < lb.c))
        lb = c;
    if (!lb)
      return null;
    return {
      kind: "ZONE2",
      label: "Area of 2 (Protected Low)",
      top: isDoji(lb) ? lb.h : lb.o,
      bottom: Math.max(Math.min(...cs.slice(segStart + seg.indexOf(lb), st.bosIdx + 1).map((c) => c.l)), st.p2.price), // sweep wick protected low se neeche zone nahi barhayegi
      fromIdx: st.p2.idx,
      dir: 1,
      mitigated: false,
      detail: "Lecture 8 Model 1: lowest bearish close ki opening se lowest wick tak (doji ho to wick-to-wick)"
    };
  }
  let hb = null;
  for (const c of seg)
    if (bull(c) && (!hb || c.c > hb.c))
      hb = c;
  if (!hb)
    return null;
  return {
    kind: "ZONE2",
    label: "Area of 2 (Protected High)",
    top: Math.min(Math.max(...cs.slice(segStart + seg.indexOf(hb), st.bosIdx + 1).map((c) => c.h)), st.p2.price), // sweep wick protected high se upar zone nahi barhayegi
    bottom: isDoji(hb) ? hb.l : hb.o,
    fromIdx: st.p2.idx,
    dir: -1,
    mitigated: false,
    detail: "Lecture 8 Model 1: highest bullish close ki opening se highest wick tak (doji ho to wick-to-wick)"
  };
}
const overlaps = (aTop, aBot, bTop, bBot) => aBot <= bTop && bBot <= aTop;
function testCandle(cs, zone, fromIdx, s, requireLeave = true) {
  // Zone test tab count hoga jab price pehle zone se nikal kar trend direction
  // me ja chuki ho aur phir wapas aa kar test kare. BoS ke foran baad jo candle
  // abhi zone ke andar hi hai wo test nahi hai — use test maan lene se asal
  // baad wala test "purana" ho kar setup ghalat INVALID ho jata tha.
  let left = !requireLeave;
  for (let i = fromIdx;i < cs.length; i++) {
    const c = cs[i];
    if (!c)
      continue;
    if (!left) {
      if (s === 1 ? c.c > zone.top : c.c < zone.bottom)
        left = true;
      continue;
    }
    const touched = s === 1 ? c.l <= zone.top : c.h >= zone.bottom;
    if (touched)
      return i;
  }
  return null;
}
const closeBeyondZone = (c, zone, s) => s === 1 ? c.c < zone.bottom : c.c > zone.top;
// Trade lifecycle (14 Dec 2026 fix): entry ke baad band candles scan karo.
// TP/SL wick touch par hit hai (limit/stop order wick par fill hota hai),
// breakeven aadha safar + entry par wapas band close, zone paar band close
// par expire. Kuch hit na ho to trade abhi chal rahi hai (ACTIVE rahegi,
// chahe entry kitni purani ho — pehle 2 candle baad setup "purana" ho kar
// ACTIVE se gayab ho jata tha, yehi user ka bug tha).
function tradeOutcome(cs, dir, entry, sl, tp1, fibLow, zone, fromIdx) {
  if (entry == null || fromIdx == null) return null;
  const risk = sl != null ? Math.abs(entry - sl) : null;
  let reachedHalf = false;
  for (let i = Math.max(0, fromIdx); i < cs.length; i++) {
    const c = cs[i];
    if (!c) continue;
    const hitSl = sl != null && (dir === 1 ? c.l <= sl : c.h >= sl);
    const hitTp = tp1 != null && (dir === 1 ? c.h >= tp1 : c.l <= tp1);
    const hitFib = fibLow != null && (dir === 1 ? c.h >= fibLow : c.l <= fibLow);
    if (risk && (dir === 1 ? c.h >= entry + risk : c.l <= entry - risk)) reachedHalf = true;
    if (hitSl && (hitTp || hitFib)) return { outcome: "SL/TP ek hi candle me hit — order maloom nahi, trade khatam", exitIdx: i, exitPrice: c.c };
    if (hitSl) return { outcome: reachedHalf ? "Breakeven — trade khatam" : "SL hit — trade khatam", exitIdx: i, exitPrice: sl };
    if (hitFib) return { outcome: "Fib 141% hit — trade khatam", exitIdx: i, exitPrice: fibLow };
    if (hitTp) return { outcome: "TP1 (3) hit — trade khatam", exitIdx: i, exitPrice: tp1 };
    if (reachedHalf && (dir === 1 ? c.c <= entry : c.c >= entry)) return { outcome: "Breakeven — trade khatam", exitIdx: i, exitPrice: entry };
    if (zone && closeBeyondZone(c, zone, dir)) return { outcome: "Zone paar close — trade khatam/expire", exitIdx: i, exitPrice: c.c };
  }
  return null;
}
// Failure of Swing (Lecture 24): market "3" target tak jaye lekin "3" ke
// paar body close (BoS) na banaye aur wapas retracement/opposite structure
// ki taraf murr jaye to momentum fade ki nishani hai. Detection har
// timeframe par analyze() ke andar chalti hai — haan/na wajah aur levels
// ke saath, taake Chat sawal ka seedha jawab de sake (16 Dec bug: sirf KB
// definition thi, detection thi hi nahi, is liye generic WAIT aa raha tha).
// Usool: "3" confirm honay ke baad price pehle retracement me jaye, phir
// dobara "3" ko test kare (wick touch/sweep) lekin candle "3" ke paar
// body close na kare aur us ke baad retracement criteria (Lecture 3) ke
// saath wapas murr jaye — tab failure CONFIRM hai. Sirf wick touch ho aur
// wapas murrna confirm na ho to pending hai, haan nahi kaha jayega.
// "3" dobara test hi na hua ho ya "3" bana hi na ho to failure NAHI hui.
// Ek direction me swing-failure scan: impulse extreme "3" confirm ho
// (retracement, Lecture 3), phir price dobara usi "3" ko wick se test
// kare lekin body close paar na ho, aur retracement criteria ke saath
// wapas murr jaye to failure event banta hai. Baad me "3" ke paar body
// close (BoS) ho jaye to event khatam — failure nahi rahi. Ye scan
// is liye lazmi hai ke retracement ke baad tracker p3 ko sweep extreme
// par shift kar deta hai; sirf maujooda p3 dekhne se ho chuki failure
// gayab ho jati thi.
function scanFailureOfSwing(cs, s, boundaryIdx) {
  const n = cs.length;
  let state = "impulse";
  let extremeIdx = Math.max(0, Math.min(boundaryIdx || 0, Math.max(0, n - 1)));
  let L = null, attempt = null, event = null, oppExtreme = null;
  for (let i = extremeIdx + 1; i < n; i++) {
    const c = cs[i];
    if (!c) continue;
    if (state === "impulse") {
      if (beyond(ext(c, s), ext(cs[extremeIdx], s), s)) extremeIdx = i;
      else if (extremeIdx < i && retracementAt(cs, i, s)) {
        L = ext(cs[extremeIdx], s);
        state = "retraced";
        attempt = null;
        oppExtreme = oppExt(c, s);
      }
      continue;
    }
    // retraced: "3" (L) confirm hai, dobara test ka wait hai
    if (beyond(c.c, L, s)) {
      // BoS — purani failure bhi khatam, naya impulse shuru
      if (event && beyond(c.c, event.level, s)) event = null;
      state = "impulse";
      extremeIdx = i;
      L = null;
      attempt = null;
      continue;
    }
    oppExtreme = oppExtreme == null ? oppExt(c, s)
      : (s === 1 ? Math.min(oppExtreme, oppExt(c, s)) : Math.max(oppExtreme, oppExt(c, s)));
    if (s === 1 ? c.h >= L : c.l <= L) {
      if (!attempt) attempt = { idx: i, extreme: ext(c, s), close: c.c };
      else attempt.extreme = s === 1 ? Math.max(attempt.extreme, ext(c, s)) : Math.min(attempt.extreme, ext(c, s));
    } else if (attempt && i > attempt.idx && retracementAt(cs, i, s)) {
      event = {
        level: L, attemptIdx: attempt.idx, attemptExtreme: attempt.extreme,
        attemptClose: attempt.close, retraceIdx: i, retraceExtreme: oppExtreme,
      };
      // Sweep extreme naya "3" hai — agli koshish isi par judge hogi
      L = attempt.extreme;
      attempt = null;
    }
  }
  return { event, attempt, level: L };
}
function detectFailureOfSwing(cs, st, livePrice) {
  const s = st.dir;
  const n = cs.length;
  const last = cs[n - 1] || null;
  const live = livePrice != null && isFinite(livePrice) ? livePrice : (last ? last.c : null);
  const f2 = (x) => x == null || !isFinite(x) ? "—" : Number(x).toFixed(2);
  const sideTxt = s === 1 ? "bullish (buy side)" : "bearish (sell side)";
  const base = {
    detected: false, state: "no-target", dir: s, lecture: "Lecture 24",
    p1Price: st.p1 ? st.p1.price : null,
    p2Price: st.p2 ? st.p2.price : null,
    p3Price: st.p3 ? st.p3.price : null,
    attemptPrice: null, attemptIdx: null, attemptClose: null,
    retracePrice: null, lastPrice: live, reason: "",
  };
  // Ho chuki failure pehle history scan se pakro (tracker p3 shift kar
  // deta hai). Boundary aakhri MSS hai — us se pehle ki failure maujooda
  // structure ki nahi hai.
  const mssEvents = (st.events || []).filter((e) => e.kind === "MSS" || e.kind === "MSS5");
  const lastMss = mssEvents.length ? mssEvents[mssEvents.length - 1] : null;
  const scan = scanFailureOfSwing(cs, s, lastMss ? lastMss.idx : 0);
  if (scan.event) {
    const ev = scan.event;
    base.detected = true;
    base.state = "confirmed";
    base.p3Price = ev.level;
    base.attemptIdx = ev.attemptIdx;
    base.attemptPrice = ev.attemptExtreme;
    base.attemptClose = ev.attemptClose;
    base.retracePrice = ev.retraceExtreme;
    base.reason = `Haan, failure of swing ho gayi hai: price dobara "3" ${f2(ev.level)} tak gayi (wick extreme ${f2(ev.attemptExtreme)}), lekin koi candle "3" ke paar body close nahi kar saki (attempt candle ${f2(ev.attemptClose)} par andar band hui) aur us ke baad price retracement criteria ke saath wapas murr gayi hai (wapas ka extreme ${f2(ev.retraceExtreme)}, live price ${f2(base.lastPrice)}). Lecture 24 ke mutabiq ye momentum fade ki nishani hai — impulse kamzor ho raha hai, zabardasti continuation trade nahi leni. Lekin yaad rakho: failure of swing akeli direction nahi badalti, bias abhi ${sideTxt} hai; side tab change hogi jab MSS confirm ho (do closes "2" ${f2(base.p2Price)} ke paar ya five waves complete, Lecture 4/5). BoS dobara tab banega jab candle "3" ${f2(ev.level)} ke paar body close kare.`;
    return base;
  }
  // Direction abhi MSS se badli hai to purani direction ki failure bhi
  // check karo — lekin sirf purane leg ke asal "3" par (prevP1 ke paar
  // wala extreme), retracement ke minor swing par nahi, warna har
  // higher-low/lower-high jhooti failure ban jayegi.
  if (lastMss && st.prevP1 && lastMss.dir === s) {
    const oldDir = s * -1;
    const prevMss = mssEvents.length > 1 ? mssEvents[mssEvents.length - 2] : null;
    const oldScan = scanFailureOfSwing(cs.slice(0, lastMss.idx + 1), oldDir, prevMss ? prevMss.idx : 0);
    if (oldScan.event && beyond(oldScan.event.level, st.prevP1.price, oldDir)) {
      const ev = oldScan.event;
      base.detected = true;
      base.state = "confirmed-mss";
      base.dir = oldDir;
      base.p3Price = ev.level;
      base.attemptIdx = ev.attemptIdx;
      base.attemptPrice = ev.attemptExtreme;
      base.attemptClose = ev.attemptClose;
      base.retracePrice = ev.retraceExtreme;
      base.reason = `Haan, failure of swing ho gayi thi aur us ke baad MSS bhi confirm ho gaya hai: purani ${oldDir === 1 ? "bullish" : "bearish"} direction me price dobara "3" ${f2(ev.level)} tak gayi (wick extreme ${f2(ev.attemptExtreme)}) lekin "3" ke paar body close (BoS) nahi bana (attempt candle ${f2(ev.attemptClose)} par andar band hui), price wapas murri (extreme ${f2(ev.retraceExtreme)}) aur phir MSS se bias ${sideTxt} ho gaya (live price ${f2(base.lastPrice)}). Lecture 24: momentum fade pehle nazar aaya, direction MSS par badli (Lecture 4/5) — ab purani direction ki continuation trade nahi, nayi structure ke model ka wait karo.`;
      return base;
    }
  }
  // Forming candle abhi "3" ke paar hai (live price paar) lekin band
  // nahi hui — ye attempt chal raha hai, failure/BoS dono confirm nahi.
  // Band candles par "dobara test nahi hua" kehna live price se takrata
  // tha (16 Dec H4 live: price 3636, "3" 3641 ke neeche thi).
  if (st.p3 && live != null && beyond(live, st.p3.price, s)) {
    base.state = "pending-attempt";
    base.attemptPrice = live;
    base.reason = `Abhi failure of swing CONFIRM nahi hui — attempt chal raha hai: forming candle live price ${f2(live)} ke saath "3" ${f2(st.p3.price)} ke paar hai lekin candle abhi band nahi hui. Candle "3" ke paar band ho jaye to ye BoS hoga, failure nahi (Lecture 4). Candle "3" ke andar band ho aur phir retracement criteria (Lecture 3) ke saath price wapas murre to failure of swing confirm hogi — momentum fade (Lecture 24). Band honay se pehle haan/na pakki nahi, is par trade mat lo. Bias abhi ${sideTxt} hai.`;
    return base;
  }
  if (!st.p3) {
    // "3" confirm hi nahi hua — failure of swing wali surat bani hi nahi.
    if (st.phase === "impulse2" && st.bosIdx != null) {
      const seg = cs.slice(st.bosIdx);
      const extreme = seg.length ? (s === 1 ? Math.max(...seg.map((c) => c.h)) : Math.min(...seg.map((c) => c.l))) : null;
      base.reason = `Abhi failure of swing NAHI hui: BoS ${f2(st.p1 && st.p1.price)} ke paar close se ho chuka hai aur impulse chal raha hai (abhi tak ka extreme ${f2(extreme)}), lekin "3" abhi confirm nahi hua — retracement aane par hi "3" mark hoga. Failure tab banti hai jab confirm shuda "3" dobara test ho, us ke paar body close (BoS) na bane aur price wapas murr jaye (Lecture 24).`;
    } else if (st.p1 && (st.phase === "awaitBos" || st.phase === "corr1")) {
      const seg = cs.slice(st.p1.idx + 1);
      const sweep = seg.some((c) => s === 1 ? c.h >= st.p1.price : c.l <= st.p1.price);
      base.reason = `Abhi failure of swing NAHI hui: structure ${sideTxt} hai, "1" ${f2(st.p1.price)} aur "2" ${f2(st.p2 && st.p2.price)} banay hain lekin BoS ka wait hai — "3" target abhi bana hi nahi.${sweep ? ` Price ne "1" ko wick se test/sweep kiya hai lekin "1" ke paar body close nahi hua, is liye BoS confirm nahi — wick sweep BoS nahi hota (Lecture 4).` : ""} BoS tab confirm hoga jab candle "1" ${f2(st.p1.price)} ke paar body close karegi; us ke baad impulse se "3" banega aur tab hi failure of swing ka sawal banta hai (Lecture 24).`;
    } else {
      const ev = st.lastEvent;
      base.reason = `Abhi failure of swing NAHI hui: is timeframe par confirm shuda "3" maujood nahi hai (phase ${st.phase}, bias ${sideTxt}${ev ? `, aakhri event ${ev.label || ev.kind} ${f2(ev.price)} par` : ""}). Pehle 1-2-3 structure aur "3" confirm ho, phir "3" ka dobara test BoS close ke baghair fail ho to failure of swing banti hai (Lecture 24).`;
    }
    return base;
  }
  const p3 = st.p3.price;
  // "3" confirm honay ka point: p3 ke baad pehli retracement (Lecture 3).
  // Us se pehle ki candles usi impulse ka hissa hain, dobara test nahi.
  let confirmIdx = st.p3.idx;
  for (let i = st.p3.idx + 1; i < n; i++) {
    if (retracementAt(cs, i, s)) { confirmIdx = i; break; }
  }
  let attemptIdx = null, attemptExtreme = null, closeBeyondIdx = null;
  for (let i = confirmIdx + 1; i < n; i++) {
    const c = cs[i];
    if (!c) continue;
    if (beyond(c.c, p3, s)) { closeBeyondIdx = i; break; }
    if (s === 1 ? c.h >= p3 : c.l <= p3) {
      if (attemptIdx == null) attemptIdx = i;
      attemptExtreme = attemptExtreme == null ? ext(c, s)
        : (s === 1 ? Math.max(attemptExtreme, ext(c, s)) : Math.min(attemptExtreme, ext(c, s)));
    }
  }
  if (closeBeyondIdx != null) {
    // Candle "3" ke paar band ho gayi — ye BoS hai, failure nahi. Tracker
    // aam tor par structure shift kar deta hai; yahan sirf forming candle
    // ya shift pending surat aati hai.
    base.state = "bos-pending";
    base.attemptIdx = closeBeyondIdx;
    base.attemptClose = cs[closeBeyondIdx].c;
    base.reason = `Failure of swing NAHI hui — ulta BoS ban raha hai: candle "3" ${f2(p3)} ke paar ${f2(cs[closeBeyondIdx].c)} par band hui hai. Band candle par ye BoS confirm hai aur trend ${sideTxt} continue karega (Lecture 4/24); forming candle ho to us ke band honay ka wait karo, pehle se failure mat samjho.`;
    return base;
  }
  if (attemptIdx == null) {
    base.state = "no-attempt";
    base.reason = `Abhi failure of swing NAHI hui: "3" ${f2(p3)} confirm ho chuka hai aur price us ke baad retracement me hai (live price ${f2(base.lastPrice)}), lekin price dobara "3" ${f2(p3)} tak gayi hi nahi — dobara test hi nahi hua. Failure tab confirm hogi jab price "3" ko test/sweep kare, us ke paar body close (BoS) na banaye aur wapas retracement me murr jaye (Lecture 24). Tab tak bias ${sideTxt} hai; direction sirf MSS (do closes "2" ${f2(base.p2Price)} ke paar ya five waves complete) par badlegi.`;
    return base;
  }
  // Attempt hua: wick "3" tak gaya, body close paar nahi hua. Ab dekho
  // price wapas murri hai ya nahi (retracement criteria, Lecture 3).
  let retraceIdx = null, retraceExtreme = null;
  for (let i = attemptIdx + 1; i < n; i++) {
    const c = cs[i];
    if (!c) continue;
    retraceExtreme = retraceExtreme == null ? oppExt(c, s)
      : (s === 1 ? Math.min(retraceExtreme, oppExt(c, s)) : Math.max(retraceExtreme, oppExt(c, s)));
    if (retracementAt(cs, i, s)) { retraceIdx = i; break; }
  }
  base.attemptIdx = attemptIdx;
  base.attemptPrice = attemptExtreme;
  base.attemptClose = cs[attemptIdx].c;
  base.retracePrice = retraceExtreme;
  if (retraceIdx != null) {
    base.detected = true;
    base.state = "confirmed";
    base.reason = `Haan, failure of swing ho gayi hai: price dobara "3" ${f2(p3)} tak gayi (wick extreme ${f2(attemptExtreme)}), lekin koi candle "3" ke paar body close nahi kar saki (attempt candle ${f2(cs[attemptIdx].c)} par andar band hui) aur us ke baad price retracement criteria ke saath wapas murr gayi hai (wapas ka extreme ${f2(retraceExtreme)}, live price ${f2(base.lastPrice)}). Lecture 24 ke mutabiq ye momentum fade ki nishani hai — impulse kamzor ho raha hai, zabardasti continuation trade nahi leni. Lekin yaad rakho: failure of swing akeli direction nahi badalti, bias abhi ${sideTxt} hai; side tab change hogi jab MSS confirm ho (do closes "2" ${f2(base.p2Price)} ke paar ya five waves complete, Lecture 4/5). BoS dobara tab banega jab candle "3" ${f2(p3)} ke paar body close kare.`;
    return base;
  }
  base.state = "pending-attempt";
  base.reason = `Abhi failure of swing CONFIRM nahi hui, lekin koshish fail hoti nazar aa rahi hai: price dobara "3" ${f2(p3)} tak gayi (wick extreme ${f2(attemptExtreme)}) lekin candle "3" ke paar body close nahi kar saki (${f2(cs[attemptIdx].c)} par andar band hui). Wapas murrne ka retracement criteria (Lecture 3) abhi confirm nahi hua, is liye pakki haan nahi kaha ja sakta. Agli band candle dekho: retracement confirm ho to failure of swing pakki (momentum fade, Lecture 24); candle "3" ke paar band ho jaye to ye BoS hoga, failure nahi.`;
  return base;
}
function analyze(cs, htfZones = [], opts = {}) {
  const n = cs.length;
  const last = cs[n - 1];
  let st = trackStructure(cs);
  let s = st.dir;
  // Internal directional structure (Lecture 5/24) — AUDIT FIX 15 Dec; 16 Dec: taaza BoS (aakhri candles) bhi foran shift hoga, purani bosIdx<=n-3 aur 40-candle shart hata di — H1 BoS 3652 ke baad MB/zones gayab thay.
  // External MSS ke baad price dealing range ke andar internal directional
  // 1(i)-2(i)-3(i) bana kar BoS kar deti hai, lekin external "1" ke paar
  // close na honay se engine awaitBos me atka rehta tha (H1 par setups
  // khaali, purane levels). Ab external BoS na hua ho to dealing range ke
  // andar main direction me internal directional track karke usi ko follow
  // karte hain (Lecture 24 rule 4), bias external direction hi rahega.
  if (st.bosIdx == null && st.p2 && (st.phase === "awaitBos" || st.phase === "corr1")) {
    const sub = trackStructure(cs, { seedDir: s, startIdx: st.p2.idx });
    if (sub.dir === s && sub.bosIdx != null && sub.p1 && sub.p2 && sub.bosIdx > st.p2.idx && st.p1 && sub.p1.price >= Math.min(st.p1.price, st.p2.price) && sub.p1.price <= Math.max(st.p1.price, st.p2.price)) {
      const extMss = st.externalMss;
      const extEvents = st.events;
      sub.externalMss = extMss;
      sub.events = [...extEvents, ...sub.events];
      sub.lastEvent = sub.events[sub.events.length - 1] || null;
      sub.bosCount = Math.max(2, sub.bosCount + 1);
      sub.bosSinceMss = Math.max(2, (sub.bosSinceMss || 0) + 1);
      if (sub.structureInfo) {
        sub.structureInfo.external = extMss ? { kind: extMss.kind, idx: extMss.idx, fromIdx: extMss.fromIdx, price: extMss.price, dir: extMss.dir, degree: "external", label: extMss.label + " (external)" } : sub.structureInfo.external;
        sub.structureInfo.internal = { active: true, dir: s, degree: "internal", label: "1(i)-2(i)-3(i)", p1: sub.p1, p2: sub.p2, p3: sub.p3 };
        sub.structureInfo.aligned = true;
        sub.structureInfo.followNote = `Follow internal directional 1(i)-2(i)-3(i) ko kar rahe hain entries ke liye (Lecture 24 rule 4). External MSS ke baad external BoS abhi nahi hua, lekin dealing range ke andar main direction me internal directional 1(i) ${sub.p1.price.toFixed(2)} / 2(i) ${sub.p2.price.toFixed(2)} ban kar BoS ho chuka hai — entries isi se lenge, bias external direction ke saath hai (Lecture 24 rule 3).`;
      }
      sub.dirReason = (s === 1 ? "Bullish (buyer)" : "Bearish (seller)") + `: external direction qaim hai aur dealing range ke andar internal directional 1(i)-2(i)-3(i) main direction me BoS kar chuka hai (Lecture 5/24). Opposite MSS (do candle close ya five waves complete) nahi hua, is liye bias nahi badla.`;
      st = sub;
    }
  }
  // Hidden five waves 5(e) complete = hidden hi MAIN structure (Umair
  // 16 Dec): peeche wala structure aur purana MB khatam, naya 1=3(c),
  // 2=4(d), BoS/MSS e-close par, zones naye par auto-shift.
  if (st.hiddenStructure && st.hiddenStructure.complete && st.hiddenStructure.points.length >= 5) {
    const hp = st.hiddenStructure.points;
    const eIdx = hp[4].idx;
    if (!st.events.some((e) => e.idx > eIdx && (e.kind === "BoS" || e.kind === "MSS" || e.kind === "MSS5"))) {
      st.prevP1 = st.p1; st.prevP2 = st.p2;
      st.dir = st.hiddenStructure.dir; s = st.dir;
      st.p1 = hp[2]; st.p2 = hp[3]; st.p3 = null;
      st.bosIdx = eIdx; st.bosCount++; st.bosSinceMss = 0;
      st.legStartIdx = hp[1].idx;
      st.phase = "impulse2"; st.mssZones = [];
      const ev = { kind: "MSS5", idx: eIdx, fromIdx: hp[2].idx, price: hp[2].price, dir: s, degree: "external", label: "MSS (5 waves)" };
      st.events.push(ev); st.externalMss = ev; st.lastEvent = ev;
      st.dirReason = (s === 1 ? "Bullish (buyer)" : "Bearish (seller)") + ": hidden structure ki five waves 1(a)-2(b)-3(c)-4(d)-5(e) complete ho gayin — hidden hi main structure ban gaya, peeche wala structure aur purana MB khatam, naya 1=3(c), 2=4(d) par shift (Lecture 5/6).";
      if (st.fiveWaves) { st.fiveWaves.complete = true; st.fiveWaves.points = hp.slice(0, 4); st.fiveWaves.e = hp[4]; st.fiveWaves.status = "Five Waves 1-2-3-4-5 (ABCDE) COMPLETE — hidden structure hi main structure hai, pichla applicable nahi (Lecture 5/6)"; }
      if (st.structureInfo) { st.structureInfo.internal = { active: false, dir: s, degree: "external", label: "1-2-3", p1: st.p1, p2: st.p2, p3: null }; st.structureInfo.followNote = "Hidden five waves complete — ab yahi main/external 1-2-3 follow hoga, purana structure/MB khatam (Lecture 5/6)."; }
    }
  }
  const pdArrays = findPDArrays(cs, Math.max(0, n - 400));
  pdArrays.forEach(normZone);
  annotateValidInvalid(cs, pdArrays); // Lecture 29 valid/invalid zones
  (st.mssZones || []).forEach(normZone);
  const mb = normZone(mbZone(cs, st));
  const z2 = normZone(zoneAt2(cs, st));
  if (mb && st.bosIdx != null) {
    const t = testCandle(cs, mb, st.bosIdx + 1, s);
    mb.mitigated = t != null;
  }
  if (z2 && st.bosIdx != null) {
    const t = testCandle(cs, z2, st.bosIdx + 1, s);
    z2.mitigated = t != null;
  }
  let fibRetr = null;
  let fibTargets = null;
  let overextended = false;
  if (st.p2 && st.p3) {
    const range = st.p3.price - st.p2.price;
    const at = (r) => st.p3.price - range * r;
    fibRetr = { p23: at(0.23), p38: at(0.38), p50: at(0.5), p618: at(0.618) };
    if (mb && z2) {
      const structEdge = s === 1 ? Math.max(mb.top, z2.top) : Math.min(mb.bottom, z2.bottom);
      overextended = s === 1 ? fibRetr.p38 > structEdge && fibRetr.p23 > structEdge : fibRetr.p38 < structEdge && fibRetr.p23 < structEdge;
    }
    const justFormed = s === 1 ? Math.min(...cs.slice(st.p3.idx).map((c) => c.l)) : Math.max(...cs.slice(st.p3.idx).map((c) => c.h));
    const leg = st.p3.price - justFormed;
    if (s * leg > 0) {
      fibTargets = {
        low: justFormed + leg * 1.41,
        high: justFormed + leg * 1.61,
        ext200: justFormed + leg * 2
      };
    }
  }
  const conditions = [];
  let conditionAt2 = false;
  let conditionAtMb = false;
  const legFrom = st.p1?.idx ?? 0;
  const pdAt2 = z2 ? pdArrays.filter((z) => z.dir === s && (z.formedIdx ?? z.fromIdx) >= legFrom && overlaps(z.top, z.bottom, z2.top, z2.bottom)) : [];
  const pdAtMb = mb ? pdArrays.filter((z) => z.dir === s && (z.formedIdx ?? z.fromIdx) >= legFrom && overlaps(z.top, z.bottom, mb.top, mb.bottom)) : [];
  const mitigatedBeforeBos = (zones) => st.bosIdx != null && zones.some((z) => {
    let left = false;
    for (let i = (z.formedIdx ?? z.fromIdx) + 1;i < st.bosIdx; i++) {
      const c = cs[i];
      if (!c)
        continue;
      if (!left) {
        if (s === 1 && c.c > z.top)
          left = true;
        if (s === -1 && c.c < z.bottom)
          left = true;
        continue;
      }
      if (s === 1 ? c.l <= z.top : c.h >= z.bottom)
        return true;
    }
    return false;
  });
  conditions.push({
    label: "Condition 1: PD Array already Mitigated",
    pass: !(mitigatedBeforeBos(pdAt2) || mitigatedBeforeBos(pdAtMb)),
    detail: "Lecture 16: BoS se pehle PD array test ho jaye to Model 1-5 direct nahi lagenge"
  });
  const biStructural = !!(st.p2 && (st.prevP1 && Math.abs(st.p2.price - st.prevP1.price) <= Math.abs(st.p2.price) * 0.0015 || st.prevP2 && Math.abs(st.p2.price - st.prevP2.price) <= Math.abs(st.p2.price) * 0.0015));
  conditions.push({
    label: "Condition 2: Bi-Structural Levels",
    pass: !biStructural,
    detail: "Lecture 16: naya 2 purane 1/2 se overlap kare to Model 1/4 invalid (sirf level 2 par)"
  });
  conditions.push({
    label: "Condition 3: No PD Array",
    pass: pdAt2.length > 0 || pdAtMb.length > 0,
    detail: "Lecture 16: level par FVG/OB/SnD koi PD array na ho to direct trade nahi"
  });
  let target3Reached = false;
  if (st.p3 && st.bosIdx != null) {
    const lvl = s === 1 ? z2?.top ?? mb?.top ?? -1 / 0 : z2?.bottom ?? mb?.bottom ?? 1 / 0;
    for (let i = st.p3.idx + 1;i < n; i++) {
      const c = cs[i];
      if (!c)
        continue;
      if (beyond(ext(c, s), st.p3.price, s)) {
        target3Reached = true;
        break;
      }
      if (s === 1 ? c.l <= lvl : c.h >= lvl)
        break;
    }
  }
  conditions.push({
    label: "Condition 4: Target of 3 Reached",
    pass: !target3Reached,
    detail: "Lecture 16: market 3 ka target laga chuki ho aur wapas aaye to Model 1-5 nahi lagenge"
  });
  const unmitigatedInPath = pdArrays.filter((z) => z.dir === s * -1 && !z.mitigated && last && (s === 1 ? z.bottom > last.c && (!st.p3 || z.bottom < st.p3.price) : z.top < last.c && (!st.p3 || z.top > st.p3.price)));
  conditions.push({
    label: "Condition 5: Retrace from Unmitigated OB/SnD",
    pass: unmitigatedInPath.length === 0,
    detail: unmitigatedInPath.length ? `Raste me unmitigated ${unmitigatedInPath[0].label} hai — wahan breakeven lazmi (Lecture 16/25)` : "Lecture 16: raste me unmitigated OB/SnD se retrace + breakeven hit ho to dobara direct entry nahi"
  });
  const anyCondition = conditions.slice(0, 4).some((c) => c.pass === false);
  // Lecture 29: area of 2 par sirf invalid zone(s) hon (entry-invalid) to
  // direct trade nahi — inducement/turtle soup chahiye, warna MSS wait.
  const pdAt2Valid = pdAt2.filter((z) => z.entryValid !== false);
  const invalidZoneAt2 = pdAt2.length > 0 && pdAt2Valid.length === 0;
  conditionAt2 = mitigatedBeforeBos(pdAt2) || biStructural || pdAt2.length === 0 || target3Reached || invalidZoneAt2;
  conditionAtMb = mitigatedBeforeBos(pdAtMb) || pdAtMb.length === 0 || target3Reached;
  const reasonsAt2 = [
    mitigatedBeforeBos(pdAt2) ? "Condition 1: area of 2 ka PD array BoS se pehle hi mitigate/test ho chuka hai" : null,
    biStructural ? "Condition 2: bi-structural level hai — naya 2 purane 1/2 se overlap karta hai" : null,
    pdAt2.length === 0 ? "Condition 3: area of 2 par koi PD array (FVG/OB/SnD) nahi hai" : null,
    target3Reached ? 'Condition 4: market pehle hi "3" ka target laga chuki hai aur wapas level par aayi hai' : null,
    invalidZoneAt2 ? "Lecture 29: area of 2 par invalid zone hai (entry ke liye valid nahi, breakeven ke liye valid hai) — direct trade nahi, inducement ya turtle soup chahiye, warna MSS wait karo" : null
  ].filter(Boolean);
  const reasonsAtMb = [
    mitigatedBeforeBos(pdAtMb) ? "Condition 1: Mitigation Block ka PD array BoS se pehle hi mitigate/test ho chuka hai" : null,
    pdAtMb.length === 0 ? "Condition 3: Mitigation Block par koi PD array (FVG/OB/SnD) nahi hai" : null,
    target3Reached ? 'Condition 4: market pehle hi "3" ka target laga chuki hai aur wapas level par aayi hai' : null
  ].filter(Boolean);
  const inducements = [];
  let idmA = null;
  let idmB = null;
  const idmACandidates = [];
  let idmBCandidates = [];
  if (mb && st.bosIdx != null) {
    for (let i = Math.max(0, st.legStartIdx);i < n; i++) {
      const c = cs[i];
      if (!c)
        continue;
      const isTrendCandle = s === 1 ? bull(c) : bear(c);
      const fullyBeyond = s === 1 ? c.c < mb.bottom && c.h < mb.bottom : c.c > mb.top && c.l > mb.top;
      if (isTrendCandle && fullyBeyond && i > (st.p1?.idx ?? 0)) {
        const mbTestBefore = st.bosIdx != null ? testCandle(cs, mb, st.bosIdx + 1, s) : null;
        if (mbTestBefore != null && mbTestBefore < i)
          continue;
        const sweepLevel = s === 1 ? Math.min(...cs.slice(st.p1?.idx ?? 0, i).map((x) => x.l)) : Math.max(...cs.slice(st.p1?.idx ?? 0, i).map((x) => x.h));
        idmACandidates.push(normZone({
          kind: "IDM",
          label: "Inducement A (IDM A)",
          top: Math.max(c.h, sweepLevel),
          bottom: Math.min(c.l, sweepLevel),
          fromIdx: i,
          dir: s,
          mitigated: false,
          detail: "Lecture 17: MB ke paar trend candle, MB se overlap nahi — is ke low/high ka sweep chahiye. Lecture 26/28: pehli inducement ka sweep lazmi, us se pehle nayi inducement count nahi hogi (7A/8A)"
        }));
      }
    }
    // Pehli IDM A hi counted hai — nayi tab count hogi jab pehli sweep ho jaye (Lecture 26)
    idmA = idmACandidates[0] || null;
    // Lecture 26: FVG ko IDM ke liye nahi le sakte — 7B candidates me FVG shamil nahi
    // (sirf SnD/OB/two-candle). 8B ka FVG exception alag hai, neeche document hai.
    idmBCandidates = pdArrays.filter((z) => (z.kind === "OB" || z.kind === "SUPPLY" || z.kind === "DEMAND") && z.dir === s && st.bosIdx != null && z.fromIdx < st.bosIdx && !overlaps(z.top, z.bottom, mb.top, mb.bottom) && (s === 1 ? z.top < mb.bottom : z.bottom > mb.top) && (!z2 || !overlaps(z.top, z.bottom, z2.top, z2.bottom)));
    if (idmBCandidates.length) {
      const z = idmBCandidates[idmBCandidates.length - 1];
      idmB = { ...z, kind: "IDM", label: `Inducement B (${z.label})`, fvgAllowed: false, detail: "Lecture 17: BoS se pehle bani support/resistance, MB se overlap/touch nahi, independent hai. Lecture 26: FVG IDM nahi hai — 7B me FVG count nahi hoga" };
    }
  }
  const allIdmCandidates = [...idmACandidates, ...idmBCandidates.map((z) => ({ ...z, label: `Inducement B (${z.label})` }))];
  normZone(idmA); normZone(idmB);
  if (idmA)
    inducements.push(idmA);
  if (idmB)
    inducements.push(idmB);
  const setups = [];
  const entryNow = last ? last.c : null;
  // Agli candle khul chuki ho (forming candle) to us ki OPENING hi entry hai —
  // analysis band candles par hai lekin entry candle ka open maloom hai.
  // Pehle ye open engine ko milta hi nahi tha, is liye test candle band honay
  // ke baad bhi poori ek candle setup FORMING atka rehta tha (16 Dec M15 bug:
  // MB test + agli candle open ho chuki thi, ACTIVE show nahi hua).
  const nextCandle = opts.nextCandle && isFinite(opts.nextCandle.o) ? opts.nextCandle : null;
  const entryAfter = (idx) => cs[idx + 1] ? cs[idx + 1].o : (idx === n - 1 && nextCandle ? nextCandle.o : entryNow);
  const slFor = (entry, zone, dir = s) => {
    const buffer = Math.abs(entry) * 0.0002;
    const zoneFar = zone ? dir === 1 ? zone.bottom : zone.top : entry;
    const beyondArrays = pdArrays.filter((z) => z.dir === dir && (dir === 1 ? z.bottom < zoneFar && z.bottom < entry : z.top > zoneFar && z.top > entry)).sort((a, b) => dir === 1 ? b.bottom - a.bottom : a.top - b.top);
    const nearest = beyondArrays[0];
    if (nearest) {
      const sl = dir === 1 ? nearest.bottom - buffer : nearest.top + buffer;
      return {
        sl,
        note: `Lecture 25: entry level ke paar nearest PD array (${nearest.label} ${nearest.bottom.toFixed(2)}–${nearest.top.toFixed(2)}) ke ${dir === 1 ? "neeche" : "upar"} SL`
      };
    }
    return { sl: null, note: "Lecture 25/27: entry level ke paar PD array present nahi ya bohat door hai — pehle one degree lower timeframe par SL dekho (H1→M30→M15), wahan bhi PD array na mile to ek step mazeed down ja sakte ho (Lecture 27); zone ke paar overlap karti demand/supply SL point ban sakti hai. Is timeframe par ghalat SL nahi banana" };
  };
  // Background ACTIVE confirmation spec (14 Dec 2026 confusion fix):
  // Background service apna alag simple zone-touch rule NAHI chalaye gi —
  // engine yahan exact spec deta hai ke test kab count hoga. testCandle
  // wala rule: pehle price zone se nikal kar trend direction me close de
  // (leave), phir BAAD wali candle zone test kare — leave wali candle ka
  // apna touch test NAHI hai. Spec ke fromTs ke baad ki band candles par
  // hi background yehi logic chalaye ga, taake jo ACTIVE notify ho wohi
  // Trades me dikhe. Test pehle hi ho chuka ho to spec null hai.
  const confirmSpecFor = (fromIdx, requireLeave, zone, dir) => {
    if (!zone || fromIdx == null) return null;
    const zb = Math.min(zone.bottom, zone.top), zt = Math.max(zone.bottom, zone.top);
    let left = !requireLeave;
    for (let i = Math.max(0, fromIdx); i < n; i++) {
      const c = cs[i];
      if (!c) continue;
      if (!left) {
        if (dir === 1 ? c.c > zt : c.c < zb) left = true;
        continue;
      }
      if (dir === 1 ? c.l <= zt : c.h >= zb) return null; // test ho chuka
    }
    return { requireLeave: !!requireLeave, leftAlready: left, fromTs: last ? last.t : null, zoneBottom: zb, zoneTop: zt, dir };
  };
  const finish = (partial) => {
    normZone(partial.zone);
    const dir = partial.dir;
    let { entry, sl, tp1, fibLow, fibHigh, fib200, status, completion, slNote } = partial;
    const refForTargets = entry ?? (last ? last.c : null);
    const inDir = (x) => x != null && refForTargets != null && dir * (x - refForTargets) > 0;
    if (entry != null && sl != null && dir * (entry - sl) <= 0) {
      sl = null;
      slNote = "SL entry ki ghalat side par ban raha tha, is liye hata diya — entry level ke paar PD array nahi mila, one degree lower timeframe par dekho, wahan bhi na mile to ek step mazeed down (Lecture 25/27)";
    }
    if (!inDir(tp1))
      tp1 = null;
    if (!inDir(fibLow))
      fibLow = null;
    if (!inDir(fibHigh))
      fibHigh = null;
    if (!inDir(fib200))
      fib200 = null;
    // Planned TP estimate (14 Dec 2026 user bug): BoS ke baad impulse chal
    // raha ho aur "3" abhi confirm na hua ho to TP dash dikhana ghalat hai.
    // Sir Lecture 9: "3" na bana ho tab bhi trade ban sakti hai, target
    // doosre tareeqe se. Estimate = maujooda impulse extreme (banta hua "3"
    // area) + usi leg ki fib 141-161/200 extension (Lecture 19), wazeh
    // ESTIMATE label ke saath. Asal "3" confirm hotay hi asal TP lagega.
    let tpEstimate = false, tpNote = null, estTp1 = null, estFibLow = null, estFibHigh = null, estFib200 = null;
    if (tp1 == null && dir === s && !/Advance/.test(partial.model || "")) {
      const anchorIdx = st.p2?.idx ?? st.bosIdx ?? st.lastEvent?.idx ?? Math.max(0, n - 60);
      const seg = cs.slice(Math.max(0, anchorIdx));
      if (seg.length) {
        const extreme = dir === 1 ? Math.max(...seg.map((c) => c.h)) : Math.min(...seg.map((c) => c.l));
        const anchorPrice = st.p2 ? st.p2.price : (dir === 1 ? Math.min(...seg.map((c) => c.l)) : Math.max(...seg.map((c) => c.h)));
        const leg = Math.abs(extreme - anchorPrice);
        if (leg > 0) {
          estTp1 = extreme;
          estFibLow = extreme + dir * leg * 0.41;
          estFibHigh = extreme + dir * leg * 0.61;
          estFib200 = extreme + dir * leg * 1.0;
          tpEstimate = true;
          tpNote = `TP ESTIMATE hai: "3" abhi confirm nahi hua (impulse chal raha hai), is liye planned TP1 maujooda impulse extreme ${extreme.toFixed(2)} (banta hua "3" area) aur fib 141-161 usi leg ki extension hai (Lecture 9/19). Retracement par "3" confirm hotay hi asal TP update ho jayega — estimate par final RR/entry ka faisla nahi karna.`;
        }
      }
    }
    // ACTIVE entry confirm ho chuki ho aur "3" na bana ho to estimate TP
    // istemal hoga (dash/BLOCKED nahi), label estimate rahega.
    if (status === "ACTIVE" && tp1 == null && estTp1 != null && entry != null && dir * (estTp1 - entry) > 0) {
      tp1 = estTp1; fibLow = fibLow ?? estFibLow; fibHigh = fibHigh ?? estFibHigh; fib200 = fib200 ?? estFib200;
    }
    // AUDIT FIX: entry agli candle ki OPENING par hai — agli candle abhi
    // bani hi nahi (test aakhri candle par hua) to ACTIVE nahi, FORMING
    // rahega; agli candle khulte hi asal opening price se ACTIVE hoga.
    if (status === "ACTIVE" && partial.entryIdx != null && partial.entryIdx >= n && !nextCandle) {
      status = "FORMING";
      completion = (completion || "") + " Agli candle khulte hi us ki opening par entry confirm hogi — us se pehle ACTIVE nahi.";
    }
    // AUDIT FIX: Daily/Weekly par direct entry nahi (Lecture 11/14) —
    // H1 MSS + H1 model hi execution hai. D1/W1 setup FORMING guidance hai.
    if (status === "ACTIVE" && (opts.tf === "D1" || opts.tf === "W1" || opts.tf === "Daily" || opts.tf === "Weekly")) {
      status = "FORMING";
      completion = (completion || "") + " Daily/Weekly level par direct entry nahi leni — H1 par MSS ka wait karo, phir H1 model hi trade hai (Lecture 11/14).";
    }
    let htfBlock = null;
    let caution = null;
    let htfNote = null;
    let htfCap = null;
    let htfTf = null;
    const refPrice = entry ?? (last ? last.c : null);
    if (refPrice != null && (status === "ACTIVE" || status === "FORMING")) {
      const reach = fibLow ?? tp1 ?? refPrice;
      const rank = (tf) => tf === "Weekly" ? 0 : tf === "Daily" ? 1 : 2;
      const ordered = [...htfZones].filter((h) => !h.zone.mitigated && h.zone.dir === dir * -1).sort((a, b) => rank(a.tf) - rank(b.tf));
      for (const h of ordered) {
        const z = h.zone;
        const inside = refPrice >= z.bottom && refPrice <= z.top;
        const inPath = dir === 1 ? z.bottom > refPrice && z.bottom <= Math.max(reach, tp1 ?? reach) : z.top < refPrice && z.top >= Math.min(reach, tp1 ?? reach);
        if (!inside && !inPath)
          continue;
        const levelName = dir === 1 ? "supply" : "demand";
        const oppSide = dir === 1 ? "sell" : "buy";
        if (inside) {
          // Status asal hi rahega (ACTIVE/FORMING) — HTF zone ke andar honay par
          // setup BLOCKED/invalid nahi likhte, alag laal CAUTION aayegi.
          caution = `CAUTION: Price ${h.tf} ki unmitigated ${levelName} (${z.label} ${z.bottom.toFixed(2)}–${z.top.toFixed(2)}) par pari hai — ye ${oppSide} area hai, is timeframe par ${dir === 1 ? "buy" : "sell"} lena khatra hai, bara timeframe pehle hai (Lecture 13). Plan sir ke hisab se: (1) ${h.tf} ki direction (${oppSide}) me MSS ka wait karo — do candles ${oppSide === "buy" ? "2 ke upar" : "2 ke neeche"} close ya five waves (Lecture 4/5), phir chhote timeframe par directional structure ${oppSide} direction me bane to wahan se ${oppSide} SBT model lenge (Lecture 14/15/24); ya (2) ${h.tf} ka level fail honay do — candle body close ${levelName} ke paar ho jaye to level khatam, phir ${h.tf} structure ki nayi direction me naya 1-2-3 banne par usi direction ka setup dekhenge, level fail hotay hi ulta trade nahi leni (Lecture 13/15). Tab tak ye setup sirf caution ke saath hai — lena hai to risk aadha rakho aur jaldi breakeven karo, behtar hai wait karo (Lecture 15/24).`;
          break;
        }
        const cap = dir === 1 ? z.bottom : z.top;
        htfCap = cap;
        htfTf = h.tf;
        if (tp1 == null || dir * (cap - tp1) < 0)
          tp1 = cap;
        if (fibLow != null && dir * (fibLow - cap) > 0)
          fibLow = null;
        if (fibHigh != null && dir * (fibHigh - cap) > 0)
          fibHigh = null;
        if (fib200 != null && dir * (fib200 - cap) > 0)
          fib200 = null;
        htfNote = `Aage ${h.tf} ki unmitigated ${levelName} hai (${z.label} ${z.bottom.toFixed(2)}–${z.top.toFixed(2)}) — TP wahan tak rakho (${cap.toFixed(2)}). Price wahan aaye to SL foran breakeven kar do kyunke ${h.tf} ki ${levelName} aa gayi hai (Lecture 16 Condition 5). Phir wait karo: ya ${h.tf} ka level break/fail ho jaye (candle close ${levelName} ke paar) to continuation aur fib target dekhenge, ya rejection ke baad chhote timeframe par ${oppSide} direction me directional structure ban jaye to wahan se ${oppSide} model lenge (Lecture 13-15, 24).`;
        break;
      }
    }
    const risk = entry != null && sl != null ? dir * (entry - sl) : null;
    const reward = entry != null && tp1 != null ? dir * (tp1 - entry) : null;
    const rewardFib = entry != null && fibLow != null ? dir * (fibLow - entry) : null;
    const rr1 = risk != null && risk > 0 && reward != null && reward > 0 ? reward / risk : null;
    const rrFib = risk != null && risk > 0 && rewardFib != null && rewardFib > 0 ? rewardFib / risk : null;
    let rrVerdict = "Setup ACTIVE honay par RR check hoga — kam az kam 1:2 lazmi (Lecture 8/25)";
    if (rr1 != null) {
      if (rr1 >= 2)
        rrVerdict = `RR 1:${rr1.toFixed(2)} ${htfNote ? "HTF level tak capped TP" : "target 3"} tak — 1:2 rule PASS`;
      else if (rrFib != null && rrFib >= 2)
        rrVerdict = `Target 3 tak RR 1:${rr1.toFixed(2)} (1:2 se kam), fib 141% tak 1:${rrFib.toFixed(2)} hai lekin partial plan ke baghair ye trade nahi leni — REJECT (Lecture 8/25)`;
      else
        rrVerdict = `RR 1:${rr1.toFixed(2)} — 1:2 se kam, setup REJECT (Lecture 8/25, non-negotiable)`;
    }
    if (status === "ACTIVE") {
      if (entry == null || sl == null) {
        status = "BLOCKED";
        completion = `Setup bana hai lekin SL nahi ban raha: ${slNote} Is timeframe par trade nahi leni.`;
      } else if (tp1 == null) {
        status = "BLOCKED";
        completion = 'Target "3" entry ki direction me nahi raha (price target ke paar nikal gayi ya "3" confirm nahi) — ye trade nahi leni, naye structure ka wait karo.';
      } else if (rr1 == null || rr1 < 2) {
        status = "BLOCKED";
        completion = `RR 1:${rr1?.toFixed(2) ?? "—"} hai, 1:2 se kam — setup REJECT, trade nahi leni (Lecture 8/25, non-negotiable).${htfNote ? ` ${htfNote}` : ""}`;
      }
    }
    // Lifecycle: ACTIVE trade entry ke baad TP/SL/BE/zone-close hit ho chuki
    // ho to CLOSED (TRADE KHATAM), warna chalti hui ACTIVE hi rahegi.
    let outcome = null, exitIdx = null, exitPrice = null;
    if (status === "ACTIVE" && entry != null && partial.entryIdx != null) {
      const oc = tradeOutcome(partial.entryIdx >= n && nextCandle ? [...cs, nextCandle] : cs, dir, entry, sl, tp1, fibLow, partial.zone, partial.entryIdx);
      if (oc) {
        status = "CLOSED";
        outcome = oc.outcome; exitIdx = oc.exitIdx; exitPrice = oc.exitPrice;
        completion = `TRADE KHATAM — ${outcome}. Entry ${entry.toFixed(2)} SL ${sl != null ? sl.toFixed(2) : "—"} TP ${tp1 != null ? tp1.toFixed(2) : "—"}. Ye setup ab FORMING/ACTIVE nahi hai, History me record ho gaya — ab agli trade/setup ka wait karo.`;
      } else if (partial.entryIdx < n - 2) {
        completion += " Trade abhi chal rahi hai — entry pehle confirm ho chuki thi, TP/SL abhi hit nahi hua, is liye ACTIVE dikh rahi hai.";
      }
    }
    // FORMING expiry: price TP1 (target 3) ke paar nikal chuki ho aur zone
    // test abhi baqi ho to ye setup valid nahi raha — FORMING se hatao.
    // (Advance New Method is se alag hai: wo TP hit ke BAAD return setup hai.)
    if (status === "FORMING" && !/Advance/.test(partial.model || "") && tp1 != null && last && dir * (last.c - tp1) >= 0) {
      status = "CLOSED";
      outcome = "TP1 (3) hit — setup expire, FORMING se hata diya";
      exitPrice = tp1;
      completion = `TRADE KHATAM / SETUP EXPIRE — market pehle hi "3" ka target (${tp1.toFixed(2)}) laga chuki hai aur zone test baqi tha, is liye ye setup ab valid nahi raha aur FORMING se hata diya gaya hai. Ab sirf return par Advance New Method (Lecture 28) ya inducement/sweep wala naya proper model bane to wahi lage ga, warna naye structure ka wait karo.`;
    }
    // FORMING expiry (estimate): zone test baqi ho aur price fib 141
    // estimate ke paar nikal jaye to impulse baghair retracement ke target
    // area paar kar chuki hai — setup expire, FORMING se hatao.
    if (status === "FORMING" && tpEstimate && estFibLow != null && last && dir * (last.c - estFibLow) >= 0) {
      status = "CLOSED";
      outcome = "Target area paar — setup expire, FORMING se hata diya";
      exitPrice = estFibLow;
      completion = `TRADE KHATAM / SETUP EXPIRE — market zone test kiye baghair fib 141 target estimate (${estFibLow.toFixed(2)}) ke paar nikal gayi hai, ye setup ab valid nahi raha aur FORMING se hata diya gaya hai. Ab naye structure/BoS ka wait karo, ya return par Advance New Method (Lecture 28) bane to wahi lage ga.`;
    }
    // FORMING par planned levels (tayyari ke liye) — asal entry testing candle ke
    // baad next candle opening par hogi, planned entry zone ke qareebi kinare se andaza hai
    let planned = null;
    if (status === "FORMING" && partial.zone) {
      const z = normZone({ ...partial.zone });
      const pEntry = dir === 1 ? z.top : z.bottom;
      const pSlInfo = slFor(pEntry, z, dir);
      let pSl = pSlInfo.sl;
      if (pSl != null && dir * (pEntry - pSl) <= 0) pSl = null;
      const pTp1Raw = tp1 ?? estTp1;
      const pTp1 = pTp1Raw != null && dir * (pTp1Raw - pEntry) > 0 ? pTp1Raw : null;
      const pRisk = pSl != null ? dir * (pEntry - pSl) : null;
      const pReward = pTp1 != null ? dir * (pTp1 - pEntry) : null;
      planned = {
        entry: pEntry,
        sl: pSl,
        slNote: pSlInfo.note,
        tp1: pTp1,
        fibLow: (fibLow ?? estFibLow) != null && dir * ((fibLow ?? estFibLow) - pEntry) > 0 ? (fibLow ?? estFibLow) : null,
        fibHigh: (fibHigh ?? estFibHigh) != null && dir * ((fibHigh ?? estFibHigh) - pEntry) > 0 ? (fibHigh ?? estFibHigh) : null,
        fib200: (fib200 ?? estFib200) != null && dir * ((fib200 ?? estFib200) - pEntry) > 0 ? (fib200 ?? estFib200) : null,
        tpEstimate: tp1 == null && tpEstimate,
        tpNote: tp1 == null ? tpNote : null,
        rr1: pRisk != null && pRisk > 0 && pReward != null && pReward > 0 ? pReward / pRisk : null
      };
    }
    if (status === "FORMING" && tp1 == null && tpNote) {
      completion += " " + tpNote;
    }
    if (status === "FORMING" && planned && planned.tp1 == null && (tp1 != null || estTp1 != null)) {
      status = "INVALID";
      planned = null;
      completion = 'Target "3" planned entry ki direction me nahi raha (zone target ke paar hai ya TP hit ho chuka hai) — ye setup valid nahi, FORMING se hata diya gaya hai, naye structure ka wait karo.';
    }
    if (status !== "ACTIVE" && status !== "CLOSED") {
      entry = null;
      sl = null;
    }
    // Lecture 26 breakeven clarifications + Lecture 25/16 general rule
    const oppZoneName = dir === 1 ? "supply" : "demand";
    const breakevenNote = `Breakeven (Lecture 16/25/26): pehla target "3" hit ho to breakeven; raste me unmitigated ${oppZoneName} candle/PD array tap hotay hi usi candle par breakeven karna hai, wait nahi karna; inducement candle khud ${oppZoneName} candle bhi consider hoti hai — wahan breakeven lazmi hai, phir sweep ke baad dobara entry proper model se hi leni hai.`;
    return {
      ...partial,
      structureNote: partial.structureNote || (st.structureInfo ? st.structureInfo.followNote : null),
      breakevenNote,
      riskNote: partial.riskNote || null,
      entry,
      sl,
      slNote,
      tp1,
      fibLow,
      fibHigh,
      fib200,
      rr1: status === "ACTIVE" || status === "CLOSED" ? rr1 : null,
      rrFib: status === "ACTIVE" || status === "CLOSED" ? rrFib : null,
      outcome,
      confirmReady: status === "FORMING" && !!partial.confirmReady && !!partial.confirmSpec,
      confirmSpec: status === "FORMING" && partial.confirmReady ? (partial.confirmSpec || null) : null,
      exitIdx,
      exitPrice,
      exitTime: exitIdx != null && cs[exitIdx] ? cs[exitIdx].t : null,
      rrVerdict,
      tpEstimate: tp1 != null && tpEstimate && partial.tp1 == null,
      tpNote,
      htfBlock,
      caution,
      htfNote,
      htfCap,
      htfTf,
      status,
      completion,
      planned
    };
  };
  const baseTargets = {
    tp1: st.p3 ? st.p3.price : null,
    fibLow: fibTargets?.low ?? null,
    fibHigh: fibTargets?.high ?? null,
    fib200: fibTargets?.ext200 ?? null
  };
  const levelSetup = (model, lecture, zone, extraChecks, reason, formingCompletion) => {
    if (!zone || st.bosIdx == null)
      return null;
    const tIdx = testCandle(cs, zone, st.bosIdx + 1, s);
    const checks = [
      { label: "BoS mojood hai", pass: true, detail: `Lecture ${lecture}: pehla rule — There must be a BoS` },
      ...extraChecks
    ];
    let status = "FORMING";
    let completion = formingCompletion;
    let entry = null;
    let entryIdx = null;
    if (tIdx != null) {
      const tc = cs[tIdx];
      if (closeBeyondZone(tc, zone, s)) {
        // AUDIT FIX: area-of-2 direct models (1/4) par break-in entry nahi —
        // testing candle paar body close kare to trade nahi (Lecture 8/11).
        // MB par Lecture 18: MB fail ke baad candle dobara zone ke andar
        // close kar de to level dobara valid hai — sirf MB models (2/3/5)
        // par ek break-in close chalega, do paar close = MSS/invalid.
        let breakIn = null;
        if (zone.kind === "MB") {
          for (let i = tIdx + 1;i < n; i++) {
            if (cs[i] && !closeBeyondZone(cs[i], zone, s)) { breakIn = i; break; }
            if (i - tIdx >= 2 && cs[i] && closeBeyondZone(cs[i], zone, s)) break;
          }
        }
        if (breakIn != null) {
          status = "ACTIVE";
          entry = entryAfter(breakIn);
          entryIdx = breakIn + 1;
          completion = "MB fail ke baad candle dobara zone ke andar close hui — level dobara valid (Lecture 18), agli candle opening par entry";
          checks.push({ label: "MB reclaim close (Lecture 18)", pass: true, detail: "Zone ke paar close ke baad wapas andar close — MSS nahi hua" });
        } else {
          status = "INVALID";
          completion = "Testing candle zone ke paar body close kar gayi — direct trade nahi leni. Ab inducement/sweep wala proper model (7/8/9/10) ya MSS ka wait karo (Lecture 16/17)";
          checks.push({ label: "Testing candle zone ke paar close na kare", pass: false, detail: "Body close zone ke paar — direct model invalid" });
        }
      } else {
        status = "ACTIVE";
        entry = entryAfter(tIdx);
        entryIdx = tIdx + 1;
        completion = "Testing candle zone test kar chuki, paar body close nahi hui — agli candle ki opening par entry, pending order nahi";
        checks.push({ label: "Testing candle zone ke paar close na kare", pass: true, detail: "Wick paar ja sakti hai, body close nahi hua" });
      }
    }
    const slInfo = entry != null ? slFor(entry, zone) : { sl: null, note: "Entry confirm honay par SL nearest PD array ke paar (Lecture 25)" };
    return finish({
      model,
      lecture,
      dir: s,
      status,
      reason,
      completion,
      checks,
      entry,
      sl: slInfo.sl,
      slNote: slInfo.note,
      ...baseTargets,
      zone,
      testIdx: tIdx,
      entryIdx,
      confirmReady: true,
      confirmSpec: confirmSpecFor(st.bosIdx + 1, true, zone, s)
    });
  };
  if (st.bosIdx != null && (mb || z2)) {
    const condNoteFor = (levelCond, reasons = []) => ({
      label: "Lecture 16 conditions (is level ke liye)",
      pass: !levelCond,
      detail: levelCond ? `Setup ACTIVE is liye nahi: ${reasons.join("; ")} (Lecture 16). Zone test ho bhi jaye to direct entry nahi leni — inducement ya liquidity sweep wala proper model bane to wahi lage ga (Lecture 17)` : "Is level ki conditions clear — direct model lag sakta hai"
    });
    const condNote = condNoteFor(anyCondition);
    const direct = (stt, levelCond, reasons = []) => {
      if (!stt)
        return null;
      if (levelCond && (stt.status === "ACTIVE" || stt.status === "FORMING")) {
        return { ...stt, status: "BLOCKED", entry: null, sl: null, rr1: null, rrFib: null, planned: null, whyNotActive: reasons.join("; "), completion: `Setup ACTIVE is liye nahi hua: ${reasons.join("; ")} (Lecture 16). Sirf zone test + paar close na hona kaafi nahi jab condition lagi ho — is level par direct entry nahi leni. Inducement sweep (Model 7/8) ya turtle soup (Model 9/10) ka proper model bane to wahi lage ga (Lecture 17), usi ka wait karo.` };
      }
      return stt;
    };
    const m1 = direct(levelSetup("SBT Model 1", "8", z2, [condNoteFor(conditionAt2, reasonsAt2)], "BoS ke baad market area of 2 ko test kare to wahan se trend direction me trade", "Market wapas aa kar area of 2 test kare, testing candle 2 ke paar body close na kare — phir agli candle ki opening par entry"), conditionAt2, reasonsAt2);
    if (m1)
      setups.push(m1);
    const obAt2 = pdAt2.find((z) => z.kind === "OB");
    const model4Zone = (() => {
      if (!obAt2 || st.bosIdx == null)
        return z2;
      const lastIdx = Math.max(obAt2.fromIdx, (obAt2.formedIdx ?? obAt2.fromIdx + 2) - 2);
      const lc = cs[lastIdx];
      if (!lc)
        return z2;
      return s === 1 ? { ...obAt2, label: "Area of 2 OB (last candle)", top: isDoji(lc) ? lc.h : lc.o, bottom: Math.min(...cs.slice(lastIdx, st.bosIdx + 1).map((c) => c.l)), fromIdx: lastIdx } : { ...obAt2, label: "Area of 2 OB (last candle)", top: Math.max(...cs.slice(lastIdx, st.bosIdx + 1).map((c) => c.h)), bottom: isDoji(lc) ? lc.l : lc.o, fromIdx: lastIdx };
    })();
    if (obAt2 && z2) {
      const m4 = direct(levelSetup("SBT Model 4", "11", model4Zone, [
        { label: "Area of 2 par CISD/OB hai", pass: true, detail: `${obAt2.label} — sirf last candle mark, opening se us ke baad ke extreme tak (Lecture 11)` },
        condNoteFor(conditionAt2, reasonsAt2)
      ], "Area of 2 par order block hai — reaction fast/aggressive hota hai", "Market area of 2 test kare, testing candle paar body close na kare — agli candle opening par entry"), conditionAt2, reasonsAt2);
      if (m4)
        setups.push(m4);
    }
    if (mb) {
      let overlapCandle = null;
      for (let i = st.legStartIdx;i < (st.bosIdx ?? n); i++) {
        const c = cs[i];
        if (!c)
          continue;
        const opposite = s === 1 ? bear(c) : bull(c);
        if (!opposite)
          continue;
        const bodyTop = Math.max(c.o, c.c), bodyBot = Math.min(c.o, c.c);
        const bodyOverlap = overlaps(bodyTop, bodyBot, mb.top, mb.bottom);
        const wickTouch = overlaps(c.h, c.l, mb.top, mb.bottom);
        if (bodyOverlap || isDoji(c) && wickTouch) {
          overlapCandle = c;
          break;
        }
      }
      if (overlapCandle) {
        const m2 = direct(levelSetup("SBT Model 2", "8", mb, [
          { label: "BoS se pehle opposite candle MB se overlap", pass: true, detail: "Normal candle body overlap; doji ho to wick touch bhi chalega (Lecture 12)" },
          condNoteFor(conditionAtMb, reasonsAtMb)
        ], "Mitigation Block par liquidity ka clue hai — MB test par trade", "Market MB test kare (halki wick touch bhi test hai), testing candle MB ke paar body close na kare — agli candle opening par entry"), conditionAtMb, reasonsAtMb);
        if (m2)
          setups.push(m2);
      }
      const fvgAtMb = pdAtMb.find((z) => z.kind === "FVG" && (z.formedIdx ?? z.fromIdx) <= st.bosIdx);
      if (fvgAtMb && !(fvgAtMb.mitigated && !mb.mitigated)) {
        const m3 = direct(levelSetup("SBT Model 3", "9", mb, [
          { label: "FVG mitigation block se overlap", pass: true, detail: "Test MB ka hoga, poora FVG fill honay ka wait nahi (Lecture 9)" },
          { label: "FVG MB test se pehle mitigate na ho", pass: !fvgAtMb.mitigated || mb.mitigated, detail: "FVG pehle tap + trend candle ban jaye to Model 3 invalid (Lecture 12/16)" },
          condNoteFor(conditionAtMb, reasonsAtMb)
        ], "FVG + Mitigation Block ek hi jagah — MB test par trade", "Market MB test kare, testing candle MB ke paar body close na kare — agli candle opening par entry"), conditionAtMb, reasonsAtMb);
        if (m3)
          setups.push(m3);
      }
      const obAtMb = pdAtMb.find((z) => z.kind === "OB" && st.bosIdx != null && z.fromIdx < st.bosIdx);
      if (obAtMb) {
        const m5 = direct(levelSetup("SBT Model 5", "11", mb, [
          { label: "OB BoS se pehle create, MB se overlap/touch", pass: true, detail: `${obAtMb.label} — teen variations me se koi bhi, test MB ka zaroori OB ka nahi` },
          condNoteFor(conditionAtMb, reasonsAtMb)
        ], "Order Block + Mitigation Block ek hi jagah — MB test par trade", "Market MB test kare, testing candle paar body close na kare — agli candle opening par entry"), conditionAtMb, reasonsAtMb);
        if (m5)
          setups.push(m5);
      }
    }
    const sweepSetup = (model, zone, idm, reason, extra, formingCompletion, seqCandidates) => {
      if (!zone || st.bosIdx == null)
        return null;
      const checks = [
        { label: "BoS mojood hai", pass: true, detail: "Lecture 17 pehla rule" },
        { label: "Area par Lecture 16 condition lagi hai", pass: zone.kind === "MB" ? conditionAtMb : conditionAt2, detail: (zone.kind === "MB" ? conditionAtMb : conditionAt2) ? "Direct buy/sell nahi kar sakte — inducement/sweep chahiye" : "Condition nahi lagi — direct model pehle dekho" },
        ...extra
      ];
      let sweepIdx = null;
      if (idm) {
        for (let i = idm.fromIdx + 1;i < n; i++) {
          const c = cs[i];
          if (!c)
            continue;
          if (s === 1 ? c.l < idm.bottom : c.h > idm.top) {
            sweepIdx = i;
            break;
          }
        }
      }
      let status = "FORMING";
      let completion = formingCompletion;
      let entry = null;
      let entryIdx = null;
      let tIdx = null;
      if (sweepIdx != null) {
        tIdx = testCandle(cs, zone, sweepIdx, s, false);
        if (tIdx != null) {
          const tc = cs[tIdx];
          if (!closeBeyondZone(tc, zone, s)) {
            status = "ACTIVE";
            entry = entryAfter(tIdx);
            entryIdx = tIdx + 1;
            completion = "Inducement sweep ho gaya, zone test ho gaya, testing candle paar body close nahi hui — agli candle ki opening par entry";
            checks.push({ label: "IDM sweep + zone test", pass: true, detail: "Sweep ke baad test, body close zone ke paar nahi" });
          } else if (closeBeyondZone(tc, zone, s)) {
            let breakIn = null;
            for (let i = tIdx + 1;i < n; i++)
              if (cs[i] && !closeBeyondZone(cs[i], zone, s)) {
                breakIn = i;
                break;
              }
            if (breakIn != null) {
              status = "ACTIVE";
              entry = entryAfter(breakIn);
              entryIdx = breakIn + 1;
              completion = "Sweeping candle zone ke paar close hui, phir break-in close wapas andar — agli candle opening par entry (Lecture 17)";
              checks.push({ label: "Break-in close", pass: true, detail: "Do candles paar close = MSS hota, wo nahi hua" });
            } else {
              status = "INVALID";
              completion = "Testing candle zone ke paar close — break-in ka wait, warna MSS";
              checks.push({ label: "Testing candle paar close na kare", pass: false, detail: "Body close paar gaya" });
            }
          }
        } else {
          completion = "Inducement sweep ho gaya hai — ab zone test ka wait, testing candle paar body close na kare to entry";
          checks.push({ label: "IDM sweep", pass: true, detail: "Ab zone test baqi hai" });
        }
      }
      // Lecture 26/28 inducement sequencing: pehli inducement ka sweep lazmi hai,
      // us se pehle bani nayi inducement count nahi hogi (khaas tor par 7A/8A).
      // Nayi inducement sweep + zone test ho bhi jaye to pehli unswept ho to ACTIVE nahi.
      const seqPool = seqCandidates || allIdmCandidates;
      const earlierUnswept = idm ? firstUnsweptInducement(cs, seqPool, s, status === "ACTIVE" ? (tIdx ?? n - 1) : n - 1, idm.fromIdx) : null;
      checks.push({
        label: "Inducement sequencing (Lecture 26/28)",
        pass: !earlierUnswept,
        detail: earlierUnswept ? `Pehli inducement (${earlierUnswept.label} ${earlierUnswept.bottom.toFixed(2)}–${earlierUnswept.top.toFixed(2)}) abhi sweep nahi hui — jab tak us ka sweep nahi hota nayi inducement count nahi hogi, warna hum khud induce ho jayenge` : "Is se pehle ki inducement sweep ho chuki hai ya koi pehli inducement baqi nahi — ye inducement count ho sakti hai"
      });
      if (status === "ACTIVE" && earlierUnswept) {
        status = "FORMING";
        entry = null;
        entryIdx = null;
        completion = `Nayi inducement sweep + zone test ho gaya lekin pehli inducement (${earlierUnswept.label} ${earlierUnswept.bottom.toFixed(2)}–${earlierUnswept.top.toFixed(2)}) ka sweep abhi baqi hai — Lecture 26/28 ke mutabiq jab tak pehli ka sweep nahi hota nayi count nahi hogi, is liye abhi entry NAHI leni. Pehli inducement ke ${s === 1 ? "low ke neeche" : "high ke upar"} sweep + zone test ka wait karo.`;
      }
      const slInfo = entry != null ? slFor(entry, zone) : { sl: null, note: "Entry par SL nearest PD array ke paar (Lecture 25/27)" };
      return finish({
        model,
        lecture: "17",
        dir: s,
        status,
        reason,
        completion,
        checks,
        entry,
        sl: slInfo.sl,
        slNote: slInfo.note,
        ...baseTargets,
        zone,
        testIdx: tIdx,
        entryIdx,
        // Background confirmation sirf tab jab inducement sweep ho chuka ho
        // aur ab sirf zone test + candle close baqi ho (Lecture 17)
        confirmReady: sweepIdx != null && tIdx == null && !earlierUnswept,
        confirmSpec: sweepIdx != null ? confirmSpecFor(sweepIdx, false, zone, s) : null
      });
    };
    if (idmA && z2) {
      const m = sweepSetup("SBT Model 7A (IDM A)", z2, idmA, "Condition lagi hai, MB ke paar trend candle se inducement bana — us ke sweep ke baad area of 2 test par buy/sell", [{ label: "IDM A: MB ke paar trend candle, overlap nahi", pass: true, detail: "MB test ke nateeje me bani support inducement nahi hoti (Lecture 17)" }], "Market inducement ke low/high ke paar sweep karke area of 2 test kare, testing candle paar body close na kare — phir entry");
      if (m)
        setups.push(m);
    }
    if (idmB && z2) {
      const m = sweepSetup("SBT Model 7B (IDM B)", z2, idmB, "Condition lagi hai, BoS se pehle independent support/resistance inducement hai (7B me FVG nahi) — sweep ke baad area of 2 test", [{ label: "IDM B: SnD/OB/two-candle, MB se touch nahi", pass: true, detail: "Wick bhi MB touch kare to invalid; mitigated/unmitigated dono chalega (Lecture 17/18). Lecture 26: FVG ko IDM nahi le sakte — 7B me FVG count nahi hoga" }], "Market inducement support/resistance ke paar sweep karke area of 2 test kare, testing candle paar body close na kare — phir entry");
      if (m)
        setups.push(m);
    }
    if (idmA && mb) {
      const m = sweepSetup("SBT Model 8A (IDM A at MB)", mb, idmA, "Model 7 wala inducement lekin level 1 / Mitigation Block par", [{ label: "IDM A level 1 par", pass: true, detail: "Sweep ke baad MB test" }], "Market inducement sweep karke MB test kare, testing candle MB ke paar body close na kare — phir entry");
      if (m)
        setups.push(m);
    }
    if (mb) {
      const legPd = pdArrays.filter((z) => z.dir === s && st.bosIdx != null && z.fromIdx >= st.legStartIdx && z.fromIdx < st.bosIdx && !overlaps(z.top, z.bottom, mb.top, mb.bottom) && (s === 1 ? z.top < mb.bottom : z.bottom > mb.top));
      const fvgLeg = legPd[legPd.length - 1];
      if (fvgLeg) {
        // 8B FVG exception (reconcile): Lecture 17 registry me 8B ke liye wazeh hai ke
        // impulse leg me FVG, SnD ya OB — teeno me se koi ek — inducement B act karegi,
        // aur ye 7B se farq ke tor par parhaya gaya tha. Lecture 26 me general rule aaya
        // "FVG ko IDM ke liye nahi le sakte" lekin wahan 8B ko specifically supersede/
        // khatam nahi kiya gaya. Is liye established 8B exception preserve hai; baqi
        // har jagah (7B, Advance, MSS inducement) FVG IDM nahi hai, sirf PD array hai.
        const idm8b = { ...fvgLeg, kind: "IDM", label: `Inducement B (${fvgLeg.kind})`, fvgException: fvgLeg.kind === "FVG", detail: "Lecture 17: 8B me FVG/SnD/OB inducement B hai (7B se farq). Lecture 26 ka general FVG-IDM rule 8B ko specifically supersede nahi karta, is liye ye exception preserve hai; baqi jagah FVG IDM nahi" };
        if (!inducements.some((z) => z.label === idm8b.label))
          inducements.push(idm8b);
        const m = sweepSetup("SBT Model 8B (IDM B at MB)", mb, idm8b, "Impulse leg me FVG/SnD/OB inducement B hai (8B me FVG bhi hai, 7B me nahi) — sweep ke baad MB test", [{ label: "IDM B: FVG/SnD/OB leg me (8B exception)", pass: true, detail: "Lecture 17 registry: 8B me FVG allowed hai. Lecture 26 general rule FVG IDM nahi hai lekin 8B specifically supersede nahi hua, is liye exception preserve hai; 7B/Advance/MSS me FVG IDM nahi. Sweep ke baad MB test, testing candle paar close na kare" }], "Market inducement sweep karke MB test kare, testing candle paar body close na kare — phir entry", [...allIdmCandidates, ...legPd.map((z) => ({ ...z, label: `Inducement B (${z.kind})` }))]);
        if (m)
          setups.push(m);
      }
    }
    const noIdm = !idmA && !idmB;
    const sweepBeyond = (model, zone, levelName) => {
      if (!zone || st.bosIdx == null)
        return null;
      const nextPd = pdArrays.filter((z) => z.dir === s && !z.mitigated && (s === 1 ? z.top < zone.bottom : z.bottom > zone.top)).sort((a, b) => Math.abs((s === 1 ? a.top : a.bottom) - (s === 1 ? zone.bottom : zone.top)) - Math.abs((s === 1 ? b.top : b.bottom) - (s === 1 ? zone.bottom : zone.top)))[0];
      const checks = [
        { label: "BoS mojood hai", pass: true, detail: "Lecture 17" },
        { label: "Condition lagi hai, IDM nahi hai", pass: anyCondition && noIdm, detail: noIdm ? "IDM A/B dono nahi bane — turtle soup ka wait" : "IDM mojood hai — inducement wala model pehle lage ga" },
        {
          label: `Level ke paar next unmitigated PD array`,
          pass: !!nextPd,
          detail: nextPd ? `${nextPd.label} ${nextPd.bottom.toFixed(2)}–${nextPd.top.toFixed(2)} tak sweep chahiye` : "Paar unmitigated PD array para hi nahi — trade nahi karna, exception nahi (Lecture 17/18)"
        }
      ];
      let status = nextPd ? "FORMING" : "INVALID";
      let entryIdx = null;
      let completion = nextPd ? `Market ${levelName} ke paar wick laga kar next unmitigated PD array tak sweep kare, sweeping candle paar body close na kare (ya break-in close aaye) — phir agli candle opening par entry` : "Next unmitigated PD array nahi hai — ye model nahi bane ga";
      let entry = null;
      let tIdx = null;
      if (nextPd) {
        for (let i = st.bosIdx + 1;i < n; i++) {
          const c = cs[i];
          if (!c)
            continue;
          const swept = s === 1 ? c.l <= nextPd.top && c.l < zone.bottom : c.h >= nextPd.bottom && c.h > zone.top;
          if (swept) {
            tIdx = i;
            break;
          }
        }
        if (tIdx != null) {
          const tc = cs[tIdx];
          if (!closeBeyondZone(tc, zone, s)) {
            status = "ACTIVE";
            entry = entryAfter(tIdx);
            entryIdx = tIdx + 1;
            completion = "Turtle soup sweep ho gaya next unmitigated PD array tak, candle paar body close nahi hui — agli candle opening par entry";
            checks.push({ label: "Sweep candle paar close na kare", pass: true, detail: "Wick sweep, body andar" });
          } else if (closeBeyondZone(tc, zone, s)) {
            let breakIn = null;
            for (let i = tIdx + 1;i < n; i++)
              if (cs[i] && !closeBeyondZone(cs[i], zone, s)) {
                breakIn = i;
                break;
              }
            if (breakIn != null) {
              status = "ACTIVE";
              entry = entryAfter(breakIn);
              entryIdx = breakIn + 1;
              completion = "Sweep candle paar close hui, phir reclaim/break-in close wapas andar — agli candle opening par entry";
              checks.push({ label: "Reclaim close", pass: true, detail: "Zone dobara valid (Lecture 18)" });
            } else {
              status = "INVALID";
              completion = "Sweep candle paar close, reclaim nahi aaya — wait";
              checks.push({ label: "Sweep candle paar close na kare", pass: false, detail: "Reclaim baqi hai" });
            }
          }
        }
      }
      const slInfo = entry != null ? slFor(entry, zone) : { sl: null, note: "Entry par SL nearest PD array ke paar (Lecture 25)" };
      return finish({
        model,
        lecture: "17",
        dir: s,
        status,
        reason: `Turtle Soup / Liquidity Sweep ${levelName} par — IDM nahi, sweep next unmitigated PD array tak`,
        completion,
        checks,
        entry,
        sl: slInfo.sl,
        slNote: slInfo.note,
        ...baseTargets,
        zone,
        testIdx: tIdx,
        entryIdx,
        // Turtle soup background confirm: spec kind=sweep hai — background
        // sirf zone touch par nahi, next unmitigated PD array tak sweep +
        // paar body close na honay par hi ACTIVE notify karega (16 Dec:
        // har model par confirm hotay hi notification chahiye).
        confirmReady: status === "FORMING" && !!nextPd && tIdx == null,
        confirmSpec: nextPd && tIdx == null ? { requireLeave: false, leftAlready: true, fromTs: last ? last.t : null, zoneBottom: Math.min(zone.bottom, zone.top), zoneTop: Math.max(zone.bottom, zone.top), dir: s, kind: "sweep", sweepLevel: s === 1 ? nextPd.top : nextPd.bottom } : null
      });
    };
    const m9 = sweepBeyond("SBT Model 9 (Turtle Soup)", z2, "area of 2");
    if (m9)
      setups.push(m9);
    const m10 = sweepBeyond("SBT Model 10 (Turtle Soup at MB)", mb, "Mitigation Block");
    if (m10)
      setups.push(m10);
  }
  // ===== Lecture 28: MSS ke baad trade — wohi purane rules as-is + half risk =====
  const mssEvents = st.events.filter((e) => e.kind === "MSS" || e.kind === "MSS5");
  const lastMss = mssEvents[mssEvents.length - 1] || null;
  const recentMss = !!(lastMss && (st.bosIdx == null || lastMss.idx > st.bosIdx));
  if (recentMss && st.mssZones && st.mssZones.length) {
    for (const zone of st.mssZones) {
      const dir = zone.dir;
      const pdAtZone = pdArrays.filter((z) => z.dir === dir && overlaps(z.top, z.bottom, zone.top, zone.bottom));
      const tIdx = testCandle(cs, zone, lastMss.idx + 1, dir);
      const tp1 = dir === s && st.p3 ? st.p3.price : null;
      let status = "FORMING";
      let entry = null;
      let entryIdx = null;
      let completion = pdAtZone.length
        ? `MSS area test ka wait: ${zone.label} par PD array (${pdAtZone[0].label}) hai — market area test kare, testing candle zone ke paar body close na kare, phir agli candle opening par entry, pehla target "3" (Lecture 28, rules as-is). ${MSS_RISK_NOTE}`
        : `MSS area par PD array nahi hai — direct entry nahi, inducement ya turtle soup ka wait karo, phir testing candle paar body close na kare to agli candle opening par entry (Lecture 28, rules as-is; FVG yahan PD array hai, IDM nahi — Lecture 26). ${MSS_RISK_NOTE}`;
      if (tIdx != null) {
        const tc = cs[tIdx];
        if (closeBeyondZone(tc, zone, dir)) {
          let breakIn = null, paarCloses = 1;
          for (let i = tIdx + 1; i < n; i++) {
            if (!cs[i]) continue;
            if (!closeBeyondZone(cs[i], zone, dir)) { breakIn = i; break; }
            paarCloses++;
          }
          if (breakIn != null && pdAtZone.length && tp1 != null && dir * (tp1 - entryAfter(breakIn)) > 0) {
            status = "ACTIVE";
            entry = entryAfter(breakIn);
            entryIdx = breakIn + 1;
            completion = `Testing candle MSS area ke paar close hui, phir break-in close wapas zone ke andar — agli candle ki opening par entry, pehla target "3" (Lecture 28 as-is). ${MSS_RISK_NOTE}`;
          } else if (breakIn == null && paarCloses >= 2) {
            status = "INVALID";
            completion = `MSS area ke paar do candles body close kar gayin — ye area fail/expire hai, FORMING se hata diya, agle MSS/BoS structure ka wait karo (Lecture 4/28). ${MSS_RISK_NOTE}`;
          } else {
            status = "FORMING";
            completion = `Testing candle MSS area ke paar body close kar gayi — abhi entry nahi, break-in close (wapas zone ke andar) ya agle MSS area ka wait karo (Lecture 28 as-is). ${MSS_RISK_NOTE}`;
          }
        } else if (pdAtZone.length && tp1 != null && dir * (tp1 - entryAfter(tIdx)) > 0) {
          status = "ACTIVE";
          entry = entryAfter(tIdx);
          entryIdx = tIdx + 1;
          completion = `MSS area test ho gaya, PD array mojood hai, testing candle paar body close nahi hui — agli candle ki opening par entry, pehla target "3" (Lecture 28). ${MSS_RISK_NOTE}`;
        } else if (pdAtZone.length) {
          status = "INVALID";
          completion = `MSS area test ho gaya lekin "3" target entry ki direction me nahi raha (TP hit ho chuka ya target confirm nahi) — ye setup expire hai, FORMING se hata diya, BoS ka wait karke phir setup lo (Lecture 28). ${MSS_RISK_NOTE}`;
        } else {
          status = "FORMING";
          completion = `MSS area test ho gaya lekin PD array nahi tha — inducement/turtle soup ke baghair entry nahi (Lecture 28 as-is). ${MSS_RISK_NOTE}`;
        }
      }
      const slInfo = entry != null ? slFor(entry, zone, dir) : { sl: null, note: "Entry par SL zone ke paar nearest PD array ke paar (Lecture 25/27/28); SL bara ho to M15/M5 me 1-2-3 setup dekho (Lecture 28)" };
      setups.push(finish({
        model: `MSS ${zone.label} (Lecture 28)`,
        lecture: "28",
        dir,
        status,
        reason: "MSS ke baad teen areas (Breaker Block, QML, Double Top/Bottom) par wohi purane SBT rules as-is — PD array hai ya nahi, nahi to inducement/turtle soup, testing candle paar close na kare, next candle opening entry, pehla target \"3\" (Lecture 28). In areas ko Model 11/12/13 kehna sirf naam ki misal thi, naye models nahi hain",
        completion,
        checks: [
          { label: "MSS ho chuka hai", pass: true, detail: "Do candles \"2\" ke paar close ya five waves (Lecture 4/5/28)" },
          { label: "Area par PD array (FVG/OB/SnD)", pass: pdAtZone.length > 0, detail: pdAtZone.length ? `${pdAtZone[0].label} area se overlap hai` : "PD array nahi — inducement ya turtle soup lazmi (Lecture 28); FVG IDM nahi hai (Lecture 26)" },
          { label: "Half risk (Lecture 28)", pass: true, detail: MSS_RISK_NOTE },
          { label: "Target chhota ho sakta hai", pass: true, detail: "MSS trend ka aaghaz hai, volatility kam hoti hai; \"3\" bohat paas ho to BoS wait karo (Lecture 28)" }
        ],
        entry,
        sl: slInfo.sl,
        slNote: slInfo.note,
        tp1,
        fibLow: dir === s ? baseTargets.fibLow : null,
        fibHigh: dir === s ? baseTargets.fibHigh : null,
        fib200: dir === s ? baseTargets.fib200 : null,
        zone,
        testIdx: tIdx,
        entryIdx,
        riskNote: MSS_RISK_NOTE,
        confirmReady: status === "FORMING" && tIdx == null && pdAtZone.length > 0,
        confirmSpec: confirmSpecFor(lastMss.idx + 1, true, zone, dir)
      }));
    }
  }
  // ===== Lecture 28 Advance New Method (baghair number) =====
  let advanceInfo = null;
  if (st.p3 && st.bosIdx != null && (mb || z2)) {
    // Advance condition tab hai jab asal setup zone test/entry ke BAAD market
    // "3" target par gayi ho aur wahan se return hui ho — p3 bannay ke foran
    // baad wick ka "3" touch karna target hit nahi hai.
    const origTests = [mb ? testCandle(cs, mb, st.bosIdx + 1, s) : null, z2 ? testCandle(cs, z2, st.bosIdx + 1, s) : null].filter((x) => x != null);
    const origTestIdx = origTests.length ? Math.min(...origTests) : null;
    let hitIdx = null;
    if (origTestIdx != null) {
      for (let i = origTestIdx + 1; i < n; i++) {
        const c = cs[i];
        if (c && (s === 1 ? c.h >= st.p3.price : c.l <= st.p3.price)) { hitIdx = i; break; }
      }
    }
    if (hitIdx != null) {
      // Testing ke waqt bani lowest/highest SnD (OB bhi ho sakti hai), zone ke qareeb wali
      const overlapCands = pdArrays.filter((z) => z.dir === s && (z.kind === "DEMAND" || z.kind === "SUPPLY" || z.kind === "OB")
        && (z.formedIdx ?? z.fromIdx) < hitIdx
        && ((mb && overlaps(z.top, z.bottom, mb.top, mb.bottom)) || (z2 && overlaps(z.top, z.bottom, z2.top, z2.bottom))));
      // Asal mark testing ke waqt bani SnD hai (Lecture 28) — purana bara OB jo
      // zone se overlap karta ho wo testing-time SnD nahi hai. Testing ke aas
      // paas bani candidates me se lowest/highest lo; na mile to zone ke sab se
      // qareeb wali overlapping SnD fallback hai.
      const testingCands = overlapCands.filter((z) => (z.formedIdx ?? z.fromIdx) >= origTestIdx - 3);
      const sndCands = testingCands.length ? testingCands : overlapCands;
      if (sndCands.length) {
        // Testing-time pool me asal SnD (Demand/Supply) ko OB par, aur testing
        // ke sab se qareeb bani hui ko pehle rakho; phir lowest/highest wala usool.
        const snd = testingCands.length
          ? [...sndCands].sort((a, b) =>
              ((a.kind === "OB") - (b.kind === "OB"))
              || Math.abs((a.formedIdx ?? a.fromIdx) - origTestIdx) - Math.abs((b.formedIdx ?? b.fromIdx) - origTestIdx)
              || (s === 1 ? a.bottom - b.bottom : b.top - a.top))[0]
          : (s === 1
            ? sndCands.reduce((m, z) => z.bottom > m.bottom ? z : m, sndCands[0])
            : sndCands.reduce((m, z) => z.top < m.top ? z : m, sndCands[0]));
        const adv = detectAdvance(cs, { dir: s, target3Price: st.p3.price, snd, fromIdx: origTestIdx + 1 });
        advanceInfo = adv;
        if (adv.status !== "NO_CONDITION") {
          const advZone = { ...snd, label: `Advance SnD (${snd.label})`, detail: "Lecture 28: testing ke waqt bani lowest/highest SnD mark karo (doji ho to wick-to-wick)" };
          let status = "FORMING", entry = null, entryIdx = null, completion = "";
          const testIdx = adv.retestIdx ?? adv.returnIdx;
          if (adv.status === "FORMING") {
            completion = `Market "3" target laga chuki hai — ab return par testing ke waqt bani ${s === 1 ? "lowest demand" : "highest supply"} (${advZone.bottom.toFixed(2)}–${advZone.top.toFixed(2)}, ${adv.mitigated ? "mitigated" : "unmitigated"}) ka test wait karo (Lecture 28 Advance New Method)`;
          } else if (adv.status === "MODEL_7_8") {
            status = "BLOCKED";
            completion = "Testing candle SnD ke paar body close kar gayi — Advance New Method entry NAHI hai, ab automatically SBT Model 7 ya 8 dekho (Lecture 28 whiteboard rule 4)";
          } else if (adv.status === "WAIT_IDM_SWEEP") {
            completion = `SnD mitigated hai (pehle test ho chuki hai) — ab IDM/sweep ka wait karo, baghair inducement/sweep entry nahi (Lecture 28 whiteboard rule 6; FVG IDM nahi, Lecture 26)`;
          } else if (adv.status === "ENTRY_NEXT_OPEN") {
            if (testIdx != null) {
              status = "ACTIVE";
              entry = entryAfter(testIdx);
              entryIdx = testIdx + 1;
              completion = adv.mitigated
                ? "Mitigated SnD ka IDM/sweep ho gaya, dobara test par testing candle paar body close nahi hui — agli candle ki opening par entry, pehla target \"3\" (Lecture 28 Advance)"
                : "Unmitigated SnD par return test ho gaya, testing candle paar body close nahi hui — baghair IDM/sweep agli candle ki opening par entry, pehla target \"3\" (Lecture 28 Advance New Method)";
            } else {
              status = "INVALID";
              completion = "Advance return test ka index nahi mila — naye structure ka wait";
            }
          }
          const slInfo = entry != null ? slFor(entry, advZone, s) : { sl: null, note: "Entry par SL nearest PD array ke paar (Lecture 25/27/28)" };
          setups.push(finish({
            model: "Advance New Method (Lecture 28)",
            lecture: "28",
            dir: s,
            status,
            reason: "Condition: market area of \"3\" par gayi aur wahan se return hui. Testing ke waqt bani lowest/highest SnD mark karo; return par wo SnD mitigated hai ya unmitigated dekho — unmitigated ho aur testing candle paar close na kare to next candle opening entry, mitigated ho to IDM/sweep wait, paar close ho to Model 7/8 (Lecture 28 whiteboard rules as-is, baghair number)",
            completion,
            checks: [
              { label: "Condition: market \"3\" area par gayi aur return hui", pass: true, detail: "Lecture 28 whiteboard condition" },
              { label: "Lowest/highest SnD at time of testing mark hai", pass: true, detail: `${advZone.label} ${advZone.bottom.toFixed(2)}–${advZone.top.toFixed(2)} (doji ho to wick-to-wick, Lecture 26)` },
              { label: "SnD mitigated ya unmitigated", pass: adv.status !== "WAIT_IDM_SWEEP", detail: adv.mitigated ? "Mitigated hai — IDM/sweep lazmi (rule 6)" : "Unmitigated hai — testing candle paar close na kare to entry (rule 4-5)" },
              { label: "Testing candle paar close na kare", pass: adv.status !== "MODEL_7_8", detail: adv.status === "MODEL_7_8" ? "Paar close ho gayi — Model 7/8 dekho (rule 4)" : "Paar body close nahi hua ya test baqi hai" }
            ],
            entry,
            sl: slInfo.sl,
            slNote: slInfo.note,
            ...baseTargets,
            zone: advZone,
            testIdx,
            entryIdx,
            // Advance unmitigated SnD return test background spec se bhi
            // confirm hoga (zone test + paar close na ho); mitigated par
            // IDM/sweep lazmi hai, wahan background ACTIVE nahi bheje ga.
            confirmReady: status === "FORMING" && !adv.mitigated,
            confirmSpec: status === "FORMING" && !adv.mitigated ? { requireLeave: true, leftAlready: true, fromTs: last ? last.t : null, zoneBottom: Math.min(advZone.bottom, advZone.top), zoneTop: Math.max(advZone.bottom, advZone.top), dir: s, kind: "test" } : null
          }));
        }
      }
    }
  }
  // ===== Lecture 29: Trade between "1" and "2" (MB break, B-grade half risk) =====
  let between12 = null;
  if (mb && st.p2 && last && st.bosIdx != null) {
    const mbBroken = s === 1 ? last.c < mb.bottom : last.c > mb.top;
    const above2 = s === 1 ? last.c > st.p2.price : last.c < st.p2.price;
    const cls = classifyBetween12({ mbBroken, above2, ltfProper: !!(opts.ltfProper), testingCloseBeyond: false });
    between12 = { mbBroken, above2, classification: cls, riskNote: B_GRADE_RISK_NOTE };
    if (mbBroken && above2) {
      setups.push(finish({
        model: "Trade Between 1-2 B-Grade (Lecture 29)",
        lecture: "29",
        dir: s,
        status: "FORMING",
        reason: "Market Mitigation Block se paar aa gayi hai lekin abhi \"1\" aur \"2\" ke darmiyan hai aur \"2\" intact hai. Lower timeframe me proper 1-2-3/proper SBT model/main structure level para ho aur testing candle zone ke paar body close na kare to wahin se trade le sakte hain (Lecture 29). Dobara MB ke sahi side close ho jaye to asal setup dobara active hoga",
        completion: `B-GRADE setup: lower timeframe par proper 1-2-3/SBT model ka wait karo, testing candle zone ke paar body close na kare to entry. ${B_GRADE_RISK_NOTE}`,
        checks: [
          { label: "MB break, price 1-2 ke darmiyan", pass: true, detail: `MB ${mb.bottom.toFixed(2)}–${mb.top.toFixed(2)} paar close, \"2\" ${st.p2.price.toFixed(2)} abhi intact hai (Lecture 29)` },
          { label: "Lower TF proper 1-2-3/model lazmi", pass: null, detail: "App selected timeframe par hai — lower timeframe par proper structure/model khud confirm karo, baghair us ke entry nahi (Lecture 29)" },
          { label: "B-grade half risk", pass: true, detail: B_GRADE_RISK_NOTE }
        ],
        entry: null, sl: null,
        slNote: "Entry par SL nearest PD array ke paar (Lecture 25); B-grade hai is liye risk aadha rakho (Lecture 29)",
        tp1: st.p3 ? st.p3.price : null,
        fibLow: baseTargets.fibLow, fibHigh: baseTargets.fibHigh, fib200: baseTargets.fib200,
        zone: { ...mb, kind: "BETWEEN12", label: "Between 1-2 (MB break)" },
        testIdx: null, entryIdx: null,
        riskNote: B_GRADE_RISK_NOTE,
        confirmReady: false, confirmSpec: null
      }));
    }
  }
  const zoneKey = (stp) => {
    if (!stp.zone)
      return stp.model;
    if (stp.zone.kind === "MB")
      return "LEVEL-MB";
    if (stp.zone.kind === "ZONE2" || stp.zone.label.startsWith("Area of 2"))
      return "LEVEL-2";
    return `${stp.zone.kind}|${stp.zone.bottom.toFixed(2)}|${stp.zone.top.toFixed(2)}`;
  };
  const modelPriority = (m) => /Model 5/.test(m) ? 0 : /Model 4/.test(m) ? 1 : /Model 3/.test(m) ? 2 : /Advance/.test(m) ? 3 : /^MSS /.test(m) ? 4 : /Model 8A/.test(m) ? 5 : /Model 8B/.test(m) ? 6 : /Model 7B/.test(m) ? 7 : /Model 7A/.test(m) ? 8 : /Model 10/.test(m) ? 9 : /Model 9/.test(m) ? 10 : /Model 2/.test(m) ? 11 : /Model 1/.test(m) ? 12 : 13;
  const order = { ACTIVE: 0, FORMING: 1, BLOCKED: 2, INVALID: 3, CLOSED: 4 };
  let visibleSetups = setups.filter((stp) => {
    if (!/Model (7|8|9|10)/.test(stp.model))
      return true;
    const lvlCond = stp.zone && stp.zone.kind === "MB" ? conditionAtMb : conditionAt2;
    return lvlCond;
  });
  if (anyCondition) {
    const sweepZones = new Set(visibleSetups.filter((stp) => /Model (7|8|9|10)/.test(stp.model) && (stp.status === "ACTIVE" || stp.status === "FORMING")).map(zoneKey));
    visibleSetups = visibleSetups.filter((stp) => !(/Model [1-5](\s|$)/.test(stp.model) && stp.status === "BLOCKED" && sweepZones.has(zoneKey(stp))));
  }
  // CLOSED (TRADE KHATAM) setups dedupe se bahar hain taake khatam trade
  // result ke saath hamesha dikhe, FORMING ke peeche chhup na jaye.
  const closedSetups = visibleSetups.filter((stp) => stp.status === "CLOSED");
  visibleSetups = visibleSetups.filter((stp) => stp.status !== "CLOSED");
  const bestByZone = new Map;
  for (const stp of visibleSetups) {
    const key = zoneKey(stp);
    const cur = bestByZone.get(key);
    if (!cur || order[stp.status] < order[cur.status] || order[stp.status] === order[cur.status] && modelPriority(stp.model) < modelPriority(cur.model)) {
      bestByZone.set(key, stp);
    }
  }
  const closedSeen = new Set;
  const closedDedup = closedSetups.filter((stp) => {
    const k = stp.model + "|" + zoneKey(stp) + "|" + (stp.entry != null ? stp.entry.toFixed(1) : "noentry") + "|" + (stp.outcome || "");
    if (closedSeen.has(k)) return false;
    closedSeen.add(k);
    return true;
  }).sort((a, b) => modelPriority(a.model) - modelPriority(b.model));
  visibleSetups = [...bestByZone.values()].map((stp) => stp.status === "ACTIVE" ? stp : { ...stp, entry: null, sl: null, rr1: null, rrFib: null }).sort((a, b) => order[a.status] - order[b.status] || modelPriority(a.model) - modelPriority(b.model)).concat(closedDedup);
  // Lecture 29 H2 gate: H2 sirf H4 aligned ho tab; H4 direction maloom ho
  // aur opposite ho to H2 setups BLOCKED (entry nahi). H4 maloom na ho to
  // guidance me warning aayegi, setup jhoota ACTIVE nahi banega.
  const h2Misaligned = opts.tf === "H2" && opts.h4Dir != null && opts.h4Dir !== s;
  if (h2Misaligned) {
    visibleSetups = visibleSetups.map((stp) => (stp.status === "ACTIVE" || stp.status === "FORMING")
      ? { ...stp, status: "BLOCKED", entry: null, sl: null, rr1: null, rrFib: null, planned: null, confirmReady: false, confirmSpec: null,
          whyNotActive: "Lecture 29: H2 sirf H4 ke saath aligned ho tab use hota hai — H4 direction is setup ke opposite hai, is liye H2 par trade nahi leni",
          completion: `H2 BLOCKED: H4 direction opposite hai. ${H2_NOTE}` }
      : stp);
  }
  const guidance = [
    ...(st.structureInfo ? [st.structureInfo.followNote] : []),
    "Mini minor directional me NAHI lena: minor directional ke andar ek aur minor 1-2-3 ban jaye to wo mini minor hai, weak ho jata hai; sirf minor directional tak rehte hain, us ke andar micro minor aur weak hai (Lecture 26). App nested mini-minor ko alag setup nahi banati — guidance hai, directional sirf minor tak follow karo.",
    opts.dailyDir != null && opts.dailyDir === s
      ? "Daily support kar raha hai (daily direction is setup ki direction me hai): H1 level par model na bane to M15/M30 par trade mil jaye to le sakte ho, sirf tab jab daily support kar raha ho (Lecture 26)."
      : opts.dailyDir != null
        ? "Daily support NAHI kar raha: akelay H1 level par trade na bane to M30/M15 me trade nahi le sakte (Lecture 26) — daily/H1 direction align honay ka wait karo."
        : "Daily support guidance (Lecture 26): daily buy/sell level support kar raha ho aur H1 usi direction me ho lekin H1 level par model na bane to M15/M30 trade le sakte ho; daily support na kare to akelay H1 par model na bane to M30/M15 me nahi le sakte.",
    "Directional 1-2 guidance (Lecture 27): H1 structure ke baad directional 1-2 ban jaye to us \"2\" ke area par M30/M15 me bhi setup le sakte ho — ye bara point aksar miss hota hai, real time me pehchanna hai. H1 structure buy ka ho to M5 me sell trade nahi kar sakte; pehle H1 high sweep, setup, zone ke andar close ya BoS, tab model milega.",
    "SL guidance (Lecture 27): PD array bohat door ho aur ek timeframe neeche bhi PD array na mile to ek step mazeed down ja sakte ho; zone ke paar overlap karti demand/supply SL point ban sakti hai.",
    VALID_INVALID_NOTE,
    opts.tf === "H2"
      ? (opts.h4Dir == null ? `H2 warning: H4 direction abhi confirm nahi hui — pehle H4 alignment check karo. ${H2_NOTE}` : opts.h4Dir === s ? `H2 H4 ke saath aligned hai. ${H2_NOTE}` : `H2 H4 ke saath aligned NAHI hai — H2 setups blocked hain. ${H2_NOTE}`)
      : H2_NOTE,
    ...(between12 && between12.mbBroken && between12.above2 ? [`Trade between "1" and "2" B-grade surat hai — lower timeframe proper model + half risk. ${B_GRADE_RISK_NOTE}`] : []),
    FUNDAMENTALS_NOTE,
    COT_NOTE,
    MOMENTUM_NOTE,
    TRADE_PLAN_NOTE
  ];
  return {
    guidance,
    between12,
    invalidZoneAt2,
    fundamentals: { note: FUNDAMENTALS_NOTE, factors: FUNDAMENTAL_FACTORS, signal: false },
    cot: { note: COT_NOTE, signal: false },
    momentum: { note: MOMENTUM_NOTE, signal: false },
    tradePlan: { note: TRADE_PLAN_NOTE, dailyLossMaxPct: 3 },
    mss: { event: lastMss, recent: recentMss, riskNote: MSS_RISK_NOTE },
    advance: advanceInfo,
    dir: s,
    structureInfo: st.structureInfo || null,
    dirReason: st.dirReason,
    fiveWaves: st.fiveWaves,
    hiddenStructure: st.hiddenStructure || null,
    lastEvent: st.lastEvent,
    phase: st.phase,
    opp: st.opp || null,
    nextMinor: st.nextMinor || null,
    candidate: st.candidate || null,
    p1: st.p1,
    p2: st.p2,
    p3: st.p3,
    prevP1: st.prevP1,
    prevP2: st.prevP2,
    bosIdx: st.bosIdx,
    mb,
    zone2: z2,
    mssZones: st.mssZones,
    pdArrays,
    inducements,
    fibRetr,
    fibTargets,
    overextended,
    conditions,
    setups: visibleSetups,
    noSetupReason: visibleSetups.length ? null : (st.bosIdx == null
      ? `Abhi koi setup nahi: is timeframe par BoS confirm nahi hua (phase ${st.phase}) — pehle BoS ya MSS ka wait karo, baghair BoS Model 1-10 nahi lagte (Lecture 8/17). Bias ${s === 1 ? "bullish" : "bearish"} hai, direction ke against trade nahi leni (Lecture 13).`
      : "Abhi koi setup nahi bana: levels par model ki conditions poori nahi huin ya Lecture 16 condition lagi hai — inducement/sweep ya naye 1-2-3 ka wait karo, zabardasti trade nahi leni (Lecture 16/17)."),
    events: st.events,
    lastPrice: last ? last.c : 0,
    dealingRange: st.p2 && st.p3 ? { top: Math.max(st.p2.price, st.p3.price), bottom: Math.min(st.p2.price, st.p3.price) } : null,
    // Failure of Swing (Lecture 24) har timeframe par detection, haan/na
    // wajah + levels ke saath — Chat aur Structure Summary yahi parhte hain.
    failureOfSwing: detectFailureOfSwing(cs, st, opts.nextCandle && isFinite(opts.nextCandle.c) ? opts.nextCandle.c : (opts.livePrice != null ? opts.livePrice : null))
  };
}
function htfZonesFor(tf, cs) {
  const pd = findPDArrays(cs, Math.max(0, cs.length - 300));
  pd.forEach(normZone);
  return pd.filter((z) => !z.mitigated && (z.kind === "SUPPLY" || z.kind === "DEMAND" || z.kind === "OB")).map((zone) => {
    // HTF zone refinement (Lecture 11 Model 4 marking): MCOB ka poora bara
    // area nahi, sirf lowest/highest candle opening se extreme tak mark karo.
    if (zone.kind === "OB" && zone.refinedTop != null)
      zone = { ...zone, top: zone.refinedTop, bottom: zone.refinedBottom, label: zone.label + " refined" };
    return { tf, zone };
  });
}
function structureDirection(cs) {
  const a = analyze(cs);
  return { structureInfo: a.structureInfo, dir: a.dir, label: a.dir === 1 ? "Bullish (buyer)" : "Bearish (seller)", reason: a.dirReason, fiveWaves: a.fiveWaves, lastEvent: a.lastEvent, p1: a.p1, p2: a.p2, p3: a.p3, phase: a.phase };
}
function levelActionNotes(analysis, tfLabel, htfZones) {
  const price = analysis.lastPrice;
  const s = analysis.dir;
  const rank = (tf) => tf === "Weekly" ? 0 : tf === "Daily" ? 1 : tf === "H4" ? 2 : 3;
  const cands = [
    ...htfZones.filter((h) => !h.zone.mitigated),
    ...analysis.pdArrays.filter((z) => !z.mitigated && (z.kind === "SUPPLY" || z.kind === "DEMAND" || z.kind === "OB")).map((zone) => ({ tf: tfLabel, zone }))
  ];
  const above = cands.filter((c) => c.zone.dir === -1 && c.zone.bottom > price).sort((a, b) => a.zone.bottom - b.zone.bottom || rank(a.tf) - rank(b.tf));
  const below = cands.filter((c) => c.zone.dir === 1 && c.zone.top < price).sort((a, b) => b.zone.top - a.zone.top || rank(a.tf) - rank(b.tf));
  const inside = cands.filter((c) => price >= c.zone.bottom && price <= c.zone.top).sort((a, b) => rank(a.tf) - rank(b.tf));
  const chartZones = [];
  const notes = [];
  const seen = new Set;
  const addNote = (c, where) => {
    const z = c.zone;
    const key = `${c.tf}|${z.label}|${z.bottom.toFixed(2)}|${z.top.toFixed(2)}`;
    if (seen.has(key))
      return;
    seen.add(key);
    const isOb = z.kind === "OB";
    const name = `${c.tf} ${isOb ? z.dir === -1 ? "Bearish Order Block" : "Bullish Order Block" : z.dir === -1 ? "unmitigated Supply" : "unmitigated Demand"}`;
    const dist = where === "above" ? z.bottom - price : where === "below" ? price - z.top : 0;
    let note;
    if (where === "inside") {
      note = z.dir === 1 ? `Price ${c.tf} ke buying area par hai — is se chhote timeframe ki sell ignore karo, selling yahan khatam. Direct buy bhi nahi: directional structure buy direction me bane (MSS) aur proper buy model bane to buying karenge. Jab tak ${c.tf} ka level fail na ho (candle close demand ke neeche) ya wahan directional structure buy me na ban jaye, bara timeframe hi govern karega (Lecture 13/14).` : `Price ${c.tf} ke selling area par hai — is se chhote timeframe ki buy ignore karo, buying yahan khatam. Direct sell bhi nahi: directional structure sell direction me bane (MSS) aur proper sell model bane to selling karenge. Jab tak ${c.tf} ka level fail na ho (candle close supply ke upar) ya wahan directional structure sell me na ban jaye, bara timeframe hi govern karega (Lecture 13/14).`;
    } else if (where === "above") {
      note = s === 1 ? `Buy ke raste me hai: price yahan aaye to chalti buy trade ka SL foran breakeven kar lena hai (Lecture 16 Condition 5), aur buy ka TP is level se pehle rakho. Yahan direct sell nahi — sell tab possible hai jab yahan directional structure sell direction me ban jaye (MSS), phir sell SBT model le kar chalenge (Lecture 13/15).${rank(c.tf) < 3 ? ` Ye ${c.tf} ka level hai, is liye is se chhote timeframe ki buy tab tak ignore jab tak ye level fail na ho ya wahan directional structure sell me na bane.` : ""}` : `Sell direction ka level hai: price yahan retrace kare to sell model banne ka wait karo, direct sell nahi. Testing candle zone ke paar body close kar de to level fail hai, phir opposite (buy) model dekhenge (Lecture 15).`;
    } else {
      note = s === -1 ? `Sell ke raste me hai: price yahan aaye to chalti sell trade ka SL foran breakeven kar lena hai (Lecture 16 Condition 5), aur sell ka TP is level se pehle rakho. Yahan direct buy nahi — buy tab possible hai jab yahan directional structure buy direction me ban jaye (MSS), phir buy SBT model le kar chalenge (Lecture 13/15).${rank(c.tf) < 3 ? ` Ye ${c.tf} ka level hai, is liye is se chhote timeframe ki sell tab tak ignore jab tak ye level fail na ho ya wahan directional structure buy me na bane.` : ""}` : `Buy direction ka level hai: price yahan retrace kare to buy model banne ka wait karo, direct buy nahi. Testing candle zone ke paar body close kar de to level fail hai, phir opposite (sell) model dekhenge (Lecture 15).`;
    }
    if (isOb && c.tf === "Daily") {
      note += " Daily Order Block par opposite side nahi dekhni — structure ke Order Block ki direction me shift honay ka intezar hai, chahe structure bar bar shift ho aur setups breakeven laga dein (Lecture 11, Model 6).";
    }
    notes.push({
      title: name,
      range: `${z.bottom.toFixed(2)} – ${z.top.toFixed(2)}`,
      distance: where === "inside" ? "price isi level par hai" : `price se ${dist.toFixed(2)} ${where === "above" ? "upar" : "neeche"}`,
      note,
      dir: z.dir
    });
    chartZones.push(rank(c.tf) < 3 ? { ...z, kind: z.dir === -1 ? "HTF_SUPPLY" : "HTF_DEMAND", label: name } : { ...z, label: name });
  };
  if (inside[0])
    addNote(inside[0], "inside");
  if (above[0])
    addNote(above[0], "above");
  if (below[0])
    addNote(below[0], "below");
  const secondAbove = above.find((c) => rank(c.tf) < 3 && c.tf !== above[0]?.tf);
  if (secondAbove)
    addNote(secondAbove, "above");
  const secondBelow = below.find((c) => rank(c.tf) < 3 && c.tf !== below[0]?.tf);
  if (secondBelow)
    addNote(secondBelow, "below");
  return { chartZones: chartZones.slice(0, 3), notes };
}
function scanHistory(cs, maxLookback = 500) {
  const out = [];
  const seen = new Set;
  const start = Math.max(60, cs.length - maxLookback);
  for (let i = start;i < cs.length; i++) {
    const prefix = cs.slice(0, i + 1);
    const a = analyze(prefix);
    for (const stp of a.setups) {
      if (stp.status !== "ACTIVE" || stp.entry == null)
        continue;
      const key = `${stp.model}|${stp.dir}|${stp.zone ? stp.zone.bottom.toFixed(1) + "-" + stp.zone.top.toFixed(1) : ""}|${stp.testIdx ?? ""}`;
      if (seen.has(key))
        continue;
      seen.add(key);
      let outcome = "Open";
      let reachedHalf = false;
      const risk = stp.sl != null ? Math.abs(stp.entry - stp.sl) : null;
      for (let j = i + 1;j < cs.length; j++) {
        const c = cs[j];
        if (!c)
          continue;
        const hitSl = stp.sl != null && (stp.dir === 1 ? c.l <= stp.sl : c.h >= stp.sl);
        const hitTp = stp.tp1 != null && (stp.dir === 1 ? c.h >= stp.tp1 : c.l <= stp.tp1);
        const hitFib = stp.fibLow != null && (stp.dir === 1 ? c.h >= stp.fibLow : c.l <= stp.fibLow);
        if (risk && (stp.dir === 1 ? c.h >= stp.entry + risk : c.l <= stp.entry - risk))
          reachedHalf = true;
        if (hitSl && !hitTp) {
          outcome = reachedHalf ? "Breakeven" : "SL hit";
          break;
        }
        if (hitFib) {
          outcome = "Fib 141 hit";
          break;
        }
        if (hitTp) {
          outcome = "TP1 hit";
          break;
        }
      }
      out.push({
        model: stp.model,
        dir: stp.dir,
        entryIdx: i,
        entryTime: cs[i].t,
        entry: stp.entry,
        sl: stp.sl,
        tp1: stp.tp1,
        fibLow: stp.fibLow,
        outcome,
        rr: stp.rr1,
        reason: stp.reason
      });
    }
  }
  return out.reverse();
}
function sampleCandles() {
  const closes = [
    88,
    90,
    92,
    91.5,
    94,
    96,
    95.5,
    98,
    100,
    101,
    102,
    100.5,
    99,
    97.5,
    96,
    94,
    92.5,
    91,
    90.2,
    92,
    94,
    96,
    98,
    99.5,
    101,
    103.2,
    104.5,
    106,
    108,
    110,
    111,
    112,
    110.5,
    108.5,
    106.5,
    104.5,
    103,
    102.6,
    104,
    106,
    108.5,
    110.5,
    112.8
  ];
  const candles = [];
  let prev = 86.5;
  let t = Date.UTC(2026, 11, 1, 0, 0, 0);
  closes.forEach((c, k) => {
    const o = prev;
    const h = Math.max(o, c) + 0.3;
    const l = Math.min(o, c) - 0.3;
    candles.push({ t, o: round2(o), h: round2(h), l: round2(l), c: round2(c) });
    prev = c;
    t += 3600000;
  });
  return candles;
}
const round2 = (x) => Math.round(x * 100) / 100;

// ===== Weekly Analysis (WaliBabaFx weekly breakdown video se izafi notes) =====
// Models 1-10 bilkul change NAHI — ye sirf weekly outlook/information hai, signal nahi.
// Video se seekha: Monthly 50% Fib invalidation (monthly close paar = idea invalid),
// time-and-price momentum (slow move = momentum kamzor), Daily 61.8% golden zone
// (50/61.8/78.6 reversal zone, 61.8 break = reversal idea kamzor), fake-out/test/
// continuation label, do-scenario plan (support hold vs break), range mode warning,
// triangle/wedge/diagonal sirf marking (entry model se hi), COT/fundamentals
// akelay conclusive nahi.
function weeklyOutlook(byTf) {
  const get = (k) => { const v = byTf && byTf[k]; if (!v) return null; return Array.isArray(v) ? { cs: v } : v; };
  const csOf = (k) => { const v = get(k); return v && Array.isArray(v.cs) ? v.cs.filter(c => c && isFinite(c.c)) : []; };
  const dirOf = (k) => { const v = get(k); if (v && (v.dir === 1 || v.dir === -1)) return v.dir; const cs = csOf(k); if (cs.length >= 30 && typeof structureDirection === "function") { try { return structureDirection(cs.slice(-600)).dir; } catch (e) {} } return null; };
  const lines = [];
  const ladder = [["W1", "Weekly"], ["D1", "Daily"], ["H4", "H4"], ["H1", "H1"]].map(([k, label]) => ({ k, label, dir: dirOf(k) })).filter(x => x.dir);
  const bias = ladder.length ? ladder.map(x => x.label + " " + (x.dir === 1 ? "Bullish" : "Bearish")).join(" · ") : null;
  if (bias) lines.push("Bias ladder (bare se chhota): " + bias + ". Longer term bias bare timeframe se, entry sirf model se (Lecture 13).");
  const allBear = ladder.length >= 3 && ladder.every(x => x.dir === -1);
  const allBull = ladder.length >= 3 && ladder.every(x => x.dir === 1);
  if (allBear || allBull) lines.push("Saaray bare timeframe " + (allBear ? "bearish" : "bullish") + " align hain — opposite side sirf short-term correction samjho, jab tak bare timeframe ka invalidation level break na ho.");
  // Monthly 50% Fib: Daily candles ko monthly closes me jod kar major swing ka 50%
  const d1 = csOf("D1");
  let monthly = null;
  if (d1.length >= 60) {
    const months = {};
    for (const c of d1) { const d = new Date(c.t * (c.t < 1e12 ? 1000 : 1)); const key = d.getUTCFullYear() + "-" + d.getUTCMonth(); if (!months[key]) months[key] = { h: c.h, l: c.l, c: c.c }; else { months[key].h = Math.max(months[key].h, c.h); months[key].l = Math.min(months[key].l, c.l); months[key].c = c.c; } }
    const ms = Object.values(months);
    if (ms.length >= 4) {
      const hi = Math.max(...ms.map(m => m.h)), lo = Math.min(...ms.map(m => m.l));
      const mid = (hi + lo) / 2;
      const last = ms[ms.length - 1], prev = ms[ms.length - 2];
      const above = last.c >= mid;
      const holdMonths = ms.slice(-3).filter(m => (m.c >= mid) === above).length;
      monthly = { hi, lo, mid, above, holdMonths, lastClose: last.c };
      lines.push("Monthly 50% Fib area " + mid.toFixed(2) + " (major swing " + lo.toFixed(2) + "–" + hi.toFixed(2) + "): price monthly close par is ke " + (above ? "upar" : "neeche") + " hai, pichlay mahinon me " + holdMonths + " monthly close isi taraf rahe. Video ka usool: monthly candle 50% ke paar close ho jaye to bottom-out/ABC correction wala idea invalid samjho; 50% ke upar rukna bottom-out ka ishara ho sakta hai lekin confirm nahi — range aur evidence chahiye.");
    }
  }
  // Daily golden zone 50/61.8/78.6
  let golden = null;
  if (d1.length >= 40) {
    const win = d1.slice(-120);
    const hi = Math.max(...win.map(c => c.h)), lo = Math.min(...win.map(c => c.l));
    const price = d1[d1.length - 1].c;
    const bearishDaily = dirOf("D1") === -1;
    // Bearish daily me retracement upar ki taraf: 61.8 = lo + 0.618*(hi-lo); bullish me ulta
    const g50 = lo + 0.5 * (hi - lo);
    const g618 = bearishDaily ? lo + 0.618 * (hi - lo) : hi - 0.618 * (hi - lo);
    const g786 = bearishDaily ? lo + 0.786 * (hi - lo) : hi - 0.786 * (hi - lo);
    golden = { hi, lo, g50, g618, g786, price };
    lines.push("Daily golden zone (50/61.8/78.6): 50% " + g50.toFixed(2) + " · 61.8% " + g618.toFixed(2) + " · 78.6% " + g786.toFixed(2) + " (Daily swing " + lo.toFixed(2) + "–" + hi.toFixed(2) + "). Video ka usool: reversal preparation ho to correction ko 61.8/78.6 par rukna chahiye; 61.8% body-close se break ho jaye to reversal idea kamzor/invalid, continuation ka risk barh jata hai. Ye zone marking hai, entry model se hi hogi.");
  }
  // Time-and-price momentum (Weekly)
  const w1 = csOf("W1");
  let momentum = null;
  if (w1.length >= 8) {
    const recent = w1.slice(-6);
    const net = recent[recent.length - 1].c - recent[0].o;
    const range = Math.max(...recent.map(c => c.h)) - Math.min(...recent.map(c => c.l));
    const avgBody = recent.reduce((s, c) => s + Math.abs(c.c - c.o), 0) / recent.length;
    const prevWin = w1.slice(-12, -6);
    const prevAvg = prevWin.length ? prevWin.reduce((s, c) => s + Math.abs(c.c - c.o), 0) / prevWin.length : null;
    momentum = { net, range, avgBody, prevAvg };
    if (prevAvg && avgBody < prevAvg * 0.7) lines.push("Time-and-price momentum: pichli weekly candles ki average body pehle se kam hai — move slow ho raha hai, momentum kamzor honay ka ishara ho sakta hai (video: 2 haftay ki up move 3 haftay me bhi wapas na aaye to momentum shift ka sign). Akela signal nahi, structure/MSS se confirm karo.");
    else lines.push("Time-and-price momentum: weekly move ki speed abhi wazeh kam nahi hui — momentum shift ka daawa nahi, structure hi faisla karega.");
    // Range mode
    if (range > 0 && Math.abs(net) < range * 0.35) lines.push("Range mode warning: Weekly price ek range ke andar zigzag kar rahi hai (impulse-correction). Range ke beech me trade nahi — kinaron par model/zone test ka wait karo, breakout fake-out bhi ho sakta hai.");
    // Fake-out label
    const lastW = w1[w1.length - 1], prior = w1.slice(-9, -1);
    const pHi = Math.max(...prior.map(c => c.h)), pLo = Math.min(...prior.map(c => c.l));
    if (lastW.h > pHi && lastW.c < pHi) lines.push("Fake-out label (Weekly): wick pichlay high " + pHi.toFixed(2) + " ke upar gayi lekin close wapas neeche — breakout confirm nahi, fake-out/test samjho. Body close paar ho tab hi break manna hai (Lecture 3/4).");
    if (lastW.l < pLo && lastW.c > pLo) lines.push("Fake-out label (Weekly): wick pichlay low " + pLo.toFixed(2) + " ke neeche gayi lekin close wapas upar — breakout confirm nahi, fake-out/test samjho. Body close paar ho tab hi break manna hai (Lecture 3/4).");
  }
  // Do-scenario plan (H1 support/resistance)
  const h1 = csOf("H1");
  let scenarios = null;
  if (h1.length >= 40) {
    const win = h1.slice(-120);
    const sup = Math.min(...win.map(c => c.l)), res = Math.max(...win.map(c => c.h));
    const price = h1[h1.length - 1].c;
    scenarios = { sup, res, price };
    lines.push("Do-scenario plan (H1): Scenario A — support " + sup.toFixed(2) + " hold kare to rally resistance " + res.toFixed(2) + " ki taraf mumkin, wahan bare timeframe supply/demand dekh kar faisla. Scenario B — support body-close se break + test ho to QML/Breaker par sell continuation ka plan (Lecture 4/28), targets pichlay lows. Dono me entry sirf SBT model se, pehle se trade nahi.");
  }
  lines.push("Triangle/wedge/diagonal: video me ye sirf marking/pattern tha — app me is par direct entry nahi, breakout ke baad five waves/MSS aur model confirm ho tab hi setup banta hai (Lecture 5/33: diagonal ki win ratio kam, zyada focus nahi).");
  lines.push("COT/fundamentals: video me COT par gold aur dollar dono me chhoti buying thi — conclusive nahi. Fundamentals dollar ke haq me hon to gold par pressure rehta hai, lekin ye information hai, signal nahi (Lecture 30-33). DXY correction aaye to gold me pullback aa sakta hai, phir bara bias dobara check karo.");
  return { bias, ladder, monthly, golden, momentum, scenarios, lines, signal: false, note: "Weekly Analysis sirf information/outlook hai, signal NAHI. Models 1-10 change nahi huay — entry, SL, TP hamesha model aur Lecture 16 conditions se. Profit ki guarantee nahi." };
}
global.SBTEngine = { weeklyOutlook, analyze, trackStructure, detectFailureOfSwing, detectHiddenStructure, tradeOutcome, classifyAdvance, detectAdvance, findPDArrays, firstUnsweptInducement, htfZonesFor, inducementSweepIdx, isDoji, levelActionNotes, mbZone, mssLevels, MSS_RISK_NOTE, retracementAt, sampleCandles, scanHistory, structureDirection, styleGuidance, TRADING_STYLES, zoneAt2, annotateValidInvalid, classifyBetween12, scoreFundamentals, vixRiskEnvironment, inflationPolicy, bondYield, cotInfo, momentumExhaustion, tradePlanCheck, B_GRADE_RISK_NOTE, H2_NOTE, VALID_INVALID_NOTE, FUNDAMENTALS_NOTE, COT_NOTE, MOMENTUM_NOTE, TRADE_PLAN_NOTE, FUNDAMENTAL_FACTORS };
if (typeof module !== "undefined" && module.exports) module.exports = global.SBTEngine;
})(typeof window !== "undefined" ? window : globalThis);
