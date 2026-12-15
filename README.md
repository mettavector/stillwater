# Stillwater

A quiet Pomodoro timer that pairs gentle, randomly spaced chimes with an intention you write yourself. The Mac app shows your intention over other windows without taking keyboard focus.

![Stillwater with a 25-minute focus timer and random pings set to 2–3 minutes](preview.png)

## Get started

Open `index.html` in a browser for a quick try. For background reminders, build the Mac app using the instructions below.

## Using the timer

Set your task below the time and type a brief intention at the bottom. The waveform button previews the reminder. Click the ping range or the Pomodoro count to edit settings.

- Start with 25-minute focus periods and 5-minute breaks. Four rounds finish after 115 minutes. The last round has no trailing break.
- Ping bounds are 1 to 5 minutes in half-minute steps. Each interval is sampled independently within the bounds. Equal values give a fixed interval. The timer skips pings in the final 2.5 seconds to protect the transition sound.
- The random pings switch leaves end-of-period cues enabled. The slider next to Settings adjusts the volume. Click the speaker to mute or restore your previous level. Visual reminders appear briefly over other windows and can be visible during screen sharing.
- Minimize to work in other apps. While running, the close button minimizes. Pause before putting the Mac to sleep if you want to preserve focus time. Missed pings do not replay.
- Task, intention and settings stay in local preferences. Quit ends the active session. The app needs no account or network.

## Build on macOS

Install Apple’s Command Line Tools and Node.js 20 or later, then run

```sh
git clone https://github.com/mettavector/stillwater.git
cd stillwater
node --test timer.test.cjs
./build.sh
open build/Stillwater.app
```

The script generates the icon and chimes, builds and locally signs the app and runs a hidden-window reminder check without playing audio. The build is for the local architecture. The HTML version can also run directly in a browser, with in-page reminders subject to browser background throttling.
