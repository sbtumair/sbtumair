// SBT Umair Chat — jawab SIRF SBT Lectures 1-33 ke knowledge aur
// app ke live analysis (engine) se. Net/general knowledge se kuch nahi.
// Jo lectures me nahi parhaya gaya, wazeh kehna hai. Signal/guarantee nahi.
(function (global) {
"use strict";
const KB = [
["model 1","Model 1 (Lecture 8): BoS lazmi hai. Buy case: zone area of \"2\" par banti hai (lowest bearish close ki opening se lowest wick tak). Market zone test kare, testing candle zone ke neeche body close na kare, agli candle ki opening par buy, pehla target \"3\". Sell is ka ulta hai. Minimum RR 1:2 (Lecture 25), pending order nahi."],
["model 2","Model 2 (Lecture 8): BoS lazmi, aur BoS se pehle kam az kam ek bearish candle Mitigation Block ko overlap kare (buy case). Market MB test kare, testing candle MB ke neeche body close na kare, agli candle opening par buy, target \"3\". Doji ho to wick touch bhi valid hai, normal candle par body lazmi hai (Lecture 12)."],
["model 3","Model 3 (Lecture 9): BoS ho, FVG Mitigation Block ko overlap kare, market MB test kare, testing candle MB ke neeche body close na kare, agli candle opening par buy, target \"3\". Agar FVG MB test se pehle mitigate ho jaye to model invalid ho jata hai (Lecture 12)."],
["model 4","Model 4 (Lecture 11): BoS ke baad \"2\" par CISD/Order Block ho, sirf last/lowest candle ki opening se low tak mark karo (buy case). Zone test par testing candle neeche body close na kare, agli candle buy, target \"3\". OB ke liye FVG lazmi hai (Lecture 10)."],
["model 5","Model 5 (Lecture 11): BoS lazmi, Order Block BoS se pehle bana ho aur Mitigation Block ko overlap/touch kare. MB test lazmi hai, OB test lazmi nahi. Testing candle MB ke neeche body close na kare, agli candle buy, target \"3\"."],
["model 6","Model 6 / Reversal (Lecture 11): Weekly/Daily ka unmitigated Order Block mark karo. Market wahan pahunche to H1 par usi direction me MSS ka wait karo, phir H1 ke SBT models se trade lo. Agar 4 H1 candles zone ke paar close ho jayen to OB ignore kar do."],
["model 7","Model 7A/7B (Lecture 17): Inducement level \"2\" par hoti hai. 7A: MB ke neeche buy candle close, phir support sweep, \"2\" test, agli candle buy, target \"3\". 7B: independent support (SnD/OB/two-candle — FVG nahi) MB ko touch na kare, us ka sweep aur test ho, phir buy. Lecture 26: ek inducement ban jaye to jab tak us ka sweep nahi hota, nayi inducement count nahi hogi."],
["model 8","Model 8A/8B (Lecture 17): Model 7 jaisa hai lekin inducement level \"1\"/Mitigation Block par hoti hai. 8B me FVG/SnD/OB allowed hai; baqi har jagah FVG ko inducement nahi le sakte (Lecture 26). Sweep ke baad test aur agli candle opening entry, target \"3\"."],
["model 9","Model 9 (Lecture 17): Turtle Soup level \"2\" par. Inducement na ho, market \"2\" ke neeche next unmitigated PD array tak sweep kare, sweeping candle \"2\" ke neeche close na kare, agli candle buy, target \"3\". Neeche unmitigated PD array na ho to trade nahi leni. Tested PD array kaam nahi karega (Lecture 18)."],
["model 10","Model 10 (Lecture 17): Wahi turtle soup sweep level \"1\"/Mitigation Block par. Sweeping candle zone ke neeche close ho jaye to reclaim ka wait karo (wapas zone ke andar/upar close), phir agli candle opening par entry, target \"3\"."],
["bos","BoS — Break of Structure (Lecture 4): Ek candle ka body close \"3\" ke paar ho jaye to BoS confirm hota hai aur trend ki direction qaim rehti hai. Wick paar jana BoS nahi, wo sweep/fake out ho sakta hai. BoS ke baad naye 1-2-3 levels bante hain."],
["mss","MSS — Market Structure Shift / Change of Character (Lecture 4): Do consecutive candles ka body close \"2\" ke paar ho jaye to MSS hai, direction shift ho jati hai. Doosra tareeqa five waves ABCDE complete hona hai (Lecture 5). MSS ke baad trade wohi purane rules se Breaker/QML/Double areas par, lekin risk aadha (Lecture 28)."],
["mitigation block","Mitigation Block / MB (Lecture 7): \"1\" wala area, hamesha BoS ke baad banta hai. Buy marking: sab se unchi bullish candle ke close se us ke sab se unche wick tak — sirf wick wala hissa, body shamil NAHI. Sell marking ulta: sab se neeche bearish close se sab se neeche wick tak. Retracement ki lambi wicks ignore hoti hain. MB tab tak valid hai jab tak naya BoS na ho (Lecture 12). MSS ho jaye to yehi area QML zone ban jata hai."],
["inducement","Inducement / IDM (Lecture 17): Jab 5 no-trade conditions me se koi ho (Lecture 16) to direct Model 1-5 nahi, inducement ya liquidity sweep ka wait karo. IDM A level \"2\" par, IDM B independent support. Lecture 26 ka rule: ek inducement ban jaye to us ke sweep tak nayi inducement count nahi hogi. FVG ko inducement nahi le sakte (8B exception hai). Inducement mitigated ho ya unmitigated, dono kaam karte hain (Lecture 18)."],
["turtle soup","Turtle Soup / Liquidity Sweep (Lecture 4 aur 17): Price level ke paar wick se liquidity le kar wapas andar close ho jaye. Level \"2\" par Model 9, level \"1\"/MB par Model 10 banta hai. Sweep ke baad reclaim/test confirm ho tab entry hai."],
["fvg","Fair Value Gap / FVG (Lecture 9): Teen candles ke darmiyan imbalance wala gap. Model 3 me FVG ka MB ko overlap karna lazmi hai. FVG pehle mitigate ho jaye to Model 3 invalid (Lecture 12). FVG ko inducement nahi le sakte, sirf 8B me allowed hai (Lecture 17/26)."],
["order block","Order Block / OB (Lecture 10): CISD ke saath banta hai, OB ke liye FVG lazmi hai. SCOB single candle, MCOB multiple candles. Bara timeframe ka OB zyada strong hota hai. Model 4 me OB \"2\" par, Model 5 me OB MB ko overlap karta hai, Model 6 Weekly/Daily OB se hai (Lecture 11)."],
["supply demand","Supply/Demand zones (Lecture 7): PD arrays hain, lekin akelay kabhi trade nahi — hamesha structure ke saath. Demand buy area, supply sell area. Zone mitigated ho jaye to direct Model 1-5 nahi (Lecture 16). Pehli dafa kisi zone ko test karne se bani nayi zone entry ke liye invalid, breakeven ke liye valid hai (Lecture 29)."],
["conditions","5 No-Trade Conditions (Lecture 16): 1) PD array pehle mitigate ho chuka hai. 2) Bi-structural levels hain. 3) Koi PD array nahi hai. 4) Market target \"3\" laga chuki hai. 5) Raste me unmitigated OB/SnD aa jaye to foran breakeven, re-entry nahi. In me se ek bhi ho to direct Model 1-5 trade nahi — inducement/sweep ka wait ya MSS (Lecture 17)."],
["fib","Fibonacci (Lecture 19-21): Pehla target hamesha \"3\" hai, phir fib 141-161% safe target, 200% extended. Fib hamesha \"2\" se \"3\" par lagti hai, wick-to-wick, range hai pinpoint nahi. Retracement shallow 23-38% continuation ki nishani, deep 50-61.8% reversal ki taraf. Overextended wave ho to fib zone par PD array aur chhota timeframe model chahiye (Lecture 20)."],
["breakeven","Breakeven (Lecture 25/26): Target \"3\" hit ho jaye, ya raste me same-timeframe unmitigated PD array aa jaye, ya demand/supply candle tap ho jaye to usi candle par SL breakeven kar do. Inducement candle supply/demand bhi hoti hai, wahan breakeven lazmi hai. Breakeven hit ho jaye to re-entry nahi (Lecture 16 Condition 5), lekin ek hi trade ka wait karke dobara setup bane to le sakte ho (Lecture 27)."],
["risk lot","Risk aur Lot Size (Lecture 25): Maximum risk 0.5% se 2%, is se zyada kabhi nahi. Lot size har trade par SL pips se calculate hota hai. SL nearest PD array (mitigated ya unmitigated) ke paar rakho; PD array na ho to ek degree lower timeframe par dekho. Minimum RR 1:2 lazmi hai. MSS aur B-grade trade par risk aadha (Lecture 28/29). Daily loss max 3% (Lecture 33)."],
["directional","Directional Structure (Lecture 24): Internal 1(i)-2(i)-3(i) se impulse follow karo, entries isi se lo, lekin bias external structure ki direction me rakho. Directional me MSS count nahi hota. Minor directional aaye to purana bhool jao. Target \"3\" ke baad H1 se chhota directional ignore, H4 B-grade, Daily/Weekly B-grade lekin tradeable. Mini minor directional me trade nahi, weak hai (Lecture 26)."],
["five waves","Five Waves ABCDE (Lecture 5): Correction me paanch waves complete hon to ye MSS ka doosra tareeqa hai — direction shift ki confirmation. Five waves \"3\" confirm honay ke baad hi count hoti hain. Adhoori five waves par direction nahi badalti."],
["advance","Advance New Method (Lecture 28): Market \"3\" target laga kar return ho to testing ke waqt bani sab se neeche demand / sab se upar supply mark karo. Zone unmitigated ho aur testing candle paar body close na kare to agli candle opening entry. Mitigated ho to inducement/sweep wait, paar close ho to Model 7/8 dekho."],
["between","Trade Between \"1\" and \"2\" (Lecture 29): Market MB se paar aa jaye lekin \"1\" aur \"2\" ke darmiyan ho, aur lower timeframe me proper 1-2-3/SBT model para ho, testing candle zone ke paar close na kare to wahin se trade — ye B-category hai, risk aadha. H2 sirf H4 aligned ho tab use karo."],
["valid invalid","Valid/Invalid Zones (Lecture 29): Jo demand/supply/OB pehli dafa kisi doosri zone ko test karne ke nateejay me bane, wo entry ke liye invalid hai lekin breakeven ke liye valid hai. Aisi invalid zone \"2\" par ho to direct trade nahi — inducement/turtle soup ya MSS ka wait karo."],
["cot","COT (Lecture 30/33): Commitment of Traders, CFTC ka institutional data, Tuesday tak ka data Friday release hota hai (lag hai). Focus Non-Commercials (smart money) ke net position par — upar accumulation, neeche distribution. COT signal NAHI hai, sirf general information hai; smart money hamesha sahi nahi hoti, method ke against jaye to ignore karo."],
["vix","VIX / Risk Environment (Lecture 30): VIX 20 se upar ya upar ki taraf = fear, Risk Off — safe havens (gold, JPY, CHF, USD, US bonds) ki demand. VIX 20 se neeche = confidence, Risk On — stocks, crypto, AUD/NZD/CAD. Daily timeframe par dekho. Ye information hai, signal nahi."],
["fundamentals","Fundamentals (Lecture 30-32): Economic Health teen sectors — Growth (GDP, PMI, Retail Sales, Consumer Confidence), Labour (NFP, Unemployment, Jobless Claims, ADP, JOLTS), Inflation (CPI, PPI, PCE). Har data actual vs forecast par +1/0/-1 score, sab jod kar judge karo. Ek news par direction nikalna sab se bari ghalti hai. Inflation target 2%: upar hawkish/QT (rates barhao, currency strong, gold down), neeche dovish/QE (dollar weak, gold bullish). Bond price barhe to yield kam, price gire to yield barhe."],
["momentum","Momentum Exhaustion (Lecture 33): Target hit honay par retracement/profit taking expected hai. BoS ke foran baad teen deep corrections = three drive pattern, buyers/sellers thak rahe hain. Sir ne kaha in patterns ki win ratio bohat kam hai — zyada focus na karo, main structure/method par raho, MSS wazeh nazar aa jayega."],
["trade plan","Trade Plan (Lecture 33): Entry criteria par no exceptions, SL/TP pehle defined, risk 1% ya 2% fix, maximum daily loss 3%, journal aur weekend review lazmi, drawdown 10-15% ho to risk aadha jab tak breakeven. Trade se pehle teen sawal: entry kahan, exit kahan, profit booking kahan — jawab na aaye to trade nahi."],
["timeframe mta","Multiple Timeframe Analysis (Lecture 13-15): Marking Weekly/Daily ke unmitigated OBs se shuru karo, current structure H4/H1 par, H1 primary timeframe hai. Bara timeframe ke khilaf chhota timeframe ignore karo. Daily/Weekly area par pahuncho to H1 follow band, H1 shift ka wait karo (Lecture 14). Levels bohat qareeb hon aur tradeable distance na ho to trade nahi (Lecture 15)."],
["retracement","Retracement criteria (Lecture 3): Teen tareeqe — Two Candle, Inside Bar (mother candle), Engulfing Bar. Body closing lazmi hai, sirf wick count nahi hoti. Sab se bari ghalti retracement ko reversal samajhna hai. Bullish structure HH/HL, bearish LH/LL."],
["style","Trading Styles (Lecture 27): Intraday recommended hai — H1/H4 model par M5/M15/M30 me ek setup, pehla target H1 ka \"3\". Swing me \"3\" par partial + breakeven, hold till H1 MSS. Positional Daily/Weekly level se. Scalping sir recommend nahi karte, Hybrid bilkul nahi. Exact partial % subjective hai, fixed % parhaya nahi gaya."],
["psychology","Trading Psychology (Lecture 33): Teen pillars — Method, Risk Management, Psychology; sir ke hisab se psychology ka hissa sab se bara hai. Fear, greed, hope, regret aur cognitive biases (confirmation, loss aversion, recency, overconfidence) se bachna hai. Consistency = Edge × Discipline × Risk Management × Time, ek zero to result zero."],
["backtest","Backtesting (Lecture 29/31): Sir ki assignment ek saal gold backtesting hai — khud backtest karke verify karo, chand trades par faisla nahi hota, trading long-term game hai. Students ke results sir ke daaway hain, guarantee nahi."],
["hidden minor","Hidden/Minor Structure (Lecture 5/6): Mother candle ke range ke andar hidden structure banti hai. Practice ka tareeqa: marking karo, tally karo, ghaltiyan likho, dobara mark karo. App hidden structure ko auto-detect karti hai — chart par mother range box aur HS a/b/c marking, Structure Summary me line. Minor structure guidance hai."],
["qml breaker","QML / Breaker Block / Double Top-Bottom (Lecture 4): MSS ke baad ye teen areas banti hain. MSS ke baad trade inhi areas par wohi purane rules se hoti hai — PD array hai ya nahi, nahi to inducement/sweep, testing candle paar close na kare, agli candle entry, target \"3\", risk aadha (Lecture 28)."],
["overextended","OverExtended Wave (Lecture 20/21): Jab fib 23% aur 38% dono levels structural areas se door hon to wave overextended hai. Tab fib zone par PD array ya inducement/sweep chahiye aur chhote timeframe ka model lena hai. Fake demand invalid hoti hai."],
["sentiment","Sentiment (Lecture 2): Teen analysis hain — Technical, Fundamental, Sentiment. Teacher ka sentiment rule: takreeban 70% ya zyada retail buying me hon to market neeche ja sakti hai, 70% ya zyada selling me hon to upar (myfxbook jaisi retail positioning). Ye teacher ka rule hai, guarantee nahi; method ke baad sentiment ki zaroorat nahi parti. Bullish trend me sirf buying, bearish me sirf selling, sideways avoid karo."],
["basics session exotic","Basics (Lecture 1): Pehle demo, real account nahi. Exotic pairs trade nahi karne. Bid/ask/spread aur pip calculation lazmi hai. Analysis TradingView par, execution MT4/MT5 par. London + New York overlap me sab se zyada movement hoti hai, lekin koi fixed session lazmi nahi — setup bane to trade."],
["8 mechanisms liquidity","Market Movement ke 8 Mechanisms + Liquidity (Lecture 7): Market ya to 1 ke area se, 2 ke area se, darmiyan se, 2 ke neeche fake out/sweep ke baad, ya levels test kiye baghair BoS karke trend me jati hai; ya MSS ke baad teen areas (Breaker/QML/Double) me se kisi se, ya un par aaye baghair, opposite jati hai; ya proper MSS ke bawajood bullish continuation bhi ho sakti hai. Liquidity matlab opposite party ki mojoodgi — level tabhi chalega jab wahan liquidity ho. Institutions bara order partial orders me rakhti hain, wahi demand/supply zone banta hai. Supply/demand akelay kabhi nahi, lazmi structure ke saath."],
["anticipating reversal","Anticipating Reversal (Lecture 21): Bare timeframe ka fib target hit ho, setup/inducement na bane aur zone ke neeche (buy case) close aaye to reversal anticipate karo — tayyari hai, foran trade nahi. Deep retracement pehli wave me ho to five waves/MSS ka early indication hai. 23% aur 38% alag alag check karo; 23% par PD array na ho to inducement lazmi. Previous demand ko test karke bani demand invalid/fake hai."],
["failure of swing","Failure of Swing (Lecture 24): Market 3 lagaye lekin BoS na banaye to momentum fade ki nishani hai — impulse kamzor ho raha hai, ehtiyat karo, zabardasti continuation trade nahi."],
["model 7a","Model 7A (Lecture 17): IDM A level 2 par — MB ke neeche buy candle close (buy case), us support ka sweep, phir 2 ka test, testing candle paar body close na kare, agli candle opening buy, target 3. Lecture 26: pehli inducement ke sweep tak nayi inducement count nahi."],
["model 7b","Model 7B (Lecture 17): IDM B BoS se pehle independent support hai, MB se overlap bilkul nahi, aur FVG 7B me nahi hai (SnD/OB/two-candle chalega). Sweep + 2 test, testing candle paar close na kare, agli candle buy, target 3."],
["model 8a","Model 8A (Lecture 17): Inducement A level 1/Mitigation Block par — wahi kaam jo 7A level 2 par karta hai. Sweep ke baad MB test, testing candle paar body close na kare, agli candle entry, target 3."],
["model 8b","Model 8B (Lecture 17): Inducement B level 1/MB par, aur 8B me FVG bhi chalega (7B se farq). Sweep + MB test, testing candle paar close na kare, agli candle entry, target 3."],
["phase impulse","Following Impulse (Lecture 22/23): Phase A ka target \"3\" hai. \"3\" ke baad BoS ho jaye to Phase B unlock hota hai, fib 141-161 target. Chhota timeframe entry sirf compulsion par, M1 recommended nahi. Bara timeframe setup ideal hai."]
];
function norm(q){return String(q||"").toLowerCase()
 .replace(/تیس|30\s*منٹ/g," m30 ").replace(/پندرہ/g," m15 ").replace(/پانچ/g," m5 ")
 .replace(/ایک گھنٹہ|1\s*گھنٹہ/g," h1 ").replace(/چار گھنٹے|4\s*گھنٹے/g," h4 ")
 .replace(/ڈیلی|روزانہ/g," d1 ").replace(/ہفتہ|ویکلی/g," w1 ")
 .replace(/بائس|سمت/g," bias ").replace(/بیئرش|مندی/g," bearish ").replace(/بلش|تیزی/g," bullish ")
 .replace(/شفٹ/g," shift ").replace(/ایکٹیو/g," active ").replace(/فارمنگ/g," forming ")
 .replace(/[^a-z0-9\u0600-\u06FF ]/g," ").replace(/\s+/g," ").trim();}
function detectTF(q,fallback){
 if(/\bm5\b|5 ?min|paanch minute/.test(q))return "M5";
 if(/\bm15\b|15 ?min|pandrah/.test(q))return "M15";
 if(/\bm30\b|30 ?min|tees minute|aadha ghanta/.test(q))return "M30";
 if(/\bh2\b|2 ?hour|2 ?ghant/.test(q))return "H2";
 if(/\bh4\b|4 ?hour|chaar ghant/.test(q))return "H4";
 if(/\bh1\b|1 ?hour|ek ghanta|hourly/.test(q))return "H1";
 if(/\bd1\b|daily|rozana/.test(q))return "D1";
 if(/\bw1\b|weekly|hafta/.test(q))return "W1";
 return fallback||"H1";
}
function fmt(n){return n==null||!isFinite(n)?"—":Number(n).toFixed(2);}
function setupLine(s,tf){
 const pl=s.status==="ACTIVE"?s:(s.planned||{});
 let t=(tf?tf+" ":"")+s.model+" "+(s.dir===1?"BUY":"SELL")+" — "+s.status;
 if(pl.entry!=null)t+=" | Entry "+fmt(pl.entry)+" SL "+fmt(pl.sl)+" TP "+fmt(pl.tp1)+(pl.tpEstimate?" (ESTIMATE)":"");
 if(s.zone)t+=" | Zone "+fmt(Math.min(s.zone.bottom,s.zone.top))+"–"+fmt(Math.max(s.zone.bottom,s.zone.top));
 return t;
}
function biasAnswer(tf,a,ctx){
 if(!a)return tf+" ka live analysis abhi load nahi hua. Trades tab khol kar scan honay do, phir dobara poochho — main andazay se jawab nahi dunga.";
 if(a.dir!==1&&a.dir!==-1)return tf+" ki direction abhi confirm nahi hui — structure clear honay ka wait karo, confusion ho to trade nahi leni (Lecture 15).";
 const side=a.dir===1?"BULLISH (buyer side)":"BEARISH (seller side)";
 const ev=a.lastEvent;
 const shifted=ev&&(ev.kind==="MSS"||ev.kind==="MSS5");
 let out=tf+" par bias abhi "+side+" hai"+(shifted?" — aakhri event MSS tha, yani bias shift ho kar is side par aaya hai":" — opposite MSS nahi hua, is liye shift nahi hua")+".\n\nWajah (lectures se):\n• "+(a.dirReason||"Structure ki direction yahi hai.");
 if(a.structureInfo&&a.structureInfo.followNote)out+="\n• "+a.structureInfo.followNote;
 if(a.p1)out+="\n• Levels: 1 = "+fmt(a.p1.price)+(a.p2?", 2 (protected) = "+fmt(a.p2.price):"")+(a.p3?", 3 = "+fmt(a.p3.price):", 3 abhi confirm nahi");
 if(a.mb)out+="\n• Mitigation Block: "+fmt(Math.min(a.mb.bottom,a.mb.top))+"–"+fmt(Math.max(a.mb.bottom,a.mb.top))+" (wick-only, Lecture 7)";
 if(a.lastEvent)out+="\n• Aakhri event: "+(a.lastEvent.label||a.lastEvent.kind||a.lastEvent.type)+" "+fmt(a.lastEvent.price)+" par";
 out+="\n• Live price: "+fmt(ctx.price||a.lastPrice);
 out+="\n\nBias kab shift hoga: opposite side par MSS ho — do consecutive candles \"2\" ke paar body close karen ya five waves complete hon (Lecture 4/5). Sirf retracement ya wick sweep se bias nahi badalta, retracement ko reversal samajhna sab se bari ghalti hai (Lecture 3).";
 const ss=a.setups||[];
 if(ss.length)out+="\n\n"+tf+" setups:\n"+ss.map(s=>"• "+setupLine(s)).join("\n");
 return out;
}
function answerChat(question,ctx){
 ctx=ctx||{};const q=norm(question);
 if(!q)return "Sawal likho — maslan: \"M30 par bias shift hua hai ya abhi bearish hai?\" ya \"Model 7B kya hai?\"";
 if(/^(salam|assalam|hello|hi|hey)/.test(q))return "Wa alaikum assalam Umair. Main sirf SBT Lectures 1-33 ke knowledge aur app ke live analysis se jawab deta hun. Poochho maslan: M30 bias, active trades, koi model, ya fundamentals ka haal.";
 const analyses=ctx.analyses||{};
 const tf=detectTF(q,ctx.tf||"H1");
 const a=analyses[tf]||null;
 // Live sawal
 if(/bias|direction|shift|bearish|bullish|trend|structure.*(kya|haal)|side/.test(q)&&!/model|kya hota|define|matlab/.test(q)){
   return biasAnswer(tf,a,ctx);
 }
 if(/active|chal rahi|running trade/.test(q)){
   const lines=[];
   Object.keys(analyses).forEach(t=>{(analyses[t].setups||[]).filter(s=>s.status==="ACTIVE").forEach(s=>lines.push("• "+setupLine(s,t)));});
   if(!lines.length)return "Abhi kisi timeframe par ACTIVE trade confirm nahi hai (jo scan ho chuka hai us ke hisab se). FORMING setup ki baqi condition poori honay par hi wo ACTIVE hoga — testing candle zone test kare aur paar body close na kare, phir agli candle opening entry (Lecture 8). Trades tab par har timeframe ka haal dikhta hai.";
   return "Abhi ACTIVE trades ye hain:\n"+lines.join("\n")+"\n\nYaad rakho: pehla target \"3\" hai, raste me unmitigated PD array aaye to breakeven (Lecture 16/25). Ye analysis hai, signal ya guarantee nahi.";
 }
 if(/forming|ban raha|setup.*(kya|konsa|kaun)/.test(q)){
   if(!a)return tf+" ka analysis abhi load nahi hua, Trades tab khol kar scan honay do.";
   const ss=a.setups||[];
   if(!ss.length)return a.noSetupReason||(tf+" par abhi koi setup nahi ban raha. Structure ka wait karo — BoS ke baad zone test par model bane ga (Lecture 8).");
   return tf+" par setups:\n"+ss.map(s=>"• "+setupLine(s)+(s.completion?"\n  Baqi condition: "+s.completion:"")).join("\n");
 }
 if(/blocked|kyun nahi|trade kyun|no trade/.test(q)){
   if(a&&(a.setups||[]).some(s=>s.status==="BLOCKED"||s.status==="INVALID")){
     return tf+" par blocked setups ki wajah:\n"+a.setups.filter(s=>s.status==="BLOCKED"||s.status==="INVALID").map(s=>"• "+s.model+": "+(s.whyNotActive||s.completion||"condition poori nahi")).join("\n")+"\n\n5 no-trade conditions Lecture 16 me hain — ek bhi ho to direct trade nahi, inducement/sweep ka wait (Lecture 17).";
   }
   const kb=KB.find(k=>k[0]==="conditions");return kb[1];
 }
 if(/entry|sl |stop loss|tp |target|levels/.test(q)&&a&&(a.setups||[]).length){
   return tf+" ke levels:\n"+a.setups.map(s=>"• "+setupLine(s)).join("\n")+"\n\nSL nearest PD array ke paar, minimum RR 1:2, risk 0.5-2% (Lecture 25). Planned levels FORMING par hain, confirmation ke baghair entry nahi.";
 }
 if(/fundamental|cot|vix|open interest|expect|news/.test(q)){
   if(ctx.fundText)return ctx.fundText+"\n\nSir ka usool: ek news par direction nahi, Technical + COT + Risk + Economic Health ka combination (Lecture 30). Ye information hai, signal nahi.";
   const kb=KB.find(k=>/cot|vix|fundamentals/.test(q)&&k[0].includes(q.match(/cot|vix|fundamental/)[0].slice(0,3)))||KB.find(k=>k[0]==="fundamentals");
   return kb[1]+"\n\nLive data ke liye Fundamentals tab kholo, wahan auto data aur \"ab kya expect hai\" summary hai.";
 }
 if(/demand|supply/.test(q)&&/valid|kab tak|haal/.test(q)&&ctx.htfText)return ctx.htfText;
 // Model number seedha
 const mm=q.match(/model\s*(10|[1-9])(?!\d)\s*([ab])?/);
 if(mm){
   const key="model "+mm[1];
   const kb=KB.find(k=>k[0]===key);
   if(kb)return kb[1];
 }
 // Knowledge search: token overlap
 const words=q.split(" ").filter(w=>w.length>2&&!["kya","hai","hota","matlab","batao","lecture","mein","aur","ka","ki","ke"].includes(w));
 let best=null,bestScore=0;
 KB.forEach(k=>{
   const hay=(k[0]+" "+k[1]).toLowerCase();let score=0;
   words.forEach(w=>{if(k[0].includes(w))score+=3;else if(hay.includes(w))score+=1;});
   if(score>bestScore){bestScore=score;best=k;}
 });
 if(best&&bestScore>=4)return best[1];
 return "Ye baat SBT Lectures 1-33 me nahi parhayi gayi, is liye main apni taraf se ya net se jawab nahi dunga. Lectures ke andar ka sawal poochho — maslan kisi timeframe ka bias, active/forming setups, koi model (1-10), BoS/MSS, inducement, fib, risk, COT ya fundamentals.";
}
global.SBTChat={answerChat,KB,detectTF};
if(typeof module!=="undefined"&&module.exports)module.exports={answerChat,KB,detectTF};
})(typeof window!=="undefined"?window:globalThis);
