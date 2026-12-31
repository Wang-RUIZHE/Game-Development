const HTML = /*__PAGE__*/ "";
const GIFTS = /*__GIFTS__*/ [];
const JSON_HEADERS = {'content-type':'application/json; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:JSON_HEADERS})}
function invitations(env){try{const list=JSON.parse(env.INVITE_CODES||'[]');if(!Array.isArray(list))return [];return list.filter(x=>typeof x.id==='string'&&typeof x.token==='string')}catch{return []}}
async function readInput(request){if(Number(request.headers.get('content-length')||0)>2000)return null;const text=await request.text();if(text.length>2000)return null;try{const value=JSON.parse(text);return value&&typeof value==='object'?value:null}catch{return null}}
const CLAIM_COLUMNS='gift_id, claim_code, drawn_at, second_gift_id, second_claim_code, second_drawn_at';
function invitationRule(env,id){let rule={};try{rule=JSON.parse(env.INVITE_RULES||'{}')[id]||{}}catch{}return {limit:rule.limit===2?2:1,recipient:{zh:typeof rule.nameZh==='string'?rule.nameZh:'',en:typeof rule.nameEn==='string'?rule.nameEn:''}}}
function claimsFor(row){if(!row)return [];const claims=[{giftId:row.gift_id,code:row.claim_code,drawnAt:row.drawn_at,drawNumber:1}];if(row.second_gift_id)claims.push({giftId:row.second_gift_id,code:row.second_claim_code,drawnAt:row.second_drawn_at,drawNumber:2});return claims}
function responseFor(row,rule,drawNumber=null,status=null){const claims=claimsFor(row);return {status:status||(claims.length?'saved':'available'),claim:drawNumber?claims.find(c=>c.drawNumber===drawNumber)||null:claims.at(-1)||null,claims,limit:rule.limit,remaining:Math.max(0,rule.limit-claims.length),recipient:rule.recipient}}
function randomGift(excluded=[]){const pool=GIFTS.filter(g=>!excluded.includes(g.id)),available=pool.length?pool:GIFTS,n=new Uint32Array(1);crypto.getRandomValues(n);return available[n[0]%available.length]}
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
   const rule=invitationRule(env,invite.id);
   const find=()=>env.DB.prepare('SELECT '+CLAIM_COLUMNS+' FROM gift_claims WHERE invite_id = ?').bind(invite.id).first();
   const existing=await find();
   if(url.pathname==='/api/status')return json(responseFor(existing,rule));
   const drawNumber=input.drawNumber===undefined?1:input.drawNumber;
   if(!Number.isInteger(drawNumber)||drawNumber<1||drawNumber>2)return json({error:'invalid_draw_number'},400);
   if(drawNumber>rule.limit)return json({error:'draw_limit_reached'},403);
   const saved=claimsFor(existing).find(c=>c.drawNumber===drawNumber);
   if(saved)return json(responseFor(existing,rule,drawNumber,'saved'));
   if(drawNumber===2&&!existing)return json({error:'first_draw_required'},409);
   const excluded=[typeof input.previousId==='string'?input.previousId:null];if(drawNumber===2)excluded.push(existing.gift_id);
   const gift=randomGift(excluded),code='RZ-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase(),date=new Date().toISOString();
   let changed;
   if(drawNumber===1)changed=await env.DB.prepare('INSERT INTO gift_claims (invite_id, gift_id, claim_code, drawn_at) VALUES (?, ?, ?, ?) ON CONFLICT(invite_id) DO NOTHING RETURNING '+CLAIM_COLUMNS).bind(invite.id,gift.id,code,date).first();
   else changed=await env.DB.prepare('UPDATE gift_claims SET second_gift_id = ?, second_claim_code = ?, second_drawn_at = ? WHERE invite_id = ? AND second_gift_id IS NULL RETURNING '+CLAIM_COLUMNS).bind(gift.id,code,date,invite.id).first();
   const result=changed||await find();if(!result)return json({error:'temporarily_unavailable'},503);
   return json(responseFor(result,rule,drawNumber,changed?'drawn':'saved'));
  }catch{return json({error:'temporarily_unavailable'},503)}
 }
};
