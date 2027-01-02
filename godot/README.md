# Magic Delivery, the Godot build

Title, meadow and train (the first 14 seconds of the flight), drawn from the browser game's own shapes and painters. The rest of the flight is not moved over yet.

## Play
Open this folder with Godot 4.8 or newer (`project.godot`), wait for the first import, press F5.

Click: start. Drag: look around (the view glides back). Space: slow motion. F11: full screen. F3: speed. Home: title. Esc: quit.

## Smoothness
- Steps are kept at 60 pictures a second. When the graphics chip can not keep up, the world is painted smaller and sharpened back up (MetalFX on a Mac, FSR elsewhere), see `keep_up()` in `game.gd`.
- Grass, flowers and field read the wind from one map (`shaders/wind.gdshader`), the light under the trees from another (`dapple.gdshader`).
- Grass and flowers further away have fewer and wider blades.
- Everything is drawn once behind a dark screen at the start, so nothing stutters when it first comes into view.

## Tests
`godot --path . -- try=1` plays the game with real clicks and keys and says what is right or wrong. `try=flight`: only the whole flight and its speed.
`-- bench=1:425 n=500` speed without limit. `-- shots=1,200,400 out=/folder` pictures (`200@.8@-.1` turned). `msaa=4`, `s3d=.7`, `hide=gblade` to compare.

## Rebuild from the browser game
`data/` and most of `shaders/` are made, not written by hand. From a folder with playwright, with GAME = the browser game's folder and CAP, CONV = empty folders:

    node tools/capture.mjs GAME CAP 5:425:20 430
    node tools/sky.mjs GAME CAP 200 A
    node tools/rider.mjs GAME CAP 1:430:3
    node tools/moving.mjs GAME CAP 1:430:3
    node tools/convert.mjs CAP CONV

then copy CONV's shaders (all but `isky*`) to `shaders/`, and `scene.json` and `part*.bin` to `data/`.
