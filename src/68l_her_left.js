// ---------- the one flight, above the clouds: after shot G and beside the airliner the eye stands some 14 degrees to her left, so that the cat before her is seen. Neither the eye nor her course moves: she herself is turned about the vertical, softly,
// and stays seen from above and from behind as before ----------
{const own=journeyRider,TURN_=[[3636,0],[3665,6],[3690,12],[3720,12],[3745,18],[3790,18],[3830,15],[3855,11],[3880,1],[3895,1],[3920,8],[3945,16],[3985,15],[4005,10],[4022,3.4],[4036,.5],[4046,0]],
 turn=n=>n<=3636||n>=4046?0:rad(spline(TURN_,n)[0]),about=(m,a)=>{const p=[m[12],m[13],m[14]],r=M.mul(M.ry(a),m);r[12]=p[0];r[13]=p[1];r[14]=p[2];return r;},
 on=n=>n!=null&&n>3636&&n<4046,put=(it,n)=>{it.m=about(it.m,turn(n));if(it.pm)it.pm=about(it.pm,turn(n-.36));return it;};
 // while one shot passes into the next her place comes through journeyRider(), afterwards from the world S itself
 journeyRider=function(it){const n=JNOW,go=JX&&!it.jx&&on(n);own(it);if(go&&!JX.peek&&it.m)put(it,n);};
 const S=SCENES.S,item=S.item;S.item=function(...a){const it=item.apply(this,a);return !JX&&JOURNEY&&on(JNOW)?put(it,JNOW):it;};}
