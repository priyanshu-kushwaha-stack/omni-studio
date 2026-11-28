"""Depth POC option C, v2: split a still into a back plate and a front cut-out, each with its own depth map.

Front = whatever stands proud of the surface behind it: characters (nearer than the floor/wall median of their row)
and anything nearer than --near (foreground props). Back = the image with the front painted out (colour and depth
both filled), so a moving camera shows set, not holes. The two are drawn as depth-displaced meshes (DepthC.tsx):
smooth parallax across floors and walls, and clean edges where characters and props stand in front.

Usage (.venv-media, isolated; reads depth.png written by split_layers.py):
  .venv-media/bin/python -I split_front_back.py <image> <depth.png> <out_dir> [--near 0.8] [--lift 0.07]
Lab code: not the kit.
"""

import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage


def fill(arr: np.ndarray, hole: np.ndarray, scale: int = 4, blur: float = 3) -> np.ndarray:
    h, w = hole.shape
    small = cv2.resize(arr, (w // scale, h // scale), interpolation=cv2.INTER_AREA)
    hs = cv2.resize(hole.astype(np.uint8) * 255, (w // scale, h // scale), interpolation=cv2.INTER_NEAREST)
    painted = cv2.inpaint(small, cv2.dilate(hs, np.ones((5, 5), np.uint8)), 12, cv2.INPAINT_TELEA)
    up = cv2.GaussianBlur(cv2.resize(painted, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), blur)
    out = arr.copy()
    out[hole] = up[hole]
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("depth")
    ap.add_argument("out")
    ap.add_argument("--near", type=float, default=0.8, help="everything nearer than this is front")
    ap.add_argument("--lift", type=float, default=0.07, help="how far above its row's surface a pixel must be")
    ap.add_argument("--min-area", type=float, default=0.004, help="drop front blobs smaller than this frame share")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    rgb = np.array(Image.open(a.image).convert("RGB"))
    d = np.array(Image.open(a.depth).convert("L")).astype(np.float32) / 255
    h, w = d.shape
    # the surface behind: a smooth per-row level (median of the row, smoothed down the frame)
    row = ndimage.gaussian_filter1d(np.median(d, axis=1), h / 40)
    proud = d > row[:, None] + a.lift
    front = proud | (d > a.near)
    front = ndimage.binary_opening(front, iterations=2)
    lab, n = ndimage.label(front)
    sizes = ndimage.sum(front, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= a.min_area * h * w])
    front = ndimage.binary_fill_holes(keep)
    # back: paint the front out of colour and depth
    hole = cv2.dilate(front.astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)
    back = fill(rgb, hole)
    back_d = fill((d * 255).astype(np.uint8), hole, blur=8)
    # front: the original pixels, feathered alpha; its depth pushed outward so edge pixels keep the subject's depth
    alpha = cv2.GaussianBlur(cv2.dilate(front.astype(np.float32), np.ones((3, 3), np.uint8)), (0, 0), 1.5)
    # inside the cut-out every pixel takes the nearest depth around it, so soft depth at the silhouette (the model
    # blends subject and floor there) cannot pull edge pixels back into spikes; subjects read as near-planar cards
    front_d = ndimage.grey_dilation((d * 255).astype(np.uint8) * front, size=(31, 31))
    front_d = cv2.GaussianBlur(front_d.astype(np.float32), (0, 0), 4)
    Image.fromarray(back).save(out / "back.png")
    Image.fromarray(back_d).save(out / "back_depth.png")
    Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)])).save(out / "front.png")
    Image.fromarray(front_d.astype(np.uint8)).save(out / "front_depth.png")
    Image.fromarray((front * 255).astype(np.uint8)).save(out / "front_mask.png")
    print(f"front share {front.mean():.3f}")


if __name__ == "__main__":
    main()
