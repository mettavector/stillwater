# Stillwater

*Focus deeply. Return gently.*

A quiet Pomodoro timer that pairs gentle, randomly spaced chimes with an intention you write yourself. The Mac app shows your intention over other windows without taking keyboard focus.

![Stillwater with a 25-minute focus timer and random pings set to 2–3 minutes](preview.png)

## Get started

[Open Stillwater](https://mettavector.github.io/stillwater/) in your browser. Install it from the browser menu or use Add to Home Screen on your phone. The app caches its files for offline use after a successful online visit. Your preferences stay in this browser. Keep the app open during sessions. Reloading clears the running timer.

### Browser settings

In **Settings → While you focus**, choose the features your browser supports.

- **Open floating timer** opens a small always-on-top window with a countdown, controls and your intention at each ping. Open it yourself once per session or whenever you want it. The main timer keeps running when you close it.
- **System reminders** optionally show your task or intention outside the browser when the tab is hidden and the floating window is closed. These can be visible on shared screens. The first time you start a timer, supported browsers ask for permission. Dismissing the prompt keeps reminders in the app until you enable them in Settings. There is no push server. Browsers may delay or suspend background timers, especially on phones.
- **Keep screen awake** requests a screen wake lock while a session runs in the foreground, including breaks. It defaults on for touch devices. Power saving may override it. Pausing or finishing releases the lock.

The Mac app bundles the same interface. Its native panel works independently of browser permissions. For a quick local preview you can open `index.html` directly. Use HTTPS for the full web experience.

## Using the timer

Set your task below the time and type a brief intention at the bottom. The waveform button previews the reminder. Click the ping range or the Pomodoro count to edit settings.

- Start with 25-minute focus periods and 5-minute breaks. Four rounds finish after 115 minutes. The last round has no trailing break. A thank-you message replaces the clock until you start again or reset. With visual effects enabled, seven leaves mark the finish.
- Ping bounds are 1 to 5 minutes in half-minute steps. Each interval is sampled independently within the bounds. Equal values give a fixed interval. The timer skips pings in the final 2.5 seconds to protect the transition sound.
- The random pings switch leaves end-of-period cues enabled. The slider next to Settings adjusts the volume. Click the speaker to mute or restore your previous level. Visual reminders appear briefly over other windows and can be visible during screen sharing.
- The sky follows your local clock. The sun crosses from 6 a.m. to 6 p.m., then the moon crosses overnight. The scene updates each minute, even with motion off. No location access is needed.
- Open **Settings → Background Noise** to preview **Running water** or adjust its volume. **Show visual effects** controls swaying pines, flying birds and lake ripples together. Running water starts enabled unless you previously saved a preference. It follows the main volume. It continues across breaks and fades out on pause or completion. Six locally synthesized variations play automatically in shuffled order with four-second crossfades. Each new stretch uses fresh water sounds. Listen previews one round when shuffle is on. Click or tap the scenery to scatter 6–8 leaves in all directions around that point. Each extra click in the busiest 10 seconds adds one leaf, up to 18. After 5 seconds without a background click the next spray starts fresh. Leaves pick up gold near the sun and silvery blues near the moon. The highlight follows the light as each leaf turns. Animation respects Reduce Motion.
- Drag the glass strip beside the window buttons to move the Mac window. It turns smoky black when the moon rises. Minimize to work in other apps. While running, the close button minimizes. Pause before putting the Mac to sleep if you want to preserve focus time. Missed pings do not replay.
- Task, intention and settings stay in local preferences. Quit ends the active session. No account is required.

## Build on macOS

Install Apple’s Command Line Tools and Node.js 20 or later, then run

```sh
git clone https://github.com/mettavector/stillwater.git
cd stillwater
node --test *.test.cjs
./build.sh
open build/Stillwater.app
```

The script generates the icon and chimes, builds and locally signs the app and runs a hidden-window reminder check without playing audio. The build is for the local architecture. The HTML version can also run directly in a browser, with in-page reminders subject to browser background throttling.


## Publishing

GitHub Pages serves the repository root on `main`. Keep the app links relative for project hosting. Update the cache version and asset list in `sw.js` when the app shell changes. Reload after your session to use a newly cached version. Open timers are never force-reloaded.
