# Verdant Trail v2.1 — editable development project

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

## Primordial Flame in v2.1

The Red-Samur adventure has its own save slot. Earn the Verdant Badge and go east from the route to Moonlight Lake, then north through the sanctuary to the Castle of Fire. Defeat the Fire Guardian and use its key at the altar.

Press **P** to choose six attacks from the dragon tree. **E** switches to Sin of Pride, which has six Berserk attacks and 18 upgrades. The Fire Core unlocks this tree. Normal and Berserk upgrades use separate points.

Press **D** in either tree to compare both Domain Expansions. In combat, **Q** casts Zenith Inferno. Crownfall occupies slot **6** during Berserk. Open `Flame-Skills.html`, `Sin-of-Pride.html` or `Flame-Domains.html` locally to preview animations outside the game.

## Controls

- Move with **WASD** or the arrow keys. Interact with **Z** or **Enter**. Use **1–4** for the main battle commands, **1–6** for attacks and **Esc** to go back.
- **M** opens the trainer menu. **P** opens the developer companion’s skill trees. Tap the center eye or press **E** to switch trees. Press **Space** to dodge.
- B: Bond Awakening; Q: signature attack; N: music; V: enhanced SFX; X: cinematic VFX.
- Nocturne's End is DarkNox's signature, unlocked at level 15 after evolution, not a normal equipped attack.
- Primordial Mimikyu uses three Meshy models: base at level 5 (unsuffixed archive), first evolution at level 15 (1), second evolution at level 25 (2). Older evolved saves keep the first evolution and unlock the second on meeting its level requirement.

## Battle wheel and collections

Choose **Fight** or press **1** at the main battle prompt. Point at a segment to see the move, its power, remaining PP and match-up. Click to use it or step around the wheel with the arrow keys and confirm with **Z** or **Enter**. All six segments are attacks. Keys **1–6** use them clockwise from the top. Close the wheel with **Esc** or the cross to reach **Bag**, **Pokémon** and **Run** on the main battle menu. The two new attack slots apply to every player partner. Opponents retain their original moves.

Press **M** in the world to open the trainer menu. Use the party, storage, Pokédex and bag tabs to inspect a partner or item. The selected card shows the available action. The numbers on inventory tiles show quantities. Select a partner before using the switch action. **Esc** goes back.

<details>
<summary>Hidden quest and Berserk rules (spoilers)</summary>

Follow Whispering Forest into Forgotten Cave. The violet arch at the north wall leads to the Castle of Nightmare. The eastern blue flame restores the party. Walk west and press **Z** beside each Void Sentry to challenge it, then defeat the Key Master in the west wing. Return to the main hall and interact with the northern shrine to claim the Core of Void.

The Core grants **Sin of Wrath** and **Vamp** only to Primordial Mimikyu, including its evolved form, with one activation per battle, shared by the party. Regular Mimikyu keeps Disguise and cannot use the Berserk attacks or spend the activation.

- **Sin of Wrath** interrupts the first lethal hit after the Core is claimed. The wheel glitches for 1.5 seconds while Mimikyu delivers six automatic strikes. HP cannot fall below one while Berserk is active.
- **Vamp** restores HP from damage actually dealt, capped at full health. Before upgrades, the automatic hits and Crimson Fang return 100%, Vein Chain returns 65% and weakens, Briar Reign returns 55% and poisons, Wrath Eclipse returns 35%, Ashen Hex returns 45% and burns, and Hollow Rend returns 50%.

Tap the center eye in Primordial Arts or press **E** to inspect the Berserk tree. Before taking the Core you can preview every attack. Claiming it grants six root attacks and unlocks six paths of three permanent upgrades. Each upgrade costs one Wrath point. The companion earns three at level 5 and one each level through level 20, including levels gained before finding the Core. Refund upgrades from the end of a path. Their effects apply automatically during Berserk. Purchased IDs save separately in `wrathTree.nodes` (version 1).

Use **1–6**, the arrow keys, or click a slice to select one of six temporary attacks. The wheel stays available for 12 seconds of choosing moves, with no round cap, or until the fight ends. Attack animations and enemy turns pause the countdown. The original equipment, move PP and skill tree stay intact. **Prim Dark** plays for the Key Master. When Berserk triggers, **Void Core** replaces the current music and loops if needed until the fight ends. Press **N** to mute or unmute the encounter track.

Claiming the Core points you toward the Ancient Sanctuary, north of Moonlight Lake. Earn the Verdant Badge to open the sanctuary. Defeat Mewtwo (or capture it) to see the demo epilogue, then choose **Keep exploring**. If you already resolved Mewtwo in an older save, revisit the sanctuary altar to see the ending.

The quest unlock saves in `extra.nightmare`; the charge is tracked only for the current encounter. It recharges at the start of the next battle, not when switching partners, healing or when Berserk expires. Older saves keep the Core and ignore the old adventure-wide spent flag.

</details>

## Primordial Arts

In the overworld, bring the developer companion into the party, finish any dialogue, then press **P**, choose **Primordial arts** from the trainer menu, or click **Skill tree**. This works with any nickname. The tree has ten battle skills each in Darkness, Nightmare, Illusion, Charms and Quasar.

- At level 5 the companion has six starter skills and three points. It earns two more points per level through level 23. Five later skills arrive automatically. Each of the other 39 costs one point and requires its displayed level and a path from **one** connected parent, if present.
- Four-slot saves retain their equipped skills in order. Dream Needle and Dusk Crescent are now free. If either move was already equipped, another unused starter fills its new slot. Previously spent points for these two skills return to the available pool, up to the 39-point cap.
- Select a node to read its rules and preview the cast, even while locked. Use the arrows or WASD to navigate, brackets to cycle, and Enter or Z to activate the selected skill. On small screens, use the five branch tabs. Expand, pause and replay controls affect the preview only.
- Choose **Equip skill**, then pick a slot. Keys 1–6 assign a learned skill directly. Assigning an equipped skill to another slot swaps them. In battle select **Fight** and use the same slot number. The separate Q signature still requires evolution.
- A purchased skill can be refunded once unequipped, as long as its removal leaves a valid path to every other purchase. Re-equipping or re-learning a move preserves spent PP. Visit a healing station to replenish it.
- Escape cancels a slot choice, closes an expanded preview or returns to the previous screen. X outside the tree toggles cinematic effects. Reduced-motion settings start previews paused and simplify these attacks in battle.

The existing developer save retains slot names, HP and PP. Each companion stores purchased IDs in `artTree.nodes` (version 1). IDs are permanent and must not be renumbered when editing the catalog. Remaining points and free rewards are derived from level. Changes save immediately through the existing adventure slot. Loading older adventures preserves valid equipped moves. New level rewards never replace the player's choices.

## Ultimate cinematics

Choose **Preview ultimate** in either skill tree to watch its cinematic without starting combat or spending a turn. **Nocturne's End** uses the evolved companion’s Q signature. **Wrath Eclipse** is the fourth Berserk attack. Their scenes use the existing Meshy animation frames, a summoned skyline, moving water, binding rings and an eclipsed eye. Damage lands at 64% of each cast. The normal signature lasts 5.45 seconds and the Berserk version lasts 4.12 seconds. With reduced motion or cinematic effects off, the game plays a shorter 1.25-second version.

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
| v12-primordial.js | DarkNox progression, move slots, three visual forms and evolution save migration |
| render_primordial_meshy.py | Blender rig, packed materials and sprite renderer for all three Meshy forms |
| v12-motion-audio.js | Extra animation clips and Web Audio SFX |
| v13-cinematic-vfx.js | 36 cinematic attack profiles and particle drawing helpers |
| v14-arts.js | Skill definitions, prerequisites, save compatibility, combat bonuses and hit effects |
| v14-tree.js / v14-tree.css / v14-glyphs.js | Responsive constellation map, slot selection, previews and 50 skill icons |
| v14-stage.js | Shared preview and combat renderer with a cached night sky |
| v14-eclipse.js / v14-mirage.js / v14-quasar.js | Cast choreography for all five branches |
| v15-field.js / v15-field.css | Trainer menu, party and Pokédex cards, item grids, battle controls and attack wheel |
| v15-items.js | Item illustrations and battle icons |
| v15-castle.js | Castle maps, shadow encounters, shrine and saved quest progress |
| v16-domain.js | Nocturne's End and Wrath Eclipse camera, artwork, sound cues and preview renderer |
| v15-wrath.js / v15-wrath-fx.js | Lethal hit handling, temporary attacks, life drain, timing and battle effects |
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

The active Primordial art uses the three packed Blender scenes in `blender/primordial-meshy-stage-0.blend` through `stage-2.blend`. Each has a five-bone rig and seven editable animation actions. The browser uses 162 transparent sprites, not the full Blender meshes. To rebuild from the original three Downloads ZIPs, run `blender -b --python render_primordial_meshy.py` from this folder (or append `-- 0`, `-- 1`, or `-- 2` for one form). Copy any edited Blender scenes before rerunning because this command rebuilds those scenes from the FBX originals. The older orange recolor remains a fallback.

## Android demo APK

Build with Python 3.9+, a JDK and a local Android SDK (Platform 34 or later, plus build-tools):

```text
python android/build_apk.py
python android/test_apk.py
node android/test_touch.js
```

The signed offline build is written to `dist/Verdant-Trail-Demo.apk`. Copy it to an Android 7.0+ device and install it as an APK. The app does not request network or storage permissions. Use the on-screen directional pad, **Interact**, **Menu**, or the battle actions; taps also work on the attack wheel and party menus. Android keeps its own save data, separate from the desktop browser. Keep the local APK signing key so subsequent builds can update the same installation. Do not add it to Git.

## Tests

Node.js is required for the automated test scripts (no npm dependencies):

```bash
node test-v04.js
node test-roadmap.js
node test-v11.js
node test-v12.js
node test-v13.js
node test-v14.js
node test-v15-castle.js
node test-v15.js
node test-v16-slots.js
node test-v16-wrath.js
node test-v16-domain.js
node test-v17.js
node test-v18.js
node test-v19.js
node test-v20.js
node test-v21.js
node android/test_touch.js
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
