const SESSION_SECONDS=900;
const encoder=new TextEncoder();
const hex=buf=>Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,'0')).join('');
async function hmac(secret,value){const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));}
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});}
function cookie(value,maxAge){return `vivan_session=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;}
async function validSession(req,env){const value=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)vivan_session=([^;]+)/)?.[1];if(!value)return false;const [expiry,nonce,sig,...rest]=value.split('.');if(rest.length||!/^\d+$/.test(expiry)||!/^[-\w]+$/.test(nonce||'')||!sig||Number(expiry)<=Math.floor(Date.now()/1000))return false;return equal(sig,await hmac(env.SESSION_SECRET,`${expiry}.${nonce}.${env.EDITOR_PIN}`));}
async function status(env,unlocked){const row=await env.DB.prepare('SELECT code,updated_at FROM reference_code WHERE id=1').first();if(!row)throw new Error('Missing schema');return {code:row.code,updatedAt:row.updated_at,unlocked};}
async function readBody(req){if(!req.headers.get('Content-Type')?.startsWith('application/json'))throw new Error('Invalid body');const raw=await req.text();if(raw.length>1024)throw new Error('Invalid body');return JSON.parse(raw);}
async function attempt(env,key,limit){const bucket=Math.floor(Date.now()/600000);const row=await env.DB.prepare('INSERT INTO login_limits(key,bucket,attempts) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN bucket=excluded.bucket THEN attempts+1 ELSE 1 END,bucket=excluded.bucket RETURNING attempts').bind(key,bucket).first();return row.attempts<=limit;}
export async function onRequest({request:req,env}){try{
 if(!env.DB||!/^\d{6,32}$/.test(env.EDITOR_PIN||'')||typeof env.SESSION_SECRET!=='string'||env.SESSION_SECRET.length<32)return json({error:'Server configuration required'},503);
 const url=new URL(req.url),path=url.pathname.replace(/\/$/,'');
 if(req.method!=='GET'&&req.headers.get('Origin')!==url.origin)return json({error:'Invalid request origin'},403);
 if(path==='/api/status'&&req.method==='GET')return json(await status(env,await validSession(req,env)));
 if(path==='/api/login'&&req.method==='POST'){
  const ip=await hmac(env.SESSION_SECRET,req.headers.get('CF-Connecting-IP')||'unknown');
  if(!await attempt(env,'ip:'+ip,5)||!await attempt(env,'global',50))return json({error:'Too many attempts. Try again in a few minutes.'},429);
  let body;try{body=await readBody(req)}catch{return json({error:'Invalid request'},400)}
  const supplied=typeof body?.pin==='string'?body.pin:'';
  if(!equal(await hmac(env.SESSION_SECRET,supplied),await hmac(env.SESSION_SECRET,env.EDITOR_PIN)))return json({error:'Incorrect PIN'},401);
  const payload=`${Math.floor(Date.now()/1000)+SESSION_SECONDS}.${crypto.randomUUID()}`;
  const token=`${payload}.${await hmac(env.SESSION_SECRET,`${payload}.${env.EDITOR_PIN}`)}`;
  return json({unlocked:true},200,{'Set-Cookie':cookie(token,SESSION_SECONDS)});
 }
 if(path==='/api/logout'&&req.method==='POST')return json({unlocked:false},200,{'Set-Cookie':cookie('',0)});
 if(path==='/api/code'&&req.method==='PUT'){
  if(!await validSession(req,env))return json({error:'Editor locked. Enter your PIN again.'},401);
  let body;try{body=await readBody(req)}catch{return json({error:'Invalid request'},400)}
  if(typeof body?.code!=='string'||!/^\d{6}$/.test(body.code))return json({error:'Enter exactly six digits.'},400);
  const updatedAt=Date.now();await env.DB.prepare('UPDATE reference_code SET code=?,updated_at=? WHERE id=1').bind(body.code,updatedAt).run();return json(await status(env,true));
 }
 return json({error:'Not found'},404);
 }catch(e){console.error('Reference API error',e?.message);return json({error:'Service temporarily unavailable'},500);}}
