import {readFile,mkdir,writeFile,cp,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url))),html=await readFile(resolve(root,'index.html'),'utf8'),template=await readFile(resolve(root,'worker/index.js'),'utf8');
const match=html.match(/const GIFTS=([\s\S]*?);\nconst WORLD/);if(!match)throw Error('Missing gift data');const gifts=JSON.parse(match[1]);
if(gifts.length!==30||new Set(gifts.map(g=>g.id)).size!==30)throw Error('Invalid gift pool');
const worker=template.replace('/*__PAGE__*/ ""',()=>JSON.stringify(html)).replace('/*__GIFTS__*/ []',()=>JSON.stringify(gifts));
await rm(resolve(root,'dist'),{recursive:true,force:true});
await mkdir(resolve(root,'dist/server'),{recursive:true});await mkdir(resolve(root,'dist/.openai'),{recursive:true});
let hosting;try{hosting=await readFile(resolve(root,'.openai/hosting.json'),'utf8')}catch{hosting=await readFile(resolve(root,'.openai/hosting.example.json'),'utf8')}
await writeFile(resolve(root,'dist/server/index.js'),worker);await writeFile(resolve(root,'dist/.openai/hosting.json'),hosting);await cp(resolve(root,'drizzle'),resolve(root,'dist/.openai/drizzle'),{recursive:true});
console.log('Built bilingual gift game and durable invitation API.');
