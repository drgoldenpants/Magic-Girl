// ---------- small math kit (column-major mat4 / mat3-as-columns) ----------
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs, min=Math.min, max=Math.max, exp=Math.exp, floor=Math.floor;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
const V={
 add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len:a=>Math.hypot(a[0],a[1],a[2]),
 norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}, mix:(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]};
const M={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;},
 basis:(x,y,z,t=[0,0,0])=>[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,t[0],t[1],t[2],1],
 tr:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 sc:(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx(a){const c=cos(a),s=sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},
 ry(a){const c=cos(a),s=sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},
 rz(a){const c=cos(a),s=sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
 invRigid(m){const t=[m[12],m[13],m[14]],q=1/(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]),x=[m[0]*q,m[1]*q,m[2]*q],y=[m[4]*q,m[5]*q,m[6]*q],z=[m[8]*q,m[9]*q,m[10]*q];   // rotation, translation and one scale for all axes
  return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,t),-V.dot(y,t),-V.dot(z,t),1];},
 persp(F,asp,n,f){return[F/asp,0,0,0,0,F,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];},
 ortho(w,h,n,f){return[1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];},
 // quaternion (x,y,z,w) + translation -> mat4
 qt(q,t){const[x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,t[0],t[1],t[2],1];}
};
function rng(seed){let s=seed>>>0||1;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const hash1=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x);};
function noise1(x){const i=floor(x),f=x-i,u=f*f*(3-2*f);return mix(hash1(i),hash1(i+1),u)*2-1;}
function hash3(x,y,z){let n=Math.imul(x,1597334673)^Math.imul(y,-482952215)^Math.imul(z,-1496170881);n=Math.imul(n^(n>>>15),-2048144777);return((n^(n>>>13))>>>0)/4294967296;}
function noise3(x,y,z){const i=floor(x),j=floor(y),k=floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
 const l=(X,Y,Z)=>hash3(i+X,j+Y,k+Z);
 return mix(mix(mix(l(0,0,0),l(1,0,0),a),mix(l(0,1,0),l(1,1,0),a),b),mix(mix(l(0,0,1),l(1,0,1),a),mix(l(0,1,1),l(1,1,1),a),b),c);}
// Monotone-ish cubic (Catmull-Rom, non-uniform) sampling of [[t, a,b,c...],...]
function spline(keys,t){
 const n=keys.length;if(t<=keys[0][0])return keys[0].slice(1);if(t>=keys[n-1][0])return keys[n-1].slice(1);
 let i=1;while(keys[i][0]<t)i++;const b=keys[i-1],c=keys[i],a=keys[i-2]||b,d=keys[i+1]||c,h=c[0]-b[0],u=(t-b[0])/h,u2=u*u,u3=u2*u,o=[];
 for(let k=1;k<b.length;k++){const m0=c[0]!==a[0]?(c[k]-a[k])/(c[0]-a[0])*h:0,m1=d[0]!==b[0]?(d[k]-b[k])/(d[0]-b[0])*h:0;
  o.push((2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1);}
 return o;}
