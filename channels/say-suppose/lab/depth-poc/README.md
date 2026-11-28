# Depth POC (2026-11-28)

Drawing-board test for giving Say Suppose shots real depth after the muscles film's G2 cut felt "almost 2D".
Lab code only: not the kit, not a pipeline step. Same moment (Gran explains, Scarf listens, platform set), 12 s, three ways:

- `src/DepthA.tsx`: code-only 2.5D on the old painted plate with the kit's puppets (parallax layers, near occluders,
  lens blur, bloom, rim, shafts, grain). Renders with the kit's own node_modules.
- `src/DepthB.tsx`: a real 3D set built from primitives in three.js (`@remotion/three`), kit puppets projected in.
- `src/DepthC.tsx` + `split_layers.py` + `split_front_back.py`: a GPT Image 2.6 still, depth from Depth Anything V2
  Small, split into a back plate (front inpainted) and a front cut-out, each drawn as a depth-displaced mesh; the
  camera moves inside the image.

B and C need three.js packages that are not in the kit (`three@0.169.0`, `@react-three/fiber@8.17.10`,
`@react-three/postprocessing@2.16.3`, `postprocessing@6.36.4`, `@remotion/three@4.0.484`); the POC used a scratch
node project with a `remotion.config.ts` that aliases `@suppose/kit`, `remotion` and `react` to one copy, and
`--gl=angle`. Media (hero stills, layers, renders) is not in git.
