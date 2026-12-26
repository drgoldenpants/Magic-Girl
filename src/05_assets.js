// ---------- baked assets: files in assets/ are embedded by tools/build.mjs and decoded once before boot ----------
// images -> ASSET[name] = ImageBitmap, *.gz -> ASSET[name without .gz] = ArrayBuffer (gunzipped), rest -> ArrayBuffer
const ASSET={};
// tools/build.mjs writes a file as "<bytes>:<text>" with 91 printable characters, 13 bits in two of them (8 % shorter than base64, which is read as well)
function unpackText(s){const k=s.indexOf(':');if(k<0)return Uint8Array.from(atob(s),c=>c.charCodeAt(0));const n=+s.slice(0,k),b=new Uint8Array(n),D=c=>c-33-(c>34)-(c>60)-(c>92);let v=0,m=0,o=0;
 for(let i=k+1;o<n;i+=2){v|=(D(s.charCodeAt(i))+91*D(s.charCodeAt(i+1)))<<m;m+=13;while(m>7&&o<n){b[o++]=v;v>>=8;m-=8;}}return b;}
async function loadAssets(progress){const all=typeof ASSETS==='undefined'?{}:ASSETS,names=Object.keys(all);let i=0;for(const n of names){const b=unpackText(all[n]);all[n]=null;
  if(/\.(webp|png|jpe?g)$/.test(n))ASSET[n]=await createImageBitmap(new Blob([b]),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  else if(/\.gz$/.test(n))ASSET[n.slice(0,-3)]=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else ASSET[n]=b.buffer;if(progress)progress(++i/names.length);}}
// texture from an embedded image; row 0 of the image is v=0 (no flip). opt:{mips,repeat,srgb,aniso}
function assetTex(name,opt={}){const im=ASSET[name];if(!im)throw new Error('missing asset '+name);const t=tex2D(im.width,im.height,opt.srgb?gl.SRGB8_ALPHA8:gl.RGBA8,{mips:opt.mips!==false,repeat:opt.repeat});
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,im);
 if(opt.mips!==false)gl.generateMipmap(gl.TEXTURE_2D);if(opt.aniso){const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,opt.aniso);}return t;}
// BM1 mesh container (written by tools/bm.py): magic, header length, JSON header {n,m,attrs:[[name,comps,type,scale[],offset[]]...]}, planar attribute data, indices
function parseMesh(name){const buf=ASSET[name];if(!buf)throw new Error('missing asset '+name);const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x00314d42)throw new Error('not a BM1 mesh: '+name);const hl=dv.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl)));let o=8+hl;o+=(4-o%4)%4;
 const T={i16:Int16Array,u16:Uint16Array,i8:Int8Array,u8:Uint8Array,f32:Float32Array,u32:Uint32Array},attr={};for(const[nm,c,ty,sc,of]of h.attrs){const C=T[ty],a=new C(buf,o,h.n*c),f=new Float32Array(h.n*c);for(let k=0;k<c;k++){const s=sc[k],q=of[k];for(let i=0,b=k*h.n;i<h.n;i++)f[i*c+k]=a[b+i]*s+q;}attr[nm]=f;o+=h.n*c*C.BYTES_PER_ELEMENT;o+=(4-o%4)%4;}
 const ib=h.n>65535?new Uint32Array(buf,o,h.m):new Uint16Array(buf,o,h.m);return{n:h.n,attr,idx:new Uint32Array(ib),head:h};}
// interleaves the listed attributes ('name' or ['name',comps] for a zero-filled one) into a Mesh; attribute locations follow the list
function assetMesh(name,list){const m=parseMesh(name),L=list.map(a=>Array.isArray(a)?[m.attr[a[0]],a[1]]:[m.attr[a],m.attr[a].length/m.n]),st=L.reduce((s,a)=>s+a[1],0),v=new Float32Array(m.n*st);let o=0;for(const[a,c]of L){if(a)for(let i=0;i<m.n;i++)for(let k=0;k<c;k++)v[i*st+o+k]=a[i*c+k];o+=c;}return new Mesh(v,L.map(a=>a[1]),m.idx);}
