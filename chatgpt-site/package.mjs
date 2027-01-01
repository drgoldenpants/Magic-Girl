// node package.mjs <official|devel> <new folder>: the files to publish to one of the two sites (sites.json), from the branch that belongs to it
import {execFileSync} from 'node:child_process';
import {cpSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url)),[kind,to]=process.argv.slice(2),stop=m=>{console.error(m);process.exit(1);};
const sites=JSON.parse(readFileSync(join(root,'sites.json'),'utf8')),site=Object.hasOwn(sites,kind)?sites[kind]:null;
if(!site||!to)stop('usage: node package.mjs <official|devel> <new folder>');
const git=(...a)=>execFileSync('git',['-C',root,...a],{encoding:'utf8'}).trim(),out=resolve(to);
if(git('branch','--show-current')!==site.branch)stop(`the ${kind} site is made from the branch ${site.branch}`);
if(git('status','--porcelain','--','.'))stop('commit the changes first');
if(existsSync(out))stop(out+' exists already');
if((out+'/').startsWith(root+'/'))stop('choose a folder outside chatgpt-site');
cpSync(root,out,{recursive:true,filter:f=>!/(^|[\\/])(\.DS_Store|__pycache__|speed|quality_test[^\\/]*)$/.test(f)});
if(kind==='devel'){
 const edit=(name,from,into)=>{const p=join(out,name),s=readFileSync(p,'utf8');if(s.split(from).length!==2)stop(name+': expected text not found once');writeFileSync(p,s.replace(from,into));};
 edit('dist/index.html','<title>Magic Delivery</title>','<title>DEVEL · Magic Delivery</title>');
 const r=readFileSync(join(out,'dist/report.js'),'utf8').match(/const REPORTS='[^']*';/);if(!r)stop('report.js: REPORTS not found');
 edit('dist/report.js',r[0],"const REPORTS='';");
 const h=join(out,'.openai/hosting.json'),c=JSON.parse(readFileSync(h,'utf8'));delete c.project_id;
 writeFileSync(h,JSON.stringify({...(site.project_id?{project_id:site.project_id}:{}),...c},null,2)+'\n');
}
console.log(execFileSync('node',[join(out,'check.mjs')],{encoding:'utf8'}).trim());
console.log(`${kind} package of ${git('rev-parse','--short','HEAD')}: ${out}`);
