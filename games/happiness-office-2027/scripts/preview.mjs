import './build.mjs';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdir,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));await mkdir(resolve(root,'.preview-state'),{recursive:true});
const sqlite=new DatabaseSync(resolve(root,'.preview-state/gifts.sqlite'));
if(!sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='gift_claims'").get())sqlite.exec(await readFile(resolve(root,'drizzle/0000_gift_claims.sql'),'utf8'));
if(!sqlite.prepare("PRAGMA table_info(gift_claims)").all().some(c=>c.name==='second_gift_id')){sqlite.exec('BEGIN');try{sqlite.exec(await readFile(resolve(root,'drizzle/0001_second_gift.sql'),'utf8'));sqlite.exec('COMMIT')}catch(error){sqlite.exec('ROLLBACK');throw error}}
const DB={prepare(sql){return {bind(...values){return {async first(){return sqlite.prepare(sql).get(...values)||null}}}}}};
const worker=(await import('../dist/server/index.js')).default;
const env={DB,INVITE_RULES:JSON.stringify({'friend-01':{limit:2,nameZh:'测试朋友',nameEn:'Test Friend'}}),INVITE_CODES:JSON.stringify([{id:'friend-01',token:'00000000000000000000000000000001'}])};
const server=createServer(async(req,res)=>{try{const parts=[];for await(const part of req)parts.push(part);const request=new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(parts)});const out=await worker.fetch(request,env);res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))}catch{res.writeHead(500);res.end('Preview error')}});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Gift game preview ready.'));
