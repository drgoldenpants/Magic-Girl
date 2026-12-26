// ---------- links of the new story that still stand in: plain banks of mist in the light of the two worlds. Each is to be replaced by a file of its own, 61b_<from>_<to>.js ----------
{const mist=(seed,litA,litB,shA,shB,air,o={})=>({type:'cloud',inn:60,fade:20,out:70,hold:12,pose:26,near:[56,34],sun:[[-.4,.5,-.7],[.4,.5,-.8]],lit:[litA,litB],sh:[shA,shB],seed,dim:1,air,rag:22,open:x=>glide5(2,24,x),wisp:3,shred:x=>.95*glide5(-36,-22,x)*glide5(46,26,x),lift:x=>glide5(2,18,x),clear:[-4,110],...o});
Object.assign(LINKDEF,{
 'T1>I':mist(16,[1,.80,.54],[.90,.92,.94],[.90,.64,.60],STEAM,[1,.84,.72],{inn:26,fade:12}),
 'I>L':mist(8,[.90,.92,.94],[.30,.45,.62],STEAM,[.06,.12,.26],[.40,.56,.72]),
 'L>C1':mist(21,[.30,.55,.62],[1,.95,.86],[.05,.14,.24],[.70,.76,.80],[.60,.74,.70]),
 'C1>K':mist(22,WHITE,WHITE,[.66,.74,.82],[.66,.76,.88],[.72,.82,.92]),
 'K>C2':mist(23,WHITE,WHITE,[.66,.76,.88],[.66,.74,.82],[.72,.82,.92]),
 'C2>D':LINKDEF['C>D'],
 'D>J':mist(24,[.80,.86,.92],[.62,.60,.78],[.40,.50,.62],[.30,.28,.48],[.50,.56,.72]),
 'J>M':mist(25,[.62,.60,.78],[.80,.66,.74],[.30,.28,.48],[.32,.28,.46],[.46,.44,.64]),
 'M>A':LINKDEF['M>N'],
 'A>N':mist(26,[1,.93,.90],PINK,[.64,.58,.74],LILAC,[.62,.60,.86],{open:null,lift:null,clear:null}),
 'N>H':mist(27,PINK,PINK,LILAC,LILAC,[.62,.60,.86],{open:null,lift:null,clear:null}),
 'H>G':{...LINKDEF['F>G'],lit:[PINK,PINK],sh:[LILAC,LILAC],end:[[1,.90,.92],[1,.90,.86]],dim:.9,air:[.60,.58,.86],sunFar:null,camA:x=>[30*glide5(-54,4,x),0,0]},
 'G>S':mist(28,PINK,[1,.92,.84],LILAC,[.66,.62,.84],[.66,.60,.84],{open:null,lift:null,clear:null}),
 // the last way out: up from the track into the night
 'F>':{camA:x=>[34*glide5(-60,-4,x),0,0],gas:x=>1+.6*glide5(-60,-10,x)}});}
