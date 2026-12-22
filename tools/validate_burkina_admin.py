#!/usr/bin/env python3
"""Validate the Burkina Faso 2025 administrative gazetteer."""
import json
from pathlib import Path

path = Path("data/burkina_faso_admin_2025.json")
data = json.loads(path.read_text(encoding="utf-8"))
regions = data["regions"]
province_count = sum(len(region["provinces"]) for region in regions)
department_count = sum(
    len(province["departments"])
    for region in regions
    for province in region["provinces"]
)
assert len(regions) == data["administrative_totals"]["regions"] == 17
assert province_count == data["administrative_totals"]["provinces"] == 47
assert department_count == data["administrative_totals"]["departments_listed_in_annex"] == 351
assert data["administrative_totals"]["departments_stated_in_decree_article_1"] == 350
assert data.get("data_quality_note"), "The official count discrepancy must remain documented."

region_names = [region["name"] for region in regions]
assert len(region_names) == len(set(region_names)), "Duplicate region name"
province_names = [
    (region["name"], province["name"])
    for region in regions
    for province in region["provinces"]
]
assert len(province_names) == len(set(province_names)), "Duplicate province within region"

for region in regions:
    assert region["name"] and region["capital"] and region["provinces"]
    for province in region["provinces"]:
        assert province["name"] and province["capital"] and province["departments"]
        assert all(isinstance(name, str) and name.strip() for name in province["departments"])

print(
    f"Burkina Faso gazetteer OK: {len(regions)} regions, "
    f"{province_count} provinces, {department_count} annex entries. "
    "Official decree article count discrepancy (350 vs 351) is documented."
)
