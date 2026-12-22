#!/usr/bin/env python3
"""Validate the downloaded GLB starter pack and its manifest."""
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IMPORT_DIR = ROOT / "assets" / "imported"
MANIFEST = IMPORT_DIR / "asset_manifest.json"
MIN_ASSETS = 40

if not MANIFEST.is_file():
    raise SystemExit("ERROR: asset_manifest.json is missing")

data = json.loads(MANIFEST.read_text(encoding="utf-8"))
assets = data.get("assets", [])
if len(assets) < MIN_ASSETS:
    raise SystemExit(f"ERROR: expected at least {MIN_ASSETS} assets, got {len(assets)}")

categories = {}
total = 0
errors = []
for item in assets:
    rel = item.get("local_path", "")
    path = ROOT / rel
    category = item.get("category", "uncategorized")
    categories[category] = categories.get(category, 0) + 1
    if not path.is_file():
        errors.append(f"missing: {rel}")
        continue
    size = path.stat().st_size
    total += size
    if size < 12:
        errors.append(f"too small to be GLB: {rel}")
        continue
    with path.open("rb") as stream:
        magic, version, declared_length = struct.unpack("<4sII", stream.read(12))
    if magic != b"glTF" or version != 2:
        errors.append(f"invalid GLB header: {rel}")
    elif declared_length != size:
        errors.append(f"GLB length mismatch: {rel} (header={declared_length}, file={size})")

required = {"weapons", "characters", "vehicles", "buildings", "nature", "props"}
missing_categories = sorted(required - set(categories))
if missing_categories:
    errors.append("missing categories: " + ", ".join(missing_categories))

if errors:
    raise SystemExit("ASSET VALIDATION FAILED:\n- " + "\n- ".join(errors))

print(f"ASSET VALIDATION OK: {len(assets)} GLB files, {total} bytes")
print("Categories: " + ", ".join(f"{key}={value}" for key, value in sorted(categories.items())))
