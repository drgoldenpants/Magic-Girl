// ---------- rider in shot D (409-783): past the cliff, over its edge, down to the water and away ----------
RPOSE_X.D2=(f,q)=>poseExtra(q.K,f);
RPOSE_X.D=(f,q)=>{const e=poseExtra(q.K,f),a=e.ankR,k=1-sstep(424,442,f);return a&&k?{...e,ankR:[a[0],a[1]-.11*k,a[2]]}:e;};   // at the start the right foot stays under the dress
RBROOM.D=RBROOM.D2=f=>({rad:strawRad(f<509?RIDER_KEYS.D:RIDER_KEYS.D2,f,.5),flare:.5,rag:.28,hollow:-1,gap:.75,lock:.7,soft:.55,n:.75});
RKEY.D=[[409,2.2,1.7,1.05,-0.3,0.85,0.2,3.0,2.5,2.4,1.05,0.76,0.58,2.4,2.0,1.35,0.16,0.60,0.62],
 [470,2.2,1.7,1.05,-0.3,0.85,0.2,3.0,2.5,2.4,1.05,0.76,0.58,2.4,2.0,1.35,0.16,0.60,0.62],
 [530,2.1,1.75,1.2,-0.2,0.82,0.45,3.2,2.7,2.3,1.05,0.78,0.42,2.7,2.25,1.35,0.80,1.35,1.30],
 [784,2.1,1.75,1.2,-0.2,0.82,0.45,3.2,2.7,2.3,1.05,0.78,0.42,2.7,2.25,1.35,0.80,1.35,1.30]];
RLOOK.D=RLOOK.D2=f=>lookOf(RKEY.D,(JX||JOURNEY)?Math.max(f,460):f,{hairSun:.4,hair:[.42,.27,.19],bow:[.60,.10,.30],skin:[.72,.56,.60]});
