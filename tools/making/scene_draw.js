// Part 1, the drawing: the girl, then the cat, then the things around them, then ground, hills and sky. One unbroken picture, close behind her; the camera steps back while the world grows, and she takes off.
MK.def.draw={v:k=>k<70?62+k*.10:k<140?69+(k-70)*.45:k<255?100.5+(k-140)*.42:148.8+(k-255)*.42+(k-255)**2*.0064,
 near:k=>mix(.65,1,sstep(128,246,k)),
 back:1,pen:{k:[-24,150],turns:9,end:3.4,parts:[[/^gdress/,0],[/^gbody/,.12],[/^ghead/,.22],[/^rlock/,.30],[/^rbow/,.42],[/^(rstr|rstraw)/,.50],[/^rcat|^catg/,1.45]]},
 d0:2.2,d1:900,span:.45,cell:5,fly:.10,sink:1.2,y0:0,lead:.35,skyd:.6,
 line:k=>mix(-.4,2.2,clamp((k-118)/110,0,1)),in:[134,262],
 order:[[/^farm/,-.10],[/^(tline|trim|ibrj)/,.05],[/^(gwood|gleaf|itr)/,.16],[/^(tland|igr|pstone|plitter)/,.42],[/^(gblade|gflower|tcrop|tdew|tpet)/,.52]]};
