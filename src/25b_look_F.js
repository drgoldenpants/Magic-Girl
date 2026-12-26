// ---------- rider in shot F (784-1078): night race under warm lamps, cool rim light ----------
RPOSE_X.F=(f,q)=>poseExtra(q.K,f);
RBROOM.F=f=>({rad:strawRad(RIDER_KEYS.F,f,.4),flare:.4,rag:.28,hollow:1});
RKEY.F=[[784,6.0,4.3,2.5,0.1,0.95,0.2,3.0,3.5,5.0,1.38,1.30,1.32,1.02,1.08,1.5,0.60,1.45,1.05],
 [1079,6.0,4.3,2.5,0.1,0.95,0.2,3.0,3.5,5.0,1.38,1.30,1.32,1.02,1.08,1.5,0.60,1.45,1.05]];
RLOOK.F=f=>lookOf(RKEY.F,f,{hairSun:.25,hair:[.28,.20,.20],bow:[.90,.28,1.3],skin:[1.25,1.05,1.5],rim:[.55,.6,-.55,1.1,[.6,.8,1]]});
