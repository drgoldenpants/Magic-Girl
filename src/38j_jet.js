// ---------- the one flight only: she crosses the jet stream (scene S), the fast wind the airliner rides in ----------
// The wind is not drawn (ribbons of ice once lay as straight pale bands across the towers): one feels it, it pushes her sideways, pulls at hair and dress, and the cat presses itself to the stick.
const JET={in_:f=>sstep(5076,5102,f)*(1-sstep(5138,5176,f))};
// the buffet: she is pushed to the right and rocks, hair and dress stream with the side wind, the cat flattens with its ears back
{const S=SCENES.S,item=S.item;
 const rock=f=>{const k=JET.in_(f);if(k<=0)return null;const g=sin(f*.33)*.6+sin(f*.57+1.3)*.4;return M.mul(M.tr(k*(.045+.022*g),k*.030*sin(f*.41+.5),0),M.rz(-k*(.11+.05*g)));};
 S.item=function(f,cam,pc,t){const it=item.call(this,f,cam,pc,t),a=rock(f),b=rock(f-.5);if(a)it.m=M.mul(it.m,a);if(b)it.pm=M.mul(it.pm,b);const k=JET.in_(f);
  if(k>0){if(it.u){const w=it.u.uWind==null?1:it.u.uWind,sk=it.u.uSkirt||[0,0];it.u={...it.u,uWind:w*(1+1.1*k),uSkirt:[sk[0]+.035*k*(1+.35*sin(f*.47)),sk[1]]};}it.jet=f;}return it;};
 CATACT.push((mv,g,it)=>{if(!it||it.jet==null)return mv;const f=it.jet+g-it.f,k=sstep(5034,5054,f)*(1-sstep(5090,5112,f));if(k<=0)return mv;const s=lifeT(f);
  return{...mv,cr:mix(mv.cr,.85,k),eR:mix(mv.eR,.85+.10*sin(s*19),k),eL:mix(mv.eL,.85+.10*sin(s*17+1),k),hp:mix(mv.hp,.16,k)};});}
