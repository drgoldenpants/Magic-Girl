// ---------- the girl in the one flight: she looks as in the short film, but one person from the first picture to the last. Leather, straw, hair, skin and bow have one steady colour; only the light they stand in changes ----------
// Every value is the tint the short film gives her on average over all its pictures (geometric mean of RLOOK, which tints her anew for every shot); straw, hair and cloth keep the short film's own colours and shaders
const GIRL={soft:1,   // soft: how much the bristles are blurred in the finished picture (1: as in the short film)
 pack:[1.01,.92,1.04],straw:[1.83,1.45,1.48],hair:[.48,.36,.37],skin:[.97,.92,.97],bow:[.71,.22,.55],hairSun:.22};   // her face and her locks: 27k_girl_face.js, 27l_girl_hair.js
const girlLook=k=>({...k,pack:GIRL.pack,hair:GIRL.hair,skin:GIRL.skin,bow:GIRL.bow,straw:GIRL.straw,hairSun:GIRL.hairSun,col:{}});
