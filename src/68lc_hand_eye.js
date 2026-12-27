// ---------- how the eye looks at the sky while her hand runs through the clouds (SKIM.look, 39ed_cloud_hands.js) ----------
// It is the last word over everything that turns the eye there before (38q, 68lb), so this file has to come after them.
{const cam=HIGH.cam;HIGH.cam=function(c,n){const r=cam.call(this,c,n);if(!SKIM.on(n))return r;const w=SKIM.look(r.w,n);if(w===r.w)return r;const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const e=mkCam([...w.slice(0,12),0,0,0,1],[0,0,0],r.F,.02,400);[CAMX,CAMO,SWING]=keep;return Object.assign({},r,e);};SKIM.cam0=HIGH.cam;}
// she is drawn with SKIM.eye (68ld_dive_head.js puts its own eye in there)
{const own=drawObjects;drawObjects=function(items,cam,pcam,...r){const n=JNOW,h=items.length===1&&items[0].kind==='rider2'&&SKIM.on(n)&&!items[0].land&&!items[0].takeoff;return h?own(items,SKIM.eye(cam,n),SKIM.eye(pcam,n-.36),...r):own(items,cam,pcam,...r);};}
