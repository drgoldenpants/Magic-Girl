// ---------- rider in shot B (102-207): low over the water between the rocks, soft light from the upper left ----------
RPOSE_X.B=(f,q)=>poseExtra(q.K,f);
RBROOM.B=f=>({rad:.44,flare:.35,rag:.22,hollow:-1,gap:.3});
RKEY.B=[[102,1.45,1.02,.90,-0.55,0.75,0.25,4.8,4.1,3.9,1.12,0.82,0.84,1.35,1.42,1.5,0.05,0.62,0.84],
 [208,1.30,.95,.86,-0.55,0.75,0.25,5.0,4.3,4.1,1.08,0.80,0.84,1.35,1.42,1.5,0.05,0.66,0.92]];
RLOOK.B=f=>lookOf(RKEY.B,f,{max:.62,col:{hairC:[.080,.024,.026]},hairSun:.45,hair:[.62,.17,.16],bow:[.70,.14,.60],skin:[1.10,1.0,1.02]});
