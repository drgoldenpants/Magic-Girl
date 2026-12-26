// ---------- the city: the light of the small screen on the low roof (39c_e_billboard.js) on everything round it ----------
// Every surface of the city ends in cair() (39_city.js); there this light is laid on. It falls off softly and is gone 13 metres from the screen, so nothing else in the city changes.
// at: its middle on the plan, yaw: how it is turned, up: from the roof to the foot of the picture, w: its width and height, roof: height of the roof
const BBLIT={w:5.2,at:[80.65,934.0],yaw:-.30,up:2.42,roof:33.571};
const G_BBLIT=(()=>{const q=BBLIT,f=v=>v.toFixed(4),S=Math.sin(q.yaw),C=Math.cos(q.yaw);return`vec3 bbLit(vec3 c,vec3 p){vec3 d=p-vec3(${f(q.at[0])},${f(q.roof+q.up+q.w/2)},${f(q.at[1])});if(dot(d,d)>260.)return c;
 float u=d.x*${f(C)}-d.z*${f(S)},o=d.x*${f(S)}+d.z*${f(C)},h=p.y-${f(q.roof)};vec3 e=vec3(max(abs(u)-${f(q.w/2)},0.),max(abs(d.y)-${f(q.w/2)},0.),o);float r=length(e);
 // before the picture in full, beside it less, behind it only what the walls throw back; below the roof the parapet keeps most of it away, and the far side of the tower lies in its shadow
 float k=1./(1.+r*r*.40)*smoothstep(13.,4.,r)*mix(.10,1.,smoothstep(-.7,1.6,o))*mix(.34,1.,smoothstep(-.2,1.1,h))*smoothstep(-9.,-1.,h)*mix(.25,1.,smoothstep(70.6,71.6,p.x));
 // above rose from the sky of the picture, below orange from its sun
 vec3 l=mix(vec3(1.,.34,.30),vec3(.95,.20,.62),smoothstep(-1.5,2.5,d.y+.6*u));
 // feet and the place where they stand: less of the sky reaches there
 float g=abs(h)<.12?max(abs(u)-3.0,max(-o-1.3,o-.2)):9.;c*=1.-.62*exp(-max(g,0.)*2.2);
 return c*(1.+6.2*k*l)+l*k*.030;}
`;})();
