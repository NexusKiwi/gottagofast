# Gotta Go Fast: engine test cell

A browser jet engine simulator. You design an engine, bolt it to the stand in a gritty concrete 3D test cell and run it, then design an aircraft around it. Everything is unlocked: there are no accounts, paywalls or tracking.

## Play

**Play it now: https://nexuskiwi.github.io/gottagofast/**

To run it yourself, download `index.html` and `three.module.min.js` together and serve the folder (for example `python3 -m http.server`). Opened straight from disk, the page falls back to the flat 2D test cell, because browsers block module scripts on file://. Saved engines, stars and records stay in the browser you play in, and build codes move designs between browsers.

## Features

### Test cell
- A detailed 3D engine hung from an overhead thrust frame, built from your design: airfoil blade rows, the combustor liner and fuel nozzles, nacelle, cascades, gearbox, pipes and harnesses. Drag to orbit, scroll to zoom, double-click to reset, or use the side, front ¾ and rear ¾ cameras.
- Four views: normal, shell-less, half cutaway and thermal (metal temperature from inlet to nozzle).
- Moving parts: the fan, compressor and turbine blades spin, airliner reversers slide back to open the cascades, fighter reversers swing clamshell buckets, afterburner nozzle petals open and close, and vectoring nozzles swivel.
- An exhaust plume with shock diamonds spaced from the real jet Mach number, heat haze, smoke, vapour and sparks, and an afterburner glow that lights up the room.
- The bay has floodlights, hazard stripes and an intake danger zone. The afterburner glow lights up the room, and the cell shakes when something goes wrong.
- A console with analogue dials (N1, N2, turbine temperature, fuel flow, thrust, vibration), warning lights, a green-screen readout, a thrust trace and a throttle lever.

### Engines and parts
- **Types:** turbojet, turbofan, turboprop, helicopter turboshaft, ramjet and scramjet.
- **Design settings:** fan or inlet size, pressure ratio, turbine temperature, bypass ratio and propeller size.
- **Cooling air** lets the turbine run hotter than the material limit, at a cost in efficiency.
- **Customer bleed air** costs thrust.
- **Spools:** single or twin. Twin spool gives more surge margin.
- **Variable inlet guide vanes** improve stall margin.
- **Thrust reverser.**
- **Inlet:** fixed pitot, or a variable ramp for supersonic flight.
- **Nozzle:** convergent or convergent–divergent.
- **Afterburner.**
- **Materials:** steel, nickel superalloy, single-crystal or ceramic matrix.
- Every design has a weight, a build cost and a surge margin.

### Design office
A step-by-step build across 13 sheets. Each sheet has a live cutaway with that part highlighted, a diagram of its own, and a data plate:
- **Identity:** name, notes, presets, the hangar and build codes.
- **Layout:** engine type, inlet size and inlet type.
- **Compressor:** stages, pressure ratio, efficiency, bleed and guide vanes.
- **Fan or prop:** bypass ratio, plus fan pressure ratio (set it yourself or let it auto-match).
- **Combustor:** turbine temperature, pressure loss and cooling.
- **Turbine:** material, stages and efficiency.
- **Nozzle:** shape, throat area and reverser.
- **Afterburner:** fuel rate and nozzle opening, with a check for choking and liner burn-through.
- **Rotor:** single, twin or triple spool, disc material (sets the speed limit) and rotor mass.
- **FADEC:** fitted or not, idle speed, and a throttle map you drag into shape. It also guards surge margin, limits compressor exit temperature and trims afterburner fuel before the liner burns. Every preset runs at full power and full afterburner without damage.
- **Conditions.**
- **Airframe:**
  - Wing: area, sweep (from 45° forward to 70° back), aspect ratio, taper (down to a pure delta) and position along the body.
  - Tail: conventional tail, canards, canards plus tail, or tailless delta, with tail area and sweep.
  - Fins: single or twin, with fin area and cant angle.
  - Aircraft types: fighter or trainer, airliner, widebody, cargo freighter, private jet, prop plane and crop duster, each with its own starting frame.
  - Fuselage, fuel, payload, structure (forward sweep needs carbon composite), low, mid or high wing, and a T-tail option.
  - One to four engines, in the fuselage, in under-wing pods, in rear fuselage pods, or as a nose propeller.
  - Mission figures for each type: seats, range with a full cabin and fuel per seat; cargo tonne-km; hectares per hopper load for a crop duster.
  - Checks for engine fit plus pitch, yaw and wing-twist stability, then mass, drag polar and performance figures.
  - Frame presets in F-22, F-35, Mirage and Su-47 style, plus narrowbody, widebody, freighter, private jet, commuter prop and crop duster frames.
  - An animated flight test: take-off roll, climb to 11 km, top speed and range. An unstable design departs instead.
- **Review:** a list of design problems.

### Engine systems
- **APU and bleed start:** big engines need start air. Start the APU (or plug in the ground cart), wait for bleed air, then crank. Hung starts happen if the air is weak.
- **Oil system:** pressure, temperature and quantity. A leak starves the bearings until they seize.
- **Fire:** pull the fire handle, then fire bottle 1 and, if needed, bottle 2.
- **Icing:** anti-ice costs a little thrust but stops ice building up in visible moisture. Ice sheds with a bang.
- **Bird strikes** and **random failures**.
- **Thrust ratings:** TOGA, max continuous, climb and cruise, plus a flex (derate) take-off.
- **Bleed valves** open at low spool speed for surge margin.
- **Thrust vectoring:** pitch-only or 3D nozzles on convergent–divergent designs.
- **Noise and emissions:** noise at 100 m (chevron nozzles take about 3 dB off the jet noise), NOx and CO₂.

### Wear, maintenance and test logs
- **Engine logbook:** every engine keeps its own run time, start cycles, hot starts, surges and bird strikes, saved on your device.
- **Wear:** the hot section wears fastest near the temperature limit, the compressor fouls and erodes, and birds, ice and surges nick the fan. Wear costs thrust and surge margin and eats into the temperature margin, so FADEC holds the engine back sooner. Run a hot section past its life and blades start to fail.
- **Maintenance:** with the engine shut down, wash the compressor, blend the fan blades, overhaul the hot section or do a full overhaul.
- **Borescope:** slide a probe camera into the shut-down engine and step from the fan through the compressor, combustor and turbines while the rotor is turned by hand. Worn blades look dull, burnt or oxidised, and each station gets a verdict.
- **Test data logger:** spool speed, turbine temperature, thrust, fuel flow and vibration, recorded ten times a second for the last 15 minutes, with events and limits marked. Export it as a CSV for any spreadsheet.

### Helicopter turboshaft
The turboshaft drives a water-brake dyno. The governor holds the rotor at 100% while you raise the collective. Turn the governor off and you have to stop the rotor overspeeding yourself.

### Goals and records
- 16 goals with ranks, from first light to hypersonic.
- Records kept on this device: most thrust, best thrust/weight, lowest fuel burn, quickest spool-up, most shaft power and fastest flight test.

### Flight envelope
- An ISA atmosphere from 0 to 30 km and Mach 0 to 8, plus hot and Arctic days.
- Inlet shock losses and ram drag. Compressor exit temperature limits the engine at high Mach.
- Windmill airstarts, and flameouts when the air gets too thin to burn.
- A thrust map across altitude and Mach. Click anywhere on it to test at that condition.

### Contracts
Thirteen contracts, from a flight school trainer and a topdressing plane to an interceptor, a ramjet missile and a hypersonic demonstrator. Each one has requirements on thrust, fuel burn, weight, cost, spool-up time, shaft power, bleed air or a reverser. Run certification and the cell flies the test for you, then grades it from 1 to 3 stars.

### Sound
The engine sound is synthesised from the noise sources real engines make. Each source has its own mix bus, and the jet roar is notched and compressed so the tones cut through it. The sound also changes with the camera: the buzz-saw and fan tones are loudest from the front, the roar from behind.
- jet mixing roar, pitched by jet speed and nozzle size
- fan and compressor blade-passing tones
- buzz-saw tones when big fan tips go supersonic
- combustion rumble
- afterburner roar with crackle
- the air starter whine and ignitor ticks
- the light-off "whoomp" and the surge bang
- the turboprop's blade-pass drone
- the APU, fuel pumps, reverser hydraulics, the fire bell, bird strikes and bearing grind

Everything plays through a concrete-room reverb.

The engine is synthesised on the audio thread from the physics of each source: the buzz-saw is built from uneven blade shocks, blade tones are smeared into the "haystacks" real engines make, and the roar follows measured jet noise spectra, with a drifting ground reflection. Three real recordings (public domain and CC-BY) add texture under the roar, afterburner and APU. Sources and licences are in [sounds/CREDITS.md](sounds/CREDITS.md).

### Also
- Failures: compressor surge, hot starts, flameout, and turbine or compressor over-temperature damage that ends in a destroyed engine.
- An automatic dyno test, unlimited saved engines and shareable build codes.

## Controls

| Key | Action |
|---|---|
| `S` | Auto start (starter, then fuel at about 20% spool) / light up |
| `X` | Shutdown |
| `↑` / `↓` | Throttle ±5% (hold Shift for ±1%) |
| `Home` / `End` | Idle / full power |
| `End` | Full power |
| `PgUp` | Afterburner (or push the throttle past the 100% gate) |
| `R` | Reverser |
| `E` / `Q` | Mach up / down |
| `W` / `A` | Altitude up / down |
| `[` / `]` | Prop pitch or collective |
| `T` | Thermal view |

## Building from source

The page is built from the parts in `src/`. Edit those, then run `sh build.sh`. Recordings in `sounds/` are listed in `sounds/manifest.json`, with their sources in `sounds/CREDITS.md`.

The physics is a simplified gas-path model. It aims for believable numbers and is meant for fun, not engineering.
