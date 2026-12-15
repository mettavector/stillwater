# Stillwater

*Focus deeply. Return gently.*

A quiet Pomodoro timer that pairs gentle, randomly spaced chimes with an intention you write yourself. The Mac app shows your intention over other windows without taking keyboard focus.

![Stillwater with a 25-minute focus timer and random pings set to 2–3 minutes](preview.png)

## Get started

Open `index.html` in a browser for a quick try. For background reminders, build the Mac app using the instructions below.

## Using the timer

Set your task below the time and type a brief intention at the bottom. The waveform button previews the reminder. Click the ping range or the Pomodoro count to edit settings.

- Start with 25-minute focus periods and 5-minute breaks. Four rounds finish after 115 minutes. The last round has no trailing break. A thank-you message replaces the clock until you start again or reset. With visual effects enabled, seven leaves mark the finish.
- Ping bounds are 1 to 5 minutes in half-minute steps. Each interval is sampled independently within the bounds. Equal values give a fixed interval. The timer skips pings in the final 2.5 seconds to protect the transition sound.
- The random pings switch leaves end-of-period cues enabled. The slider next to Settings adjusts the volume. Click the speaker to mute or restore your previous level. Visual reminders appear briefly over other windows and can be visible during screen sharing.
- The sky follows your local clock. The sun crosses from 6 a.m. to 6 p.m., then the moon crosses overnight. The scene updates each minute, even with motion off. No location access is needed.
- Open **Settings → Background Noise** to preview **Running water** or adjust its volume. **Show visual effects** controls swaying pines, flying birds and lake ripples together. Sound is opt-in and follows the main volume. It continues across breaks and fades out on pause or completion. The original 36-second brook is synthesized locally. Enable **Shuffle water** for six variations in random order with four-second crossfades. Each new stretch uses fresh water sounds. Listen previews one round when shuffle is on. Click the scenery to release 6–8 leaves. Each extra click in the busiest 10 seconds adds one leaf, up to 18. After 5 seconds without a background click the next spray starts fresh. Leaves pick up gold near the sun and silvery blues near the moon. The highlight follows the light as each leaf turns. Animation respects Reduce Motion.
- Drag the glass strip beside the window buttons to move the Mac window. It turns smoky black when the moon rises. Minimize to work in other apps. While running, the close button minimizes. Pause before putting the Mac to sleep if you want to preserve focus time. Missed pings do not replay.
- Task, intention and settings stay in local preferences. Quit ends the active session. The app needs no account or network.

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
