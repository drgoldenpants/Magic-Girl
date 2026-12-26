// ---------- the one flight, above the clouds: in the roll the wind of shot H lifted the hem towards the eye. There she wears the calm cloth of the later flight, which hangs down to the shins ----------
{const own=journeyRider,from=3424,pic=n=>736.5-23*cos((n-from)*PI/72),isH=f=>f>=2000&&f<2209;   // to and fro through the quiet pictures 713-760 of that cloth (CITY.cloth), turning softly
 journeyRider=function(it){const n=JNOW,on=JX&&!it.jx&&n>from&&n<3600,h=on&&isH(it.f),w=h?glide5(from,from+20,n):0;
  if(w>0){it.P0=posesBetween(it.P0||it.P,riderParams(pic(n-.5)),w);it.P=posesBetween(it.P,riderParams(pic(n)),w);}   // the body goes with its cloth: the knees stay under the dress
  own(it);if(!on||JX.peek)return;
  const v=glide5(from,from+20,n);   // her picture may only have come in through own(): the world of S shows her as shot H holds her
  if(isH(it.f)){if(v>=1){it.f=pic(n);it.f0=pic(n-.5);}else if(v>0&&!it.mix)it.mix={b:pic(n),t:v};}
  else if(it.mix&&JX.other&&isH(JX.other.f))it.mix.b=pic(n);};}   // and through the change into shot G as well
