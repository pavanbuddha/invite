# invite
Pavan-Pinky Wedding invitation

Serve the repository root with a static server (for example, `python3 -m http.server 8080`).

- `/` is the original scroll-through invitation. Music starts automatically where the
  browser allows it; otherwise a centered **Start** button appears.
- `/v2/` is the timed portrait invitation. Select **Start** to begin. Tap left
  or right to change scenes, the center to pause or resume, and **Replay** at
  the end to start over.

The original invitation shuffles the tracks in `soundtrack.js`. To add a track,
put it in `audio/` and list it there. V2 plays the audio-only file `v2/bg.mp4`
instead. Keep `img/`, `audio/`, and `soundtrack.js` in the repository root when deploying.
