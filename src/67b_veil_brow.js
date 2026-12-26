// ---------- the brow of a slope: from one meadow into the next without cloud ----------
// The eye looks down over her; the ground of a slope comes up into the picture from below until there is nothing but grass and flowers
// rushing by. In that moment the world is changed, and the brow rolls away again with the new land beyond it. One ground, one set of
// plants and one speed all the way through, so colour, size and flow are the same on both sides of the change.
// L.brow: {off: where on the meadow's colours it lies (m; more is greener), behind, ahead: flower colours before and after the change}
const browCam=x=>{const b=glide5(-54,-6,x)*glide5(54,6,x);return b;};
const BROW_V=1.2,BROW_H=2.7,BROW_PITCH=31;
VEILS.brow={
 init(L){const B=this.made||=new Map();if(B.has(L.brow))return B.get(L.brow);
  if(!this.pg){this.pg=new Prog('crg',FS_CRG,VS_CRG);this.pb=new Prog('crb',FS_CRB,VS_CRB);this.pf=new Prog('crf',FS_CRB,VS_CRF);this.pp=new Prog('crp',FS_CRP);}
  const b=L.brow,R=rng(5521),hgt=(l,s)=>(noise3(l*.05,s*.04,3.1)-.5)*1.1+(noise3(l*.17,s*.17,8.3)-.5)*.25,O=b.off;
  const v=[],ix=[],ls=[],ss=[];for(let i=-48;i<=48;i++){const t=i/48;ls.push(t*24+t*t*t*76);}for(let s=-96;s<=168;s+=1.6)ss.push(s);
  for(const s of ss)for(const l of ls){const e=.6,y=hgt(l,s),n=V.norm([-(hgt(l+e,s)-hgt(l-e,s))/(2*e),1,(hgt(l,s+e)-hgt(l,s-e))/(2*e)]);v.push(l,y,-(s+O),...n,10,1,10);}
  for(let j=0;j<ss.length-1;j++)for(let i=0;i<ls.length-1;i++){const a=j*ls.length+i;ix.push(a,a+1,a+ls.length,a+1,a+ls.length+1,a+ls.length);}
  const tuft=(n,seed,spread)=>{const r=rng(seed),v=[],I=[];for(let q=0;q<n;q++){const a=r()*TAU,d=spread*Math.sqrt(r()),x=cos(a)*d,z=sin(a)*d,dr=a+(r()-.5)*2,lean=.15+.55*r(),h=.55+.45*r(),w=.016+.016*r(),id=r(),o=v.length/6;
    for(let j=0;j<=3;j++){const t=j/3,k=lean*t*t*h,y=h*(t-.22*lean*t*t),u=w*(1-t*t*.95);for(const s of j<3?[-1,1]:[0])v.push(x+cos(dr)*k-sin(dr)*u*s,y,z+sin(dr)*k+cos(dr)*u*s,t,id,s);if(j<3){const i=o+j*2;if(j<2)I.push(i,i+1,i+2,i+1,i+3,i+2);else I.push(i,i+1,i+2);}}}return{v,I};};
  const t=[],sow=(l0,l1,per,size)=>{const n=Math.round((l1-l0)*250*per);for(let i=0;i<n;i++){const l=mix(l0,l1,R()),s=mix(-90,160,R());t.push(l,hgt(l,s)-.04,-(s+O),size*(.6+.8*R()*R())*(.55+.9*noise3(l*.16,s*.16,5.5)),R()*TAU,R(),(R()-.5)*.35,0);}};
  sow(-14,14,3.4,.46);sow(-42,-14,.9,.75);sow(14,42,.9,.75);
  const fv=[],fI=[],add=(x,y,k,q)=>{fv.push(x,y,0,k,q);return fv.length/5-1;};for(let p=0;p<5;p++){const a=p/5*TAU,c=add(0,0,0,0),l=add(cos(a-.62)*.72,sin(a-.62)*.72,0,.6),u=add(cos(a)*1.05,sin(a)*1.05,0,1),r=add(cos(a+.62)*.72,sin(a+.62)*.72,0,.6);fI.push(c,l,u,c,u,r);}
  {const c=add(0,0,1,0);for(let i=0;i<6;i++){const a=i/6*TAU,d=(i+1)/6*TAU;fI.push(c,add(cos(a)*.3,sin(a)*.3,1,0),add(cos(d)*.3,sin(d)*.3,1,0));}
   const st=[add(-1,0,2,0),add(1,0,2,0),add(-1,1,2,0),add(1,1,2,0)];fI.push(st[0],st[1],st[2],st[1],st[3],st[2]);}
  // drifts: the colours behind give way to the colours ahead over some fifty metres
  const fl=[],drift=(n,l0,l1,ra,rs,m,z)=>{for(let i=0;i<n;i++){const cl=mix(l0,l1,R()),cs=mix(-90,160,R()),C=R()<sstep(-24,24,cs)?b.ahead:b.behind,col=C[floor(R()*C.length)];
    for(let k=0;k<m;k++){const a=R()*TAU,d=Math.sqrt(R()),l=cl+cos(a)*d*ra,s=cs+sin(a)*d*rs;fl.push(l,hgt(l,s)-.02,-(s+O),.24+.28*R(),...col,z*(.7+.6*R()));}}};
  drift(170,-16,16,2.2,6,120,.092);drift(1100,-24,24,.9,1.4,12,.080);drift(200,-48,48,3,7,45,.15);
  const g={gnd:new Mesh(v,[3,3,3],ix),tufts:crestBlocks(tuft(10,5,.34),[3,3],t,[4,4]),flw:crestBlocks({v:fv,I:fI},[3,2],fl,[4,4])};B.set(L.brow,g);return g;},
 draw(x,L){// how far below the level of the eye the edge of the brow stands (degrees): it comes up into the picture steadily, over some forty pictures
  const q=x<0?-x:x*1.4,down=spline([[0,1.4],[8,1.8],[14,7],[22,16],[30,23],[38,30],[46,37],[52,48],[58,70]],q)[0],k=clamp((58-q)/8);if(k<=0)return null;const g=this.init(L),rt=this.rt||=new RT(W,H,1,{ms:4,depth:true}),out=this.out||=new RT(W,H,1),none=this.none||=new RT(4,4,1),F=1.25,
  pitch=BROW_PITCH*browCam(x)+14,eye=[0,BROW_H,-(x*BROW_V+L.brow.off)],w=M.rx(-rad(pitch));w[12]=eye[0];w[13]=eye[1];w[14]=eye[2];
  none.bind([0,0,0,0]);
  const vp=M.mul(M.persp(F,ASP,.08,2400),M.invRigid(w)),U={uVP:vp,uEye:eye,uSun:V.norm([.22,.56,-.80]),uNoi:cloudTile(),uT:x/30,uNew:1,uCalm:1,uMore:1,uOcc:0,uWave:0,uJoin:1,uEnd:0,uEnv:none.tex[0],uPx:[1/W,1/H],uBrow:[BROW_H/Math.tan(rad(down)),.42,1]};
  rt.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  const vis=frustum(vp);this.pg.use(U);g.gnd.draw();this.pb.use(U);g.tufts.draw(vis);this.pf.use(U);g.flw.draw(vis);rt.resolve();
  // the way goes level: the picture smears away from the point on the horizon straight ahead
  const van=[.5,clamp(.5+Math.tan(rad(pitch))*F*.5,.15,.9)];
  out.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.pp,{uC:rt.tex[0],uNoi:cloudTile(),uVan:van,uRad:.034*sstep(56,30,q),uAllR:0,uT:x/30,uFull:0,uLight:[1,1,1]});
  return{tex:out.tex,van,rad:0};},
 tint(){return null;}};
