// The painters of the browser game (GLSL ES 3.00) as shaders for Godot's RenderingDevice (GLSL 4.50), word for word:
// only the values come from one large list (the list VAL_ at BI_), and what the two dialects call differently is renamed.
const SIZE={float:[4,4],int:[4,4],bool:[4,4],uint:[4,4],vec2:[8,8],ivec2:[8,8],vec3:[12,16],ivec3:[12,16],vec4:[16,16],ivec4:[16,16],mat2:[16,8],mat3:[48,16],mat4:[64,16]};
const CLASH=/\b(sample|buffer|shared|patch|subroutine|precise|coherent|volatile|restrict|readonly|writeonly|noise[1-4]|double|resource|common|partition|active|filter|input|output|image|texel|half|fixed|unsigned|layout_)\b/g;
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/\/\/[^\n]*/g,'').replace(/^#version[^\n]*$/gm,'').replace(/^#extension[^\n]*$/gm,'').replace(/precision\s+\w+\s+\w+\s*;/g,'').replace(/\b(highp|mediump|lowp)\b/g,'');
const split=t=>{const o=[];let d=0,c='';for(const x of t){if('([{'.includes(x))d++;if(')]}'.includes(x))d--;if(x===','&&!d){o.push(c);c='';}else c+=x;}o.push(c);return o.map(x=>x.trim());};
// takes the declarations "uniform|in|out" at the top level out of a source
function take(src){const D=[];let depth=0,i=0,out='';const re=/^(\s*)((?:layout\s*\([^)]*\)\s*)?)((?:flat|smooth|centroid|invariant|const)\s+)*(uniform|in|out)\s+((?:flat|smooth|centroid)\s+)?(\w+)\s+([^;]+);/;let start=true;
 while(i<src.length){if(depth===0&&(start||src[i-1]==='\n')){const m=src.slice(i,i+6000).match(re);if(m&&!/^\s*#/.test(m[0])){const flat=/flat/.test(m[0].split(m[6])[0]);const loc=m[2].match(/location\s*=\s*(\d+)/);for(const d of split(m[7])){const q=d.match(/^(\w+)\s*(?:\[\s*([^\]]+)\s*\])?$/);if(!q)throw new Error('declaration '+d);D.push({k:m[4],t:m[6],n:q[1],a:q[2]||null,flat,loc:loc?+loc[1]:null});}i+=m[0].length;out+=m[1];start=true;continue;}}
  const c=src[i];if(c==='#'&&(i===0||/\n\s*$/.test(src.slice(Math.max(0,i-80),i)))){let j=i;while(j<src.length&&src[j]!=='\n'){if(src[j]==='\\'&&src[j+1]==='\n')j++;j++;}out+=src.slice(i,j);i=j;start=true;continue;}
  if(c==='{'||c==='(')depth++;if(c==='}'||c===')')depth--;out+=c;start=c===';'||c==='}'&&depth===0||(start&&/\s/.test(c));i++;}
 return{D,src:out};}
const evalN=(a,src)=>{if(/^\d+$/.test(a))return+a;const m=src.match(new RegExp('#define\\s+'+a+'\\s+(\\d+)'))||src.match(new RegExp('const\\s+int\\s+'+a+'\\s*=\\s*(\\d+)'));if(m)return+m[1];throw new Error('size '+a);};
export function translate(p){const V=take(strip(p.vs)),F=take(strip(p.fs||'void main(){}'));const uni=new Map(),smp=[];
 for(const S of[V,F])for(const d of S.D)if(d.k==='uniform'&&!uni.has(d.n)){const n=d.a?evalN(d.a,S.src):0;uni.set(d.n,{n:d.n,t:d.t,c:n});}
 const U=[...uni.values()].filter(u=>!/sampler/.test(u.t));for(const u of uni.values())if(/sampler/.test(u.t))smp.push({n:u.n,t:u.t});
 // places of the values (std430), the largest first
 const al=u=>u.c?Math.max(SIZE[u.t][1],4):SIZE[u.t][1];U.sort((a,b)=>al(b)-al(a)||(a.t==='vec3')-(b.t==='vec3'));let at=0,body='';const up=(x,a)=>Math.ceil(x/a)*a,defs=[];
 for(const u of U){const[s,a]=SIZE[u.t];at=up(at,a);u.at=at;u.stride=u.c?(u.t==='mat2'?16:up(s,a)):0;at+=u.c?u.stride*u.c:s;const ft=u.t.replace(/^int$|^bool$|^uint$/,'float').replace(/^ivec/,'vec');body+=' '+ft+' '+u.n+(u.c?'['+u.c+']':'')+';\n';
  if(/^(int|bool|uint)$/.test(u.t)&&u.c)throw new Error('list of '+u.t);defs.push('#define '+u.n+' '+(u.t==='bool'?'(VAL_[BI_].'+u.n+'!=0.)':/^i/.test(u.t)||u.t==='uint'?u.t+'(floor(VAL_[BI_].'+u.n+'+.5))':'VAL_[BI_].'+u.n));}
 const size=U.length?up(at,Math.max(...U.map(al))):16;
 const fix=(src,names)=>{for(const n of names){if(new RegExp('\\b(?:float|int|bool|vec[234]|mat[234]|ivec[234])\\s+(?:\\w+\\s*(?:=[^;,]*)?,\\s*)*'+n+'\\b(?!\\s*\\()').test(src)){// a helper has a variable of the same name: there it keeps its own
    src=src.replace(/([\w]+\s+\w+\s*\()([^()]*)(\)\s*\{)/g,(m,a,b,c,o)=>m);throw Object.assign(new Error('same name '+n),{clash:n});}}return src;};
 const tidy=s=>s.replace(CLASH,'$1_').replace(/\bgl_VertexID\b/g,'gl_VertexIndex').replace(/\bgl_InstanceID\b/g,'gl_InstanceIndex');
 const names=U.map(u=>u.n),ren=src=>{for(const n of names){const re=new RegExp('\\b(float|int|bool|vec[234]|mat[234]|ivec[234])\\s+'+n+'\\b');if(re.test(src))src=own(src,n);}return src;};
 // a function with a parameter or variable called like a value: renamed inside that function
 const own=(src,n)=>{const fn=/(^|[;}\n])(\s*\w+\s+\w+\s*\([^(){};]*\)\s*)\{/g;let m,o='',last=0;while((m=fn.exec(src))){let d=1,j=m.index+m[0].length;for(;d&&j<src.length;j++){if(src[j]==='{')d++;else if(src[j]==='}')d--;}let t=src.slice(m.index,j);if(new RegExp('\\b(float|int|bool|vec[234]|mat[234]|ivec[234])\\s+([^;(){}]*,\\s*)?'+n+'\\b').test(t))t=t.replace(new RegExp('\\b'+n+'\\b','g'),n+'_own');o+=src.slice(last,m.index)+t;last=j;fn.lastIndex=j;}return o+src.slice(last);};
 const head=stage=>'#version 450\n'+(stage?'#define '+stage+'\n':'')+'struct Values_{\n'+(body||' vec4 none_;\n')+'};\nlayout(set=0,binding=0,std430) readonly buffer Vals_{Values_ VAL_[];};\nlayout(push_constant,std430) uniform Push_{int BI_;int p1_;int p2_;int p3_;};\n'+smp.map((s,i)=>`layout(set=1,binding=${i}) uniform ${s.t} ${s.n};\n`).join('')+defs.join('\n')+'\n';
 const vary=V.D.filter(d=>d.k==='out'),locs={};let L=0;const wide=d=>(/^mat(\d)/.exec(d.t)?.[1]|0||1)*(d.a?evalN(d.a,V.src):1);for(const d of vary){locs[d.n]=L;L+=wide(d);}
 const fin=F.D.filter(d=>d.k==='in');for(const d of fin)if(!(d.n in locs)){locs[d.n]=L;L+=wide(d);}
 const dec=(d,l,k)=>`layout(location=${l}) ${d.flat||/^(int|uint|ivec|uvec)/.test(d.t)&&k!=='attr'?'flat ':''}${d.k} ${d.t} ${d.n}${d.a?'['+d.a+']':''};\n`;
 const attr=V.D.filter(d=>d.k==='in').map((d,i)=>({n:d.n,t:d.t,l:i})),outs=F.D.filter(d=>d.k==='out').map((d,i,a)=>({...d,loc:d.loc??(a.length===1?0:i)}));
 const isflat=n=>vary.find(d=>d.n===n)?.flat||fin.find(d=>d.n===n)?.flat;
 const defines=s=>{const D=[];return[D,s];};
 let vs=tidy(ren(V.src)),fs=tidy(ren(F.src));
 const constFirst=(s)=>{const top=[...s.matchAll(/^[ \t]*#define\s+(\w+)\s+(\d+)\s*$/gm)].map(m=>m[0].trim());return[...new Set(top)].join('\n')+'\n';};
 const vhead=head('')+constFirst(vs)+V.D.filter(d=>d.k==='in').map((d,i)=>dec(d,i,'attr')).join('')+vary.map(d=>dec({...d,flat:isflat(d.n)},locs[d.n])).join('');
 vs=vhead+vs.replace(/\bvoid\s+main\s*\(\s*(void)?\s*\)/,'void main_()')+'\nvoid main(){main_();gl_Position.z=(gl_Position.z+gl_Position.w)*.5;}\n';
 fs=head('')+constFirst(fs)+fin.map(d=>dec({...d,flat:isflat(d.n)},locs[d.n])).join('')+outs.map(d=>dec(d,d.loc)).join('')+fs;
 return{vs,fs,uni:U.map(u=>({n:u.n,t:u.t,c:u.c,at:u.at,stride:u.stride})),size,smp,attr,outs:outs.map(o=>[o.n,o.loc]),vary,locs};}

// A painter that only works out points (transform feedback) becomes a compute shader: it reads the points from the same stores and writes the results one behind the other.
export function feedback(p,o){const t=translate({vs:p.vs,fs:'void main(){}'}),n=p.attr.length,at=Object.fromEntries(o.at.map(a=>[a[0],a])),out=p.tf.map(v=>t.vary.find(d=>d.n===v)),W={float:1,vec2:2,vec3:3,vec4:4};let st=0;const put=out.map(d=>{const r=Array.from({length:W[d.t]},(_,i)=>`OUT_.v[o_+${st+i}]=${d.n}${W[d.t]>1?'['+i+']':''};`).join('');st+=W[d.t];return r;}).join('\n ');
 const get=t.attr.map((a,i)=>{const q=at[a.n];if(!q)return`${a.n}=${a.t}(0.);`;if(q[1]===-1){const w=W[a.t],v=Array.from({length:w},(_,k)=>(+(q[2+k]??(k===3?1:0))).toFixed(9));return`${a.n}=${a.t}(${v.join()});`;}const[,,c,ty,nm,s,off]=q,F={0x1406:4,0x1401:1,0x1400:1,0x1403:2,0x1402:2}[ty],stride=s||c*F,w=W[a.t];if(ty===0x1406)return Array.from({length:Math.min(w,c)},(_,k)=>`${a.n}${w>1?'['+k+']':''}=uintBitsToFloat(IN${i}_.v[i_*${stride/4}+${off/4+k}]);`).join('');
  const bits=F*8,div=nm?(ty===0x1401?'255.':ty===0x1403?'65535.':ty===0x1400?'127.':'32767.'):'1.';return Array.from({length:Math.min(w,c)},(_,k)=>`{uint b_=i_*${stride}+${off+k*F};${a.n}${w>1?'['+k+']':''}=float(${ty===0x1400||ty===0x1402?'bitfieldExtract(int(':'bitfieldExtract('}IN${i}_.v[b_>>2]${ty===0x1400||ty===0x1402?')':''},int((b_&3u)*8u),${bits}))/${div};}`).join('');}).join('\n ');
 let v=t.vs.split('\n');const keep=v.filter(l=>!/^layout\(location=/.test(l)&&!/^void main\(\)\{main_/.test(l)).join('\n').replace('#version 450','#version 450\nlayout(local_size_x=64) in;').replace(/\bgl_VertexIndex\b/g,'int(gl_GlobalInvocationID.x)').replace(/gl_Position/g,'pos_').replace(/gl_PointSize/g,'psz_');
 const decl=t.attr.map((a,i)=>`layout(set=2,binding=${i},std430) readonly buffer IN${i}_B{uint v[];} IN${i}_;`).join('\n')+`\nlayout(set=2,binding=${t.attr.length},std430) writeonly buffer OUT_B{float v[];} OUT_;\nvec4 pos_;float psz_;\n`+t.attr.map(a=>`${a.t} ${a.n};`).join('')+t.vary.map(d=>`${d.t} ${d.n};`).join('')+'\n';
 const i=keep.lastIndexOf('#define ',keep.indexOf('void main_')),k=keep.indexOf('int p3_;};')+10;
 return{cs:keep.slice(0,k)+'\n'+decl+keep.slice(k)+`\nvoid main(){uint i_=gl_GlobalInvocationID.x;if(i_>=uint(p1_))return;uint o_=i_*${st}u;\n ${get}\n main_();\n ${put}\n}\n`,uni:t.uni,size:t.size,smp:t.smp,attr:t.attr,st};}
