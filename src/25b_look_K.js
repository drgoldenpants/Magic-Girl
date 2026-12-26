// ---------- rider in shot K: over the flower meadow: bright day from above and ahead ----------
RKEY.K=[[2513,.15,.95,-.10,10],[2820,.15,.95,-.10,10]];
RLOOK.K=f=>({gaze:[0,-.02],amb:[.95,.95,1.0],face:[1.3,1.1,1.05],pack:[.66,.48,.72],straw:[1.5,1.05,1.45],hairSun:.15,hair:[.7,.6,.6],dress:[.38,.55,.85],key:[...keyAt('K',f),[1,.94,.82]]});
RBROOM.K=(f,q)=>({rad:q.r[16]||1,flare:q.K.flare||0,flat:q.K.flat??1,hollow:1,lock:.4,gap:.35,rag:.22,sway:.8,soft:.9,n:1.2});
