// SBT Umair Chat — Expert Advisor (Umair approval 16 Dec 2026): mashwara
// live analysis + SBT Lectures 1-33 ke rules se, wajah ke saath.
// Profit guarantee kabhi nahi, final faisla user ka hai.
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
["hidden minor","Hidden/Minor Structure (Lecture 5/6): Mother candle ke range ke andar hidden structure banti hai. Practice ka tareeqa: marking karo, tally karo, ghaltiyan likho, dobara mark karo. App hidden structure ko auto-detect karti hai — chart par proper five waves 1(a)-2(b)-3(c)-4(d)-5(e) gin kar marking; 5 complete ho to hidden hi main structure ban jata hai, peeche wala aur purana MB khatam, naye par shift, Structure Summary me line. Minor structure guidance hai."],
["qml breaker","QML / Breaker Block / Double Top-Bottom (Lecture 4): MSS ke baad ye teen areas banti hain. MSS ke baad trade inhi areas par wohi purane rules se hoti hai — PD array hai ya nahi, nahi to inducement/sweep, testing candle paar close na kare, agli candle entry, target \"3\", risk aadha (Lecture 28)."],
["overextended","OverExtended Wave (Lecture 20/21): Jab fib 23% aur 38% dono levels structural areas se door hon to wave overextended hai. Tab fib zone par PD array ya inducement/sweep chahiye aur chhote timeframe ka model lena hai. Fake demand invalid hoti hai."],
["sentiment","Sentiment (Lecture 2): Teen analysis hain — Technical, Fundamental, Sentiment. Teacher ka sentiment rule: takreeban 70% ya zyada retail buying me hon to market neeche ja sakti hai, 70% ya zyada selling me hon to upar (myfxbook jaisi retail positioning). Ye teacher ka rule hai, guarantee nahi; method ke baad sentiment ki zaroorat nahi parti. Bullish trend me sirf buying, bearish me sirf selling, sideways avoid karo."],
["basics session exotic","Basics (Lecture 1): Pehle demo, real account nahi. Exotic pairs trade nahi karne. Bid/ask/spread aur pip calculation lazmi hai. Analysis TradingView par, execution MT4/MT5 par. London + New York overlap me sab se zyada movement hoti hai, lekin koi fixed session lazmi nahi — setup bane to trade."],
["8 mechanisms liquidity","Market Movement ke 8 Mechanisms + Liquidity (Lecture 7): Market ya to 1 ke area se, 2 ke area se, darmiyan se, 2 ke neeche fake out/sweep ke baad, ya levels test kiye baghair BoS karke trend me jati hai; ya MSS ke baad teen areas (Breaker/QML/Double) me se kisi se, ya un par aaye baghair, opposite jati hai; ya proper MSS ke bawajood bullish continuation bhi ho sakti hai. Liquidity matlab opposite party ki mojoodgi — level tabhi chalega jab wahan liquidity ho. Institutions bara order partial orders me rakhti hain, wahi demand/supply zone banta hai. Supply/demand akelay kabhi nahi, lazmi structure ke saath."],
["anticipating reversal","Anticipating Reversal (Lecture 21): Bare timeframe ka fib target hit ho, setup/inducement na bane aur zone ke neeche (buy case) close aaye to reversal anticipate karo — tayyari hai, foran trade nahi. Deep retracement pehli wave me ho to five waves/MSS ka early indication hai. 23% aur 38% alag alag check karo; 23% par PD array na ho to inducement lazmi. Previous demand ko test karke bani demand invalid/fake hai."],
["failure of swing","Failure of Swing (Lecture 24): Market confirm shuda \"3\" target tak dobara jaye lekin \"3\" ke paar body close (BoS) na banaye aur retracement ke saath wapas murr jaye to momentum fade ki nishani hai — impulse kamzor ho raha hai, ehtiyat karo, zabardasti continuation trade nahi. Ye akeli direction nahi badalti; side MSS (do closes \"2\" ke paar ya five waves complete) par badalti hai. App har timeframe par isay auto-detect karti hai — poochho \"4h pr failure of swing hoi ha\" to haan/na wajah aur levels ke saath jawab milega."],
["model 7a","Model 7A (Lecture 17): IDM A level 2 par — MB ke neeche buy candle close (buy case), us support ka sweep, phir 2 ka test, testing candle paar body close na kare, agli candle opening buy, target 3. Lecture 26: pehli inducement ke sweep tak nayi inducement count nahi."],
["model 7b","Model 7B (Lecture 17): IDM B BoS se pehle independent support hai, MB se overlap bilkul nahi, aur FVG 7B me nahi hai (SnD/OB/two-candle chalega). Sweep + 2 test, testing candle paar close na kare, agli candle buy, target 3."],
["model 8a","Model 8A (Lecture 17): Inducement A level 1/Mitigation Block par — wahi kaam jo 7A level 2 par karta hai. Sweep ke baad MB test, testing candle paar body close na kare, agli candle entry, target 3."],
["model 8b","Model 8B (Lecture 17): Inducement B level 1/MB par, aur 8B me FVG bhi chalega (7B se farq). Sweep + MB test, testing candle paar close na kare, agli candle entry, target 3."],
["partial","Partial Close (Lecture 25/27): Partial close subjective hai — sir ne exact percentage nahi parhayi, main invent nahi karunga. Usool ye hai: pehla target \"3\" hai, wahan partial + breakeven aam plan hai (swing style, Lecture 27), aur final outcome kam az kam 1:2 RR lazmi hai (Lecture 25). Apna partial plan trade se pehle likho, beech me badlo mat."],
["currency strength","Currency Strength / USD Score (Lecture 30-32): Har currency ke economic data ko actual vs forecast par +1/0/-1 score karke jodte hain. USD score positive/strong ho to aam tor par gold par pressure, negative/weak ho to gold ko support milta hai — lekin ye background information hai, signal nahi. Ek news par direction nikalna sab se bari ghalti hai; Technical + COT + Risk + Economic Health ka combination dekho. Live USD score Fundamentals tab par hai aur mere mukammal jawab me bhi aata hai."],
["rr reward","RR / Risk-Reward (Lecture 25): Minimum RR 1:2 lazmi hai — is se kam ho to trade reject karo, chahe setup kitna hi acha lage. Pehla target \"3\" hai, phir fib 141-161. Risk 0.5-2% se zyada kabhi nahi, MSS/B-grade par risk aadha (Lecture 28/29)."],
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
 if(/\bm15\b|\b15m\b|15 ?min|pandrah/.test(q))return "M15";
 if(/\bm30\b|\b30m\b|30 ?min|tees minute|aadha ghanta/.test(q))return "M30";
 if(/\bm5\b|\b5m\b|5 ?min|paanch minute/.test(q))return "M5";
 if(/\bh2\b|\b2h\b|2 ?hour|2 ?ghant/.test(q))return "H2";
 if(/\bh4\b|\b4h\b|4 ?hour|chaar ghant/.test(q))return "H4";
 if(/\bh1\b|\b1h\b|1 ?hour|ek ghanta|hourly/.test(q))return "H1";
 if(/\bd1\b|\b1d\b|daily|rozana/.test(q))return "D1";
 if(/\bw1\b|\b1w\b|weekly|hafta/.test(q))return "W1";
 return fallback||"H1";
}
function hasExplicitTF(q){
 return /\b(m5|5m|m15|15m|m30|30m|h1|1h|h2|2h|h4|4h|d1|1d|w1|1w)\b|5 ?min|15 ?min|30 ?min|1 ?hour|2 ?hour|4 ?hour|ghant|daily|weekly|hourly|rozana|hafta|pandrah|aadha ghanta/.test(q);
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
// ===== Expert Advisor (Umair ki approval 16 Dec 2026) =====
// Faisla live analysis se: structure/bias, HTF alignment, setups
// (ACTIVE/FORMING/BLOCKED), Lecture 16 conditions, five waves, hidden
// structure, news time, fundamentals expectation. Rules lectures ke
// andar; profit guarantee kabhi nahi; final faisla user ka hai.
function isEnglish(q){return /\b(should|what|is|the|buy|sell|trade|wait|now|advice|think|good|time)\b/.test(q)&&!/\b(kya|hai|banti|karun|lun|abhi|mashwara|chahiye|nahi|par|mein)\b/.test(q);}
function dirWord(d,en){return d===1?(en?"BUY":"BUY"):(en?"SELL":"SELL");}
function biasWord(d,en){return d===1?(en?"bullish":"bullish (buyer side)"):(en?"bearish":"bearish (seller side)");}
function expertAdvice(tf,a,ctx,askedDir,en){
 const L=en?{verdict:"Verdict",why:"Why",levels:"Levels",change:"What would change this",risk:"Risk",wait:"WAIT — do not trade yet",no:"NO",yes:"YES"}
           :{verdict:"Faisla",why:"Wajah",levels:"Levels",change:"Faisla kab badlega",risk:"Risk",wait:"WAIT — abhi trade NAHI leni",no:"NAHI",yes:"HAAN"};
 const foot=en?"\n\nThis is advice based on SBT lecture rules and live analysis — not a signal and no profit guarantee. The final decision is yours. Risk 0.5–2% maximum, minimum RR 1:2 (Lecture 25)."
              :"\n\nYe mashwara SBT lectures ke rules aur live analysis par hai — signal ya profit ki guarantee nahi hai. Final faisla tumhara apna hai. Risk 0.5–2% se zyada kabhi nahi, minimum RR 1:2 lazmi hai (Lecture 25).";
 if(!a)return (en?tf+" live analysis has not loaded yet, so I will not guess. Open the Trades tab, let the scan finish, then ask again."
                  :tf+" ka live analysis abhi load nahi hua, is liye main andazay se mashwara nahi dunga. Trades tab kholo, scan mukammal honay do, phir dobara poochho.")+foot;
 const analyses=ctx.analyses||{};
 const price=ctx.price||a.lastPrice;
 const setups=a.setups||[];
 const active=setups.filter(s=>s.status==="ACTIVE");
 const forming=setups.filter(s=>s.status==="FORMING");
 const blocked=setups.filter(s=>s.status==="BLOCKED"||s.status==="INVALID");
 const failed=(a.conditions||[]).filter(c=>c.pass===false);
 // HTF alignment (Lecture 13-15: bara timeframe pehle)
 const htfOrder=["W1","D1","H4","H2","H1","M30","M15","M5"];
 const myRank=htfOrder.indexOf(tf);
 const htfs=htfOrder.slice(0,myRank).filter(t=>analyses[t]&&(analyses[t].dir===1||analyses[t].dir===-1));
 const htfAligned=htfs.filter(t=>analyses[t].dir===a.dir);
 const htfAgainst=htfs.filter(t=>analyses[t].dir!==a.dir);
 // News (high impact USD)
 let newsLine=null,newsBlock=false;
 const now=ctx.now||Date.now();
 const nx=(ctx.news||[]).filter(x=>x&&isFinite(x.t)).sort((x,y)=>x.t-y.t).find(x=>x.t>now-5*60*1000);
 if(nx){
   const mins=Math.round((nx.t-now)/60000);
   const when=new Date(nx.t).toLocaleTimeString("en-GB",{timeZone:"Asia/Karachi",hour:"2-digit",minute:"2-digit"});
   if(mins<=15&&mins>=-5){newsBlock=true;newsLine=en?("High-impact USD news \""+nx.title+"\" at "+when+" PKT ("+(mins>0?mins+" min away":"just released")+"). Do not trade into it — spread/slippage can spike; wait for structure to confirm after the news.")
                                                       :("High-impact USD news \""+nx.title+"\" "+when+" PKT par hai ("+(mins>0?mins+" minute reh gaye":"abhi aayi hai")+"). Is par trade mat karo — spread/slippage barh sakta hai; news ke baad structure confirm karke hi setup dekho.");}
   else if(mins<=120)newsLine=en?("Next high-impact USD news: \""+nx.title+"\" at "+when+" PKT ("+mins+" min away) — plan breakeven/exit before it.")
                                  :("Agli high-impact USD news: \""+nx.title+"\" "+when+" PKT ("+mins+" minute baqi) — us se pehle breakeven/exit ka plan rakho.");
 }
 // Fundamentals expectation (sirf information, signal nahi — Lecture 30)
 let fundLine=null,usdLine=null;
 if(ctx.fundText){
   const lines=String(ctx.fundText).split("\n").map(s=>s.trim()).filter(Boolean);
   const m=lines.filter(s=>/expect|risk off|risk on/i.test(s)&&s.length>25);
   if(m.length)fundLine=(en?"Expectation (information only, not a signal): ":"Expectation (sirf information, signal nahi): ")+m[0].slice(0,300);
   const u=lines.find(s=>/USD score|USD Economic Score|Total score/i.test(s));
   if(u)usdLine=(en?"Currency strength — ":"Currency strength — ")+u.slice(0,220);
 }
 const why=[];
 why.push(tf+" "+(en?"bias is":"bias")+" "+biasWord(a.dir,en)+(a.dirReason?" — "+a.dirReason:""));
 if(htfs.length)why.push((en?"Higher timeframes: ":"Bare timeframes: ")+htfs.map(t=>t+" "+biasWord(analyses[t].dir,en)).join(", ")+(htfAgainst.length?(en?". Against "+tf+": "+htfAgainst.join(", ")+" — higher timeframe wins, be careful (Lecture 13-15).":". "+tf+" ke khilaf: "+htfAgainst.join(", ")+" — bara timeframe pehle hai, ehtiyat karo (Lecture 13-15)."):(en?". All aligned with "+tf+" — cleaner picture (Lecture 13).":". Sab "+tf+" ke saath aligned hain — picture saaf hai (Lecture 13).")));
 if(a.p1||a.p2||a.p3)why.push((en?"Structure levels: ":"Structure levels: ")+[a.p1?"1 = "+fmt(a.p1.price):null,a.p2?"2 (protected) = "+fmt(a.p2.price):null,a.p3?"3 = "+fmt(a.p3.price):(en?"3 not confirmed yet":"3 abhi confirm nahi")].filter(Boolean).join(", ")+(price?" | "+(en?"live price":"live price")+" "+fmt(price):""));
 if(a.mb)why.push((en?"Mitigation Block (wick-only, Lecture 7): ":"Mitigation Block (wick-only, Lecture 7): ")+fmt(Math.min(a.mb.bottom,a.mb.top))+"–"+fmt(Math.max(a.mb.bottom,a.mb.top)));
 if(a.zone2)why.push((en?"Area of 2 zone: ":"Area of 2 zone: ")+fmt(Math.min(a.zone2.bottom,a.zone2.top))+"–"+fmt(Math.max(a.zone2.bottom,a.zone2.top)));
 if(a.failureOfSwing&&(a.failureOfSwing.detected||a.failureOfSwing.state==="pending-attempt"))why.push((en?"Failure of swing (Lecture 24): ":"Failure of swing (Lecture 24): ")+a.failureOfSwing.reason);
 if(a.fiveWaves&&a.fiveWaves.status)why.push(a.fiveWaves.status);
 if(a.hiddenStructure&&a.hiddenStructure.status)why.push(a.hiddenStructure.status);
 if(failed.length)why.push((en?"Lecture 16 no-trade condition(s) active: ":"Lecture 16 ki no-trade condition lagi hai: ")+failed.map(c=>c.label).join("; ")+(en?" — no direct Model 1–5 trade, wait for inducement/sweep (Lecture 17).":" — direct Model 1–5 trade nahi, inducement/sweep ka wait karo (Lecture 17)."));
 if(!newsLine)newsLine=en?"No high-impact USD news in the next 2 hours (jo calendar load hai us ke hisab se).":"Aglay 2 ghantay me koi high-impact USD news nahi hai (jo calendar load hai us ke hisab se).";
 if(newsLine)why.push(newsLine);
 const lnCtx=lastNewsEvents(ctx);
 if(lnCtx&&lnCtx.events.length){
   const e0=lnCtx.events[0];
   why.push((en?"Last news result: ":"Pichli news ka result: ")+lastNewsLine(e0,en)+(lnCtx.events.length>1?(en?". Overall surprise score ":" . Majmooi surprise score ")+(lnCtx.score>0?"+":"")+lnCtx.score+(en?" (Lecture 31).":" (Lecture 31)."):""));
 }
 if(usdLine)why.push(usdLine);
 if(fundLine)why.push(fundLine);
 if(!usdLine&&!fundLine)why.push(en?"Fundamentals data has not loaded yet — open the Fundamentals tab once, then ask again for USD score + expectation.":"Fundamentals data abhi load nahi hua — Fundamentals tab ek dafa kholo, phir dobara poochho, USD score + expectation bhi shamil hoga.");
 // Faisla
 let verdict,levels=[],change=[];
 const want=askedDir; // 1 buy, -1 sell, 0 koi bhi
 const pick=list=>list.find(s=>!want||s.dir===want)||null;
 const act=pick(active),form=pick(forming);
 if(newsBlock){
   verdict=L.wait+(en?" — news is too close.":" — news bohat qareeb hai.");
   change.push(en?"After the news, if structure confirms (BoS/MSS candle close) and a model completes, ask again.":"News ke baad structure confirm ho (BoS/MSS candle close) aur model complete ho to dobara poochho.");
 }else if(act){
   verdict=L.yes+" — "+tf+" par "+dirWord(act.dir,en)+" "+(en?"is ACTIVE":"ACTIVE hai")+" ("+act.model+")."+(act.caution?(en?" But there is a CAUTION — read it below, half risk is wiser.":" Lekin CAUTION hai — neeche parho, risk aadha rakhna behtar hai."):"");
   levels.push(setupLine(act,tf));
   if(act.rr1!=null)levels.push("RR 1:"+Number(act.rr1).toFixed(2)+(act.rrVerdict?" — "+act.rrVerdict:""));
   if(act.caution)why.push(act.caution);
   change.push(en?"First target is \"3\"; if an unmitigated PD array comes in the path or \"3\" hits, move SL to breakeven (Lecture 16/25). Zone closing beyond = setup finished."
                 :"Pehla target \"3\" hai; raste me unmitigated PD array aaye ya \"3\" hit ho to SL breakeven kar do (Lecture 16/25). Zone ke paar body close ho jaye to setup khatam.");
 }else if(active.length&&want){
   verdict=L.no+" — "+tf+" par "+dirWord(want,en)+" "+(en?"is not the trade; the ACTIVE setup is the opposite side:":"nahi banti; ACTIVE setup opposite side ka hai:")+" "+active.map(s=>s.model+" "+dirWord(s.dir,en)).join(", ")+".";
   levels=active.map(s=>setupLine(s,tf));
   change.push(en?"Your side needs an MSS first (two closes beyond \"2\" or five waves complete, Lecture 4/5), then a model on that side."
                 :"Tumhari side ke liye pehle MSS chahiye (do candle close \"2\" ke paar ya five waves complete, Lecture 4/5), phir us side ka model.");
 }else if(form){
   verdict=L.wait+" — "+tf+" par "+dirWord(form.dir,en)+" ka setup FORMING hai ("+form.model+"), "+(en?"confirmation is still pending. Entering early is against the method.":"confirmation baqi hai. Pehle ghusna method ke khilaf hai.");
   levels.push(setupLine(form,tf)+(en?" (planned, unconfirmed)":" (planned hai, confirm nahi)"));
   const pl=form.planned||{};
   if(pl.rr1!=null)levels.push((en?"Planned RR 1:":"Planned RR 1:")+Number(pl.rr1).toFixed(2));
   if(form.completion)change.push(form.completion);
   if(form.caution)why.push(form.caution);
 }else if(want&&want!==a.dir){
   verdict=L.no+" — "+tf+" par "+dirWord(want,en)+" "+(en?"does not make sense right now; bias is":"abhi nahi banti; bias")+" "+biasWord(a.dir,en)+(en?". Trading against structure is against Lecture 13.":". Structure ke khilaf trade Lecture 13 ke khilaf hai.");
   if(blocked.length)why.push((en?"Blocked setup(s): ":"Blocked setup: ")+blocked.map(s=>s.model+" "+dirWord(s.dir,en)+" — "+(s.whyNotActive||s.completion||"")).join(" | "));
   change.push(en?"Wait for an MSS to your side (two closes beyond \"2\""+(a.p2?" "+fmt(a.p2.price):"")+" or five waves complete), then a proper model — or trade only the "+biasWord(a.dir,en)+" side when its model completes."
                 :"Apni side ke MSS ka wait karo (do candle close \"2\""+(a.p2?" "+fmt(a.p2.price):"")+" ke paar ya five waves complete), phir proper model — ya sirf "+biasWord(a.dir,en)+" side ka model complete honay par wahi lo.");
 }else{
   verdict=L.wait+" — "+tf+" par "+(en?"no confirmed setup right now. Bias is":"abhi koi confirmed setup nahi hai. Bias")+" "+biasWord(a.dir,en)+(en?", so only look for ":" hai, is liye sirf ")+dirWord(a.dir,en)+(en?" models, and only when one completes.":" model dekho, wo bhi complete honay par.");
   if(a.noSetupReason)why.push(a.noSetupReason);
   if(blocked.length)why.push((en?"Blocked: ":"Blocked hai: ")+blocked.map(s=>s.model+" "+dirWord(s.dir,en)+" — "+(s.whyNotActive||s.completion||"")).join(" | "));
   if(forming.length)levels=forming.map(s=>setupLine(s,tf)+(en?" (planned)":" (planned)"));
   change.push(en?"A zone test with no body close beyond it, then next-candle entry (Lecture 8) — or inducement/sweep models 7–10 if a Lecture 16 condition is active. The bell on the FORMING card will alert you when it activates."
                 :"Zone test ho, testing candle paar body close na kare, phir agli candle entry (Lecture 8) — ya Lecture 16 condition ho to inducement/sweep Model 7–10. FORMING card par bell laga do, ACTIVE honay par notification aa jayega.");
 }
 // Mukammal saaf jawab headings ke saath (Umair 16 Dec): sawal chhota ho
 // tab bhi faisla, har TF bias, levels/zones, five waves, hidden,
 // conditions, USD/fundamentals, news, risk/RR aur agla step sab mile.
 const allTf=["W1","D1","H4","H2","H1","M30","M15","M5"].map(t=>{
   const x=analyses[t];
   if(!x||(x.dir!==1&&x.dir!==-1))return t+": "+(en?"not loaded/clear yet":"abhi load/clear nahi");
   const st=(x.setups||[]).map(y=>y.status+" "+y.model+" "+dirWord(y.dir,en)).join(", ");
   return t+": "+biasWord(x.dir,en)+(st?" — "+st:"");
 });
 const condLines=(a.conditions||[]).length
   ? a.conditions.map(c=>(c.pass===false?"❌ LAGI HAI — ":"✅ CLEAR — ")+c.label)
   : [(en?"Conditions data not available for this timeframe yet.":"Is timeframe ki conditions data abhi available nahi.")];
 const fwLine=(a.fiveWaves&&a.fiveWaves.status)?a.fiveWaves.status:(en?"Five waves: not counting yet — pehle \"3\" confirm ho (Lecture 5).":"Five waves: abhi count nahi hoti — pehle \"3\" confirm ho (Lecture 5).");
 const hsLine=(a.hiddenStructure&&a.hiddenStructure.status)?a.hiddenStructure.status:(en?"Hidden structure: none formed right now (mother candle range me ABC nahi bana, Lecture 6).":"Hidden structure: abhi nahi bana (mother candle range me ABC nahi bana, Lecture 6).");
 let out=L.verdict+": "+verdict;
 out+="\n\n📊 "+(en?"Every timeframe bias":"Har timeframe ka bias")+":\n"+allTf.map(w=>"• "+w).join("\n");
 out+="\n\n"+L.why+":\n"+why.map(w=>"• "+w).join("\n");
 out+="\n\n🌊 Five Waves + Hidden Structure:\n• "+fwLine+"\n• "+hsLine;
 out+="\n\n✅/❌ Lecture 16 Conditions ("+tf+"):\n"+condLines.map(w=>"• "+w).join("\n");
 if(levels.length)out+="\n\n"+L.levels+":\n"+levels.map(w=>"• "+w).join("\n");
 out+="\n\n"+L.risk+" / RR: "+(en?"SL beyond the nearest PD array, lot size from SL pips every trade, minimum RR 1:2, risk 0.5–2% maximum, daily loss max 3% (Lecture 25/33). MSS/B-grade trades half risk (Lecture 28/29)."
                            :"SL nearest PD array ke paar, lot size har trade par SL pips se, minimum RR 1:2, risk 0.5–2% se zyada kabhi nahi, daily loss max 3% (Lecture 25/33). MSS/B-grade trade par risk aadha (Lecture 28/29).");
 const nextStep=change.slice();
 if(forming.length&&!act)nextStep.push(en?"Say \"alert laga do\" and I will switch the bell on — you will be notified the moment it becomes ACTIVE, with Entry/SL/TP."
                                        :"\"Alert laga do\" bolo to main khud bell on kar dunga — ACTIVE hotay hi Entry/SL/TP ke saath notification milega.");
 out+="\n\n➡️ "+(en?"Next step":"Agla step")+":\n"+nextStep.map(w=>"• "+w).join("\n");
 return out+foot;
}

// ===== Chat se alert lagana (Umair 16 Dec 2026) =====
// "mujhy alert do jab 5m par active hogi with TP and SL" — Chat khud
// bell/watch on karega. Asal bell host (index.html / space) lagata hai
// ctx.setAlert callback se; chat sirf setup chun kar confirm karta hai.
function isAlertIntent(q){
 return /\b(alert|notify|notification|bell)\b/.test(q)
   ||/bata dena|bata daina|bata dena jab|khabar dena|khabar karna|inform kar/.test(q)
   ||(/jab/.test(q)&&/active/.test(q)&&/\b(do|dena|bata|lagao|laga)\b/.test(q));
}
function alertAnswer(tf,a,ctx,q){
 const en=isEnglish(q);
 const setups=(a&&a.setups)||[];
 const want=/\b(buy|long)\b/.test(q)&&!/\b(sell|short)\b/.test(q)?1:(/\b(sell|short)\b/.test(q)&&!/\b(buy|long)\b/.test(q)?-1:0);
 const pick=list=>list.find(s=>!want||s.dir===want)||null;
 const act=pick(setups.filter(s=>s.status==="ACTIVE"));
 const form=pick(setups.filter(s=>s.status==="FORMING"));
 const target=act||form||null;
 let hostOk=false;
 if(typeof ctx.setAlert==="function"){
   try{hostOk=ctx.setAlert({tf:tf,setup:target,dir:want||(target?target.dir:0)})!==false;}catch(e){hostOk=false;}
 }
 const foot=en?"\n\nThis is advice based on SBT lecture rules — no profit guarantee. The final decision is yours."
              :"\n\nYe mashwara SBT lectures ke rules par hai — profit ki guarantee nahi. Final faisla tumhara apna hai.";
 if(!hostOk){
   return (en?"I understood the alert request for "+tf+", but the alert system could not be switched on here. Use the bell button on the FORMING card in the Trades tab."
             :"Alert ki baat samajh aa gayi ("+tf+"), lekin yahan alert system on nahi ho saka. Trades tab me FORMING card par bell wala button daba do.")+foot;
 }
 if(act){
   return "🔔 "+(en?"Alert is ON — and good news, this setup is already ACTIVE.":"Alert lag gaya — aur khushkhabri, ye setup pehle se ACTIVE hai.")
     +"\n\n"+setupLine(act,tf)
     +(act.rr1!=null?"\nRR 1:"+Number(act.rr1).toFixed(2):"")
     +(en?"\n\nYou will be notified on TP/SL/breakeven updates for this trade.":"\n\nIs trade ke TP/SL/breakeven update par notification milega.")
     +foot;
 }
 if(form){
   const pl=form.planned||{};
   return "🔔 "+(en?"Alert is ON for "+tf+". When this setup becomes ACTIVE you will get a notification with Entry, SL and TP."
                   :"Alert lag gaya "+tf+" ke liye. Jab ye setup ACTIVE hoga to Entry, SL aur TP ke saath notification milega.")
     +"\n\n"+setupLine(form,tf)+(en?" (planned levels, unconfirmed)":" (planned levels hain, confirm nahi)")
     +(pl.rr1!=null?"\n"+(en?"Planned RR 1:":"Planned RR 1:")+Number(pl.rr1).toFixed(2):"")
     +(form.completion?"\n\n"+(en?"What is still pending: ":"Baqi condition: ")+form.completion:"")
     +(en?"\n\nDo not enter before the ACTIVE notification — entering early is against the method."
         :"\n\nACTIVE notification se pehle entry nahi leni — pehle ghusna method ke khilaf hai.")
     +foot;
 }
 return "🔔 "+(en?"Alert watch is ON for "+tf+", but honestly: there is no FORMING/ACTIVE setup on "+tf+" right now"+(a?" (bias "+biasWord(a.dir,en)+")":" (live analysis abhi load nahi hua)")+", so there are no Entry/SL/TP levels to give yet — I will not invent them."
                 :"Alert watch lag gaya "+tf+" ke liye, lekin imaandari se: abhi "+tf+" par koi FORMING/ACTIVE setup nahi hai"+(a?" (bias "+biasWord(a.dir,en)+" hai)":" (live analysis abhi load nahi hua)")+", is liye Entry/SL/TP levels abhi nahi de sakta — invent nahi karunga.")
   +(en?"\n\nAs soon as a setup forms on "+tf+", the bell will switch on by itself and you will be notified when it becomes ACTIVE, with Entry/SL/TP."
       :"\n\nJaise hi "+tf+" par setup bane ga, bell khud lag jayegi aur ACTIVE honay par Entry/SL/TP ke saath notification milega.")
   +foot;
}


function capabilityAnswer(ctx,en){
 const analyses=ctx.analyses||{};
 const tf=ctx.tf||"H1";const a=analyses[tf];
 let haal="";
 if(a&&(a.dir===1||a.dir===-1)){
   const act=[],form=[];
   Object.keys(analyses).forEach(t=>{(analyses[t].setups||[]).forEach(x=>{
     if(x.status==="ACTIVE")act.push(t+" "+x.model+" "+dirWord(x.dir,en));
     if(x.status==="FORMING")form.push(t+" "+x.model+" "+dirWord(x.dir,en));});});
   haal=(en?"\n\nLive market right now: ":"\n\nLive market ka haal abhi: ")
     +tf+" "+(en?"bias":"bias")+" "+biasWord(a.dir,en)
     +(ctx.price?", price "+fmt(ctx.price):"")
     +". "+(act.length?(en?"ACTIVE: ":"ACTIVE hai: ")+act.join(", "):(en?"No ACTIVE trade right now.":"Abhi koi ACTIVE trade nahi."))
     +(form.length?" FORMING: "+form.join(", ")+".":"");
 }else{
   haal=en?"\n\nLive analysis is still loading — open the Trades tab once and I will give the full live picture."
          :"\n\nLive analysis abhi load ho raha hai — Trades tab ek dafa kholo, phir main mukammal live haal dunga.";
 }
 if(en)return "I am your SBT expert advisor. I work from SBT Lectures 1-33 and the app's live analysis.\n\nWhat I can do:\n• Tell you BUY, SELL or WAIT for any timeframe, with reasons — ask \"M5 par buy banti hai ya nahi\"\n• Full picture in one answer: every timeframe bias, structure levels, zones, five waves, hidden structure, Lecture 16 conditions, USD strength, fundamentals, news time, Entry/SL/TP/RR and the next step\n• Set an alert for you — say \"M5 par alert laga do jab active hogi\" and I will switch the bell on\n• Explain any model (1-10), BoS/MSS, inducement, fib, risk, COT or fundamentals from the lectures"+haal+"\n\nNo profit guarantee — the final decision is always yours.";
 return "Main tumhara SBT expert advisor hun. Main SBT Lectures 1-33 ke rules aur app ke live analysis se kaam karta hun.\n\nMain ye kar sakta hun:\n• Kisi bhi timeframe par BUY, SELL ya WAIT ka faisla wajah ke saath — poochho \"M5 par buy banti hai ya nahi\"\n• Ek hi jawab me mukammal picture: har timeframe ka bias, structure levels, zones, five waves, hidden structure, Lecture 16 conditions, USD strength, fundamentals, news time, Entry/SL/TP/RR aur agla step\n• Tumhare liye alert laga sakta hun — bolo \"M5 par alert laga do jab active hogi\", main khud bell on kar dunga\n• Koi bhi model (1-10), BoS/MSS, inducement, fib, risk, COT ya fundamentals lectures se samjha sakta hun"+haal+"\n\nProfit ki guarantee nahi hai — final faisla hamesha tumhara apna hai.";
}


// ===== Pichli news ka result: actual vs forecast (Umair 16 Dec 2026) =====
// Data host ctx.lastNews se deta hai (api/fundamentals, Nasdaq calendar).
// ForexFactory feed me actual nahi hota, is liye pehle advisor kehta tha
// result available nahi — ab asal result wajah ke saath batata hai.
function lastNewsEvents(ctx){
  const ln=ctx&&ctx.lastNews;
  if(ln&&Array.isArray(ln.events)&&ln.events.length)return ln;
  // Fallback: fundText me pichli news lines hon to wahi parh lo
  if(ctx&&ctx.fundText){
    const ev=[];
    String(ctx.fundText).split("\n").forEach(line=>{
      const m=line.match(/^(.+?): actual (.+?) vs forecast (.+?) → ([+\-0-9]+)/);
      if(m)ev.push({title:m[1].trim(),actual:m[2].trim(),forecast:m[3].trim(),pts:parseInt(m[4],10)||0,t:null,effect:null});
    });
    if(ev.length)return {events:ev,score:ev.reduce((a,e)=>a+e.pts,0),source:"Fundamentals tab"};
  }
  return null;
}
function lastNewsLine(e,en){
  const when=e.t?new Date(e.t).toLocaleString("en-GB",{timeZone:"Asia/Karachi",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})+" PKT — ":"";
  const pts=e.pts>0?"+1":e.pts<0?"-1":"0";
  return when+e.title+": actual "+e.actual+" vs forecast "+e.forecast+(e.previous?" (previous "+e.previous+")":"")+" → "+pts+(e.effect?" — "+e.effect:"");
}
function lastNewsAnswer(ctx,en){
  const ln=lastNewsEvents(ctx);
  const foot=en?"\n\nOne news never gives direction on its own — judge the combination: Technical + COT + Risk + Economic Health (Lecture 30/31). This is information, not a signal; no profit guarantee."
              :"\n\nEk news akeli direction nahi deti — combination dekho: Technical + COT + Risk + Economic Health (Lecture 30/31). Ye information hai, signal nahi; profit ki guarantee nahi.";
  if(!ln)return (en?"The last news result has not loaded yet — open the Fundamentals tab once (data auto-loads), then ask again and I will give actual vs forecast with the effect on USD/gold."
                    :"Pichli news ka result abhi load nahi hua — Fundamentals tab ek dafa kholo (data khud aa jata hai), phir dobara poochho, main actual vs forecast aur USD/gold par asar wajah ke saath dunga.")+foot;
  const ev=ln.events.slice(0,6);
  const score=ln.score!=null?ln.score:ev.reduce((a,e)=>a+(e.pts||0),0);
  const head=en?"Last high-impact USD news result (actual vs forecast, Lecture 31 scoring +1/0/-1):"
               :"Pichli high-impact USD news ka result (actual vs forecast, Lecture 31 scoring +1/0/-1):";
  const verdict=score>0?(en?"Overall surprise score +"+score+" — data came stronger than expected, USD side strong, pressure on gold."
                           :"Majmooi surprise score +"+score+" hai — data umeed se strong aaya, USD side strong, gold par pressure.")
              :score<0?(en?"Overall surprise score "+score+" — data came weaker than expected, USD side weak, support for gold."
                           :"Majmooi surprise score "+score+" hai — data umeed se weak aaya, USD side weak, gold ko support.")
              :(en?"Overall surprise score 0 — mixed/in-line data, no clear fundamental push either way."
                  :"Majmooi surprise score 0 hai — data mixed/forecast jaisa aaya, koi wazeh fundamental dhakka nahi.");
  return head+"\n"+ev.map(e=>"• "+lastNewsLine(e,en)).join("\n")+"\n\n"+verdict+(ln.source?"\nSource: "+ln.source+".":"")+foot;
}

// ===== Failure of Swing sawal: seedha haan/na + wajah + levels =====
// 16 Dec bug: "4h pr dakh failure of swing hoi ha" par generic WAIT aa
// raha tha kyun ke routing me ye topic tha hi nahi aur engine me
// detection thi hi nahi. Ab engine har timeframe par detect karta hai
// (analysis.failureOfSwing) aur ye sawal sab se pehle yahin rukta hai.
function isFailureOfSwingQuestion(q){
 return /failure of swing|swing failure|failure swing|swing fail|fail of swing/.test(q);
}
function failureSwingAnswer(tf,a,ctx,q){
 const en=isEnglish(q);
 const foot=en?"\n\nThis is advice based on SBT lecture rules and live analysis — not a signal and no profit guarantee. The final decision is yours. Risk 0.5–2% maximum, minimum RR 1:2 (Lecture 25)."
              :"\n\nYe mashwara SBT lectures ke rules aur live analysis par hai — signal ya profit ki guarantee nahi hai. Final faisla tumhara apna hai. Risk 0.5–2% se zyada kabhi nahi, minimum RR 1:2 lazmi hai (Lecture 25).";
 if(!a||!a.failureOfSwing){
   return (en?tf+" live analysis has not loaded yet, so I will not guess about failure of swing. Open the Trades tab, let the scan finish, then ask again."
             :tf+" ka live analysis abhi load nahi hua, is liye failure of swing par andazay se haan/na nahi kahunga. Trades tab kholo, scan mukammal honay do, phir dobara poochho — jawab levels ke saath milega.")+foot;
 }
 const fos=a.failureOfSwing;
 const head=fos.detected
   ?(en?"YES — failure of swing has happened on "+tf+".":"HAAN — "+tf+" par failure of swing ho gayi hai.")
   :(fos.state==="pending-attempt"
     ?(en?"NOT CONFIRMED YET on "+tf+" — the attempt at \"3\" is in progress / has not turned back with confirmation yet.":"ABHI CONFIRM NAHI — "+tf+" par \"3\" ka attempt chal raha hai ya wapas murrna abhi confirm nahi hua, is liye pakki haan/na band candle par hogi.")
     :(en?"NO — failure of swing has not happened on "+tf+" yet.":"NAHI — "+tf+" par abhi failure of swing nahi hui."));
 const levels=[];
 if(fos.p3Price!=null)levels.push("\"3\" = "+fmt(fos.p3Price));
 if(fos.attemptPrice!=null)levels.push((en?"attempt wick extreme ":"attempt wick extreme ")+fmt(fos.attemptPrice));
 if(fos.attemptClose!=null)levels.push((en?"attempt candle close ":"attempt candle close ")+fmt(fos.attemptClose));
 if(fos.retracePrice!=null)levels.push((en?"turn-back extreme ":"wapas ka extreme ")+fmt(fos.retracePrice));
 if(fos.p2Price!=null)levels.push("\"2\" (protected) = "+fmt(fos.p2Price));
 if(ctx.price||a.lastPrice)levels.push((en?"live price ":"live price ")+fmt(ctx.price||a.lastPrice));
 const biasLine=tf+" bias abhi "+biasWord(a.dir,en)+" hai"+(a.p1?", 1 = "+fmt(a.p1.price):"")+(a.p2?", 2 = "+fmt(a.p2.price):"")+(a.p3?", 3 = "+fmt(a.p3.price):", 3 abhi confirm nahi")+".";
 const matlab=en?"What it means (Lecture 24): price reached the \"3\" target again but could not body-close beyond it (no BoS) and turned back — momentum is fading, the impulse is weakening. Do not force a continuation trade. Failure of swing alone does not change direction; the side changes only on MSS (two closes beyond \"2\" or five waves complete, Lecture 4/5)."
                :"Matlab (Lecture 24): market confirm shuda \"3\" target tak dobara jaye lekin \"3\" ke paar body close (BoS) na banaye aur wapas murr jaye to momentum fade ki nishani hai — impulse kamzor ho raha hai, zabardasti continuation trade nahi leni. Failure of swing akeli direction nahi badalti; side sirf MSS par badalti hai (do closes \"2\" ke paar ya five waves complete, Lecture 4/5).";
 const next=fos.detected
   ?(en?"Next step: wait for either an MSS to the opposite side with a proper model (half risk, Lecture 28), or a body close beyond \"3\" "+fmt(fos.p3Price)+" which would be a BoS and cancel the failure. No chasing in between."
       :"Agla step: ya opposite side ke MSS + proper model ka wait karo (risk aadha, Lecture 28), ya candle \"3\" "+fmt(fos.p3Price)+" ke paar body close kare to BoS banega aur failure khatam ho jayegi. Darmiyan me chase nahi karna.")
   :(en?"Next step: failure confirms only if price tests \"3\""+(fos.p3Price!=null?" "+fmt(fos.p3Price):"")+", fails to body-close beyond it and turns back with retracement criteria (Lecture 3). A body close beyond \"3\" is a BoS, not a failure."
       :"Agla step: failure tab confirm hogi jab price \"3\""+(fos.p3Price!=null?" "+fmt(fos.p3Price):"")+" ko test kare, us ke paar body close na banaye aur retracement criteria (Lecture 3) ke saath wapas murr jaye. \"3\" ke paar body close ho jaye to wo BoS hai, failure nahi.");
 return head+"\n\n"+(en?"Why: ":"Wajah: ")+fos.reason
   +(levels.length?"\n\nLevels: "+levels.join(" · "):"")
   +"\n\n"+biasLine
   +"\n\n"+matlab
   +"\n\n"+next+foot;
}

function answerChat(question,ctx){
 ctx=ctx||{};const q=norm(question);
 if(!q)return "Sawal likho — maslan: \"M30 par bias shift hua hai ya abhi bearish hai?\" ya \"Model 7B kya hai?\"";
 if(/^(salam|assalam|hello|hi|hey|aoa)\b/.test(q)||/tum (kia|kya) (kr|kar) sakty|tum (kia|kya) (kr|kar) sakte|tum kon ho|tum kaun ho|who are you|what can you do|tumhari (salahiyat|khubi)|apna taaruf|introduce/.test(q)){
   const greet=/^(salam|assalam|aoa)\b/.test(q)?"Wa alaikum assalam Umair. ":"";
   return greet+capabilityAnswer(ctx,isEnglish(q));
 }
 const analyses=ctx.analyses||{};
 const tf=detectTF(q,ctx.tf||"H1");
 const a=analyses[tf]||null;
 // Expert advice sawal: buy/sell banti hai, trade lun ya wait, mashwara
 // Live-intent hamesha lecture keywords se PEHLE check hoga (routing bug fix)
 if(isAlertIntent(q)){
   return alertAnswer(tf,a,ctx,q);
 }
 // Failure of swing sawal seedha detection par — generic WAIT kabhi nahi
 if(isFailureOfSwingQuestion(q)){
   return failureSwingAnswer(tf,a,ctx,q);
 }
 const adviceQ=/buy banti|sell banti|banti hai|banta hai|trade lun|trade lu|wait karun|wait karu|bias kya hai|abhi kya karna|kya karna chahiye|kya karun|kya karu|mashwara|advice|should i|entry (lun|lu|leni)|long karun|short karun|buy karun|sell karun|acha time|good time|trade ka time|abhi trade|trade (lun|lu|karun|karu|leni|lena)|leni chahiye|lena chahiye/.test(q)
   ||(/\b(buy|sell|long|short)\b/.test(q)&&/\b(banti|banta|karun|karu|lun|lu|should|good|ok|theek|sahi|chahiye)\b/.test(q));
 if(adviceQ){
   const askedDir=/\b(buy|long)\b/.test(q)&&!/\b(sell|short)\b/.test(q)?1:(/\b(sell|short)\b/.test(q)&&!/\b(buy|long)\b/.test(q)?-1:0);
   return expertAdvice(tf,a,ctx,askedDir,isEnglish(q));
 }
 // Aam phrasing bhi live expert jawab de (Umair 16 Dec: "mujhy 5m pr btao"
 // par lectures-wala inkar aa raha tha). "5m pr btao", "m5 ka batao",
 // "h1 par kya hai", sirf timeframe naam, "gold ka batao", "kya scene hai"
 // — ye sab live haal ka sawal hai, lecture definition nahi.
 // Lekin specific topic (model/bos/lecture...) ho to lecture jawab hi jaye.
 const topicQ=/model|lecture|bos|mss|inducement|turtle|fvg|order block|mitigation|hidden|minor|fib|breakeven|risk|lot|cot|vix|fundamental|news|demand|supply|condition|sentiment|psychology|backtest|overextended|directional|five waves|qml|breaker|partial|currency|strength|failure|swing|\brr\b|kya hota|matlab|define|definition/.test(q);
 if(!topicQ){
   const filler=new Set(["mujhy","mujhe","mujh","ko","pr","par","per","ka","ki","ke","btao","batao","bata","btayen","bataen","do","samjhao","samjha","kya","hai","h","scene","haal","update","gold","xau","xauusd","market","abhi","chal","raha","rahi","kaisi","kaisa","bhai","zara","please","tell","me","about","what","is","the","on","in","of","m5","5m","m15","15m","m30","30m","h1","1h","h2","2h","h4","4h","d1","1d","w1","1w","minute","min","hour","ghanta","ghante"]);
   const rest=q.split(" ").filter(w=>w&&!filler.has(w));
   const bareTF=hasExplicitTF(q)&&rest.length===0;
   const tellMe=/\b(btao|batao|bata do|btayen|bataen|samjhao|tell me)\b/.test(q)&&(hasExplicitTF(q)||/\bgold\b|xau|scene|haal|market/.test(q)||rest.length===0);
   const sceneQ=/\b(scene|haal)\b|kya chal raha|market (kaisi|kaisa)|gold (kaisi|kaisa)|update (do|batao|btao)/.test(q);
   const goldQ=/\b(gold|xau|xauusd)\b/.test(q)&&rest.length===0;
   const tfKyaHai=hasExplicitTF(q)&&/\bkya hai\b|\bpar kya\b|\bpr kya\b/.test(q);
   if(bareTF||tellMe||sceneQ||goldQ||tfKyaHai){
     return expertAdvice(tf,a,ctx,0,isEnglish(q));
   }
 }
 // Live sawal
 if(/bias|direction|shift|bearish|bullish|trend|structure.*(kya|haal)|side/.test(q)&&!/model|kya hota|define|matlab|hidden|minor|five waves/.test(q)){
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
 if(/entry|sl |stop loss|tp |target|levels/.test(q)&&!/fib/.test(q)&&a&&(a.setups||[]).length){
   return tf+" ke levels:\n"+a.setups.map(s=>"• "+setupLine(s)).join("\n")+"\n\nSL nearest PD array ke paar, minimum RR 1:2, risk 0.5-2% (Lecture 25). Planned levels FORMING par hain, confirmation ke baghair entry nahi.";
 }
 if(/pichli|pichlee|last news|news ka result|news kya aayi|news kya ayi|result aaya|result aya|actual kya|news.*(result|actual|surprise)|surprise/.test(q)){
   return lastNewsAnswer(ctx,isEnglish(q));
 }
 if(/news/.test(q)&&!/fundamental/.test(q)){
   const now=ctx.now||Date.now();
   const upcoming=(ctx.news||[]).filter(x=>x&&isFinite(x.t)&&x.t>now-5*60*1000).sort((x,y)=>x.t-y.t).slice(0,5);
   if(upcoming.length)return "Aane wali high-impact USD news (PKT):\n"+upcoming.map(x=>{const mins=Math.round((x.t-now)/60000);return "• "+new Date(x.t).toLocaleString("en-GB",{timeZone:"Asia/Karachi",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})+" PKT — "+x.title+(mins>=0?" ("+mins+" minute baqi)":" (abhi aayi hai)");}).join("\n")+"\n\nNews se 5 minute pehle alert aayega. News par trade mat karo — spread/slippage barh sakta hai, news ke baad structure confirm karke setup dekho (Lecture 30).";
   return "Jo calendar load hai us ke hisab se aane wali high-impact USD news abhi list me nahi hai. News tab kholo, wahan aaj ki poori list PKT me hai. Usool: news par trade nahi, news ke baad structure confirm karo (Lecture 30).";
 }
 if(/fundamental|cot|vix|open interest|expect|currency strength|usd strong|usd weak|dollar strong|dollar weak/.test(q)){
   const defKey=/cot/.test(q)?"cot":/vix/.test(q)?"vix":/currency strength|usd|dollar/.test(q)?"currency strength":"fundamentals";
   const def=KB.find(k=>k[0]===defKey);
   if(ctx.fundText)return (def?def[1]+"\n\nLive haal:\n":"")+ctx.fundText+"\n\nSir ka usool: ek news par direction nahi, Technical + COT + Risk + Economic Health ka combination (Lecture 30). Ye information hai, signal nahi.";
   const kb=KB.find(k=>/cot|vix|fundamentals/.test(q)&&k[0].includes(q.match(/cot|vix|fundamental/)[0].slice(0,3)))||KB.find(k=>k[0]==="fundamentals");
   return kb[1]+"\n\nLive data ke liye Fundamentals tab kholo, wahan auto data aur \"ab kya expect hai\" summary hai.";
 }
 if(/demand|supply/.test(q)&&/valid|kab tak|haal/.test(q)&&ctx.htfText)return ctx.htfText;
 if(/partial/.test(q))return KB.find(k=>k[0]==="partial")[1];
 if(/\brr\b|risk reward|reward ratio/.test(q))return KB.find(k=>k[0]==="rr reward")[1];
 if(/currency strength/.test(q)){const d=KB.find(k=>k[0]==="currency strength")[1];return ctx.fundText?d+"\n\nLive haal:\n"+ctx.fundText:d;}
 // Model number seedha
 const mm=q.match(/model\s*(10|[1-9])(?!\d)\s*([ab])?/);
 if(mm){
   const key="model "+mm[1];
   const kb=(mm[2]?KB.find(k=>k[0]===key+mm[2]):null)||KB.find(k=>k[0]===key);
   if(kb)return kb[1];
 }
 // Knowledge search: token overlap
 const words=q.split(" ").filter(w=>w.length>2&&!["kya","hai","hota","matlab","batao","lecture","mein","aur","ka","ki","ke"].includes(w));
 let best=null,bestScore=0;
 KB.forEach(k=>{
   const hay=(k[0]+" "+k[1]).toLowerCase();let score=0;
   words.forEach(w=>{if(k[0].split(" ").includes(w))score+=5;else if(k[0].includes(w))score+=3;else if(hay.includes(w))score+=1;});
   if(score>bestScore){bestScore=score;best=k;}
 });
 if(best&&bestScore>=4)return best[1];
 // Inkar sirf waqai bahar ke topic par. Trading/market se jura sawal ho to
 // madadgar live jawab do, inkar nahi (Umair 16 Dec).
 if(/gold|market|trade|trading|buy|sell|price|chart|candle|setup|entry|exit|profit|loss|dollar|usd|forex|pair|signal|analysis|trend|level|zone/.test(q)){
   return expertAdvice(tf,a,ctx,0,isEnglish(q));
 }
 return "Ye topic SBT Lectures 1-33 aur trading se bahar hai, is par main jawab nahi dunga.\n\n"+capabilityAnswer(ctx,isEnglish(q));
}
global.SBTChat={answerChat,KB,detectTF,norm,expertAdvice,isAlertIntent,alertAnswer,capabilityAnswer,lastNewsAnswer,isFailureOfSwingQuestion,failureSwingAnswer};
if(typeof module!=="undefined"&&module.exports)module.exports={answerChat,KB,detectTF,norm,expertAdvice,isAlertIntent,alertAnswer,capabilityAnswer,lastNewsAnswer,isFailureOfSwingQuestion,failureSwingAnswer};
})(typeof window!=="undefined"?window:globalThis);
