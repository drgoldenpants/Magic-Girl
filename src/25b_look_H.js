// ---------- rider in shot H: above the clouds: warm light from the upper right, from 2130 on from above; lavender everywhere else ----------
RKEY.H=[[2000,.78,.50,.38,8.5],[2110,.70,.58,.42,8.5],[2140,.10,.80,.60,8],[2207,-.10,.82,.56,8]];
RLOOK.H=f=>({gaze:[0,-.02],amb:[.75,.72,.95],face:[1.3,1.15,1.15],pack:[1.05,1.22,1.95],straw:V.mix([2.0,1.4,1.35],[3.6,3.4,3.5],sstep(2110,2140,f)),hairSun:.06,hair:[.42,.34,.37],dress:[.08,.66,1.2],key:[...keyAt('H',f),[1,.88,.74]],rim:[.9,.2,-.4,1.6,[1,.85,.9]]});
RBROOM.H=(f,q)=>({rad:q.r[16]||1,flare:q.K.flare||0,flat:q.K.flat??1,hollow:mix(.55,.85,sstep(2110,2140,f)),lock:.4,gap:.6,rag:.14,sway:.7,soft:.25,n:.6});
