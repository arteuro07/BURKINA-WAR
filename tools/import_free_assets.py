#!/usr/bin/env python3
"""Download a small, license-audited starter set of CC0 GLB assets for BURKINA WAR."""
import json
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "imported"
BASE = "https://raw.githubusercontent.com/Touhid-HZ/shooter-asset-library/main/"
MANIFEST_URL = BASE + "assets/manifest.json"
MAX_TOTAL_BYTES = 45 * 1024 * 1024
MAX_FILE_BYTES = 4 * 1024 * 1024

# Curated quotas keep the first Android build small. Sci-fi assets are excluded.
RULES = {
    "weapons": (10, ("rifle", "pistol", "gun", "weapon", "shotgun", "sniper")),
    "characters": (6, ("character", "soldier", "human", "survivor", "person")),
    "enemies": (4, ("enemy", "zombie", "monster")),
    "vehicles": (8, ("car", "truck", " jeep", "van", "motorcycle", "vehicle", "tank")),
    "buildings": (10, ("house", "building", "hut", "wall", "door", "window", "roof", "barrack")),
    "nature": (12, ("tree", "plant", "rock", "bush", "grass", "cactus", "palm")),
    "props": (10, ("barrel", "crate", "box", "fence", "barrier", "road", "sign", "market", "chair", "table")),
}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "BURKINA-WAR-asset-import/1.0"})
    with urllib.request.urlopen(req, timeout=45) as response:
        return response.read()

manifest = json.loads(fetch(MANIFEST_URL).decode("utf-8"))
selected = []
for category, (quota, keywords) in RULES.items():
    candidates = [item for item in manifest
                  if item.get("category") == category and item.get("license") == "CC0"]
    candidates.sort(key=lambda item: (
        -sum(1 for word in keywords if word.strip() in item.get("name", "").lower()),
        item.get("name", "")
    ))
    selected.extend(candidates[:quota])

OUT.mkdir(parents=True, exist_ok=True)
total = 0
downloaded = []
for item in selected:
    source = item["src"]
    filename = pathlib.PurePosixPath(source).name
    category = item["category"]
    destination = OUT / category / filename
    if destination.exists():
        size = destination.stat().st_size
        if size <= MAX_FILE_BYTES:
            total += size
            downloaded.append({**item, "local_path": destination.relative_to(ROOT).as_posix(), "bytes": size})
            continue
        destination.unlink()
    if total >= MAX_TOTAL_BYTES:
        print("Budget total atteint; arrêt de l'import.")
        break
    try:
        data = fetch(BASE + source)
        if len(data) > MAX_FILE_BYTES or total + len(data) > MAX_TOTAL_BYTES:
            print(f"SKIP taille: {filename} ({len(data)} octets)")
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
        total += len(data)
        downloaded.append({**item, "local_path": destination.relative_to(ROOT).as_posix(), "bytes": len(data)})
        print(f"OK {category}/{filename} ({len(data)} octets)")
    except Exception as exc:
        print(f"WARN {source}: {exc}")

if len(downloaded) < 15:
    raise SystemExit(f"Import incomplet: seulement {len(downloaded)} modèles récupérés.")

(OUT / "asset_manifest.json").write_text(
    json.dumps({
        "source": "https://github.com/Touhid-HZ/shooter-asset-library",
        "license": "CC0 1.0 for the selected 3D models, as stated by the source repository",
        "count": len(downloaded),
        "total_bytes": total,
        "assets": downloaded
    }, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8"
)
(OUT / "ATTRIBUTION_SOURCE.txt").write_text(
    "Selected GLB models sourced from Touhid-HZ/shooter-asset-library.\n"
    "The upstream repository states that its models originate from CC0 packs by Kenney and Quaternius.\n"
    "No attribution is required under CC0; source credit is retained here for provenance.\n"
    "Upstream license and attribution: https://github.com/Touhid-HZ/shooter-asset-library\n",
    encoding="utf-8"
)
print(f"IMPORT OK: {len(downloaded)} modèles, {total} octets.")
