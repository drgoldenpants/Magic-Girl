// ---------- the lap in the one flight: drawJourney(7000+k) ----------
{const d=drawJourney;drawJourney=(n,opt={})=>{if(!(n>6999&&n<=7300)){LAP.j=null;return d(n,opt);}const j=LAP.j=n-6999;try{return d(LAP.n(j),{seed:floor(n*7)%997,...opt});}finally{LAP.j=null;}};}
