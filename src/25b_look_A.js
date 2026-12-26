// ---------- rider in shot A (0-101): above the clouds, seen from behind, sun ahead at the upper left ----------
RPOSE_X.A=(f,q)=>({packS:.87,packUp:.02});
RKEY.A=[[0,1.15,1.3,0.75,-0.5,0.62,-0.61,4.4,3.9,3.7,1.42,1.36,1.32,2.0,1.80,2.75,0.42,0.86,0.98],
 [101,1.15,1.3,0.75,-0.5,0.62,-0.61,4.4,3.9,3.7,1.42,1.36,1.32,2.0,1.80,2.75,0.42,0.86,0.98]];
RLOOK.A=f=>lookOf(RKEY.A,f,{hairSun:.8,hair:[.8,.62,.62],bow:[.35,.10,.26]});
RBROOM.A=f=>({rad:.62,flare:.5,rag:.30,hollow:1,gap:.8,soft:.7});
