import './build.mjs';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
const {default:worker}=await import('../dist/server/index.js');
const db=new DatabaseSync(':memory:');db.exec(await readFile(new URL('../drizzle/0000_gift_claims.sql',import.meta.url),'utf8'));
const DB={prepare(sql){return {bind(...values){return {async first(){return db.prepare(sql).get(...values)||null}}}}}};
const invites=Array.from({length:10},(_,i)=>({id:'friend-'+String(i+1).padStart(2,'0'),token:(i+1).toString(16).padStart(32,'0')})),env={DB,INVITE_CODES:JSON.stringify(invites)};
function call(route,body,origin='https://gifts.test'){return worker.fetch(new Request('https://gifts.test/api/'+route,{method:'POST',headers:{'content-type':'application/json','origin':origin},body:JSON.stringify(body)}),env)}
assert.equal((await worker.fetch(new Request('https://gifts.test/'),env)).status,200);
assert.equal((await call('draw',{token:'bad'})).status,400);
assert.equal((await call('draw',{token:'f'.repeat(32)})).status,403);
assert.equal((await call('draw',{token:invites[0].token},'https://elsewhere.test')).status,403);
const before=await (await call('status',{token:invites[0].token})).json();assert.equal(before.status,'available');
const outcomes=await Promise.all(Array.from({length:20},()=>call('draw',{token:invites[0].token,previousId:'plant'}).then(x=>x.json())));
assert.equal(new Set(outcomes.map(x=>x.claim.giftId)).size,1);assert.equal(new Set(outcomes.map(x=>x.claim.code)).size,1);assert.notEqual(outcomes[0].claim.giftId,'plant');assert.equal(db.prepare('SELECT COUNT(*) AS n FROM gift_claims').get().n,1);
const restored=await (await call('status',{token:invites[0].token})).json();assert.deepEqual(restored.claim,outcomes[0].claim);
for(const invite of invites.slice(1)){const out=await call('draw',{token:invite.token});assert.equal(out.status,200)}
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM gift_claims').get().n,10);
assert.equal((await call('draw',{token:'e'.repeat(32)})).status,403);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM gift_claims').get().n,10);
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]);assert(!/Preview only|No gifts are redeemed yet|当前为试玩/.test(html));assert(!/[¥€]/.test(html));assert(html.includes('https://wa.me/?text='));assert(html.includes('礼物编号 / Gift code'));assert.equal((html.match(/data-card="/g)||[]).length,6);
console.log('PASS: public HTML, invalid invite denial, cross-origin rejection, 20 concurrent requests yield one saved gift and code, status recovery, ten-invite ceiling, bilingual official text, sharing, no prices.');
