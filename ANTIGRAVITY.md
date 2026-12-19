
# Rickshaw Diaries — Islamabad Edition

Act as a senior 3D game developer, technical artist,
sound designer and gameplay engineer.

Upgrade the existing Three.js game into a polished,
semi-realistic Pakistani open-world driving simulator.

## Core requirements

- Preserve full-screen browser gameplay.
- Maintain a minimum 4.2 km driving route.
- Target 3–4 minutes of continuous driving at cruising speed.
- No multiplayer, authentication or database required.
- Maintain modular, editable source code.
- Do not replace working systems with placeholders.

## Visual quality

Create a semi-realistic 3D environment with:

- Physically based materials.
- Realistic sunlight and dynamic shadows.
- Blue sky, volumetric-looking clouds and atmospheric haze.
- Margalla Hills in the background.
- Textured asphalt, road markings and footpaths.
- Realistic trees, electricity poles and streetlights.
- Large Pakistani commercial and residential buildings.
- Balconies, shop shutters, glass windows and rooftop tanks.
- Clearly readable English and Urdu shop signage.

Include Islamabad-inspired locations:

- Markaz commercial areas.
- Residential streets.
- Wide main roads.
- Local markets.
- Green belts.
- Hill-facing roads.

Use original or appropriately licensed assets.

## Player vehicle

Replace the procedural rickshaw with a detailed
Peshawari-style GLB or GLTF model.

Include:

- Traditional Pakistani truck art.
- Three correctly positioned wheels.
- Chrome details and mirrors.
- Driver and passenger seating.
- Working headlights and brake lights.
- Animated suspension.
- Rotating wheels.
- Steering animation.
- Natural exhaust smoke.
- Realistic dimensions.

The rickshaw should occupy approximately 15–20%
of the screen height during normal gameplay.

## Traffic

Add recognizable 3D vehicles inspired by:

- Suzuki Mehran.
- Suzuki Bolan.
- Suzuki Cultus.
- Old Toyota Corolla.
- Honda Civic.
- Honda CD 70.
- Honda CG 125.
- Decorated Pakistani trucks.
- Traditional rickshaws.

Implement left-hand traffic, lane following,
overtaking, braking and obstacle avoidance.

## Pedestrians

Use animated humanoid models with:

- Shalwar kameez.
- Traditional Pakistani clothing.
- Walking and standing animations.
- Natural body proportions.
- Roadside shop interactions.
- Pedestrian avoidance behavior.

Trigger contextual Urdu dialogue when the player
drives too close or repeatedly honks.

Example dialogue:

- O bhai, dekh ke!
- Kya kar rahe ho bhai?
- Aaram se chalao!
- Bhai, kidhar ja rahe ho?
- Bhai, F-10 Markaz jana hai.
- Kitne paise loge?

Use native Urdu voice recordings where possible.

## Audio

Replace electronic oscillator sounds with
appropriately licensed recorded audio.

Required sounds:

- Rickshaw engine idle.
- Engine acceleration.
- Engine deceleration.
- Rickshaw horn.
- Motorcycle engine.
- Motorcycle horn.
- Car horn.
- Truck horn.
- Market ambience.
- Pedestrian conversations.
- Tire friction.
- Braking.
- Wind.

Implement spatial audio and engine pitch blending.

## Gameplay

Add passenger pickup and drop-off missions.

Include:

- Passenger destinations.
- Navigation indicators.
- Pakistani rupee earnings.
- Trip completion.
- Passenger reactions.
- Free-driving mode.
- Collision detection.
- Smooth acceleration and braking.

## Camera

Provide:

- Wide third-person chase camera.
- First-person driver camera.
- Cinematic camera mode.
- Smooth camera movement.
- Adjustable field of view.
- Full-screen mode.

## Asset management

Organize the project into:

assets/models/vehicles/
assets/models/buildings/
assets/models/characters/
assets/textures/
assets/audio/engines/
assets/audio/horns/
assets/audio/ambience/
assets/audio/dialogue/

Use GLTFLoader for 3D assets.

Use procedural fallback models when external
assets cannot be loaded.

Document all third-party asset licenses.

## Performance

- Use instanced meshes for repeated objects.
- Implement level of detail.
- Implement distance-based object culling.
- Compress textures and models.
- Optimize draw calls.
- Target 60 FPS on capable desktop hardware.
- Provide low, medium and high graphics settings.

## Development workflow

1. Inspect the existing source code.
2. Identify bugs and performance bottlenecks.
3. Refactor into modular systems.
4. Implement the improved environment.
5. Integrate realistic vehicle models.
6. Integrate recorded audio.
7. Implement pedestrian and traffic intelligence.
8. Implement passenger missions.
9. Test the game in a real browser.
10. Fix runtime errors and verify all controls.

Do not stop after producing a development plan.
Implement the changes in the project files.

The final result must feel like an immersive
Pakistani driving simulator, not a children's
arcade game.

Developed by Sarmad Gardezi.
