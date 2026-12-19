# Asset sources and licences

## Audio recordings in `assets/audio/`: all CC0 1.0 (checked on each Freesound page)

Cut, looped and level-matched for the game. CC0 needs no attribution; creators are credited anyway.

| File | Recording | Creator | Source |
|---|---|---|---|
| `amb_city` | islamabad soundscapes(3) | Fatima1_. | https://freesound.org/people/Fatima1_./sounds/786367/ |
| `amb_market` | ambience street Pakistan Thar Desert Town Horns cars crowds .aif | ghettodrone | https://freesound.org/people/ghettodrone/sounds/132073/ |
| `birds` | Atmo_Garden_Birds_Spring_Loop_01.wav | LamaMakesMusic | https://freesound.org/people/LamaMakesMusic/sounds/575353/ |
| `rick_idle, rick_low` | STE-007_Chandigarh_Rickshaw.wav | SometimesJasmine | https://freesound.org/people/SometimesJasmine/sounds/419079/ |
| `rick_high` | Thailand tuk tuk motorcycle taxi on board engine driving various stop start from exhaust left side on mic right side off mic.flac | kyles | https://freesound.org/people/kyles/sounds/177754/ |
| `rick_start` | rickshaw ignition.mp3 | rsn267 | https://freesound.org/people/rsn267/sounds/273961/ |
| `bike70` | moped-start-go-return-stop.WAV | ahnoj | https://freesound.org/people/ahnoj/sounds/127592/ |
| `bike125` | loud_bike.wav | Mihacappy | https://freesound.org/people/Mihacappy/sounds/868284/ |
| `car` | Vehicle_Car_Peugeot_308_Idle_Exterior_Loop_Mono_02.wav | Nox_Sound | https://freesound.org/people/Nox_Sound/sounds/522225/ |
| `truck` | Truck_Idle.ogg | FreeCarSoundsGaming | https://freesound.org/people/FreeCarSoundsGaming/sounds/535044/ |
| `bus` | bus engine | supersnd | https://freesound.org/people/supersnd/sounds/330391/ |
| `horn_rick` | BEEP BEEP.mp3 | Anzbot | https://freesound.org/people/Anzbot/sounds/563346/ |
| `horn_car` | J1_Car_Horn.mp3 | Iamgiorgio | https://freesound.org/people/Iamgiorgio/sounds/371833/ |
| `horn_truck` | air horn close and loud.WAV | goose278 | https://freesound.org/people/goose278/sounds/174819/ |
| `crash` | Car Crash (with Glass) | magnuswaker | https://freesound.org/people/magnuswaker/sounds/592388/ |
| `bump` | Collision | qubodup | https://freesound.org/people/qubodup/sounds/332058/ |
| `coin` | Cha Ching.wav | deleted_user_96253 | https://freesound.org/people/deleted_user_96253/sounds/351304/ |
| `click` | SFX UI Button Click | suntemple | https://freesound.org/people/suntemple/sounds/253168/ |
| `foot` | footsteps pavement street | Yuval | https://freesound.org/people/Yuval/sounds/205817/ |
| `airbrake` | Air brake (cut from the preview MP3) | rabbydaw | https://freesound.org/people/rabbydaw/sounds/504865/ |
| `horn_air` | air horn close and loud.WAV (cut from the preview MP3) | goose278 | https://freesound.org/people/goose278/sounds/174819/ |
| `squeal` | Tyre squeal (cut from the preview MP3) | audible-edge | https://freesound.org/people/audible-edge/sounds/71736/ |
| `ev_loop` | Electric vehicle (cut from the preview MP3) | Sam-Mortley | https://freesound.org/people/Sam-Mortley/sounds/807728/ |
| `idle_modern` | Engine idle (cut from the preview MP3) | microman502 | https://freesound.org/people/microman502/sounds/818291/ |
| `gear` | Gear change (cut from the preview MP3) | greatsoundstube | https://freesound.org/people/greatsoundstube/sounds/629324/ |
| `horn_bike` | Motorcycle horn (cut from the preview MP3) | kyles | https://freesound.org/people/kyles/sounds/451320/ |

Some recordings stand in for an exact match: the motorbikes are a moped and a generic motorcycle (not a CD 70 or CG 125), the small cars use a Peugeot 308, the newer cars share one generic idle (not a Corolla or Civic), and the bus, truck and horns are generic. `amb_city` was recorded in Islamabad, `rick_idle` and `rick_low` in a Chandigarh rickshaw, and `rick_high` in a Thai tuk-tuk. `foot` is the tonga and cart hooves.

## Urdu dialogue: `assets/audio/ur_*.m4a`

Generated speech, not recorded people. Made with [Piper](https://github.com/OHF-Voice/piper1-gpl) and the `ur_PK-fasih-medium` voice (its model card states MIT: https://huggingface.co/rhasspy/piper-voices/tree/main/ur/ur_PK/fasih/medium). There is one male voice; other speakers are pitch-shifted copies of it.

## Textures and sky: Poly Haven, CC0 1.0

- `asphalt_02`: https://polyhaven.com/a/asphalt_02
- `leafy_grass`: https://polyhaven.com/a/leafy_grass
- `sparse_grass`: https://polyhaven.com/a/sparse_grass
- `white_plaster_02`: https://polyhaven.com/a/white_plaster_02
- `pavement_02`: https://polyhaven.com/a/pavement_02
- `red_brick_03`: https://polyhaven.com/a/red_brick_03
- `bark_brown_02`: https://polyhaven.com/a/bark_brown_02
- `aerial_grass_rock`: https://polyhaven.com/a/aerial_grass_rock
- `sky.hdr`, `sky.jpg`: https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky

## Font and library

- Noto Nastaliq Urdu: SIL Open Font License 1.1 (`assets/fonts/OFL.txt`)
- Three.js 0.180: MIT (`lib/THREE-LICENSE.txt`)

## Original work

All vehicles (full list: `assets/ASSET-MANIFEST.json`), people, buildings, trees, signs and truck art are generated by the code in `src/`. No third-party 3D models or logos are used. Business and vehicle names appear as text only; they belong to their owners and imply no endorsement.

The ambulance siren is generated in code (`src/audio.js`). The 1122 ambulance, police car and vehicle name badges are scenery and imply no endorsement.
