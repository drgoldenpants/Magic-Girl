(()=>{const S=SCENES.C,at=S.at,out={},info=[];let rec=null;S.at=function(...a){const c=at.apply(this,a);if(rec&&c.orbitEye&&!rec.length)rec.push(c);return c};
for(const q of PROBES){const n=q.n;rec=[];const T=pausedView(n,q,1,0);orbitTransform=T;try{drawFlight(n)}catch(e){info.push(n+e.message)}finally{orbitTransform=null}const c=rec[0];if(!c||n<1424)continue;
 // units of the slope to one of the view, from the known pair
 const L=M.pt(M.invRigid(c.w),c.orbitEye),t=T.slice(12,15),k=V.len(L)/V.len(t),off=V.len(V.sub(V.mul(t,k),L));if(n%32===0)info.push([n,k.toFixed(3),off.toFixed(4)].join(' '));
 const clear=m=>{const e=M.pt(c.w,V.mul(m.slice(12,15),k));let h=-1e9;for(const[a,b]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]])h=Math.max(h,S.fx.at(e[0]+a*k,e[2]+b*k));return(e[1]-h)/k};
 const r=[];for(let i=0;i<32;i++)for(const pitch of[-.75,-.375,0,.375,.75]){const yaw=i/32*2*Math.PI-Math.PI;let u=0,p=pitch,s=1;for(;u<2;u+=.05){p=Math.max(-1.25,pitch-.7*u);s=Math.max(.6,1-.4*u);const m=pausedView(n,q,yaw,p).slice(),v=q.pivot;for(let a=0;a<3;a++)m[12+a]=v[a]+(m[12+a]-v[a])*s;if(clear(m)>=.4)break}r.push(u?[+p.toFixed(3),+s.toFixed(3)]:null)}out[n]=r}
return'JSON'+JSON.stringify({out,info})})()
