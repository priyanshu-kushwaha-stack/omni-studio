"""Depth POC option C: split one still into depth layers for a parallax shot.

Runs Depth Anything V2 Small on the image, cuts it into N bands at the given depth cuts, and writes one RGBA PNG
per band, far to near. Band k is opaque wherever the scene is at band k's depth or nearer; where a nearer band
covers it, its colours are filled from its own pixels (OpenCV Telea inpaint at reduced size, then upsampled), so a
moving camera shows plausible background instead of a hole or a ghost. Edges are feathered a few pixels.

Usage (in .venv-media, isolated):
  .venv-media/bin/python -I split_layers.py <image> <out_dir> --cuts 0.35 0.6 0.82
Cuts are on the normalised depth map (0 = far, 1 = near). Also writes depth.png and layers.json.
Lab code: not the kit.
"""

import argparse
import json
from pathlib import Path

import cv2
import numpy as np
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

MODEL = "depth-anything/Depth-Anything-V2-Small-hf"


def depth_map(img: Image.Image) -> np.ndarray:
    proc = AutoImageProcessor.from_pretrained(MODEL)
    model = AutoModelForDepthEstimation.from_pretrained(MODEL).eval()
    with torch.no_grad():
        out = model(**proc(images=img, return_tensors="pt")).predicted_depth
    d = torch.nn.functional.interpolate(out[None], size=img.size[::-1], mode="bicubic", align_corners=False)[0, 0]
    d = d.numpy()
    lo, hi = np.percentile(d, 1), np.percentile(d, 99.5)
    return np.clip((d - lo) / (hi - lo), 0, 1)  # relative inverse depth: 1 = near


def fill(rgb: np.ndarray, hole: np.ndarray, scale: int = 4) -> np.ndarray:
    """Inpaint `hole` (bool) from the rest; done small and upsampled, since filled areas sit behind and blur."""
    h, w = hole.shape
    small = cv2.resize(rgb, (w // scale, h // scale), interpolation=cv2.INTER_AREA)
    hs = cv2.resize(hole.astype(np.uint8) * 255, (w // scale, h // scale), interpolation=cv2.INTER_NEAREST)
    hs = cv2.dilate(hs, np.ones((5, 5), np.uint8))
    painted = cv2.inpaint(small, hs, 9, cv2.INPAINT_TELEA)
    up = cv2.resize(painted, (w, h), interpolation=cv2.INTER_CUBIC)
    up = cv2.GaussianBlur(up, (0, 0), 3)
    out = rgb.copy()
    out[hole] = up[hole]
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("out")
    ap.add_argument("--cuts", type=float, nargs="+", required=True)
    ap.add_argument("--feather", type=float, default=2.5)
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    img = Image.open(a.image).convert("RGB")
    rgb = np.array(img)
    d = depth_map(img)
    Image.fromarray((d * 255).astype(np.uint8)).save(out / "depth.png")
    cuts = [0.0, *sorted(a.cuts)]
    layers = []
    for k, lo in enumerate(cuts):
        hi = cuts[k + 1] if k + 1 < len(cuts) else 2.0
        nearer = d >= hi  # covered by a nearer band: fill it from this band's own pixels
        col = fill(rgb, nearer) if nearer.any() and k + 1 < len(cuts) else rgb
        alpha = (d >= lo).astype(np.float32) if k else np.ones_like(d, dtype=np.float32)
        if k:
            # grow the band slightly so its edge overlaps the band behind, then feather
            alpha = cv2.dilate(alpha, np.ones((3, 3), np.uint8))
            alpha = cv2.GaussianBlur(alpha, (0, 0), a.feather)
        rgba = np.dstack([col, (alpha * 255).astype(np.uint8)])
        name = f"layer{k}.png"
        Image.fromarray(rgba).save(out / name)
        mid = float(np.median(d[(d >= lo) & (d < hi)])) if ((d >= lo) & (d < hi)).any() else lo
        layers.append({"src": name, "from": lo, "to": min(hi, 1.0), "depth": round(mid, 3)})
    (out / "layers.json").write_text(json.dumps({"size": img.size, "layers": layers}, indent=1))
    print(json.dumps(layers))


if __name__ == "__main__":
    main()
