// ---------- the air round her in the shorter city (39dz_short_city.js) ----------
// the trails at the broom sway by the clock of the row; the streaks of the first pictures stay as they are
{const own=AirLayer.prototype.build;AirLayer.prototype.build=function(f,cam,it){if(!JOURNEY||f<CITY.E0||f>=4811||shotAt(f)[0]!=='E')return own.call(this,f,cam,it);const r=CSHORT.rem(f);if(!r)return own.call(this,f,cam,it);
  const k=AIRRUN,s=airSpeed(f);AIRRUN=r;this.dist=g=>AirLayer.prototype.dist.call(this,g)-r*s;try{return own.call(this,f,cam,it);}finally{AIRRUN=k;delete this.dist;}};}
