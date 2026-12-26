// ---------- timing: which picture is due, and how large this computer can draw it. Pure arithmetic without browser calls: tools/test_pace.mjs runs it with a made-up clock ----------
// Film time that runs evenly although the clock of the sound moves in small steps: the steady clock carries it, the sound pulls it along; a real jump is taken over at once.
class FilmClock{
 constructor(){this.off=null;}
 reset(){this.off=null;}
 read(sound,now){const d=sound-now;if(this.off==null||abs(d-this.off)>.06)this.off=d;else this.off+=(d-this.off)*.04;return now+this.off;}
}
// Picks the film frame for a screen refresh. If the rate of the screen is a multiple of 30 every picture stays for the same number of refreshes, and only when the sound has drifted by half a picture one stays longer or shorter.
class Cadence{
 constructor(fps=30){this.fps=fps;this.ms=1000/60;this.dt=[];this.last=-1;this.k=0;this.per=0;}
 jump(){this.last=-1;}
 refresh(ms){const d=this.dt;if(!(ms>2&&ms<120))return;d.push(ms);if(d.length>48)d.shift();if(d.length>=16&&!(d.length&3)){this.ms=[...d].sort((a,b)=>a-b)[d.length>>2];const q=1000/this.ms/this.fps,r=Math.round(q);this.per=r>0&&abs(q-r)<.04*r?r:0;}this.k++;}
 // t: film seconds. Returns the frame to draw, or -1 while the present one stays. After a jump of the film call jump() first: small steps back are taken for noise
 due(t){const x=t*this.fps,a=x-this.last;let f=floor(x+1e-6);
  if(this.last>=0&&a>-15&&a<2)f=this.per?(a>=1.5||(this.k>=this.per&&a>.5)?this.last+1:this.last):max(f,this.last);
  if(f===this.last)return-1;this.last=f;this.k=0;return f;}
}
// Picture height, and how large the layer with the rider is drawn (fg 2: twice as large and averaged down, for clean edges). Cost of a picture = fixed part + part that grows with the number of pixels; both follow from measurements at two sizes.
// Plenty of time: full size with fg 2. Too slow: first fg 1, then the size goes down, both at once; up it goes only at a cut. Below the smallest size pictures are left out, which Cadence does by itself.
const SIZES=[1080,900,720,576,432,360];
class Pace{
 constructor(o={}){this.budget=o.budget||1000/30;this.fix=0;this.fit=o.fit||720;this.cost={};this.cap={};this.run=[];this.now=0;this.fg=1;this.key='';this.big=true;this.twin={};this.plain={};}   // big: fg 2 is possible at all; twin: what it costs on top, in ms per line squared; plain: scenes in which it was too slow
 // auto (0) or a fixed height
 mode(h){this.fix=h;this.run=[];}
 // height of the picture on the screen in device pixels: no point in drawing much more than that
 screen(px){this.fit=[...SIZES].reverse().find(h=>h>=px*.94)||SIZES[0];}
 // expected milliseconds for scene k at height h: from the nearest one or two measured sizes; 0 = nothing known
 guess(k,h,fg=1){if(fg>1)return this.twin[k]==null?0:this.guess(k,h)+this.twin[k]*h*h;const c=this.cost[k],n=c?Object.keys(c).map(Number).sort((a,b)=>abs(a-h)-abs(b-h)):[];if(!n.length)return 0;const[p,q]=n,x=h*h;let a=c[p]*.25,b=c[p]*.75/(p*p);
  if(q){b=clamp((c[p]-c[q])/(p*p-q*q),c[p]*.2/(p*p),c[p]/(p*p));a=c[p]-b*p*p;}return a+b*x;}
 // size for scene k, asked at every cut and jump
 pick(k){this.run=[];this.key=k;const h=this.now=this.fix||SIZES.find(h=>h<=min(this.fit,this.cap[k]||9999)&&this.guess(k,h)<=.86*this.budget)||SIZES[SIZES.length-1],g=this.guess(k,h,2);this.fg=this.big&&!this.plain[k]&&h>=(this.fix||this.fit)&&g>0&&g<=.7*this.budget?2:1;return h;}
 // takes down that a picture of scene k at height h took ms
 learn(k,h,ms,fg=1){if(fg>1&&!this.big)return;if(fg>1&&this.cost[k]){const a=this.twin[k],x=max(0,min(ms,2*this.guess(k,h,2)||ms)-this.guess(k,h))/(h*h);this.twin[k]=a==null?x:a+(x-a)*.12;return;}const c=this.cost[k]||(this.cost[k]={});c[h]=c[h]?c[h]+(min(ms,c[h]*4)-c[h])*.12:ms;}
 // the same while the film runs. Returns the height to go on with; fg says how to draw the rider
 note(k,h,ms,fg=1){this.learn(k,h,ms,fg);if(k!==this.key||h!==this.now||fg!==this.fg)return this.now;
  const r=this.run,B=this.budget;r.push(ms);if(r.length>12)r.shift();const s=[...r].sort((a,b)=>a-b),m=s[s.length>>1];
  if(fg>1){if((r.length>=6&&m>.88*B)||(r.length>=3&&s[0]>1.3*B)){this.plain[k]=true;this.fg=1;this.run=[];}return h;}
  if(this.fix)return h;
  if((r.length>=8&&m>.94*B)||(r.length>=3&&s[0]>1.6*B)){this.cost[k][h]=m;const below=SIZES.filter(q=>q<h),n=below.find(q=>this.guess(k,q)<=.8*B)||below[below.length-1];if(n){this.cap[k]=below[0];this.run=[];return this.now=n;}}
  return h;}
 // pictures per second to expect in scene k at height h
 rate(k,h=this.now||this.fit){const g=this.guess(k,h);return g?min(1000/this.budget,1000/g):1000/this.budget;}
}
