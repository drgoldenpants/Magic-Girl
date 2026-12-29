// Use the 3D flight’s material tints for every scene, including reflected views.
// The cloth dye is in 26d and the hair pigment is shared by 27k and 27l.
const GIRL={
 soft:.48,pack:[1.01,.92,1.04],straw:[1.83,1.45,1.48],
 hair:[.48,.36,.37],skin:[.97,.92,.97],bow:[.71,.22,.55],hairSun:.22
};
const girlLook=k=>({...k,pack:GIRL.pack,hair:GIRL.hair,skin:GIRL.skin,bow:GIRL.bow,straw:GIRL.straw,hairSun:GIRL.hairSun,col:{}});
