// Part 1, the drawing: the girl, then the cat, then the things around them, then ground, hills and sky. One unbroken picture, close behind her; the camera steps back while the world grows, and she takes off.
MK.def.draw={v:k=>k<70?62+k*.10:k<140?69+(k-70)*.45:k<255?100.5+(k-140)*.42:148.8+(k-255)*.42+(k-255)**2*.0064,
 near:k=>mix(.65,1,sstep(128,246,k)),
 cloth:k=>[3600+k*.8,1-sstep(176,238,k)]/* the skirt flows loosely, as over the city */,
 back:1,odust:.55,even:{gblade:.0035,gflower:.010}/* the tiles of the meadow: points equally close in small and large ones */,out:[-28,12],glow:[.95,.8,0,.05],horizon:0,pen:{k:[-1,146],turns:4,end:3.4,way:[0,-.67,0,.97],/* one level front for all of her, from the bow to the hem (y 1.45 to .29); her body a little behind it, so that shoes come after the hem; the straw from the binding to the tips; the cat from its nose to its tail */
 ways:[[/^gdress/,{o:[0,-.67,0,.97],t:.014}],[/^gbody/,{o:[0,-.80,0,1.11],t:.018}],[/^(ghead|gface)/,{o:[0,-.67,0,.97]}],[/^[rg]lock/,{o:[0,-.67,0,.97],t:.035}],[/^(rstr|rstraw|gstraw|gbind|gloose)/,{o:[0,0,.5,.39],i:.10,s:.07,t:.045}],[/^rcat|^catg/,{o:[-1,0,0,2.03]}]],parts:[[/^rbow/,0],[/^(ghead|gface)/,.05],[/^(rlock|glock)/,.08],[/^gbody/,.06],[/^gdress/,.10],[/^(rstr|rstraw|gstraw|gbind|gloose)/,.14],[/^rcat|^catg/,1.38]]},
 d0:2.2,d1:900,span:.45,cell:5,fly:.10,sink:1.2,y0:0,lead:.35,skyd:.6,
 line:k=>mix(-.4,2.2,clamp((k-102)/124,0,1)),in:[122,252],
 farOrder:.24,haze:.85,order:[[/^farm/,-.10],[/^(tline|trim|ibrj)/,.04],[/^(gwood|gleaf|itr)/,.16],[/^(tland|igr|pstone|plitter)/,.42],[/^(gblade|gflower|tcrop|tdew|tpet)/,.52]]};
