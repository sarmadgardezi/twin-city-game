# Rickshaw Diaries: Islamabad Edition

*Apni Sadkein. Apni Rickshaw. Apni Game.*

Drive a Peshawari rickshaw through Islamabad and Rawalpindi, in the browser. Islamabad is wide roads, SUVs and suits; take Murree Road south and you are in Rawalpindi's narrow bazaars with tongas, bullock carts, Qingqis and W-11 buses carrying people on the roof.

Hit someone and a crowd gathers, traffic stops and an 1122 ambulance drives in to collect them. In Career mode it costs Rs 500, and leaving the scene costs another Rs 500.

![Main menu](docs/menu.jpg)

| | |
|---|---|
| ![F-10 Markaz](docs/f10-markaz.jpg) | ![Faisal Avenue](docs/faisal-avenue.jpg) |
| ![Margalla Road](docs/margalla-road.jpg) | ![Pedestrian reacting](docs/near-miss.jpg) |

## Run it

Double-click `index.html`. There is nothing to install and it works offline. Use a current desktop Chrome, Edge, Firefox or Safari.

To use a local server instead: `npm run dev`, then open http://localhost:5173 (needs Node 20.11 or newer).

## Modes

- **Start Driving**: a 3.8 km city tour, about 4 minutes on a clear road
- **Career**: pick up passengers, follow the route, earn rupees; tips for speed, deductions for bumps
- **Rawalpindi Bazaar**: straight into the jam on Murree Road and Raja Bazaar
- **Free Drive**: no goals

## Controls

| Key | Action | Key | Action |
|---|---|---|---|
| W / Up | Accelerate | H | Horn |
| S / Down | Brake, reverse | L | Headlights |
| A D / Left Right | Steer | C | Change camera |
| Space | Handbrake | E | Pick up passenger |
| R | Reset to road | M | Mute |
| F | Fullscreen | Esc / P | Pause |

Gamepads are supported: stick, triggers, A horn, X passenger, Y camera.

## How it is organised

```
index.html, style.css     page and interface
src/                      game code; edit a file and refresh, no build step
  util.js                 geometry, batching and asset helpers
  textures.js             materials, Urdu signs, truck art
  roads.js                road network, traffic signals, routing
  city.js                 buildings, landmarks, trees, hills, collision
  config/                 vehicles, traffic and handling: plain numbers to edit
    vehicles.config.js    the vehicle library, one row per vehicle
    traffic.config.js     city mix, density, following distance
    physics.config.js     player rickshaw handling
  vehicles.js             rickshaw, wheels, shared vehicle code
  vehicles/               CarBuilder, Bikes, Heavy (trucks, bus), TruckArt, VehicleRegistry
  desi.js                 jeep, W-11 bus, Qingqi, tonga, carts, animals
  pindi.js                Rawalpindi street dressing
  accidents.js            injuries, crowds and the 1122 ambulance
  people.js               rigged characters
  traffic/TrafficManager.js  driving behaviour, junctions, bus stops
  traffic.js              pedestrians and parked vehicles
  audio.js                engine, spatial sound, dialogue
  missions.js, ui.js      tour, career, menus, HUD, mini-map
  main.js                 physics, cameras, rendering, game loop
assets/                   source textures, audio, font
lib/                      Three.js, and assets packed for offline use
scripts/                  pack-assets.mjs, serve.mjs
```

After changing anything in `assets/`, run `npm run pack`. Browsers block file loading from `file://`, so the game reads the packed copy.

## Add a vehicle

Copy a row in `src/config/vehicles.config.js`, give it a new id and change the dimensions, face, tail, weight and colours. It joins the traffic on the next refresh. Weight 0 keeps it out of random traffic.

## Publish

**GitHub Pages:** push the folder, then Settings > Pages > Deploy from a branch > `main`, `/ (root)`.

**Firebase Hosting:** `firebase init hosting`, set the public directory to `.`, answer No to single-page app and No to overwriting `index.html`, then `firebase deploy`.

## Known limitations

- Urdu dialogue is synthesised speech in one male voice, not native recordings.
- Engine sounds are stand-ins, not recordings of each model (see ASSET-LICENSES.md).
- All vehicles are approximations modelled in code. The many crossovers share body styles and differ mostly in size, face and badge.
- Vehicles and people are modelled in code: recognisable, but not photorealistic.
- Performance has been measured on an Apple M2 in Chrome only. On slower laptops use Settings > Graphics > Low.

## Ideas for later

Native Urdu voice recordings, artist-made vehicle models, night driving, rain.

## Credits

Full sources and licences: [ASSET-LICENSES.md](ASSET-LICENSES.md).

Developed by Sarmad Gardezi.
