# Magic Delivery, the Godot build

The whole flight, the title and the ending, drawn by the browser game's own painters from the browser game's own shapes.

Every drawing step of the browser game was written down once (`tools/record.mjs`) and is done again here by Godot's graphics card layer (`stage.gd`), so nothing has to be
built twice by hand and both look the same. The view can be turned as in the browser: for every number it is known how it follows the turn. Nothing of this is a film; every picture is painted on the spot, at any size.

## Play
Open this folder with Godot 4.8 or newer and run `flight.tscn`. The recorded flight itself (`flight/`, several GB) is not in the repository; see below how it is made.

Click: start. Drag: look around (the view glides back). Space: slow motion. Arrows: 5 seconds back or on, with Shift a whole chapter. Home/End. Enter or K: pause. M: sound. F or F11: full screen. F3: speed. Esc: quit.

After `--`: `h=720` lines the world is painted with (shown sharpened at the size of the window), `from=n` first picture, `speed` numbers on the screen, `try=...` tests (`flight_test.gd`).

## Files
- `flight.gd`, `flight.tscn`: the game round the flight: title, run-up, flight, end, controls, loading ahead.
- `stage.gd`: does the recorded steps of one stretch again, for any moment between two pictures and any view.
- `turn.gd`: where the eye goes when the view is turned.
- `warp.gd`: a heavy picture is painted over several refreshes of the screen. At every refresh the last finished one is laid on an elastic net and moved to where the eye is now, so flight and turning stay as smooth as the screen.
- `sound.gd`: song, farm tune, pause tune.
- `main.tscn`, `game.gd`, `data/`, `shaders/`: the first, hand-built version of title, meadow and train. Not used by the flight.

## Make the flight
From a folder with playwright, GAME = the browser game's folder, OUT = an empty folder, for every stretch A:B (see `tools/pieces.mjs` for how they join):

    node tools/record.mjs GAME OUT/A/film    A:B mode=film
    node tools/record.mjs GAME OUT/A/turned  A:B mode=turned
    node tools/record.mjs GAME OUT/A/measure A:B mode=measure
    DATA=flight/flight.bin node tools/pack.mjs OUT/A flight/A
    node tools/eyes.mjs OUT/A flight/A

then `node tools/pieces.mjs flight`. Only ever run one `pack.mjs` at a time: all stretches share `flight.bin`, and two writers spoil it (a spoilt file can hang the graphics chip). `node tools/verify.mjs flight/flight.bin` checks it.
The title is recorded with `air=title`, the cat's run with `air=lead`, the offices also with `room=in` (modes turned and measure, kept as `inside` and `minside`).

## Tests
- `record.mjs ... mode=look look=204 views=.7/0,..` takes pictures of the browser game, `stage_test.gd -- stage=flight/0000 data=flight/flight.bin nine=204 views=..` the same here.
- `flight.tscn -- try=film:200:330 from=200`: how even the flight runs and how far the song is off. `try=look:210:80`: the view turned by the mouse while flying.
- `tools/spin.gd`: a film of the whole flight with the view going round, straight from Godot.
