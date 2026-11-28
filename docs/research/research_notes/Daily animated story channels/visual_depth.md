# Depth techniques for 2D / cut-out / illustrated animation

Scope note: web research found sources for the principles and the AI layer-splitting pipeline. It found little on anime staging ratios or cut-out-specific fixes. Techniques marked "Inferences" are my engineering judgment, not sourced facts. The owner's bans (line-boil/wobble, lip-sync) are respected: nothing here uses them.

## 1. Multiplane / parallax and automatic layer splitting

### Takeaway
Depth in 2D comes first from layers moving at different speeds under a virtual camera, with hidden areas repainted so no holes show. A single AI background can be split into 3-6 layers with a depth model, then inpainted, but the automated result only holds for small camera moves (about 80 px in one test).

### Cited Findings
- Multiplane principle: layers move at different speeds, and farther layers move slower. Disney's rig was about 15 ft tall, held up to seven planes, and allowed depth of field as elements moved in or out of focus — [Into Animation](https://www.intoanimation.com/articles/the-quest-for-depth); [Wikipedia](https://en.wikipedia.org/wiki/Multiplane_camera)
- Without parallax all layers move at the same rate and the scene flattens. Characters should also move along the Z axis (toward and away from camera), not only across it — [Into Animation](https://www.intoanimation.com/articles/the-quest-for-depth)
- Anime splits a scene into foreground, middle-ground and background layers and moves them at different speeds in compositing — [search summary of ResearchGate / Wikipedia sources](https://en.wikipedia.org/wiki/Multiplane_camera)
- A 2.5D spec requires at least three depth planes with measurable parallax. It also lists: record near and far bounds per scene, bound camera travel to avoid billboard distortion, repaint hidden regions of each plate, avoid wild camera arcs, and note that a flat zoom of a single image does not count — [hevangel spec](https://github.com/hevangel/silicon_wars_anime_girls/issues/76)
- Pitfall from guides: too much layer separation makes the scene look like "cardboard cutouts in a shoebox". Use at least three clean layers (far, mid, close) with patched holes and a little overlap. Test the full camera range, since gaps show at the widest position. A camera that never settles reads like a screensaver, so let it arrive and hold — [Moonb 2.5D guide](https://www.moonb.io/blog/2-5d-animation), [Clout guide](https://www.tryclout.ai/blog/two-and-a-half-d-animation-guide) (search-result summaries, not fetched in full)
- Depth Anything V2 (NeurIPS 2024): finer and more robust than V1; trained with synthetic labels and pseudo-labeled real images. Smallest model scores 95.3% pairwise accuracy on DA-2K versus 86.8% for Marigold, and is over 10x faster than Stable Diffusion-based depth models — [arXiv 2406.09414](https://arxiv.org/abs/2406.09414)
- Apple Depth Pro (ICLR 2025): sharp metric depth from a single image in under a second (2.25 MP map in 0.3 s), no camera metadata needed, strong on fine boundaries such as hair and vegetation — [arXiv 2410.02073](https://arxiv.org/html/2410.02073v2). Depth Pro 2 (Nov 2026) adds temporal consistency for video; the search result says the largest model runs 1080p video at 8 fps — [Apple ML Research](https://machinelearning.apple.com/research/depth-pro-2-monocular)
- Open-source pipeline: depth estimation (Depth Anything V2, MiDaS or ZoeDepth) -> split depth into N layers (N = 3, 4 or 6) -> extract RGBA with the mask as alpha -> inpaint occlusions (Stable Diffusion 1.5 or LaMa via ComfyUI) -> planar layer stack -> ffmpeg export. Each layer's inpaint mask is the union of ALL foreground masks, which removed ghosting. Alpha edges were Gaussian-blurred 15 px — [oliviadoman pipeline](https://github.com/oliviadoman/2.5D_Parallax_Pipeline-Senior_Project-)
- Same repo's findings: convincing up to roughly 80 px of camera translation; no artifacts at 30 px or less; slight fringing at 30-80 px; hard cutout edges beyond 80 px. Depth Anything V2 gave the cleanest boundaries (3.2 s) versus MiDaS (blurred edges, 2.1 s) and ZoeDepth (fragmented midground, 4.8 s). Its ratings are qualitative with no sample size — [oliviadoman pipeline](https://github.com/oliviadoman/2.5D_Parallax_Pipeline-Senior_Project-)
- SAM 2 needs a prompt (point, box or mask). The Inpaint Anything tool pairs SAM masks with Stable Diffusion inpainting in a UI — [Inpaint Anything](https://github.com/Uminosachi/inpaint-anything)
- Remotion: `@remotion/three` lets React Three Fiber scenes render with `<ThreeCanvas>`. Animation must be driven by `useCurrentFrame()`, not R3F's `useFrame()`, or renders flicker — [Remotion docs](https://www.remotiondocs.com/docs/three), [skill reference](https://github.com/davila7/claude-code-templates/blob/main/cli-tool/components/skills/video/remotion/references/3d.md)

### Inferences
- Recipe for a Mac: generate or paint the background (also ask the image model for a clean plate with no characters). Run Depth Anything V2 (or Depth Pro for sharper edges) to get a depth map. Use SAM 2 for object-aligned masks (tree, lamppost, table) and depth quantiles for the rest. Order into 4-5 layers, inpaint behind each layer with LaMa or an image model, and save RGBA PNGs plus a manifest of z-depth per layer.
- In Remotion, place each PNG in a `<ThreeCanvas>` as a plane at its z with a perspective camera, or skip WebGL and do per-layer CSS `translate`/`scale` computed from depth (cheaper, deterministic). Perspective-correct scale of a plane at depth z under camera move c: translation proportional to 1/z, which keeps parallax physically consistent.
- Keep camera moves small (the 80 px / 1080p-ish figure is one student repo's finding, so treat it as a starting budget and test). For longer pushes, repaint more occluded area or use a depth-displaced mesh rather than flat planes.
- Characters as separate puppet layers sit between background layers (some background layers in front of them), which gives free occlusion depth.

### Gaps
- No peer-reviewed source on optimal layer counts or depth-to-layer thresholds; the repo does not describe how it thresholds depth.
- No head-to-head test of SAM 2 versus depth-only splitting for illustrated art (both models trained mostly on photos).
- No Remotion parallax example found; the implementation above is untested.

## 2. Anime compositing (satsuei)

### Takeaway
Satsuei is the stage that joins separately made elements (characters, backgrounds, effects) and makes them look lit by one world, using light, lens simulation, blur, flares, glow and grading. Most of this is achievable with simple 2D filters in code.

### Cited Findings
- Definition: the marriage of elements from different departments into one finished picture, with filtering for harmony. The name dates from real cameras — [Sakuga Blog, Layout Crisis](https://blog.sakugabooru.com/2022/08/05/the-layout-crisis-the-collapse-of-animes-traditional-immersion-and-the-attemps-to-build-it-anew/)
- Modern compositors increasingly aim to emulate real camera lenses — [Sakuga Blog, Layout Crisis](https://blog.sakugabooru.com/2022/08/05/the-layout-crisis-the-collapse-of-animes-traditional-immersion-and-the-attemps-to-build-it-anew/)
- Typical effects: backlighting, rim lighting, god rays, volumetric light, shadows, bokeh/telephoto looks, sea reflections, lens flares, falling snow — search summary of [SAC 2025 coverage](https://uaenews247.com/2025/05/03/top-japanese-animation-experts-share-secrets-to-seamless-scene-composition-at-sac-2025/) and Sakuga Blog (search-result summary, not fetched in full)
- Naoko Yamada: love of bokeh and telephoto lenses at compositing level; early fish-eye distortion; dyed lineart white under light sources; adjusted light effects per cut rather than per scene (K-ON! movie); moody ambient lighting later — [Sakuga Blog, Naoko Yamada](https://blog.sakugabooru.com/2016/11/28/naoko-yamada-filmed-with-the-heart/)
- A Japanese compositing breakdown: lightly blur the hand-drawn background, then add light reflections; screen-blend flare assets onto the background; blur the nearest character to suggest defocus; put a darker bottom gradient matte over the nearest character (fainter on others, multiply blend); inner glow on characters so they look lit by the room; overlay a heavily blurred copy of the frame at about 3% opacity for diffusion; boost saturation and contrast in a final grade; overlay particles such as steam and sparkles; separate face and body directional lights so shadows read each frame — [note.com, Kobayashi](https://note.com/nyaa_toraneko/n/na93da77151ff?hl=en)
- After Effects anime tutorial summary: shadow layers; flares from a low-opacity ellipse with fast box blur; adjustment layers with varying blur and blend modes (hard light, color burn) — [video summary](https://videohighlight.com/v/MN518F3vOvE) (summary only)
- Bloom, halation and grain are independent events, and stock glow effects tested badly. Derive halation only from the brightest parts of the graded image and add grain after the final resize — [Animation Obsessive](https://animationobsessive.substack.com/p/dangerous-light), [Jargon Buster](https://jargon-buster.sivaram.dev/motion-graphics-video/film-grain-halation/) (search-result summaries)
- A standard Gaussian blur turns close shapes into flat haze; a lens blurs through a round iris. Use a circular disc kernel with a brighter outer rim for foreground bokeh — [fofr.ai](https://www.fofr.ai/greenhouse-after-the-typhoon) (from the search summary; the fetch returned no text, so verify)
- Characters that look stuck on ("sticker look") need color correction and interactive lighting — [Yelzkizi](https://yelzkizi.org/anime-fx-blender-after-effects-tutorial/) (search summary)
- Shadow color depends on the ambient light source; blend warm and cool shadows for depth — [Clip Studio tutorial](https://tips.clip-studio.com/en-us/articles/7329), [Reallusion](https://magazine.reallusion.com/2020/11/30/tutorial-cartoon-animator-and-after-effects-a-great-combination/) (search summaries)

### Inferences
- A per-scene "light card" (key light direction, key color, ambient color, haze color, horizon height) should drive every layer's grade, so characters, props and background share one light.
- Code implementations in Remotion: rim light = alpha-channel offset or blurred inverted-alpha tinted with key color, clipped to the light side; colored shadow = multiply of character silhouette copy tinted with ambient color; bloom = threshold, blur, screen add; halation = threshold on the brightest pixels, blur, red-orange tint; grain = animated noise overlay at the end; god rays = radial-blurred bright mask or a few soft angled gradient bars with screen blend; haze = per-layer gradient tinted fog whose strength grows with depth; foreground occluders = blurred, dark, large-scale leaves/props sliding past at the highest parallax rate; DoF = per-layer blur proportional to |z - focus_z|, ideally with a disc kernel (CSS blur is Gaussian, so use canvas/WebGL or pre-render blurred variants).
- Grade per scene (not per film) and drift it slightly through a scene, per the Yamada example.

### Gaps
- No Ufotable or Production I.G compositing breakdown with numeric parameters was found; Demon Slayer coverage is a news interview with little detail.
- Bloom/halation parameter values are not given by sources apart from "about 30% opacity" for one guide's bloom layer (unverified).

## 3. Staging and cinematography

### Takeaway
Sources are thin here. Confirmed principles: place elements deliberately across depth, move characters along Z, and keep perspective and lighting consistent between background and characters. Close-up/wide ratios and OTS conventions were not found in citable sources.

### Cited Findings
- Layouts set composition; a mismatch between background perspective and character space is "the ultimate way to pull you out" of a scene, and dense layouts and "inviting perspectives" with environmental lighting build immersion — [Sakuga Blog, Layout Crisis](https://blog.sakugabooru.com/2022/08/05/the-layout-crisis-the-collapse-of-animes-traditional-immersion-and-the-attemps-to-build-it-anew/)
- 3D layouts help with complex interiors but enforced use can give clinical results; staging still needs vision — [Sakuga Blog, Layout Crisis](https://blog.sakugabooru.com/2022/08/05/the-layout-crisis-the-collapse-of-animes-traditional-immersion-and-the-attemps-to-build-it-anew/)
- Characters should move toward and away from camera, and depth of field should shift as the camera moves through the scene — [Into Animation](https://www.intoanimation.com/articles/the-quest-for-depth)
- Yamada: unusual framing (leg shots) and planning shots around a virtual camera with big-screen viewing in mind — [Sakuga Blog, Naoko Yamada](https://blog.sakugabooru.com/2016/11/28/naoko-yamada-filmed-with-the-heart/)
- Contact/cast shadow methods for cut-outs: duplicate the character, tint dark, lower opacity, anchor at the feet, optionally corner-pin to bend up a wall or use a radial shadow-only effect. Soft shadows beneath characters add depth in AE — [Lesterbanks](https://lesterbanks.com/2016/06/easily-create-shadows-ae-characters/), [Reallusion](https://magazine.reallusion.com/2020/11/30/tutorial-cartoon-animator-and-after-effects-a-great-combination/)

### Inferences
- Scale by depth: character height in pixels should follow the horizon line. A character at distance d has scale proportional to 1/d, and feet sit lower on screen when closer. Fix a horizon and a ground plane per set and place puppets by (x, depth) so scale and foot position derive from one number, not hand-tuned.
- Shot vocabulary for dialogue (standard film language, not from these sources): establishing wide, then medium two-shots from 3/4 angles, over-the-shoulder with the near character as a large blurred dark silhouette on one third, close-ups on reactions, occasional low or high angles. Alternate setups so successive shots differ in angle and scale; avoid characters lined up facing camera.
- Compose in three depth bands: dark/blurred foreground frame, sharp subject plane, hazy background.

### Gaps
- No source on target ratios of close-ups to wides, or specific anime OTS conventions.
- No source on low/high angle use in 2D puppet pipelines.

## 4. Motion: secondary motion, easing, impacts, smears, shake

### Takeaway
Impact and smear frames are cheap ways to sell force, and secondary motion adds life; both can be done with code (hand-made smear drawings or procedural stretch), without wobble or lip-sync.

### Cited Findings
- Impact frames are brief high-contrast frames (flashes, inverted colors) at the moment of highest force; they add perceived energy without many frames of movement — [Know Your Meme](https://knowyourmeme.com/memes/cultures/impact-frames), [BrainVoyage](https://brainvoyage.blog/impact-frames-meaning-animation-guide)
- A smear frame is a deliberately distorted drawing for one or two frames between extreme poses; types: stretch, blur, multi-image, morph. Stretch smears elongate along the direction of motion — [Wikipedia](https://en.wikipedia.org/wiki/Smear_frame), [Animation Cel](https://animation-cel.com/glossary/smear-frame)
- Hand-drawn smears beat realistic motion blur for anime FX — [Yelzkizi](https://yelzkizi.org/anime-fx-blender-after-effects-tutorial/) (search summary)
- TV anime is mostly animated on twos or threes (8-12 fps); sakuga sequences may go on ones (24 fps) — [Know Your Meme / search summary](https://myanimewear.es/en-us/blogs/curiosity/que-es-sakuga) (low-quality source; treat as indicative)
- Secondary motion is motion produced in reaction to primary motion (cloak swish, hair); in cut-out rigs, decide which part overlaps at each joint — [Wikipedia](https://en.wikipedia.org/wiki/Secondary_animation), [Tapvid](https://tapvid.ai/blog/cutout-animation) (search summaries)
- Subtle motion blur helps characters moving through the scene — [Reallusion](https://magazine.reallusion.com/2020/11/30/tutorial-cartoon-animator-and-after-effects-a-great-combination/)
- Jujutsu Kaisen production material shows wind effects and speed lines drawn on separate sheets — [Sakugabooru post](https://www.sakugabooru.com/post/show/241774)

### Inferences
- Code versions: impact frame = 1-3 frames of white/black flat fill with the silhouette inverted plus radial speed lines; stretch smear = scale a limb or puppet along its velocity vector for 1-2 frames; speed lines = drawn line-set sprites layered in front, animated on twos; camera shake = damped noise on camera position (not on the artwork, so no wobble) with a fast decay; follow-through = spring-damped rotation on hair/cloth/tails driven by parent velocity (use Remotion `spring()`); easing = ease-out on arrivals, hold keys, anticipate before big moves.
- Animate on twos for character parts while the camera moves smoothly on ones; the mismatch is an anime trait and avoids a floating look.

### Gaps
- No frame-count recipes for smear and impact timing from a primary source.
- Camera shake amplitudes and decay constants were not found.

## 5. Why cut-out puppets look cheap, and studio fixes

### Takeaway
Searches did not turn up one authoritative checklist. The causes below are supported by the above sources and general craft; the fixes are the layered/lighting/camera techniques in sections 1-4.

### Cited Findings
- A flat zoom of one image is not parallax; depth separation must be explicit — [hevangel spec](https://github.com/hevangel/silicon_wars_anime_girls/issues/76)
- Characters that are not lit like their background look stuck on ("sticker look") — [Yelzkizi](https://yelzkizi.org/anime-fx-blender-after-effects-tutorial/) (search summary)
- Broken or mismatched perspective between characters and background breaks immersion — [Sakuga Blog, Layout Crisis](https://blog.sakugabooru.com/2022/08/05/the-layout-crisis-the-collapse-of-animes-traditional-immersion-and-the-attemps-to-build-it-anew/)
- Over-separated layers read as cardboard cutouts; a never-settling camera reads as a screensaver — [Moonb](https://www.moonb.io/blog/2-5d-animation) (search summary)
- Technical validation is not approval: the spec requires human visual sign-off — [hevangel spec](https://github.com/hevangel/silicon_wars_anime_girls/issues/76)

### Inferences
- Checklist of cheapness tells (mine): all characters on one plane at the same scale, facing camera in a row; no contact shadow; no shared light/color; static camera or a pure zoom; no foreground or haze; uniform sharpness; flat unmasked edges; every motion on the same easing; no overlap/follow-through; visible hard-edged paper-doll joints.
- Pre-render gate idea for omni-studio: a per-shot lint that fails if (a) fewer than 3 depth planes, (b) any character lacks a contact shadow, (c) no camera motion or only zoom, (d) character scales are not derived from the ground plane, (e) no per-scene light card is applied, (f) all key characters share a depth value and a facing.
- Free AI help: generate stills with reference-locked characters, then derive depth with Depth Anything V2 locally and let the pipeline in section 1 produce the planes. Keep models local to avoid the paid-call rule.

### Gaps
- No primary source on how professional cut-out studios fix flatness; this is mostly craft inference.
