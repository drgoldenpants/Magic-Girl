// ---------- depth first: many things lie behind each other and each point would be worked out in full several times ----------
// thin() draws the same things with a small shader that knows only their outline: only the distance is kept, set back by a hair. Then full() draws them as always, and the long shader runs only
// where something is seen. Among what lies as close together as that hair the order of drawing decides as before, and the coverage of the outlines is the same: so is the picture.
// Things must be opaque (or cut out, also with SAMPLE_ALPHA_TO_COVERAGE), depth test LESS or LEQUAL, no blending.
const DEPTHFIRST=(thin,full)=>{gl.colorMask(false,false,false,false);const on=gl.isEnabled(gl.POLYGON_OFFSET_FILL);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(.05,4);thin();if(!on)gl.disable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(0,0);gl.colorMask(true,true,true,true);full();};
