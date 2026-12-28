// One set of pigment colours for the whole flight. The lighting changes with the
// weather. The sea-green dye is in 26d, the copper hair in 27k and 27l.
const GIRL={
 soft:.87,pack:[1.11,.90,.75],straw:[1.62,1.35,1.12],
 hair:[1,1,1],skin:[1,.98,.96],bow:[1,.88,.70],hairSun:.22
};
const girlLook=k=>({...k,pack:GIRL.pack,hair:GIRL.hair,skin:GIRL.skin,bow:GIRL.bow,straw:GIRL.straw,hairSun:GIRL.hairSun,col:{}});
