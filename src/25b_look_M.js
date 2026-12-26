// ---------- rider in shot M: low over the water again: warm low sun at her right ----------
RKEY.M=[[3071,.92,.30,.10,6.5],[3226,.92,.30,.10,6.5]];
RLOOK.M=f=>({gaze:[0,-.02],amb:[.85,.80,1.0],face:[1.4,1.1,1.1],pack:[.62,.56,.85],straw:[2.0,1.55,1.65],hairSun:.12,hair:[.55,.46,.46],dress:[.28,.98,1.25],key:[...keyAt('M',f),[1,.72,.42]],rim:[.9,.35,-.3,1.4,[1,.70,.42]]});
RBROOM.M=(f,q)=>({rad:q.r[16]||1,flare:q.K.flare||0,flat:q.K.flat??1,hollow:.3,lock:.8,gap:.6,rag:.42,sway:.9,soft:.9,n:1});
