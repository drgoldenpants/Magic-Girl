// ---------- the eye that glides up to her while her hand runs through the clouds (SKIM.eye, 39ed_cloud_hands.js) ----------
// It is laid over everything that turns the eye there before (38q, 39ed, 68lb), so this file has to come after them.
// the sky, the clouds and the airliner are drawn from the new eye
{let on=0;const cam=SKIM.cam0=HIGH.cam;HIGH.cam=function(c,n){const r=cam.call(this,c,n);if(!on||!SKIM.on(n))return r;const q=SKIM.eye({...r,pos:[0,0,0]},n),keep=[CAMX,CAMO,SWING];if(q.w===r.w)return r;CAMX=CAMO=SWING=null;const e=mkCam([...q.w.slice(0,12),0,0,0,1],[0,0,0],q.F,.02,400);[CAMX,CAMO,SWING]=keep;return Object.assign({},r,e);};
 for(const O of[HIGH,PWAY]){const own=O.draw;O.draw=function(...a){on++;try{return own.apply(this,a);}finally{on--;}};}}
{const own=drawObjects;drawObjects=function(items,cam,pcam,...r){const n=JNOW,h=items.length===1&&items[0].kind==='rider2'&&SKIM.on(n)&&!items[0].land&&!items[0].takeoff;return h?own(items,SKIM.eye(cam,n),SKIM.eye(pcam,n-.36),...r):own(items,cam,pcam,...r);};}
