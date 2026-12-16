# Verdant Trail v1.3 — editable development project

Private, noncommercial Pokémon-inspired fan RPG prototype. The game is a browser-based JavaScript/Canvas application with model-rendered sprites, procedural animation, synthesized audio and a cinematic VFX system. No ROM or emulator is required.

## Run on another computer

Clone this repository using an account with access:

```bash
git clone https://github.com/ArgusRow52/verdant-trail.git
cd verdant-trail
```

Open `index.html` in Edge, Chrome or another modern browser. No build or package installation is needed for gameplay. For development, you can also start a local web server with Python:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 in your browser. Use the same URL each session for consistent browser-local saves. Saves are local to a browser profile and origin; they are not synced by Git. The original PC's existing browser saves are intentionally excluded.

## Controls

- WASD / arrows: move; Z / Enter: interact; 1–4: battle actions; Esc: back.
- M: trainer menu; P: Primordial Arts (developer companion); Space: dodge.
- B: Bond Awakening; Q: signature attack; N: music; V: enhanced SFX; X: cinematic VFX.
- Nocturne's End is DarkNox's signature, unlocked at level 15 after evolution, not a normal equipped attack.

## Editable source map

| Path | Purpose |
| --- | --- |
| index.html | Game page, identity screen, styling, script loading order |
| game.js | Base game loop, species definitions and map |
| effects.js / capture.js | Original battle effects, sprite playback and capture |
| v04-battle.js | Combat math, HP, status and battle rendering |
| v05-world.js / v07-region.js | Exploration, companions, NPCs and maps |
| v06-menu.js | Inventory, storage and menus |
| v08-progression.js / v09-challenges.js | Progression, challenges, species and evolution |
| v10-polish.js | Integration and presentation |
| v11-identity.js | Trainer naming and developer-only companion |
| v12-primordial.js | DarkNox progression, move slots and evolved form |
| v12-motion-audio.js | Extra animation clips and Web Audio SFX |
| v13-cinematic-vfx.js | 36 cinematic attack profiles and particle drawing helpers |
| models/ | Original downloaded editable model files (FBX, OBJ, SMD, DAE), source archives and textures |
| blender/ | Editable Blender scene exports with cameras, materials and source geometry |
| sprites/ | Rendered transparent sprite assets used by the game |

The developer unlock is a local Easter egg in the JavaScript, not secure authentication. Do not use it as an account credential. Raichu and Mewtwo remain drawn placeholders. The evolved DarkNox wings/halo and combat VFX are procedural Canvas additions, not baked 3D meshes.

## Edit models and regenerate assets

Open the supplied .blend scenes with Blender 5.3 (the version used for export). The raw FBX and other source formats are also included. Pikachu and Sylveon have source rigs; Gengar and Mimikyu use mesh deformation in the rendering scripts. The scene exports are editable starting scenes, not a complete timeline of baked game animations. Missing source textures may require manual relinking. Sprite rendering scripts use repository-relative paths and are the source of the procedural poses. To change a game model, update the input file in models/ or adapt the script to use the edited .blend scene, then render again.

From the project root, with Blender on PATH and Python plus Pillow installed:

```bash
python -m pip install Pillow
blender -b -t 4 --python render_sprites_legacy.py
blender -b -t 4 --python animate_models.py
blender -b -t 4 --python animate_extra.py
blender -b -t 4 --python render_ball.py
python make_primordial_orange.py
```

Rendering regenerates the corresponding PNGs in sprites/. Commit edited inputs and generated outputs together. On Windows, substitute the full Blender executable path if it is not on PATH. The game runs without Blender or Python if you only edit JavaScript and use the existing sprites.

## Tests

Node.js is required for the automated test scripts (no npm dependencies):

```bash
node test-v04.js
node test-roadmap.js
node test-v11.js
node test-v12.js
node test-v13.js
```

These tests cover staged gameplay and simulated drawing operations. Browser previews and audio listening remain useful for visual/audio QA.

## Asset rights

Pokémon characters, names and third-party model assets belong to their respective rights holders. This repository is for the owner's private development and device-to-device workflow; it is not an official game and grants no redistribution license for third-party assets. Original supplied archives, textures and any included credit files have been retained. The Sylveon credit file identifies a model extraction by Random Talking Bush and lists The Models Resource hosting permissions; consult the original terms and rights holders before any public release or redistribution. Other supplied model license terms have not been independently verified. Keep this repository private and replace or obtain appropriate licenses for assets before distributing the project.

## Development workflow

```bash
git pull
# Edit the game or model sources.
git status
git add path/to/changed/files
git commit -m "Describe the change"
git push
```

Browser profiles, personal screenshots, local saves, temporary render logs and private PC data are excluded.
