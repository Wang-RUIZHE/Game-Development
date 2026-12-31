const HTML = /*__PAGE__*/ "";
const GIFTS = /*__GIFTS__*/ [];
const JSON_HEADERS = {'content-type':'application/json; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:JSON_HEADERS})}
function invitations(env){try{const list=JSON.parse(env.INVITE_CODES||'[]');if(!Array.isArray(list))return [];return list.filter(x=>typeof x.id==='string'&&typeof x.token==='string')}catch{return []}}
async function readInput(request){if(Number(request.headers.get('content-length')||0)>2000)return null;const text=await request.text();if(text.length>2000)return null;try{const value=JSON.parse(text);return value&&typeof value==='object'?value:null}catch{return null}}
function publicClaim(row){return row?{giftId:row.gift_id,code:row.claim_code,drawnAt:row.drawn_at}:null}
function randomGift(previousId){const pool=GIFTS.filter(g=>g.id!==previousId),available=pool.length?pool:GIFTS,n=new Uint32Array(1);crypto.getRandomValues(n);return available[n[0]%available.length]}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(request.method==='GET'&&url.pathname==='/api/health')return json({ready:!!env.DB,gifts:GIFTS.length,edition:'friends'});
  if((request.method==='GET'||request.method==='HEAD')&&(url.pathname==='/'||url.pathname==='/index.html'))return new Response(request.method==='HEAD'?null:HTML,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','referrer-policy':'no-referrer','x-content-type-options':'nosniff','permissions-policy':'camera=(), microphone=(), geolocation=()'}});
  if(request.method==='GET'&&url.pathname==='/favicon.svg')return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#b52e39"/><path d="M32 9l6 17 17 6-17 6-6 17-6-17-17-6 17-6z" fill="#f5d485"/></svg>',{headers:{'content-type':'image/svg+xml','cache-control':'public, max-age=86400'}});
  if(request.method==='GET'&&url.pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /\n',{headers:{'content-type':'text/plain'}});
  if(!['/api/status','/api/draw'].includes(url.pathname))return json({error:'not_found'},404);
  if(request.method!=='POST')return json({error:'method_not_allowed'},405);
  const origin=request.headers.get('origin');if(origin&&origin!==url.origin)return json({error:'origin_not_allowed'},403);
  if(!(request.headers.get('content-type')||'').includes('application/json'))return json({error:'json_required'},415);
  const input=await readInput(request);
  if(!input||typeof input.token!=='string'||!/^[a-f0-9]{32}$/.test(input.token))return json({error:'invitation_required'},400);
  const invite=invitations(env).find(i=>i.token===input.token);
  if(!invite)return json({error:'invalid_invitation'},403);
  if(!env.DB)return json({error:'temporarily_unavailable'},503);
  try{
   const existing=await env.DB.prepare('SELECT gift_id, claim_code, drawn_at FROM gift_claims WHERE invite_id = ?').bind(invite.id).first();
   if(existing)return json({status:'saved',claim:publicClaim(existing)});
   if(url.pathname==='/api/status')return json({status:'available',claim:null});
   const gift=randomGift(typeof input.previousId==='string'?input.previousId:null);
   const code='RZ-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase(),date=new Date().toISOString();
   const inserted=await env.DB.prepare('INSERT INTO gift_claims (invite_id, gift_id, claim_code, drawn_at) VALUES (?, ?, ?, ?) ON CONFLICT(invite_id) DO NOTHING RETURNING gift_id, claim_code, drawn_at').bind(invite.id,gift.id,code,date).first();
   const result=inserted||await env.DB.prepare('SELECT gift_id, claim_code, drawn_at FROM gift_claims WHERE invite_id = ?').bind(invite.id).first();
   if(!result)return json({error:'temporarily_unavailable'},503);
   return json({status:inserted?'drawn':'saved',claim:publicClaim(result)});
  }catch{return json({error:'temporarily_unavailable'},503)}
 }
};
