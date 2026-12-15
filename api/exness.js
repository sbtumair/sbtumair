// Exness candles proxy. Secrets sirf Vercel env me hain, code me kabhi nahi.
// Live verify 16 Dec 2026: Exness API M1/M5/M30/H1/H4/D1 deta hai, lekin
// M15/H2/W1 par 404 deta hai (ye timeframes API me hain hi nahi). Is liye
// M15 = M5 candles aggregate, H2 = H1 aggregate, W1 = D1 aggregate —
// saari candles Exness ki hi hain, koi doosri feed nahi milayi gayi.
const crypto = require('crypto');
function b64u(b) { return Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

const DERIVED = {
  M15: { base: 'M5', count: -900, bucketSec: 15 * 60 },
  H2: { base: 'H1', count: -600, bucketSec: 2 * 3600 },
  W1: { base: 'D1', count: -1000, bucketSec: 7 * 24 * 3600, weekly: true },
};

function bucketStart(tsSec, bucketSec, weekly) {
  if (!weekly) return Math.floor(tsSec / bucketSec) * bucketSec;
  // Week Monday 00:00 UTC se shuru
  const d = new Date(tsSec * 1000);
  const day = (d.getUTCDay() + 6) % 7; // Mon=0
  const monday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day) / 1000;
  return monday;
}

function aggregate(candles, bucketSec, weekly) {
  const out = [];
  let cur = null;
  for (const c of candles || []) {
    const ts = Math.floor(new Date(c.time).getTime() / 1000);
    if (!isFinite(ts)) continue;
    const b = bucketStart(ts, bucketSec, weekly);
    if (!cur || cur._b !== b) {
      cur = { _b: b, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume || 0, time: new Date(b * 1000).toISOString() };
      out.push(cur);
    } else {
      cur.high = Math.max(cur.high, c.high);
      cur.low = Math.min(cur.low, c.low);
      cur.close = c.close;
      cur.volume += c.volume || 0;
    }
  }
  out.forEach((c) => delete c._b);
  return out;
}

let cachedApHost = null; // warm serverless instance me access-point dobara na mangna pade
async function fetchExness(key, secret, tf, sym, count) {
  const account = '17000930107', host = 'api.exness-api.com';
  const from = new Date(Date.now()).toISOString();
  const path = `/v1/market-data/accounts/${account}/candles?instrument=${sym}&timeframe=${tf}&from=${encodeURIComponent(from)}&count=${count}`;
  const hex = secret.trim();
  let seed;
  if (/^[0-9a-fA-F]{128}$/.test(hex)) seed = Buffer.from(hex.slice(0, 64), 'hex');
  else seed = crypto.createHash('sha256').update(hex).digest();
  const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]);
  const priv = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
  const sign = (p) => {
    const ts = Date.now();
    const payload = { api_key: key, idempotency_key: '', timestamp: ts, sign_version: 1, method: 'GET', path: p, body_hash: b64u(crypto.createHash('sha256').update('').digest()) };
    const data = JSON.stringify(payload);
    return { 'EXN-API-KEY': key, 'EXN-TIMESTAMP': String(ts), 'EXN-SIGN-VERSION': '1', 'EXN-IDEMPOTENCY-KEY': '', 'EXN-DATA': b64u(data), 'EXN-SIGN': b64u(crypto.sign(null, Buffer.from(data), priv)) };
  };
  let apHost = cachedApHost;
  if (!apHost) {
    const apPath = '/v1/trading/access-point?account_id=' + account;
    const apR = await fetch('https://' + host + apPath, { headers: sign(apPath) });
    const apJ = await apR.json().catch(() => ({}));
    apHost = (apJ.access_point || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || host;
    if (apHost !== host) cachedApHost = apHost;
  }
  const r = await fetch('https://' + apHost + path, { headers: sign(path) });
  const text = await r.text();
  return { status: r.status, text };
}

const handler = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=60');
  const key = (process.env.EXNESS_API_KEY || '').trim(), secret = (process.env.EXNESS_SECRET_KEY || '').trim();
  if (!key || !secret) return res.status(500).json({ error: 'env missing' });
  const tf = req.query.tf || 'H1', sym = req.query.symbol || 'XAUUSD';
  const derived = DERIVED[tf];
  try {
    // Exness API kabhi kabhi 404 de deta hai (live dekha 16 Dec: M30/D1
    // lagataar kai dafa) — 5 koshishen backoff ke saath, phir hi error.
    const fetchRetry = async (t, count) => {
      let r = await fetchExness(key, secret, t, sym, count);
      for (let a = 0; a < 4 && r.status === 404; a++) {
        cachedApHost = null; // shayad access-point badal gaya ho
        await new Promise((res) => setTimeout(res, 600 * (a + 1)));
        r = await fetchExness(key, secret, t, sym, count);
      }
      return r;
    };
    if (!derived) {
      const r = await fetchRetry(tf, -300);
      return res.status(r.status).send(r.text);
    }
    const r = await fetchRetry(derived.base, derived.count);
    if (r.status !== 200) return res.status(r.status).send(r.text);
    const j = JSON.parse(r.text);
    const candles = aggregate(j.candles || [], derived.bucketSec, derived.weekly).slice(-300);
    return res.status(200).json({ candles, derivedFrom: derived.base, timeframe: tf });
  } catch (e) {
    return res.status(502).json({ error: 'exness fetch fail' });
  }
};

module.exports = handler;
module.exports.aggregate = aggregate;
module.exports.DERIVED = DERIVED;
