// ---------- the lit street before the balloons (the one flight, film pictures 3630-3710): what passes her close and fast does not flicker ----------
// Bright windows, balconies and bulbs on both sides cross a place of the picture four to six times a second there. The faster and nearer a thing passes, the softer its contrast: it keeps every window and flower,
// but they stand out less from the mean of their own row, and they are smeared a little further along their way;
// what is far or slow, the sky and she herself stay as sharp as they were. It is a function of the picture alone: every light stays on, nothing changes its colour on the spot.
const STREETCALM={LEN:5,TOP:.34,V0:.010,V1:.040,UP:.40,DN:.62,   // the row: how many pictures of the way, at most how much of the picture's height; from which speed on (heights a picture) and from which on fully; what is left of the contrast of the bright and of the dark
 on(f){return JOURNEY&&f<4300?sstep(3996,4022,f)*(1-sstep(4142,4166,f)):0;},
 pass(env,f){const k=this.on(f);if(!(k>0))return env;const P=POST;let m=P.street;if(!m||m.w!==W||m.h!==H){if(m)m.alloc(W,H);else m=P.street=new RT(W,H,1);}
  this.p||=new Prog('cstreetcalm',`in vec2 uv;uniform sampler2D uC,uV;uniform vec4 uS;uniform vec3 uA;out vec4 o;vec3 y(vec3 c){c=max(c,0.);return c/(c+.35);}
   void main(){vec4 c=texture(uC,uv);vec2 h=vec2(${ASP},1.),v=texture(uV,uv).xy/.36;if(!(dot(v,v)<1e6)){o=c;return;}float s=length(v*h),a=smoothstep(uS.z,uS.w,s)*uA.x;if(a<=.003){o=c;return;}
   vec2 g=v*min(uS.x*a,uS.y/max(s,1e-5));vec3 q=vec3(0.),n=vec3(0.);float w=0.,z=0.;
   for(int i=0;i<40;i++){float t=(float(i)+.5)/40.-.5;vec2 p=uv+g*t;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)continue;vec2 e=texture(uV,p).xy/.36;/* only what moves alike: neither the sky nor the far street runs into it */float d=length((e-v)*h)/s,k=(1.-smoothstep(.35,.9,d))*(1.-3.2*t*t)+1e-4;vec3 x=y(texture(uC,p).rgb);q+=x*k;w+=k;}
   for(int i=0;i<8;i++){float t=(float(i)+.5)/8.-.5;vec2 p=uv+v*t*.5*a;vec2 e=texture(uV,p).xy/.36;float k=1.-smoothstep(.35,.9,length((e-v)*h)/s)+1e-3;n+=y(texture(uC,p).rgb)*k;z+=k;}
   q/=w;n/=z;vec3 d=n-q,b=mix(y(c.rgb),q+max(d,0.)*uA.y+min(d,0.)*uA.z,a);b=min(b,.995);o=vec4(.35*b/(1.-b),c.a);}`);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);m.bind();fsq(this.p,{uC:env.tex[0],uV:env.tex[1],uS:[this.LEN,this.TOP,this.V0,this.V1],uA:[k,this.UP,this.DN]});return{...env,tex:[m.tex[0],env.tex[1]],dep:env.dep};}
};
