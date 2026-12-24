# Background music

Put the track here as **`ambient.mp3`** (this exact name). The site picks it up on its own; no code change.

- Plays softly under the page and loops. The level is `MUSIC_VOL` in `assets/js/sound.js`; the file itself is mastered at about -21 LUFS.
- Browsers never allow sound before the visitor touches the page, so it fades in on the first click, tap or key press.
- The speaker button in the header turns it off or on; the choice is remembered on that device.
- It pauses when the tab is hidden and while a video with sound is open in the viewer.
- It starts loading right after the page has finished loading (`preload="auto"`), so it plays the moment the visitor makes the first move.

Recommended file: MP3, 96 kbps, stereo, 2–4 minutes that loop cleanly, no silence at the start, about -21 LUFS, under about 2 MB.
If there is no `ambient.mp3`, the button stays hidden and nothing plays.
