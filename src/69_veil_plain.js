// ---------- plain links: stand in until the real ones (64_veil_tunnel.js: shaft, 68_veil_smoke.js: smoke) are there ----------
const plainVeil=col=>({draw(x,L){const a=sstep(-L.hold/2-16,-L.hold/2,x)*sstep(L.hold/2+16,L.hold/2,x);if(a<=0)return null;const p=plainVeil.p||=new Prog('vplain',`in vec2 uv;out vec4 o;uniform vec4 c;void main(){o=vec4(c.rgb*c.a,c.a);}`),rt=this.rt||=new RT(16,16,1);rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(p,{c:[...col,a]});return{tex:rt.tex};}});
VEILS.smoke||=plainVeil([.62,.68,.76]);
