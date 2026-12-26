// dump_cliff.cjs outdir : writes the surveyed shapes of the cliff shot (contours, plateau height, frame of the spur, camera) for the bake scripts
const fs=require('fs'),R=__dirname+'/../src/',o=process.argv[2];fs.mkdirSync(o,{recursive:true});const rd=f=>fs.readFileSync(R+f,'utf8');
const sh=rd('34_a_shape.js'),rk=rd('30_rocks.js').split('\n').filter(l=>/^const (fb3|ledge)=/.test(l)).join('\n');
new Function('fs','o',rd('00_math.js')+rk+rd('11_dive_path.js')+sh+`
const w=(n,a)=>fs.writeFileSync(o+'/'+n,Buffer.from(new Float32Array(a).buffer));
{const a=[];for(let n=-140;n<=1200;n+=2)for(let x=-800;x<=80;x+=2)a.push(plateauH(x,n));w('plat.bin',a);}
{const a=[];for(let i=0;i<=1400;i++){const s=495+i*.1,r=ridgeFrame(s),l=spline(RL,s)[0],q=spline(RR,s)[0];a.push(s,...r.p,...r.v,...r.sd,...r.n,l,q);}w('ridge.bin',a);}
{const a=[];for(let f=409;f<=693;f++){const k=spline(DIVE,f);a.push(f,...k);}w('cam.bin',a);}
fs.writeFileSync(o+'/shape.json',JSON.stringify({COAST,CAPO,RL,RR,RG,RDK,FOAM:[...FOAM]}));`)(fs,o);
