[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/ruirui120/best-flight-game-20261220/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/ruirui120/best-flight-game-20261220/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

# Lantern Drift

Fly Sunbird No. 4 through a valley of floating lanterns. Race the fading daylight, light the festival pads, then bring your fabric-wing racer home between two pagodas.

![Sunbird banking through the rice valley](screenshots/1-cover.jpg)

## How to play

Serve the static game locally from the repository root.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory game
```

Open [the flight line](http://127.0.0.1:8080/) in desktop Chrome. Choose a course with the arrows or keys 1–3. Click **Take Flight** or press Enter. You start in the air.

1. **Thread the gold rings.** Bring the white flight-path marker inside the glowing hoop. Release the controls to level out. Fast, accurate passes score more. A miss breaks your chain and a bullseye restores two units of fuel.
2. **Light the jade pads.** The drop sight shows where a parcel would land. Centre the diamond and release when **Drop Now** appears. Aim early, especially at speed. You have one parcel per pad.
3. **Land on runway 04.** After the last ring, align on 040°, ease power to 30% and release the stick. Glide assist guides the descent when lined up. Keep your wings level and touch down between the lights at 59–118 km/h with a sink rate under 5.7 m/s.

A clean landing banks your score. Time, remaining fuel and touchdown quality earn bonuses. Full power uses fuel quickly. A stall calls for more power and a lowered nose.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Select course | Left / Right or 1–3 | Click course arrows |
| Start | Enter | Click Take Flight |
| Climb / dive | W / S or Up / Down | Hold left button above / below centre |
| Bank | A / D or Left / Right | Hold left button left / right of centre |
| Rudder | Q / E | |
| Increase / reduce power | Shift / Ctrl or = / − | Wheel up / down |
| Drop a light | Space | Right click |
| Pause / resume | P or Esc | Click pause / Resume |
| Flight guide | H | Click Guide in the menu |
| Toggle sound | M | Click Sound in the menu |
| Retry | R | Click Restart or Retry |

## Features

| Course | Rings | Pads | Par |
| --- | ---: | ---: | ---: |
| Dusk Terraces | 8 | 2 | 86 s |
| Lantern Gorge | 10 | 3 | 91 s |
| Midnight Revel | 12 | 4 | 94 s |

- Perspective-projected rice terraces, river bridges, village rooftops, paper lanterns and fireworks, drawn in Canvas 2D.
- Banked turns, rudder trim, thermal lift, stalls, fuel management, parcel ballistics and graded landings.
- Moving map, compass, artificial horizon, airspeed and altitude gauges. Best scores are saved locally for each course.
- Synthesised propeller, wind, chimes and warnings. All art and audio are generated in the browser.

## Gallery and packaging

The four [gallery views](shots.json) use a fixed camera and seed. Append `?shot=cover&seed=42`, `?shot=title&seed=42`, `?shot=ring&seed=42` or `?shot=landing&seed=42` to the local game address. Use `?seed=17` on its own to fly with a different arrangement of scenery.

Node 22.18 or later can package the game without installing any dependencies.

```sh
mkdir -p /tmp/flight-out
MAKEFUN_OUTPUT_DIR=/tmp/flight-out node main.ts
```

[make.fun flight game bounty](https://make.fun/bounty/best-flight-game-20261220-1200) · [MIT license](LICENSE)
