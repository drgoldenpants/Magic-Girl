// made by tools/convert.mjs from the painter "itr" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,alpha_to_coverage;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform mat4 uPVP;
uniform float uSh;
uniform float uShP;
uniform float uLow;
uniform vec3 uEye;
uniform sampler2D uLvD : filter_linear,repeat_enable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uHz;
uniform vec3 uMs;
uniform vec3 uMv;
uniform vec3 uSunD;
uniform vec3 uSunC;
uniform sampler2D uTS : filter_linear,repeat_disable;
uniform mat4 uTM;
uniform sampler2D uAt : filter_linear_mipmap,repeat_disable;
uniform vec3 uTc[4];
uniform float uWm;
uniform float uDr;
uniform float uT;
uniform vec2 uNear;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec2 vQ;
varying float vD;
varying flat vec4 vI;
varying flat vec3 vF;
varying flat vec3 vW;
varying vec4 vC;
varying vec4 vPC;
float v_low(vec3 p){float t=smoothstep(-90.,-435.,p.x);return t*smoothstep(-430.,-600.,p.z)*uLow;}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 r=textureLod(uNz,(i.xy+vec2(37.,91.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float lvSun(vec2 p){return uLvW.w>0.?1.-uLvW.w*textureLod(uLvD,vec2(dot(uLvR.xy,p),dot(uLvR.zw,p))*uLvW.z+uLvW.xy,0.).r:1.;}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
vec3 haze(vec3 c,float d,float m){c=mix(uHz,leafPaint(c),exp(-d*.00042-.0000014*d*d));float t=1.-exp(-m);return mix(c,mix(uMv,uMs,smoothstep(.15,.85,t)),t);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aQ=vec2(CUSTOM0.x,CUSTOM0.y);vec4 aT=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 aU=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);vec3 aV=vec3(MODEL_MATRIX[0][2],MODEL_MATRIX[1][2],MODEL_MATRIX[2][2]);
vW=aT.xyz;vec3 b=aT.xyz+vec3(0.,-v_low(aT.xyz),uSh),c=b+vec3(0.,aT.w*.5,0.),v=normalize(uEye-c),r=normalize(cross(vec3(0.,1.,0.),v)),u=cross(v,r);float k=smoothstep(.20,.56,v.y);vec3 p=r*aQ.x*aT.w*.6075*aV.x+u*aQ.y*aT.w*1.08;vQ=aQ+.5;vD=length(uEye-c);vI=vec4(aU.x,k,aU.y,aU.z);vF=vec3(aU.w,aV.y,aT.w);vC=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(c+p,1.))));vPC=uPVP*vec4(c+p+vec3(0.,0.,uShP-uSh),1.);POSITION=vC;
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec2 q=clamp(vQ,.01,.99),a=vec2((vI.x+q.x)/12.,(1.-q.y)*.5);vec3 s=texture(uAt,a,-.6).rgb;if(vI.y>.02)s=mix(s,texture(uAt,a+vec2(0.,.5),-.6).rgb,vI.y);float w=max(fwidth(s.b),.10),al=clamp((s.b-.46)/w+.5,0.,1.);if(uNear.y>0.)al*=smoothstep(uNear.x,uNear.y,vD);if(al<.06)discard;
 float sun=powabs_(s.r,2.5),sky=s.g*s.g*s.g,h=vQ.y;if(uLvW.w>0.){float q=lvSun(vW.xz);sun*=1.10*q;sky*=mix(.80,1.,q);}vec3 c=mix(uTc[0],uTc[1],vI.z)*sun*vI.w+mix(uTc[2],uTc[3],vI.z)*sky*(.22+.9*h);
 float g=h*vF.z,m=(vF.x*exp(-g*.20)+vF.y*exp(-g*.10))*.22*uWm*mix(1.,.2,smoothstep(250.,450.,vD));if(uDr>0.){float k=uDr*smoothstep(240.,460.,vD),t=uT*.045;c*=mix(1.,mix(.42,1.55,smoothstep(.36,.60,n2(vW.xz*.0062+vec2(t,-t*.6))*.7+n2(vW.xz*.021+vec2(-t,t))*.3)),k);float y=vW.y+g;m+=k*.34*smoothstep(.40,.80,n3(vec3(vW.x*.0060-t*1.3,y*.021,vW.z*.0060+t))*.72+n3(vec3(vW.x*.017+t*2.,y*.045,vW.z*.017))*.28);}oC=vec4(haze(c,vD,m),al);
ALBEDO=oC.rgb;ALPHA=oC.a;ALPHA_SCISSOR_THRESHOLD=.35;ALPHA_ANTIALIASING_EDGE=.30;ALPHA_TEXTURE_COORDINATE=vec2(0.);
}
