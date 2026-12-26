// ---------- the living straw (27m_straw_life.js) goes by the pictures as the film asks for them, before anything shifts their number ----------
{const d=drawJourney;drawJourney=(n,opt)=>{STRAWLIFE.now=n;return d(n,opt);};}
// and the resting shape of the bundle is the even one, for straw, shadow, cat and cloth alike
{const own=riderUpdate;riderUpdate=function(it){if(it&&it.kind==='rider2'&&it.bl!==STRAWLIFE.now&&STRAWLIFE.on()&&!(JX&&JX.peek)){it.bl=STRAWLIFE.now;it.broom=STRAWLIFE.calm(it.broom);}return own(it);};}
