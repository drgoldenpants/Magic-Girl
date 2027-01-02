// node convert.mjs <capture folder> <out folder>: the painters (GLSL of the browser game) as Godot shaders, and the objects as one list (scene.json) for build.gd
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';import {join} from 'node:path';
const[cap,out]=process.argv.slice(2);mkdirSync(join(out,'shaders'),{recursive:true});
const J=n=>JSON.parse(readFileSync(join(cap,n),'utf8')),progs=J('progs.json'),draws=J('draws.json'),tex=Object.fromEntries(J('tex.json').map(t=>[t.id,t]));
const SKIP=new Set(['gust','air','icard','ifog','iveil','dust','dustput','icomp','dustfront','mblur','comp','mend','laoc','lao','laob','ladd','lga','lbg','final','pigments','pigmentBase','phalf','pwater','tpart','tcatsh','catg','tshade','unnamed']);
const RIDER=/^(r|g)(head|body|dress|bow|cat|lock|str|straw|face|bind|loose)$/;
const POSED=existsSync(join(cap,'rider.json'))?J('rider.json'):{parts:{}},posed=n=>Object.values(POSED.parts).find(q=>q.prog===n&&q.at.length>4);   // the girl, cat and broom: see rider.mjs
const BUILT='PI TAU E TIME UV UV2 COLOR NORMAL VERTEX ALPHA ALBEDO VIEW LIGHT POINT_SIZE TANGENT BINORMAL DEPTH AO FOG SPECULAR METALLIC ROUGHNESS EMISSION MODEL_MATRIX instance global varying uniform group_uniforms'.split(' ');
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/\/\/[^\n]*/g,'').replace(/^#version[^\n]*$/gm,'').replace(/precision\s+\w+\s+\w+\s*;/g,'').replace(/^#define pow\(a,b\)[^\n]*$/gm,'');
// splits a source into its top-level pieces: {k:'define'|'uniform'|'in'|'out'|'const'|'fn'|'other', ...}
function pieces(src){const P=[];let i=0;const n=src.length;while(i<n){while(i<n&&/[\s;]/.test(src[i]))i++;if(i>=n)break;if(src[i]==='#'){let j=i;while(j<n&&src[j]!=='\n'){if(src[j]==='\\'&&src[j+1]==='\n')j++;j++;}const t=src.slice(i,j);const m=t.match(/^#define\s+(\w+)/);P.push({k:m?'define':'pre',name:m?.[1],t});i=j;continue;}
  let j=i,d=0,br=-1;for(;j<n;j++){const c=src[j];if(c==='('||c==='[')d++;else if(c===')'||c===']')d--;else if(d===0&&c===';')break;else if(d===0&&c==='{'){br=j;break;}}
  if(br>=0&&!/=/.test(src.slice(i,br))){let e=br,q=0;for(;e<n;e++){if(src[e]==='{')q++;else if(src[e]==='}'&&--q===0)break;}const head=src.slice(i,br).trim(),m=head.match(/^(\w+)\s+(\w+)\s*\(([\s\S]*)\)$/);if(!m)throw new Error('head '+head.slice(0,80));P.push({k:'fn',ret:m[1],name:m[2],args:m[3],body:src.slice(br+1,e)});i=e+1;continue;}
  let t=src.slice(i,j).trim().replace(/^layout\([^)]*\)\s*/,'');i=j+1;const m=t.match(/^(?:(flat)\s+)?(uniform|in|out|const)\s+([\s\S]*)$/);if(m){P.push({k:m[2],flat:!!m[1],t:m[3].trim()});}else if(t)P.push({k:'other',t});}
 return P;}
// mat2(a,b,c,d) is not known to Godot: a matrix is made of its columns
function calls(t,name,f){const r=new RegExp('(?<![.\\w])'+name+'\\s*\\(','g');let m,s='',last=0;while((m=r.exec(t))){let d=1,j=r.lastIndex,a=[],b=j;for(;d;j++){const c=t[j];if(c==='('||c==='[')d++;else if(c===')'||c===']')d--;else if(c===','&&d===1){a.push(t.slice(b,j));b=j+1;}}a.push(t.slice(b,j-1));a=a.map(x=>calls(x,name,f));s+=t.slice(last,m.index)+f(a);last=r.lastIndex=j;}return s+t.slice(last);}
const columns=t=>{for(const n of[2,3,4])t=calls(t,'mat'+n,a=>a.length===n*n?'mat'+n+'('+Array.from({length:n},(_,i)=>'vec'+n+'('+a.slice(i*n,i*n+n).join(',')+')').join(',')+')':'mat'+n+'('+a.join(',')+')');for(const n of[2,3,4])t=calls(t,'vec'+n,a=>'vec'+n+'('+a.map(x=>/^[-+*\/%&|<>()\s\w]+$/.test(x)&&!/\b(float|vec\d|u)\b|\d[uU]\b/.test(x)&&(x.match(/[A-Za-z_]\w*/g)||[]).every(v=>ints.has(v))&&x.trim()?'float('+x+')':x).join(',')+')');for(const n of[2,3,4])t=calls(t,'ivec'+n,a=>'ivec'+n+'('+(a.length===n?a.map(x=>'int('+x+')'):a).join(',')+')');return t;};
let ints=new Set();const intsOf=t=>{ints=new Set();for(const m of t.matchAll(/\bint\s+([^;(){}]+)/g))for(const v of m[1].split(','))ints.add(v.trim().match(/^\w+/)?.[0]);};
const names=t=>{const m=t.match(/^(?:highp\s+|lowp\s+|mediump\s+)?(\w+)\s+([\s\S]*)$/);return{type:m[1],list:m[2].split(',').map(x=>x.trim())}};
function convert(id,p){const textures=Object.assign({},...draws.filter(d=>d.prog===id).map(d=>d.tex));
 const V=pieces(strip(p.vs)),F=pieces(strip(p.fs));let o='';const uni=new Map(),vary=new Map(),att=[];
 for(const q of[...V,...F])if(q.k==='uniform'){const{type,list}=names(q.t);for(const n of list)uni.set(n,type);}
 for(const q of V){if(q.k==='out'){const{type,list}=names(q.t);for(const n of list)vary.set(n,(q.flat?'flat ':'')+type);}if(q.k==='in'){const{type,list}=names(q.t);for(const n of list)att.push([n,type]);}}
 {const fm=F.find(q=>q.k==='fn'&&q.name==='main'),outs=F.filter(q=>q.k==='out').flatMap(q=>names(q.t).list);for(const n of outs.slice(1))for(const q of F)if(q.k==='fn')q.body=q.body.replace(new RegExp('\\b'+n+'\\s*=(?!=)[^;]*;','g'),'');
  // the colour written by a helper, the number of a point read by one: handed on like other shared values
  if(F.some(q=>q.k==='fn'&&q.name!=='main'&&new RegExp('\\b'+outs[0]+'\\b').test(q.body))){F.push({k:'other',t:'vec4 '+outs[0]});fm.owns=outs[0];}
  for(const[g,n]of[['gl_VertexID','vid_'],['gl_InstanceID','iid_']])if(V.some(q=>q.k==='fn'&&q.name!=='main'&&q.body.includes(g))){for(const q of V)if(q.k==='fn')q.body=q.body.replaceAll(g,n);V.push({k:'other',t:'int '+n+'='+g});}
  if(F.some(q=>q.k==='fn'&&q.name!=='main'&&q.body.includes('gl_FrontFacing'))){for(const q of F)if(q.k==='fn')q.body=q.body.replaceAll('gl_FrontFacing','ff_');F.push({k:'other',t:'bool ff_=gl_FrontFacing'});}}
 // a helper whose own value has the name of a varying
 for(const q of[...V,...F])if(q.k==='fn'&&q.name!=='main')for(const n of vary.keys())if(new RegExp('\\b'+n+'\\b').test(q.args)){const x=new RegExp('(?<!\\.)\\b'+n+'\\b','g');q.args=q.args.replace(x,n+'_p');q.body=q.body.replace(x,n+'_p');}
 // values that helpers share and change are handed from one to the other (Godot has no such values)
 for(const L of[V,F]){const own=[];for(let i=L.length-1;i>=0;i--)if(L[i].k==='other'){const m=L[i].t.match(/^(float|int|bool|u?i?vec\d|mat\d)\s+([\s\S]*)$/);if(!m)continue;for(const x of m[2].split(/,(?![^()]*\))/)){const q=x.trim().match(/^(\w+)(\s*=[\s\S]*)?$/);if(!q)throw new Error('value '+L[i].t);own.unshift([m[1],q[1],q[2]||'']);}L.splice(i,1);}
  for(const[t,g,v]of own){const has=new Set(),fn=L.filter(q=>q.k==='fn'&&q.name!=='main'),re=new RegExp('(?<!\\.)\\b'+g+'\\b');for(let go=true;go;){go=false;for(const q of fn)if(!has.has(q.name)&&!re.test(q.args)&&(re.test(q.body)||[...has].some(h=>new RegExp('\\b'+h+'\\s*\\(').test(q.body)))){has.add(q.name);go=true;}}
   for(const q of L)if(q.k==='fn')for(const h of has)q.body=calls(q.body,h,a=>h+'('+[...a.filter(x=>x.trim()),g].join(',')+')');for(const q of fn)if(has.has(q.name))q.args=[...(q.args.trim()&&q.args.trim()!=='void'?[q.args]:[]),'inout '+t+' '+g].join(',');const m=L.find(q=>q.k==='fn'&&q.name==='main');m.body=t+' '+g+(v||'='+(t==='float'?'0.':t==='int'?'0':t==='bool'?'false':t+'(0)'))+';'+m.body;}}
 // helpers nobody calls are left out
 for(const L of[V,F]){const fn=L.filter(q=>q.k==='fn'),use=new Set(['main',...(L===V&&/\biW\b/.test(p.vs)?['lean','band','wake']:[])]);for(let go=true;go;){go=false;for(const q of L)if(q.k==='define'||q.k==='const'||q.k==='other'||(q.k==='fn'&&use.has(q.name)))for(const f of fn)if(!use.has(f.name)&&new RegExp('\\b'+f.name+'\\b').test(q.body||q.t)){use.add(f.name);go=true;}}for(let i=L.length-1;i>=0;i--)if(L[i].k==='fn'&&!use.has(L[i].name))L.splice(i,1);}
 const outs=F.filter(q=>q.k==='out').flatMap(q=>names(q.t).list),colour=outs[0];
 // noise: looked up in a small picture (made at the end) where the browser game works it out from eight numbers each time
 for(const q of[...V,...F])if(q.k==='fn'&&q.name==='n2')q.body='vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;';else if(q.k==='fn'&&q.name==='n3')q.body='vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 r=textureLod(uNz,(i.xy+vec2(37.,91.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);';
 for(const L of[V,F])if(L.some(q=>q.k==='fn'&&/^n[23]$/.test(q.name)))for(let i=L.length-1;i>=0;i--)if(L[i].k==='fn'&&/^h1[23]$/.test(L[i].name)&&!L.some(q=>q!==L[i]&&new RegExp('\\b'+L[i].name+'\\b').test(q.body||'')))L.splice(i,1);
 const shadow=new Set([...uni].filter(([,t])=>t==='sampler2DShadow').map(([n])=>n));
 const fix=t=>{intsOf(t);t=columns(t).replace(/\bpow\s*\(/g,'powabs_(').replace(/\bgl_FragCoord\b/g,'FC_').replace(/\bgl_VertexID\b/g,'VERTEX_ID').replace(/\bgl_InstanceID\b/g,'INSTANCE_ID').replace(/\bgl_FrontFacing\b/g,'(!FRONT_FACING)').replace(/\b(?:highp|lowp|mediump)\s+/g,'');for(const b of BUILT)t=t.replace(new RegExp('\\b'+b+'\\b','g'),b+'_n');for(const s of shadow)t=t.replace(new RegExp('\\btexture\\(\\s*'+s+'\\b','g'),'shade_('+s);return t;};
 // values of a point used in a helper of the vertex stage are handed to it
 {const want=new Map();for(let go=true;go;){go=false;for(const q of V)if(q.k==='fn'&&q.name!=='main'){const w=want.get(q.name)||new Set(),n0=w.size;for(const[a]of att)if(new RegExp('\\b'+a+'\\b').test(q.body)&&!new RegExp('\\b'+a+'\\b').test(q.args))w.add(a);for(const[f,x]of want)if(f!==q.name&&new RegExp('\\b'+f+'\\s*\\(').test(q.body))x.forEach(y=>w.add(y));if(w.size>n0){want.set(q.name,w);go=true;}}}
  const ty=Object.fromEntries(att);for(const q of V)if(q.k==='fn')for(const[f,w]of want)q.body=calls(q.body,f,a=>f+'('+[...w,...a.filter(x=>x.trim())].join(',')+')');for(const q of V)if(q.k==='fn'&&want.has(q.name))q.args=[...[...want.get(q.name)].map(a=>ty[a]+' '+a),...(q.args.trim()&&q.args.trim()!=='void'?[q.args]:[])].join(',');}
 // the frame coordinate is known in fragment() only: helpers that need it are given it
 const need=new Set();for(let go=true;go;){go=false;for(const q of F)if(q.k==='fn'&&q.name!=='main'&&!need.has(q.name)&&(/\bgl_FragCoord\b/.test(q.body)||[...need].some(n=>new RegExp('\\b'+n+'\\s*\\(').test(q.body)))){need.add(q.name);go=true;}}
 const pass=t=>{for(const n of need){const r=new RegExp('\\b'+n+'\\s*\\(','g');let m,s='',last=0;while((m=r.exec(t))){let d=1,j=r.lastIndex;for(;d;j++){if(t[j]==='(')d++;else if(t[j]===')')d--;}const args=t.slice(r.lastIndex,j-1);s+=t.slice(last,r.lastIndex)+(args.trim()?'FC_,':'FC_');last=r.lastIndex;}t=s+t.slice(last);}return t;};
 const shaderKind=draws.find(d=>d.prog===id),modes=['unshaded','cull_disabled','fog_disabled','shadows_disabled','skip_vertex_transform'];const bl=shaderKind.blend;if(bl){modes.push(bl[1]===1?'blend_add':'blend_premul_alpha','depth_draw_never');}if(!shaderKind.depth&&p.name!=='isky'&&p.name!=='tglow')modes.push('depth_test_disabled');
 if(shaderKind.a2c)modes.push('alpha_to_coverage');
 o+='// made by tools/convert.mjs from the painter "'+p.name+'" of the browser game\nshader_type spatial;\nrender_mode '+modes.join(',')+';\n#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)\n';
 o+='float powabs_(float a,float b){return pow(abs(a),b);}\nvec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}\nvec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}\nvec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}\n';
 for(const[n,t]of uni){const b=n.replace(/\[.*$/,''),x=tex[textures[b]];let hint='';if(/^sampler/.test(t))hint=' : '+(x?.near||x?.cmp?'filter_nearest':x?.mip?'filter_linear_mipmap':'filter_linear')+(x?.rep?',repeat_enable':',repeat_disable');o+=(b==='uTile'?'instance ':'')+'uniform '+(t==='sampler2DShadow'?'sampler2D':t)+' '+fix(n)+hint+';\n';}
 o+='uniform sampler2D uNz : filter_linear,repeat_enable;\nuniform bool uWave=true;\nuniform mat4 uNode;\nuniform vec2 uThinOut=vec2(1000.,1.);\n';for(const[n,t]of vary)o+='varying '+t+' '+fix(n)+';\n';
 // the two stages have functions of the same name: those of the vertex stage get a v_
 const vn=V.filter(q=>['fn','define'].includes(q.k)).map(q=>q.name).filter(n=>n!=='main');for(const q of V)if(q.k==='const'||q.k==='other')vn.push(...q.t.replace(/^const\s+/,'').replace(/^\w+\s+/,'').split(/,(?![^()]*\))/).map(x=>x.trim().match(/^\w+/)?.[0]).filter(x=>x&&!/^(u?i?b?vec\d|mat\d|float|int|uint|bool|\d.*)$/.test(x)));
 const pre=t=>{for(const n of new Set(vn))t=t.replace(new RegExp('(?<![.\\w])'+n+'\\b','g'),'v_'+n);return t;};
 const body=(q,v)=>{let t=q.k==='fn'?q.body:q.t;if(q.k==='fn'&&/\buint\b/.test(t+q.args))t=t.replace(/>>\s*(\d+)(?!u)\b/g,'>>$1u');if(!v&&q.k==='fn')t=pass(t);return fix(v?pre(t):t);};
 const emit=(L,v)=>{for(const q of L){if(q.k==='define')o+=body(q,v)+'\n';else if(q.k==='const')o+='const '+body(q,v)+';\n';else if(q.k==='other')o+=body(q,v)+';\n';else if(q.k==='pre')o+=q.t+'\n';else if(q.k==='fn'&&q.name!=='main')o+=q.ret+' '+(v?'v_':'')+q.name+'('+((!v&&need.has(q.name))?'vec4 FC_'+(q.args.trim()&&q.args.trim()!=='void'?',':''):'')+(q.args.trim()==='void'?'':fix(q.args))+'){'+body(q,v)+'}\n';}};
 emit(V,true);emit(F,false);
 // values of a point and of a copy: packed by build.gd in this order into CUSTOM0..3, UV, UV2 and into the matrix, colour and custom value of the copy
 const D=shaderKind,vA=D.attr.filter(a=>!a.d),iA=D.attr.filter(a=>a.d);const C=i=>i<16?'CUSTOM'+(i>>2)+'.'+'xyzw'[i&3]:i<18?'UV.'+'xy'[i-16]:'UV2.'+'xy'[i-18],I=i=>i<12?'MODEL_MATRIX['+(i&3)+']['+(i>>2)+']':i<16?'COLOR.'+'rgba'[i-12]:'INSTANCE_CUSTOM.'+'rgba'[i-16];
 if(p.name==='glock')o=o.replace(/v_row\(uGd,(\w+),i,b,d,q,e\);/,'v_row(uGd,int(uPoseAt.x)*87+$1,i,b,d,q,e);{vec3 q2,e2;v_row(uGd,int(uPoseAt.y)*87+$1,i,b,d,q2,e2);q=mix(q,q2,uPoseAt.z);e=mix(e,e2,uPoseAt.z);}').replace('uniform bool uWave','uniform vec3 uPoseAt;\nuniform bool uWave');
 let vi=0,ii=0;const loc=[];let wind=null;for(const a of[...vA,...iA]){if(a.n==='iW'){wind=a;continue;}const f=a.d?I:C,c=Array.from({length:a.c},()=>f(a.d?ii++:vi++));loc.push((a.c>1?'vec'+a.c:'float')+' '+a.n+'='+(a.c>1?'vec'+a.c:'')+'('+c.join(',')+');');}
 const wide=vi>20&&!posed(p.name);if(ii>20)return{err:'too many values to a copy '+ii};
 if(wide){vi=0;loc.length=0;const T=i=>'pt_['+(i>>2)+'].'+'xyzw'[i&3];for(const a of vA){const c=Array.from({length:a.c},()=>T(vi++));loc.push((a.c>1?'vec'+a.c:'float')+' '+a.n+'='+(a.c>1?'vec'+a.c:'')+'('+c.join(',')+');');}const k=(vi+3)>>2;loc.unshift('vec4 pt_['+k+'];for(int i=0;i<'+k+';i++){int q_=VERTEX_ID*'+k+'+i;pt_[i]=texelFetch(uPts,ivec2(q_&4095,q_>>12),0);}');o+='uniform sampler2D uPts : filter_nearest;\n';}
 const ps=posed(p.name);if(ps){loc.length=0;const k=(ps.st+3)>>2;loc.push('vec4 pt_['+k+'];for(int i=0;i<'+k+';i++){int q_=VERTEX_ID*'+k+'+i;pt_[i]=texelFetch(uPts,ivec2(q_&4095,q_>>12),0);}');
  for(const n in ps.fixed){const[o_,c]=ps.fixed[n],l=Array.from({length:c},(_,i)=>'pt_['+(o_+i>>2)+'].'+'xyzw'[o_+i&3]);loc.push((c>1?'vec'+c:'float')+' '+n+'='+(c>1?'vec'+c:'')+'('+l.join(',')+');');}
  loc.push('int a_=int(uPoseAt.x)*uPoseN+VERTEX_ID,b_=int(uPoseAt.y)*uPoseN+VERTEX_ID;vec4 A_=texelFetch(uPose,ivec2(a_&4095,a_>>12),0),B_=texelFetch(uPose,ivec2(b_&4095,b_>>12),0);vec3 aP=(mix(A_.xyz,B_.xyz,uPoseAt.z)*2.-1.)*'+POSED.range.toFixed(1)+',aN=normalize(mix(octa_(A_.w),octa_(B_.w),uPoseAt.z)),aQ=aP;');
  o+='uniform sampler2D uPts : filter_nearest;\nuniform sampler2D uPose : filter_nearest;\nuniform vec3 uPoseAt;\nuniform int uPoseN;\nvec3 octa_(float w){float q=floor(w*65535.+.5),h=floor(q/256.);vec2 e=vec2(h,q-h*256.)/127.5-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}\n';}
 for(const[n,t]of att)if(!(ps&&(n in ps.fixed||/^a[PNQ]$/.test(n)))&&!D.attr.some(a=>a.n===n))loc.push(t+' '+n+'='+(t==='float'?'0.':t+'(0.)')+';');
 if(wind)loc.push('vec4 iW=vec4(v_lean(iP.xz,iQ.y),v_band(iP.xz),v_wake(iP.xz));');
 const vm=V.find(q=>q.k==='fn'&&q.name==='main'),fm=F.find(q=>q.k==='fn'&&q.name==='main');
 let vb=body(vm,true).replace(/\bu(VP|VPo|PVPo)\b/g,'VP_').replace(/\buPM\b/g,'uM').replace(/\bgl_Position\b/g,'POSITION').replace(/\bgl_PointSize\b/g,'POINT_SIZE');
 vb=vb.replace(/POSITION=vec4\(p,/,'POSITION=vec4(p*vec2(1.,-1.),'); // the picture of Godot stands on its head
 if(p.name==='isky')vb='uv=vec2(0.);vec2 p=vec2(VERTEX_ID==1?3.:-1.,VERTEX_ID==2?3.:-1.);uv=p*.5+.5;POSITION=vec4(p,1e-7,1.);';
 if(p.name==='tglow'){vb=vb.replace('vec2(1.,-1.),0.,1.)','vec2(1.,-1.),uBehind,1.)');o+='uniform float uBehind=.02;\n';}
 if(p.name==='gblade')vb=vb.replace(/p\.xz\+=side\*aB\.x\*w;/,'w*=inversesqrt(clamp(uThinOut.x/max(ds,.1),uThinOut.y,1.));$&');
 if(p.name==='gblade'||p.name==='gflower')vb=vb.replace('v_gsh(p,.05,.05)','MODEL_MATRIX['+(ii&3)+']['+(ii>>2)+']');
 o=o.replace(/(float v_wake\([^)]*\)\{|float v_band\([^)]*\)\{)/g,'$1if(!uWave)return 0.;').replace(/vec2 v_wind\([^)]*\)\{/,'$&if(!uWave)return vec2(0.);');
 o+='void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;'+loc.join('')+'\n'+(/\breturn\s*;/.test(vb)?'for(int once_=0;once_<1;once_++){'+vb.replace(/\breturn\s*;/g,'break;')+'}':vb)+'\n}\n';
 let fb=body(fm,false);
 if(fm.owns)fb=fb.replace(new RegExp('vec4 '+fix(fm.owns)+'=vec4\\([^;]*;'),'');const decl=outs.map(n=>'vec4 '+fix(n)+'=vec4(0.);').join(''),a=fix(colour),end=bl?(bl[1]===1?'ALBEDO='+a+'.rgb;ALPHA=1.;':'ALBEDO='+a+'.rgb;ALPHA='+a+'.a;PREMUL_ALPHA_FACTOR=1.;'):shaderKind.a2c?'ALBEDO='+a+'.rgb;ALPHA='+a+'.a;ALPHA_SCISSOR_THRESHOLD=.35;ALPHA_ANTIALIASING_EDGE=.30;ALPHA_TEXTURE_COORDINATE=vec2(0.);':'ALBEDO='+a+'.rgb;';
 o+='void fragment(){vec4 FC_=FRAGCOORD;'+decl+'\n'+(/\breturn\s*;/.test(fb)?'for(int once_=0;once_<1;once_++){'+fb.replace(/\breturn\s*;/g,'break;')+'}':fb)+'\n'+end+'\n}\n';
 // the girl, cat and broom once more as ink line (a little wider and deeper than they are) and as picture of their depth seen from the sun
 let ink=null,sm=null;if(RIDER.test(p.name)){const i=o.indexOf('void fragment(){'),v=o.slice(0,i).replace(/\}\s*$/,'');
  if(p.name!=='gstraw')ink=v.replace('void vertex(){','uniform float uAspI=1.7778;\nuniform float uInk=.0024;\nvoid vertex(){')+'{vec2 n_=(VP_*vec4(vN,0.)).xy*vec2(uAspI,1.);n_/=max(length(n_),1e-5);POSITION.xy+=n_*vec2(1./uAspI,1.)*uInk*clamp(1.19-.068*POSITION.w,.83,1.14)*POSITION.w;POSITION.z*=.988;}\n}\nvoid fragment(){ALBEDO=vec3(.012,.008,.018);}\n';
  sm=v+(/\buSM;/.test(v)?'':'')+'{vec4 q_=uSM*vec4(vP,1.);POSITION=vec4(q_.x,-q_.y,.5-.5*q_.z,1.);dep_=q_.z*.5+.5;}\n}\nvoid fragment(){ALBEDO=vec3(dep_);}\n';sm=sm.replace('void vertex(){','varying float dep_;\nvoid vertex(){');if(!/uniform mat4 uSM/.test(sm))sm=sm.replace('varying float dep_;','uniform mat4 uSM;\nvarying float dep_;');
  o=o.replace(/ALBEDO=(\w+)\.rgb;/,'ALBEDO=max(vec3(0.),mix(vec3(dot($1.rgb,vec3(.23,.68,.09))),$1.rgb,uRich)*uDeep);').replace('void fragment(){','uniform float uRich=1.13;\nuniform float uDeep=.94;\nvoid fragment(){');}
 let lit=null;if(['gblade','gflower','tcrop'].includes(p.name)&&!/dFd[xy]|fwidth|FC_|FRONT_FACING|discard/.test(fb)){const V_=[...vary].map(([n,t])=>[fix(n),t.replace('flat ','')]);let b=fb;for(const[n]of V_)b=b.replace(new RegExp('(?<![.\\w])'+n+'\\b','g'),n+'_p');const i=o.indexOf('void vertex(){'),j=o.indexOf('void fragment(){');
  lit=o.slice(0,i).replace(/^varying .*\n/gm,'')+'varying vec3 lit_;\nvec3 paint_('+V_.map(([n,t])=>t+' '+n+'_p').join(',')+'){'+decl+'\n'+(/\breturn\s*;/.test(b)?'for(int once_=0;once_<1;once_++){'+b.replace(/\breturn\s*;/g,'break;')+'}':b)+'\nreturn '+a+'.rgb;}\nvoid vertex(){'+V_.map(([n,t])=>t+' '+n+';').join('')+o.slice(i+14,j).replace(/\}\s*$/,'')+'\nlit_=paint_('+V_.map(([n])=>n).join(',')+');\n}\nvoid fragment(){ALBEDO=lit_;}\n';}
 return{o,lit,ink,sm,vi,ii,wide,ret:/\breturn\s*;/.test(fb)};}
const scene={painters:{},textures:{}},used=new Set();
for(const id in progs){const p=progs[id];if(SKIP.has(p.name)||(RIDER.test(p.name)&&!posed(p.name)&&!/^g(lock|straw)$/.test(p.name))||!draws.some(d=>d.prog===id))continue;let r;try{r=convert(id,p)}catch(e){r={err:String(e)}}if(r.err){console.log(id,r.err);continue;}
 writeFileSync(join(out,'shaders',id+'.gdshader'),r.o);for(const v of['ink','sm'])if(r[v])writeFileSync(join(out,'shaders',id+'_'+v+'.gdshader'),r[v]);if(r.lit)writeFileSync(join(out,'shaders',id+'_lit.gdshader'),r.lit);const T=J('track_'+id+'.json');scene.painters[id]={name:p.name,wide:r.wide||undefined,lit:!!r.lit||undefined,vi:r.vi,ii:r.ii,fixed:T.fixed,moving:T.moving,types:Object.fromEntries(p.uni.map(u=>[u[0],[u[1],u[2]]]))};if(r.ret)console.log(id,'leaves main early');}
// ---- packing: meshes, copies and textures in one file, piece by piece (zstd)
const{zstdCompressSync,constants:Z}=await import('node:zlib'),{openSync,writeSync,closeSync}=await import('node:fs');let fd=openSync(join(out,'data.bin'),'w'),pos=0;
const put=a=>{const raw=Buffer.from(a.buffer,a.byteOffset,a.byteLength),c=zstdCompressSync(raw,{params:{[Z.ZSTD_c_compressionLevel]:9}});writeSync(fd,c);const e=[pos,c.length,raw.length];pos+=c.length;return e;};
const bufs=new Map(),buf=b=>{let x=bufs.get(b);if(!x){const f=readFileSync(join(cap,'buf_'+b+'.bin'));bufs.set(b,x=new DataView(f.buffer.slice(f.byteOffset,f.byteOffset+f.length)));}return x;};
const read=(a,i,k)=>{const v=buf(a.b),size=a.t===5126?4:a.t===5123||a.t===5122||a.t===5131?2:1,q=a.o+i*(a.s||a.c*size)+k*size;if(q+size>v.byteLength)return 0;switch(a.t){case 5126:return v.getFloat32(q,true);case 5123:return v.getUint16(q,true)/(a.nz?65535:1);case 5122:return v.getInt16(q,true)/(a.nz?32767:1);case 5121:return v.getUint8(q)/(a.nz?255:1);case 5120:return v.getInt8(q)/(a.nz?127:1);}throw new Error('type '+a.t);};
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
const sun=new Map(),shade=(d,P,x,y,z)=>{const t=tex[d.tex.uGS];if(!t)return 1;let a=sun.get(t.id);if(!a){const f=readFileSync(join(cap,'tex_'+t.id+'.bin'));sun.set(t.id,a=new Float32Array(f.buffer.slice(f.byteOffset,f.byteOffset+f.length)));}
 const u=P.fixed.uSun,M=P.fixed.uGM,q=[x+u[0]*.05,y+u[1]*.05,z+u[2]*.05],s=[0,1,2].map(i=>(M[i]*q[0]+M[4+i]*q[1]+M[8+i]*q[2]+M[12+i])*.5+.5),e=Math.min(s[0],1-s[0],s[1],1-s[1]);if(e<=0||s[2]>1)return 1;const k=.05/44;let v=0;
 for(const[i,j]of[[0,0],[.92,.38],[-.38,.92],[-.92,-.38],[.38,-.92],[.35,.35],[-.35,-.35],[-.40,.35]]){const X=Math.max(0,Math.min(t.w-1,Math.floor((s[0]+i*k)*t.w))),Y=Math.max(0,Math.min(t.h-1,Math.floor((s[1]+j*k)*t.h)));v+=s[2]<=a[Y*t.w+X]?1:0;}
 const f=Math.max(0,Math.min(1,e/.05)),g=f*f*(3-2*f);return 1+(v/8-1)*g;};
const meshes=new Map(),mats=new Map();const lanes={};scene.meshes=[];scene.materials=[];scene.items=[];
for(const d of draws){const P=scene.painters[d.prog];if(!P||P.name==='isky'||posed(P.name))continue;const vA=d.attr.filter(a=>!a.d),iA=d.attr.filter(a=>a.d&&a.n!=='iW');
 // ---- the shape
 const mk=[d.mode,d.el?d.ib:'',d.off,d.count,...vA.map(a=>a.b+':'+a.o)].join('|');let m=meshes.get(mk);
 if(m===undefined){let ix=null,n=d.count,first=d.el?0:d.off;if(d.el){const v=buf(d.ib),w=d.itype===5125?4:2;ix=new Uint32Array(d.count);let hi=0;for(let i=0;i<d.count;i++){const q=w===4?v.getUint32(d.off+i*4,true):v.getUint16(d.off+i*2,true);ix[i]=q;if(q>hi)hi=q;}n=hi+1;
   if(d.mode===5){const t=[];for(let i=0;i<d.count-2;i++)if(ix[i]!==ix[i+1]&&ix[i+1]!==ix[i+2]&&ix[i]!==ix[i+2])t.push(ix[i],ix[i+1],ix[i+2]);ix=Uint32Array.from(t);}}
  else if(d.mode===5){const t=[];for(let i=0;i<n-2;i++)t.push(i,i+1,i+2);ix=Uint32Array.from(t);}
  const st=P.vi;let A=new Float32Array(n*Math.max(st,1)),V=new Float32Array(n*3);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++){let k=0;for(const a of vA)for(let c=0;c<a.c;c++)A[i*st+k++]=read(a,first+i,c);if(vA[0]&&vA[0].c>=3)for(let c=0;c<3;c++){const q=V[i*3+c]=A[i*st+c];if(q<lo[c])lo[c]=q;if(q>hi[c])hi[c]=q;}}
  if(st&&n>2){const seen=new Map(),to=new Uint32Array(n),W=new Uint32Array(A.buffer);let k=0;for(let i=0;i<n;i++){let h='';for(let c=0;c<st;c++)h+=String.fromCharCode(W[i*st+c]&65535,W[i*st+c]>>>16);let q=seen.get(h);if(q===undefined){q=k++;seen.set(h,q);if(q!==i){A.copyWithin(q*st,i*st,i*st+st);V.copyWithin(q*3,i*3,i*3+3);}}to[i]=q;}
   if(k<n){ix=ix?ix.map(i=>to[i]):to;n=k;A=A.slice(0,n*st);V=V.slice(0,n*3);}}
  const e={n,tris:(ix?ix.length:n)/3,v:put(V),ix:ix?put(ix):null,lo,hi,wide:P.wide};
  if(P.wide){const k=(st+3)>>2,h=Math.ceil(n*k/4096),T=new Float32Array(4096*h*4);for(let i=0;i<n;i++)for(let c=0;c<st;c++)T[(i*k)*4+c]=A[i*st+c];e.pts=[h,put(T)];}
  else{e.c=[];for(let q=0;q<4&&q*4<st;q++){const C=new Float32Array(n*4);for(let i=0;i<n;i++)for(let c=0;c<4&&q*4+c<st;c++)C[i*4+c]=A[i*st+q*4+c];e.c.push(put(C));}for(let q=0;q<2&&16+q*2<st;q++){const C=new Float32Array(n*2);for(let i=0;i<n;i++)for(let c=0;c<2&&16+q*2+c<st;c++)C[i*2+c]=A[i*st+16+q*2+c];e['uv'+(q+1)]=put(C);}}
  m=scene.meshes.push(e)-1;meshes.set(mk,m);}
 // ---- the paint: values of this draw that differ from those of the painter
 const own={};for(const u in d.uni)if(P.fixed[u]&&JSON.stringify(P.fixed[u])!==JSON.stringify(d.uni[u]))own[u]=d.uni[u];
 delete own.uTile;
 const kk=d.prog+JSON.stringify(own)+JSON.stringify(d.tex);let mt=mats.get(kk);if(mt===undefined){mt=scene.materials.push({painter:d.prog,own,tex:d.tex,order:d.order})-1;mats.set(kk,mt);for(const k in d.tex)used.add(d.tex[k]);}
 // ---- its copies, in a shuffled order, so that the first tenth of them covers the whole patch thinly
 const it={mesh:m,mat:mt,...(d.uni.uTile?{tile:d.uni.uTile}:{}),first:d.first,last:d.at[d.at.length-1]};
 if(d.inst){const n=d.copies,st=P.ii<=12?12:P.ii<=16?16:20,I=new Float32Array(n*st),o=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[o[i],o[j]]=[o[j],o[i]];}const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++){let k=0;for(const a of iA)for(let c=0;c<a.c;c++)I[i*st+k++]=read(a,o[i],c);if(P.name==='gblade'||P.name==='gflower')I[i*st+P.ii]=shade(d,P,I[i*st],I[i*st+1]+I[i*st+3]*(P.name==='gblade'?.5:.6*(d.uni.uTop?.[0]??.3)),I[i*st+2]);for(let c=0;c<3;c++){const q=I[i*st+c];if(q<lo[c])lo[c]=q;if(q>hi[c])hi[c]=q;}}
  Object.assign(it,{n,st,at:put(I),lo,hi});}
 if(d.attr.some(a=>+a.b.split('.')[1]>1)){const g=d.prog+':'+d.attr.filter(a=>a.d).length+':'+(lanes[d.prog+d.first]=(lanes[d.prog+d.first]??-1)+1);it.row=g;}
 scene.items.push(it);}
for(const d of draws)if(scene.painters[d.prog]?.name==='isky')for(const k in d.tex)used.add(d.tex[k]);
scene.poses=[];for(const key in POSED.parts){const q=POSED.parts[key];if(q.at.length<5)continue;const cnt=q.tris0*3,nth=+(key.match(/_\d+_(\d+)$/)?.[1]||1),L=draws.filter(d=>scene.painters[d.prog]?.name===q.prog&&d.count===cnt),d=L[nth-1]||L[0];if(!d){console.log('no draw for',key);continue;}
 const F=f=>{const b=readFileSync(join(cap,f+key+'.bin'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},fx=new Float32Array(F('posefix_')),k=(q.st+3)>>2,h=Math.ceil(q.n*k/4096),T=new Float32Array(4096*h*4);for(let i=0;i<q.n;i++)for(let c=0;c<q.st;c++)T[i*k*4+c]=fx[i*q.st+c];
 const A=new Uint16Array(F('pose_')),H=Math.ceil(A.length/4/4096),B=new Uint16Array(4096*H*4);B.set(A);const own={};for(const u in d.uni)if(scene.painters[d.prog].fixed[u]&&JSON.stringify(scene.painters[d.prog].fixed[u])!==JSON.stringify(d.uni[u]))own[u]=d.uni[u];for(const u in d.tex)used.add(d.tex[u]);
 const z=pos;scene.poses.push({key,name:q.prog,painter:d.prog,own,tex:d.tex,n:q.n,at:q.at,pts:[h,put(T)],ix:put(new Uint32Array(F('poseix_'))),pose:[H,put(B)]});console.log(key,q.n,'points',((pos-z)/1e6).toFixed(1)+' MB');}
if(POSED.hair){const b=readFileSync(join(cap,'hair.bin'));scene.hair={at:POSED.pics,w:15,h:87*POSED.hair,ch:4,fl:1,cmp:true,data:put(b)};}
scene.sky={tex:draws.filter(d=>scene.painters[d.prog]?.name==='isky').pop()?.tex};
for(const t of used){const x=tex[t];if(!x||!x.ch)continue;const f=readFileSync(join(cap,'tex_'+t+'.bin'));let a=x.fl?new Float32Array(f.buffer.slice(f.byteOffset,f.byteOffset+f.length)):new Uint8Array(f);const e={...x};
 if(x.cmp&&x.w>=4096){const w=x.w/2,h=x.h/2,b=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)b[j*w+i]=(a[2*j*x.w+2*i]+a[2*j*x.w+2*i+1]+a[(2*j+1)*x.w+2*i]+a[(2*j+1)*x.w+2*i+1])/4;a=b;e.w=w;e.h=h;}
 e.at=put(a);scene.textures[t]=e;}
if(existsSync(join(cap,'sky.bin'))){const d=readFileSync(join(cap,'sky.bin'));scene.textures.sky={w:6144,h:d.length/4/6144,rgbe:true,ch:4,fl:0,at:put(d)};}
{const N=new Uint8Array(256*256*2),h=(x,y)=>{let n=(Math.imul(x,1597334673)^Math.imul(y,3812015801))>>>0;n=Math.imul(n^(n>>>15),2246822519)>>>0;return(n^(n>>>13))>>>24;};for(let y=0;y<256;y++)for(let x=0;x<256;x++){N[2*(y*256+x)]=h(x,y);N[2*(y*256+x)+1]=h((x+37)&255,(y+91)&255);}scene.textures.noise={w:256,h:256,ch:2,fl:0,rep:true,at:put(N)};}
{const F=Object.keys(progs).filter(k=>progs[k].name==='final').pop();if(F)scene.final=J('track_'+F+'.json');}
closeSync(fd);{const d=readFileSync(join(out,'data.bin')),S=45e6;scene.part=S;scene.parts=Math.ceil(d.length/S);for(let i=0;i<scene.parts;i++)writeFileSync(join(out,'part'+i+'.bin'),d.subarray(i*S,i*S+S));}
// how the axes of each painter lie in those of the farm (picture by picture the same)
const cam=(vp)=>{const r=i=>[vp[i],vp[4+i],vp[8+i]],n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},x=n(r(0)),y=n(r(1)),z=n(r(3));return[x,y,z]};
const at=(id,u,n)=>{const s=scene.painters[id];if(s.fixed[u])return s.fixed[u];const L=s.moving[u];if(!L)return null;return(L.find(q=>q[0]===n)||[])[1]};
const ref=Object.keys(scene.painters).find(k=>scene.painters[k].name==='tland');const pics=scene.painters[ref].moving.uVP.map(q=>q[0]);
for(const id in scene.painters){const s=scene.painters[id];if(!s.types.uVP)continue;const ns=pics.filter(n=>at(id,'uVP',n)&&at(id,'uEye',n));s.nodes=ns.map(n=>{const A=cam(at(ref,'uVP',n)),B=cam(at(id,'uVP',n)),ea=at(ref,'uEye',n),eb=at(id,'uEye',n),R=[0,1,2].map(i=>[0,1,2].map(j=>A[0][i]*B[0][j]+A[1][i]*B[1][j]+A[2][i]*B[2][j])),t=[0,1,2].map(i=>ea[i]-(R[i][0]*eb[0]+R[i][1]*eb[1]+R[i][2]*eb[2]));return[n,...R.flat(),...t].map(v=>+v.toFixed(5));});
 const d=s.nodes.length?Math.max(...s.nodes.map(q=>Math.max(...q.slice(1).map((v,i)=>Math.abs(v-s.nodes[0][i+1]))))):0;if(d<.02)s.nodes=s.nodes.slice(0,1);else console.log(id,'its axes move',d.toFixed(2));}
{const k=Object.keys(scene.painters),i=k.find(q=>scene.painters[q].name==='isky'),g=k.find(q=>scene.painters[q].name==='igr');if(i&&g)scene.painters[i].nodes=scene.painters[g].nodes;}
// the eye of the game for every picture, in the axes of the farm
{const s=scene.painters[ref],g=n=>at(ref,'uVP',n);scene.camera=pics.map(n=>{const v=g(n),[x,y,z]=cam(v);return[n,...at(ref,'uEye',n),...x,...y,...z.map(q=>-q),Math.hypot(v[1],v[5],v[9])]});}
writeFileSync(join(out,'scene.json'),JSON.stringify(scene));console.log(Object.keys(scene.painters).length+' painters, '+scene.items.length+' things, '+scene.meshes.length+' shapes, '+(pos/1e6).toFixed(0)+' MB, '+used.size+' textures');
