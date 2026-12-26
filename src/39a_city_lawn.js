// ---------- where grass lies in the gardens by the sea front: a small map, 1 on lawns. Lamps mirror themselves only on wet stone, not on grass (39b_city_street.js) ----------
CITY.lawnMap=(()=>{let T=null;const X0=-36,Z0=-1104,S=.5,W_=344,H_=2616;return{box:[X0,Z0,1/(W_*S),1/(H_*S)],
 get(street){if(T)return T;const b=new Uint8Array(W_*H_),put=(x0,x1,z0,z1)=>{for(let j=max(0,Math.ceil((z0-Z0)/S));j<min(H_,(z1-Z0)/S);j++)for(let i=max(0,Math.ceil((x0-X0)/S));i<min(W_,(x1-X0)/S);i++)b[j*W_+i]=255;};
  for(const[a,c,d,e,k]of street.ground)if(k===1)put(a,c,d,e);for(const[a,c,d,e]of street.lawns)put(a,c,d,e);
  T=tex2D(W_,H_,gl.R8,{});gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W_,H_,gl.RED,gl.UNSIGNED_BYTE,b);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);return T;}};})();
