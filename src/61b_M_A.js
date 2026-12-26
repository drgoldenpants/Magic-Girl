// from the evening sea up through a shaft in the thundercloud (68c_veil_thunder.js), the evening sky at its upper end always in sight, out over its anvil and the sea of clouds
LINKDEF['M>A']={type:'thunder',cross:3,inn:999,out:70,hold:18,pose:30,near:[60,40],
 camA:x=>[31*glide5(-68,-6,x),0,0],gas:x=>1+2.4*glide5(-66,-10,x),
 sun:[[.4,.3,-.85],[.3,.5,-.7]],lit:[[.36,.27,.38],[1,.84,.74]],sh:[[.075,.062,.145],[.42,.31,.52]],end:[[.36,.30,.50],[1,.88,.74]],seed:12,dim:.42,air:[.16,.14,.26],glow:[.78,.74,1],
 // a stroke and a weak return stroke in the same channel; the mist round it glows up and dies away softly. Two of them, more than a second apart
 flash:x=>{const s=(t,b)=>t<0?0:Math.exp(-t/b),p=a=>s(x-a,1.6)+.4*s(x-a-4,1.6),g=a=>.5*sstep(-1,4,x-a)*sstep(14,4,x-a);return x<-10?[p(-27),13,4,-24,g(-27)]:[.9*p(5),-13,3,56,.7*g(5)];}};
