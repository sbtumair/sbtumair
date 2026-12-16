// Fundamentals server-side, Muse space jaisa: browser se 15 parallel calls
// (Yahoo proxy 429, FRED har series ~9s) ki jagah server fetch + cache.
// Koi secret nahi, sab free public sources. Information hai, signal nahi.
let CACHE = null, CACHE_T = 0;
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'Accept': '*/*' };
async function getText(url, ms) {
  for (let i = 0; i < 1; i++) {
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), ms || 15000);
      const r = await fetch(url, { headers: UA, signal: ctl.signal });
      clearTimeout(t);
      if (r.ok) return await r.text();
    } catch (e) {}
  }
  return '';
}
function yahooLast(txt) {
  try { const j = JSON.parse(txt); const r = j.chart.result[0]; const c = r.indicators.quote[0].close.filter(v => v != null);
    return c.length ? { v: c[c.length - 1], prev: c.length > 1 ? c[c.length - 2] : null } : null; } catch (e) { return null; }
}
function fredRows(txt) {
  return txt.trim().split('\n').slice(1).map(l => l.split(',')).filter(r => r[1] && isFinite(+r[1]))
    .map(r => ({ date: r[0], v: +r[1] }));
}
// Space wali 9 FRED rows, wahi sectors/labels/scoring
const FRED = [
  ['GDPC1', 'Real GDP Growth (QoQ ann.)', 'Economic Growth', '%', true, 'qoq'],
  ['RSAFS', 'Retail Sales (YoY)', 'Economic Growth', '%', true, 'yoy'],
  ['UMCSENT', 'Consumer Sentiment (Michigan)', 'Economic Growth', 'index', true, 'level'],
  ['CPIAUCSL', 'CPI Inflation (YoY)', 'Inflation', '%', true, 'yoy'],
  ['PCEPI', 'PCE Price Index (YoY)', 'Inflation', '%', true, 'yoy'],
  ['PPIACO', 'PPI Final Demand (YoY)', 'Inflation', '%', true, 'yoy'],
  ['PAYEMS', 'Non-Farm Payrolls (mahana jobs)', 'Labour Market', 'k jobs', true, 'diff'],
  ['UNRATE', 'Unemployment Rate', 'Labour Market', '%', false, 'level'],
  ['ICSA', 'Jobless Claims (weekly)', 'Labour Market', 'claims', false, 'level'],
];
async function fredSeries(def) {
  const [id, label, sector, unit, hib, mode] = def;
  const cosd = new Date(Date.now() - 500 * 864e5).toISOString().slice(0, 10);
  const txt = await getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + id + '&cosd=' + cosd, 20000);
  const rows = fredRows(txt);
  if (rows.length < 3) return { id, label, sector, unit, value: null, previousValue: null, change: null, date: null, score: null, error: 'FRED abhi slow hai (timeout) — baqi data live hai, ye khud dobara try hoga' };
  const last = rows[rows.length - 1];
  let value, prev;
  if (mode === 'yoy') { const a = rows[rows.length - 13]; if (!a) return { id, label, sector, unit, value: null, score: null, error: 'data kam hai' };
    value = (last.v / a.v - 1) * 100; const b = rows[rows.length - 14]; prev = b ? (rows[rows.length - 2].v / b.v - 1) * 100 : null; }
  else if (mode === 'diff') { value = last.v - rows[rows.length - 2].v; prev = rows[rows.length - 2].v - rows[rows.length - 3].v; }
  else if (mode === 'qoq') { value = (Math.pow(last.v / rows[rows.length - 2].v, 4) - 1) * 100; prev = (Math.pow(rows[rows.length - 2].v / rows[rows.length - 3].v, 4) - 1) * 100; }
  else { value = last.v; prev = rows[rows.length - 2].v; }
  const change = prev != null ? value - prev : null;
  let score = 0;
  if (change != null && Math.abs(change) > 1e-9) score = (change > 0) === hib ? 1 : -1;
  // CPI/PCE/PPI: space me inflation barhna USD score me +1 (hawkish), girna -1 — change-based wahi rakha
  return { id, label, sector, unit, value, previousValue: prev, change, date: last.date, score, error: null };
}

// ===== Currency Strength Meter (khud calculate, koi scraping nahi) =====
// 7 USD legs ke daily closes se 28 crosses derive hotay hain.
// Trend score: cross price SMA20 se upar + SMA5>SMA20 = uptrend (+1),
// dono neeche = downtrend (-1), warna 0. Total har currency -7..+7.
const CCYS = ['EUR','GBP','AUD','NZD','USD','CAD','CHF','JPY'];
const FX_LEGS = { EUR:['EURUSD=X',1], GBP:['GBPUSD=X',1], AUD:['AUDUSD=X',1], NZD:['NZDUSD=X',1],
  CAD:['USDCAD=X',-1], CHF:['USDCHF=X',-1], JPY:['USDJPY=X',-1] };
function yahooSeries(txt){
  try{ const r=JSON.parse(txt).chart.result[0]; const ts=r.timestamp||[];
    const cl=r.indicators.quote[0].close||[]; const out={};
    ts.forEach((t,i)=>{ if(cl[i]!=null&&isFinite(cl[i])) out[new Date(t*1000).toISOString().slice(0,10)]=cl[i]; });
    return out; }catch(e){ return {}; }
}
function sma(a,n){ if(a.length<n) return null; let s=0; for(let i=a.length-n;i<a.length;i++)s+=a[i]; return s/n; }
function trendScore(series){ // series: purani se nayi closes
  if(!series||series.length<21) return 0;
  const last=series[series.length-1], s20=sma(series,20), s5=sma(series,5);
  if(s20==null||s5==null) return 0;
  if(last>s20&&s5>s20) return 1;
  if(last<s20&&s5<s20) return -1;
  return 0;
}
function computeStrength(usdVal){ // usdVal: {EUR:{date:usdValue},...,USD:{date:1}}
  const dates=[...new Set(Object.values(usdVal).flatMap(o=>Object.keys(o)))].sort();
  const cross=(a,b,upto)=>dates.filter(d=>d<=upto&&usdVal[a][d]!=null&&usdVal[b][d]!=null)
    .map(d=>usdVal[a][d]/usdVal[b][d]);
  const totalsAt=(upto)=>{ const m={},tot={};
    CCYS.forEach(a=>{ m[a]={}; tot[a]=0; });
    for(let i=0;i<CCYS.length;i++)for(let j=i+1;j<CCYS.length;j++){
      const a=CCYS[i],b=CCYS[j],sc=trendScore(cross(a,b,upto));
      m[a][b]=sc; m[b][a]=-sc; tot[a]+=sc; tot[b]-=sc; }
    CCYS.forEach(a=>{ m[a][a]=null; });
    return {matrix:m,totals:tot}; };
  const lastDate=dates[dates.length-1], prevDate=dates[dates.length-2]||lastDate;
  const now=totalsAt(lastDate), yest=totalsAt(prevDate);
  const pct={}; CCYS.forEach(c=>{ const a=usdVal[c][lastDate],b=usdVal[c][prevDate];
    pct[c]=(a!=null&&b)?(a/b-1)*100:null; });
  const ranked=[...CCYS].sort((x,y)=>now.totals[y]-now.totals[x]);
  return { currencies:CCYS, matrix:now.matrix, totals:now.totals, totalsYesterday:yest.totals,
    pctVsUsd:pct, strongest:ranked[0], weakest:ranked[ranked.length-1],
    date:lastDate, method:'28 crosses, trend = price vs SMA20 + SMA5 vs SMA20 (daily closes, Yahoo FX)' };
}
async function currencyStrength(){
  const entries=await Promise.all(Object.entries(FX_LEGS).map(async([c,[sym,dir]])=>{
    const txt=await getText('https://query1.finance.yahoo.com/v8/finance/chart/'+sym+'?range=3mo&interval=1d',15000);
    const raw=yahooSeries(txt); const out={};
    Object.entries(raw).forEach(([d,v])=>{ out[d]=dir===1?v:1/v; });
    return [c,out];
  }));
  const usdVal={USD:{}}; let ok=0;
  entries.forEach(([c,o])=>{ usdVal[c]=o; if(Object.keys(o).length>=21)ok++; });
  if(ok<5) return null;
  const dates=[...new Set(Object.values(usdVal).flatMap(o=>Object.keys(o)))];
  dates.forEach(d=>{ usdVal.USD[d]=1; });
  return computeStrength(usdVal);
}


// ===== Pichli high-impact USD news: actual vs forecast (Nasdaq calendar) =====
// ForexFactory weekly JSON me actual field hi nahi hota, is liye advisor
// "pichli news ka result available nahi" kehta tha. Nasdaq free calendar me
// actual + consensus hota hai. date param se ek din pehle ke ET events aate
// hain (live test 16 Dec 2026: date=16 par 15 Dec ke PPI actual mile).
const NEWS_HI = /core ppi|\bppi\b|core cpi|\bcpi\b|payroll|non-?farm|fomc|interest rate|fed funds|\bgdp\b|\bpce\b|retail sales|unemployment|jobless claims|initial claims|\bpmi\b|consumer sentiment|consumer confidence|\badp\b|jolts|durable goods|ism/i;
function newsNum(v){ const n=parseFloat(String(v||'').replace(/&nbsp;/g,' ').replace(/[^0-9.\-]/g,'')); return isFinite(n)?n:null; }
function newsEffect(title, pts){
  // pts +1 = USD ke liye strong surprise, -1 = weak (Lecture 31 scoring)
  if(pts===0) return 'forecast ke barabar aayi — surprise nahi, USD/gold par wazeh asar nahi';
  const infl=/ppi|cpi|pce|inflation/i.test(title);
  if(pts>0) return infl
    ? 'inflation umeed se zyada — hawkish, Fed rates unche rakh sakta hai, USD strong, gold par pressure (Lecture 32)'
    : 'data umeed se strong — USD strong honay ka ishara, gold par pressure (Lecture 30/31)';
  return infl
    ? 'inflation umeed se kam — dovish, rate cut ki umeed barhti hai, USD weak, gold ko support (Lecture 32)'
    : 'data umeed se weak — USD weak honay ka ishara, gold ko support (Lecture 30/31)';
}
function parseNasdaqNews(rows, etDate){
  // rows: Nasdaq data.rows, etDate: in events ki ET date (YYYY-MM-DD)
  const out=[];
  (rows||[]).filter(x=>x.country==='United States').forEach(x=>{
    const title=String(x.eventName||'').replace(/&nbsp;/g,' ').trim();
    if(!NEWS_HI.test(title)) return;
    const clean=v=>String(v||'').replace(/&nbsp;/g,' ').trim();
    const actual=clean(x.actual), forecast=clean(x.consensus), previous=clean(x.previous);
    const a=newsNum(actual), f=newsNum(forecast);
    if(a==null||f==null) return; // sirf release shuda, forecast wali news
    const m=String(x.gmt||'').match(/^(\d{1,2}):(\d{2})/);
    // ET wall time ko UTC me badlo (Intl se offset, DST samait)
    let t=null;
    if(m){
      const wall=Date.UTC(+etDate.slice(0,4),+etDate.slice(5,7)-1,+etDate.slice(8,10),+m[1],+m[2]);
      const dtf=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
      const parts={}; dtf.formatToParts(new Date(wall)).forEach(y=>parts[y.type]=y.value);
      const asUTC=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour%24,+parts.minute,+parts.second);
      t=wall-(asUTC-wall);
    }
    let pts=a>f?1:a<f?-1:0;
    if(/unemployment|claims/i.test(title)) pts=-pts; // zyada berozgari = USD weak
    out.push({title, t, actual, forecast, previous, pts, effect:newsEffect(title,pts)});
  });
  return out;
}
async function lastNews(){
  const seen={}, events=[];
  for(const add of [1,0,-1,-2]){
    const param=new Date(Date.now()+add*864e5).toISOString().slice(0,10);
    const etDate=new Date(Date.now()+(add-1)*864e5).toISOString().slice(0,10);
    const txt=await getText('https://api.nasdaq.com/api/calendar/economicevents?date='+param,15000);
    let rows=[]; try{ rows=(JSON.parse(txt).data||{}).rows||[]; }catch(e){}
    parseNasdaqNews(rows,etDate).forEach(e=>{
      const key=e.t+'|'+e.title+'|'+e.actual;
      if(seen[key])return; seen[key]=1; events.push(e);
    });
  }
  const now=Date.now();
  const released=events.filter(e=>e.t&&e.t<now).sort((a,b)=>b.t-a.t).slice(0,8);
  if(!released.length) return null;
  return { events:released, score:released.reduce((s,e)=>s+e.pts,0),
    source:'Nasdaq economic calendar (actual vs consensus)' };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  if (CACHE && Date.now() - CACHE_T < 15 * 60 * 1000) { res.status(200).json(CACHE); return; }
  const enc = encodeURIComponent;
  const [vixT, tnxT, dxyT, cotT, oiT, newsT, vixF, tnxF, dxyF, strength, lastNewsOut, ...fred] = await Promise.all([
    getText('https://query1.finance.yahoo.com/v8/finance/chart/%5EVIX?range=5d&interval=1d'),
    getText('https://query1.finance.yahoo.com/v8/finance/chart/%5ETNX?range=5d&interval=1d'),
    getText('https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?range=5d&interval=1d'),
    getText('https://publicreporting.cftc.gov/resource/6dca-aqww.json?$limit=2&cftc_contract_market_code=088691&$order=' + enc('report_date_as_yyyy_mm_dd DESC')),
    getText('https://www.okx.com/api/v5/public/open-interest?instType=SWAP&instId=XAU-USDT-SWAP'),
    getText('https://nfs.faireconomy.media/ff_calendar_thisweek.json'),
    getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=VIXCLS&cosd=' + new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10)),
    getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS10&cosd=' + new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10)),
    getText('https://fred.stlouisfed.org/graph/fredgraph.csv?id=DTWEXBGS&cosd=' + new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10)),
    currencyStrength().catch(()=>null),
    lastNews().catch(()=>null),
    ...FRED.map(fredSeries),
  ]);
  let vix = yahooLast(vixT), tnx = yahooLast(tnxT), dxy = yahooLast(dxyT);
  const fl = t => { const r = fredRows(t); return r.length > 1 ? { v: r[r.length - 1].v, prev: r[r.length - 2].v } : null; };
  if (!vix) vix = fl(vixF);
  if (!tnx) tnx = fl(tnxF);
  let dxyLabel = 'Dollar Index (DXY)';
  if (!dxy) { dxy = fl(dxyF); if (dxy) dxyLabel = 'Dollar Index (FRED broad, DXY ka qareebi badal)'; }
  let cot = null;
  try { const a = JSON.parse(cotT); if (a && a[0]) { const L = +a[0].noncomm_positions_long_all, S = +a[0].noncomm_positions_short_all;
    const pL = a[1] ? +a[1].noncomm_positions_long_all : null, pS = a[1] ? +a[1].noncomm_positions_short_all : null;
    cot = { date: (a[0].report_date_as_yyyy_mm_dd || '').slice(0, 10), long: L, short: S, net: L - S,
      prevNet: (pL != null && pS != null) ? pL - pS : null, oi: +a[0].open_interest_all, oiChange: +a[0].change_in_open_interest_all }; } } catch (e) {}
  let oi = null;
  try { const j = JSON.parse(oiT); if (j.data && j.data[0]) oi = { usd: +j.data[0].oiUsd, ccy: +j.data[0].oiCcy }; } catch (e) {}
  let news = [];
  try { news = (JSON.parse(newsT) || []).filter(e => e.country === 'USD'); } catch (e) {}
  if (CACHE) fred.forEach((f,i)=>{ if(f.score==null && CACHE.fred[i] && CACHE.fred[i].score!=null) fred[i]=CACHE.fred[i]; });
  let strengthOut = strength || (CACHE && CACHE.strength) || null;
  const lastNewsFinal = lastNewsOut || (CACHE && CACHE.lastNews) || null;
  const out = { asOf: new Date().toISOString(), vix, tnx, dxy, dxyLabel, cot, oi, fred, news, strength: strengthOut, lastNews: lastNewsFinal };
  CACHE = out; CACHE_T = Date.now();
  res.status(200).json(out);
};

module.exports.computeStrength = computeStrength;
module.exports.parseNasdaqNews = parseNasdaqNews;
module.exports.newsEffect = newsEffect;
module.exports.trendScore = trendScore;
