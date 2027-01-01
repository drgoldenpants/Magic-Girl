// the collector against a real SQLite database: node scripts/test.mjs
import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import worker from '../worker/index.js';
export const database=()=>{const db=new DatabaseSync(':memory:');for(const q of readFileSync(new URL('../drizzle/0000_reports.sql',import.meta.url),'utf8').split('--> statement-breakpoint'))db.exec(q);
 return{prepare(sql){const s=db.prepare(sql);let v=[];const o={bind(...a){v=a;return o},async first(){return s.get(...v)??null},async all(){return{results:s.all(...v)}},async run(){return s.run(...v)}};return o}}};
if(process.argv[1]===new URL(import.meta.url).pathname){
 const env={DB:database(),REPORT_KEY:'a-long-test-key-0001'},O='https://magic-delivery.drgoldenpants.chatgpt.site',go=(path,o={})=>worker.fetch(new Request('https://r.test'+path,o),env),post=(body,origin=O)=>go('/api/report',{method:'POST',body:typeof body==='string'?body:JSON.stringify(body),headers:{origin}});
 const r={visit:'0123456789abcdef',version:'21',card:'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 <b>)',os:'Windows',browser:'Chrome 144',cores:16,memory:8,screen:'2560x1440x1',ready:31.2,seconds:60,reached:1800,fps:28.4,smallest:720,drops:2,worst:900,stops:[[875,900,1080]],parts:[{part:'farm',fps:30,cpu:8,cpu95:14,wait:1,wait95:9,sizes:{1080:400,x:1}}],prepared:[['programs',9000],[0,400]],errors:['x'],email:'someone@example.com'};
 assert.equal((await post(r)).status,200);assert.equal((await post({...r,seconds:185,fps:29})).status,200);assert.equal((await post({...r,seconds:90})).status,200);
 assert.equal((await post({...r,visit:'fedcba9876543210'},'https://elsewhere.test')).status,403);assert.equal((await go('/api/report')).status,405);assert.equal((await post('{no')).status,400);assert.equal((await post({...r,visit:"x'; DROP TABLE reports"})).status,400);assert.equal((await post('x'.repeat(40000))).status,413);
 assert.equal((await post({visit:'1111111111111111',parts:[null,{sizes:null}],stops:[1,null],prepared:[null],errors:[{}]})).status,200);
 assert.equal((await go('/summary')).status,404);assert.equal((await go('/export?key=wrong')).status,404);
 const all=await(await go('/export?key=a-long-test-key-0001')).json();assert.equal(all.length,2);const one=all.find(x=>x.visit===r.visit);assert.equal(one.seconds,185);assert(!JSON.stringify(all).includes('someone@'));assert.deepEqual(one.detail.parts[0].sizes,{1080:400});
 const page=await(await go('/summary?key=a-long-test-key-0001')).text();assert(page.includes('RTX 4060 &lt;b&gt;'));assert((await worker.fetch(new Request('https://r.test/summary?key='),{DB:env.DB})).status===404);
 console.log('The collector passed all its tests');
}
