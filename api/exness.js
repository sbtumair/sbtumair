const crypto=require('crypto');
function b64u(b){return Buffer.from(b).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
module.exports=async(req,res)=>{
 const key=(process.env.EXNESS_API_KEY||'').trim(), secret=(process.env.EXNESS_SECRET_KEY||'').trim();
 if(!key||!secret)return res.status(500).json({error:'env missing'});
 const tf=req.query.tf||'H1', sym=req.query.symbol||'XAUUSD';
 const account='17000930107', host='api.exness.com';
 const from=Math.floor(Date.now()/1000)-86400*30;
 const path=`/v1/market-data/accounts/${account}/candles?symbol=${sym}&timeframe=${tf}&from=${from}&count=300`;
 const ts=Date.now();
 const payload={api_key:key.split('.')[0],idempotency_key:'',timestamp:String(ts),sign_version:1,method:'GET',path,body_hash:b64u(crypto.createHash('sha256').update('').digest())};
 const data=JSON.stringify(payload);
 let seed; const hex=secret.trim();
 if(/^[0-9a-fA-F]{128}$/.test(hex))seed=Buffer.from(hex.slice(0,64),'hex');else seed=crypto.createHash('sha256').update(hex).digest();
 const pkcs8=Buffer.concat([Buffer.from('302e020100300506032b657004220420','hex'),seed]);
 const priv=crypto.createPrivateKey({key:pkcs8,format:'der',type:'pkcs8'});
 const sig=crypto.sign(null,Buffer.from(data),priv);
 const apPath='/v1/trading/access-point?account_id='+account;const ts2=Date.now();const pay2={api_key:key.split('.')[0],idempotency_key:'',timestamp:String(ts2),sign_version:1,method:'GET',path:apPath,body_hash:b64u(crypto.createHash('sha256').update('').digest())};const d2=JSON.stringify(pay2);const apR=await fetch('https://'+host+apPath,{headers:{'EXN-API-KEY':key,'EXN-TIMESTAMP':String(ts2),'EXN-SIGN-VERSION':'1','EXN-IDEMPOTENCY-KEY':'','EXN-DATA':b64u(d2),'EXN-SIGN':b64u(crypto.sign(null,Buffer.from(d2),priv))}});const apJ=await apR.json().catch(()=>({}));const apHost=(apJ.access_point||'').replace(/^https?:\/\//,'').replace(/\/$/,'')||host;const r=await fetch('https://'+apHost+path,{headers:{'EXN-API-KEY':key,'EXN-TIMESTAMP':String(ts),'EXN-SIGN-VERSION':'1','EXN-IDEMPOTENCY-KEY':'','EXN-DATA':b64u(data),'EXN-SIGN':b64u(sig)}});
 const text=await r.text();res.status(200).json({keyLen:key.length,secretLen:secret.length,dataLen:d2.length,apStatus:apR.status,ap:apJ,candleStatus:r.status,body:text.slice(0,500)});
};
