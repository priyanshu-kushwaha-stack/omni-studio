# Say Suppose depth recipe: the Awaken look, built in code (2026-11-28)

The owner picked this direction on 2026-11-28 after the muscles film's first cut felt "almost 2D". It came out of a
depth POC that tried five ways, all rendered on the same moment (Gran explains, Scarf listens, platform set). The code
is in `channels/say-suppose/lab/depth-poc/`, and the review page is the "Depth Test: Platform" artifact.

| Option | What it was | Owner's verdict |
|---|---|---|
| A | Code-only 2.5D on the old painted plate, kit puppets | Still our 2D look |
| B | 3D set from primitives in three.js, kit puppets projected in | Real depth, but looked like a grey-box blockout |
| C | One GPT Image still per shot, Depth Anything V2 split, camera moved inside it | Rejected: costs per shot and takes away control |
| D | Painted plate as a depth mesh with the kit puppets inside | Parked, not shown |
| E | The Awaken look rebuilt in code: simple figures, real 3D set, the reference's shot grammar | **Yes, as a direction.** It needs Awaken's level of detail |

Owner, 2026-11-28: "Lets just create same as Awaken or to add your own touch if needed you can think of taking some
inspiration from AI models in helping you generate scenarios and then we can first review those scenarios and then you
can draw them and those becomes the set for future as well." Also: "awaken quality is much better than the one you
drew and much detailed in all aspects".

## What the benchmark does (watched frame by frame)

Awaken, "What If Woman Became Twice as Strong as Men?" (youtube.com/watch?v=3Q9XYvBINB4), 4:24-4:51, with spot checks of
another Awaken video:
- **Real 3D, game-engine look.** Low-poly toon sets with smooth matte materials. Practical lights (a pendant lamp,
  a window at sunset, neon, spotlights) in a dark room, soft cast shadows, volumetric beams, glass reflections.
- **Figures.** A big glossy black sphere head with no mouth. Every expression is in the white eyes: ovals, wide ovals,
  happy arcs, angry slants (a lid cut across the top), narrow slits, blinks, and lashes or cheek blush for some
  characters. A hair cap or hat on top. A simple body in clothes, black mitten hands, thin legs. A thin warm glow
  outlines every figure. Acting comes from eyes, head tilts and hands; nobody lip-syncs.
- **Sets.** Dense with props: posters, clocks, framed pictures, plants, signage, counters, stair rails, windows on a
  flat 2D skyline or sunset. Crowds are the same figure in different clothes.
- **Shot grammar.** A two-shot, then a close-up on the speaker, then a reaction close-up, then back to the two-shot.
  Each shot lasts about 2-3 s with a slow push-in or drift that settles. Close-ups blur the background. Foreground
  objects (railings, a figure's shoulder) sit between the camera and the action. There are also top-down prop inserts
  (a stamped form, a hand), in-world cards (FACT with a source, DAY counter), split screens, and the occasional
  dissolve between scenes.
- **Pace.** About 20-30 cuts a minute in story scenes; explainer cards hold longer.

## The recipe for a film

1. **Scenarios first.** For each place in the script, generate 3-4 scenario images with the free local model
   (FLUX.2 klein 4B through mflux in `.venv-media`). Each one is a set at a given time of day, in the benchmark look,
   with no characters. Paid models (GPT Image 2.6, 2 credits) only with the owner's yes, for a place the local model
   can't get right. The owner reviews them on a page and picks one per place, with notes. Scenarios the owner
   doesn't pick for this place stay in the library for others. Prompts, seeds and status go in
   `channels/say-suppose/lab/scenarios/scenarios.yaml`, and images in the main checkout's
   `channels/say-suppose/library/scenarios/`. First pick: the sunset platform, built as
   `lab/depth-poc/src/three/PlatformSunset.tsx`.
2. **Build the picked scenario as a 3D set in code.** In three.js through `@remotion/three`: modular low-poly pieces
   (walls, floors, windows, furniture, props), toon-matte materials, a flat painted sky or skyline behind windows,
   and canvas-drawn textures for posters, signs and screens. Every set is saved as a reusable module (`sets/<place>`),
   so later films shoot new angles of it for free.
3. **Light every set with practicals.** Each set gets one key practical (a lamp, a window sun or a sign), soft
   shadows (PCF, radius 4-6), a dark low hemisphere fill, and a cool rim from the back. In post: bloom on emissives,
   depth of field on close-ups, a vignette, and grain at 6-8%.
4. **Figures from one rig.** One parametric figure: a sphere head (glossy black), eyes as shapes (oval, wide, narrow,
   angry, happy, blink, lashes), a hair cap from a small library (messy, bun, cap, hat, long), capsule body and limbs,
   mitten hands, clothes as colours and a few add-ons (scarf, glasses, skirt, apron). A thin back-face glow hull
   outlines it. A character is a short spec, so the cast costs nothing to keep consistent. The main character is
   `LEADS.hoodie` in `lab/depth-poc/src/three/Figure.tsx`: bright cyan hoodie with hood, drawstrings and a front
   pocket, swoop hair, royal-blue trousers, white trainers, a little taller than Gran (owner's pick of four, 2026-11-28; the old
   Scarf is retired). The other three options stay in `LEADS` for side characters. **Clothes are bright** (owner,
   2026-11-28): saturated colours (cyan, hot pink, mustard, orange, violet, royal blue), and clothing materials glow
   faintly in their own colour (`cloth()`, emissive 0.18) so warm, dim sets don't mute them.
5. **Lens: the 0.5x look** (owner, 2026-11-28: zoom out, figures a little taller). Use ultra-wide lenses: about a 74-76° vertical
   FOV for wides, 64-66° for close-ups. Keep the camera low (0.45-0.9 m) and close, looking slightly up, so the figures
   tower and the set stretches away. The figures use a tall build (longer legs and body, same head).
6. **Shoot in the grammar.** Each beat gets a two-shot, then a speaker close-up, a reaction close-up and back to the
   two-shot, 2-3 s per shot. Each shot has a slow push or truck that settles before the cut. Put a foreground object in
   front of the action in wides. Close-ups use DOF with focus on the head. Inserts and in-world cards carry the facts.
7. **Act with eyes, heads and hands.** Expressions change on the beat (doubt to narrow, anger to slant, joy to arcs),
   blinks every 3-4 s, head tilts, breathing, gestures. Owner bans still apply: no lip-sync, no MiniMax H3, no wobble or
   line-boil (the camera and rig move; artwork never deforms).
8. **Render** through `python -m studio.jobs run --queue render`, `--gl=angle`, one render at a time on the Mac.

## Gap to close before it is film-ready

The first pass of E (12 s on the platform) proved the look and the grammar, but the owner rates its detail well below
Awaken. To close that gap:
- **Set detail.** First pass done on the platform (2026-11-28, `three/PlatformDetail.tsx`, shared helpers in
  `three/setParts.tsx`): canvas textures for plaster, panel seams, ceiling tiles and varied scuffed floor tiles;
  pilasters, skirting, cornice, conduit, light housings, roof columns; a hanging platform sign, map, timetable, speaker,
  camera, extinguisher, exit sign and suitcase; edge coping and a tactile strip; bevelled boxes (`R`) for the train and
  props; train roof units, vents, handles, gangways and seats seen through the windows; three skyline cut-out layers
  with lit windows for parallax. Every new set should get the same layers: texture, trim, signage, small props,
  background depth.
- **Figures.** Clothes with shape (collars, hoods, sleeves, pockets), eyelashes and blush options, better hair
  shapes. Hands are done (2026-11-28): `handL/R` takes 'open', 'fist', 'point' or 'thumb', and `holdL/R` takes
  'phone', 'cup' or 'ticket' (a held prop closes the hand). Props are bright and slightly oversized so they read in
  wides. Angle a gesture across the camera, not at it: a finger or thumb aimed at the lens disappears. The thumbs-up
  doesn't read yet at our angles. Walk and sit are done (2026-11-28): legs have hip, knee and ankle joints
  (`hipL/R`, `kneeL/R`, `bob`, `seat` in `Pose`); `walkCycle(t)` gives about 1.7 steps a second, so move a walker
  0.8 m/s along the way it faces; `SIT` plus `seat: <height>` drops the body onto a seat. Furniture is built for these
  short legs: seats about 0.32 m high (`BENCH_SEAT`). `PoseCheck` renders both poses up close.
- **Light.** First pass done on the platform (2026-11-28, `three/PlatformAtmos.tsx`): a low-resolution three.js
  `Reflector` just under a slightly see-through floor (opacity about 0.74) gives soft reflections of figures, train
  windows and sky; soft spotlights under each ceiling panel make warm pools; additive shaft planes and a radial haze
  mark where the sun enters. The shafts read as soft haze, not crisp rays, and that is the look to keep: a god-ray
  post effect with the sun behind the back window was tried and the owner reverted it (2026-11-28: "Earlier version was
  better than this one"). Don't add god rays or move the key sun into the shots without asking.
- **Kit work.** Moving the three.js layer into the kit (dependencies pinned in `core/lock.yaml`, the rig, sets and a
  shot list format) is studio code. It needs its own design and plan, not a film session.

## Tools and pins

- three.js stack used by the POC (not yet in the kit or `core/lock.yaml`): `three@0.169.0`,
  `@react-three/fiber@8.17.10`, `@react-three/postprocessing@2.16.3`, `postprocessing@6.36.4`,
  `@remotion/three@4.0.484` (matches Remotion 4.0.484).
- Depth Anything V2 Small (`depth-anything/Depth-Anything-V2-Small-hf`, Apache-2.0) was downloaded for option C/D with
  the owner's yes. It is not needed for direction E; don't pin it unless D or C comes back.
- POC spend: 4 credits (two GPT Image 2.6 stills for option C).
