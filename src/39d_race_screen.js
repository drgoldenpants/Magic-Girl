// ---------- the big screen at the end of the open stand, in the one flight only: the lap board of the race, drawn once. Left the six cars in front with their start numbers and distances (RLIV.cars, all invented),
// right the leading car from the side, its canopy closed as on the track. Nothing on it changes while she passes, so nothing blinks. Shown by FS_GRID, kind 18 (39d_city_grid.js) ----------
const RSCR={W:512,H:295,
 // [car of RLIV.cars, seconds behind the first]
 rows:[[0,0],[9,1.2],[3,2.9],[11,4.6],[2,6.3],[8,9.7]],
 tex(){if(this.t)return this.t;const c=document.createElement('canvas'),{W,H:h}=this;c.width=W;c.height=h;const x=c.getContext('2d'),rgb=q=>`rgb(${q})`,box=(a,b,w,k,f)=>{x.fillStyle=f;x.fillRect(a,b,w,k);};
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d2f5c');g.addColorStop(1,'#071a36');x.fillStyle=g;x.fillRect(0,0,W,h);x.textBaseline='middle';
  box(0,0,W,46,'#e8562a');x.fillStyle='#fff';x.font='italic bold 36px Arial, sans-serif';x.textAlign='left';x.fillText('LAP',16,25);x.textAlign='right';x.fillText('37 / 52',W-16,25);
  this.rows.forEach(([k,d],i)=>{const q=RLIV.cars[k],y=54+i*40;box(10,y,232,34,i&1?'#123f74':'#17497f');box(10,y,34,34,'#eef2f6');x.fillStyle='#0b1d38';x.textAlign='center';x.font='bold 27px Arial, sans-serif';x.fillText(i+1,27,y+18);
   box(50,y+3,60,28,rgb(q[0]));x.fillStyle=q[0][0]*.3+q[0][1]*.59+q[0][2]*.11>125?'#101014':'#fff';x.font='italic bold 25px Arial, sans-serif';x.fillText(q[4],80,y+18);x.fillStyle='#fff';x.font='bold 25px Arial, sans-serif';x.textAlign='right';x.fillText(d?'+'+d.toFixed(1):'1:24',234,y+18);});
  // the leading car from the side, driving to the right
  const[A,B]=RLIV.cars[0],X=258,Y=74,path=(f,p)=>{x.fillStyle=f;x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](X+a,Y+b));x.closePath();x.fill();};
  box(252,54,250,234,'#1b5a92');box(252,190,250,98,'#4d5f72');box(252,186,250,6,'#dfe8ee');for(let i=0;i<4;i++)box(262+i*62,238,36,5,'#cfd9e0');
  path(rgb(A),[[8,62],[34,40],[70,34],[92,24],[116,28],[124,48],[150,56],[196,74],[232,92],[232,100],[60,102],[14,92]]);path(rgb(B),[[52,86],[150,74],[200,86],[150,94],[60,98]]);path('#0b1018',[[112,34],[124,30],[142,42],[152,56],[126,52]]);path(rgb(B),[[2,36],[30,36],[32,46],[4,48]]);path('#141a24',[[10,46],[18,46],[24,72],[14,72]]);path(rgb(B),[[214,98],[240,94],[242,104],[212,106]]);
  for(const a of[38,190]){x.fillStyle='#0a0d13';x.beginPath();x.arc(X+a,Y+88,25,0,7);x.fill();x.strokeStyle='#e7c542';x.lineWidth=4;x.beginPath();x.arc(X+a,Y+88,17,0,7);x.stroke();x.fillStyle='#8d98a6';x.beginPath();x.arc(X+a,Y+88,8,0,7);x.fill();}
  const t=this.t=tex2D(W,h,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);return t;}};
