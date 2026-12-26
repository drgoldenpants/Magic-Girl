// ---------- the clouds in what mirrors the sky: wet road, puddles, lacquer of the cars, hulls and windows of the boats ----------
// A small round view of the clouds of the picture (256 x 64: once round the horizon, from there up to the zenith), drawn by the same shader as the sky itself. skyR(r) in CITYFS (39_city.js) lays it over the plain sky.
// uClK is 0 outside the one flight
Object.assign(CSKY,{mir(f,cam){const fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),rb=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),S=CITY.part.sky,k=JOURNEY||JX?1:0;if(!S.pc)return{uClK:0,uClP:S.mn||=tex2D(1,1,gl.RGBA8)};const back=()=>{gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,rb);};if(!S.mt){S.mt=new RT(256,64,2,{repeat:true});back();}const r=S.mt;
  if(k&&(S.mf!==f||S.mx!==cam.pos[0])){S.mf=f;S.mx=cam.pos[0];const vp=gl.getParameter(gl.VIEWPORT),z=gl.isEnabled(gl.DEPTH_TEST),b=gl.isEnabled(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);r.bind();
   fsq(S.pc,{uEye:[cam.pos[0],abs(cam.pos[1]),cam.pos[2]],uT:CSHORT.t(f),uFr:f,uNoise:NOISE3,uCamM:cam.w,uF:1,uAsp:1,uShy:0,uMoon:CITY.moon,uMd:[0,0,1/CSKY.R,0],uMt:[0,1],uSk:CSKY.clock({f}),uWx:S.wx.tex[0],uDz:S.wx.tex[0],uOpen:0,uWo:CSKY.wo,uCp:2*PI/256,uPan:1,uDrw:HOLE.drawn(f,cam.pos)});
   back();gl.viewport(...vp);if(z)gl.enable(gl.DEPTH_TEST);if(b)gl.enable(gl.BLEND);}
  return{uClK:k,uClP:r.tex[0]};}});
{const u0=SCENES.E.uni;SCENES.E.uni=function(cam,pc,f){return{...u0.call(this,cam,pc,f),...CSKY.mir(f,cam)};};}
