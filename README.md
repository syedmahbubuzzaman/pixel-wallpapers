# Pixel wallpapers

Ten pixel-art scenes, each with a small story. Everything is drawn by code; there are no source images.

Nothing in them moves. Each scene is painted once as numbered colours, and only the colours change, an old game trick called colour cycling. Open `gallery.html` in a browser to watch all ten.

<table>
<tr>
<td width="50%" valign="top"><img src="wallpapers/wide/01-player-two.png" alt="Player two"><br><b>Player two</b> (Nostalgia, winter 1994)<br>Dan left for college this morning. His bed is stripped, his posters are down, and the second controller is still plugged in, just in case.</td>
<td width="50%" valign="top"><img src="wallpapers/wide/02-last-bus.png" alt="The last bus"><br><b>The last bus</b> (Cyberpunk, lo-fi rain)<br>The last bus left hours ago. The delivery robot was meant to be on it, but the kitten in the box had no umbrella.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="wallpapers/wide/03-runaways.png" alt="Runaways"><br><b>Runaways</b> (Synthwave, summer 1986)<br>She made it halfway down the aisle. Her best friend already had the engine running.</td>
<td width="50%" valign="top"><img src="wallpapers/wide/04-lighthouse.png" alt="The keeper"><br><b>The keeper</b> (High fantasy, storm at sea)<br>The old keeper died in the autumn. The dragon had watched him light the lamp every night for forty years, so it knew what to do.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="wallpapers/wide/05-after-the-war.png" alt="After the war"><br><b>After the war</b> (Solarpunk fairy tale)<br>Every morning she brings fresh flowers and tells the machine that the war is over. This morning, its light came on.</td>
<td width="50%" valign="top"><img src="wallpapers/wide/06-someone-answered.png" alt="Someone answered"><br><b>Someone answered</b> (Retro science fiction, 1970s paperback)<br>Day 412. She switches the beacon on out of habit now. Tonight, for the first time, something blinks back.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="wallpapers/wide/07-first-visitor.png" alt="The first visitor"><br><b>The first visitor</b> (Cosy gothic, Halloween night)<br>In ninety-one years nobody has ever knocked. He has been practising "hello" the whole time.</td>
<td width="50%" valign="top"><img src="wallpapers/wide/08-moving-city.png" alt="The city that moved"><br><b>The city that moved</b> (Deep-sea adventure)<br>Every map says the city sank here, three hundred years ago. Nobody had thought to ask whether it was still travelling.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="wallpapers/wide/09-every-lamp.png" alt="Every lamp"><br><b>Every lamp</b> (Winter storybook, aurora night)<br>He asked her to leave a lamp in the window. He was gone eleven months, so she lit every lamp they had.</td>
<td width="50%" valign="top"><img src="wallpapers/wide/10-last-island.png" alt="Mail for the last island"><br><b>Mail for the last island</b> (Steampunk picture book)<br>There is one address left on his route, and one letter a week. He has never missed a Tuesday.</td>
</tr>
</table>

## Moving wallpaper on a Mac

Needs the Xcode command line tools (`xcode-select --install`). Written and tested on macOS 27.

A small player shows the scenes, moving, behind the desktop icons on every connected screen.
The scene changes at 8:00 and 20:00, in order, then starts again.

- `changer/start.sh` turns it on (also use this after moving the folder or changing a scene)
- `changer/stop.sh` turns it off; the current picture stays as a still
- `changer/changer.log` lists each change

It pauses when windows cover the desktop, when the screen is locked or asleep, and runs slower in Low Power Mode.
Each scene repeats after 24 seconds, so the player records it once (in `~/Library/Caches/local.pixel-wallpapers`,
at most about 75 MB, only the current scene) and replays that.

To add a still picture, put a PNG in `wallpapers/`, and a 2560 x 1440 one with the same name in `wallpapers/wide/`.
To change the times, edit the hours in `slot` in `changer/pixel-wallpapers.swift`, then run `start.sh`.

## Windows and Linux

The player is for Macs only. The stills in `wallpapers/` work anywhere, and the pages in `live/` play in a browser,
so an app that can show a web page as wallpaper should be able to use them (not tested).

## Folders

- `changer/` the player and its on/off scripts
- `wallpapers/` stills for the MacBook Air screen (2560 x 1664), `wallpapers/wide/` for 16:9 monitors
- `wallpapers/first-version/` before the lighting was redone
- `live/` moving versions as web pages, one per scene
- `scenes/`, `engine.js`, `wide.js` the drawing code; `gallery.html` shows all ten; `index.html` is the first waterfall

## Redrawing

Needs Node.js; there is nothing to install.

    node build.mjs
    node render.mjs wallpapers 6 --crop=2560x1664
    node render.mjs wallpapers/wide 6 --crop=2560x1440 --wide=1

## Licence

MIT, for both the code and the pictures. See [LICENSE](LICENSE).
