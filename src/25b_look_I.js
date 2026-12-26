// ---------- rider in shot I: beside the train: soft cool day from above ----------
RKEY.I=[[2208,-.10,.95,.20,8],[2270,-.25,.92,.22,8],[2290,-.45,.82,.25,9],[2312,-.45,.82,.25,9],[2335,-.10,.95,.20,8],[2406,.10,.96,.15,8]];
RLOOK.I=f=>{const w=sstep(2278,2292,f)*sstep(2330,2314,f);return{gaze:[0,-.02],amb:[.72,.70,.76],face:[2.1,1.5,1.45],pack:[1.35,1.0,1.15],straw:[2.0,1.55,1.5],hairSun:.06,hair:[.50,.42,.45],bow:[1.35,.62,.45],dress:V.mix([.72,1.02,1.34],[1.35,1.62,1.62],w),key:[...keyAt('I',f),[1,.91,.80]],rim:[.6,.5,-.6,.3+1.1*w,[1,.95,.95]]};};
RBROOM.I=(f,q)=>({rad:q.r[16]||1,flare:q.K.flare||0,flat:q.K.flat??1,hollow:.25,lock:.4,gap:.25,rag:.14,sway:.8,soft:.8,n:.9});
