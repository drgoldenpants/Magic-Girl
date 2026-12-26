// Does she fly calmly? Quick sway of the rider on the screen per shot (movement faster than about half a second, pictures 1280 wide), as drawn: node tools/check_calm.cjs [page]
const {createRequire}=require('node:module');let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'));}
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>{console.log('page error '+e.message);process.exitCode=1;});
 await p.goto('file://'+require('node:path').resolve(process.argv[2]||require('node:path').join(__dirname,'../index.html'))+'?headless=1');
 console.log(await p.evaluate(()=>SHOTS.map(([k,a,b])=>{const P=[],F=1.4*640;for(let f=a;f<b;f++){const q=flyPose(f);P.push([q.p[0]/-q.p[2]*F,q.p[1]/-q.p[2]*F]);}
  const n=P.length,at=(i,j)=>i<0?2*P[0][j]-P[-i][j]:i>=n?2*P[n-1][j]-P[2*n-2-i][j]:P[i][j];let s=0,m=0,w=0;
  for(let i=0;i<n;i++){let e=[0,0],W=0;for(let d=-12;d<=12;d++){const g=Math.exp(-d*d/18);W+=g;e[0]+=g*at(i+d,0);e[1]+=g*at(i+d,1);}const l=Math.hypot(P[i][0]-e[0]/W,P[i][1]-e[1]/W);s+=l*l;if(l>m){m=l;w=i+a;}}
  return `${k}: ${Math.sqrt(s/n).toFixed(2)} px on average, at most ${m.toFixed(1)} px (source frame ${w})`;}).join('\n')));await b.close();})();
