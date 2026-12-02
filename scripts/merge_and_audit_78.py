#!/usr/bin/env python3
"""
Merge Dim 1 (deterministic 78 cards) + pilot 5 cards + 5 visually-inspected part files
into the canonical 78-card 3D Expert Tarot Dataset, run strict schema/invariant audits,
and export HuggingFace-ready JSONL + image folder + summary stats.
"""

import json
import os
import shutil
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROCESSED = os.path.join(ROOT, "data/processed")
PARTS_DIR = os.path.join(PROCESSED, "parts")
IMG_SRC = os.path.join(ROOT, "data/raw/tarot-json/cards")

DIM1_PATH = os.path.join(PROCESSED, "dim1_esoteric_78.json")
PILOT_PATH = os.path.join(PROCESSED, "pilot_5_cards.json")
SKILL_DIR = os.path.join(ROOT, "skills", "esoteric-tarot-3d")
MASTER_JSON = os.path.join(SKILL_DIR, "data/processed/tarot_3d_master_78.json")
SKILL_IMG_DIR = os.path.join(SKILL_DIR, "images")

HF_DIR = os.path.join(ROOT, "dataset")
HF_JSONL = os.path.join(HF_DIR, "metadata.jsonl")
HF_JSONL_DATA = os.path.join(HF_DIR, "tarot_3d_master_78.jsonl")
HF_IMG_DIR = os.path.join(HF_DIR, "images")

PART_FILES = [
    "majors_rest.json",
    "wands_all.json",
    "cups_rest.json",
    "swords_rest.json",
    "pentacles_all.json",
]

VALID_ENUMS = {
    "element_primary": {"Fire", "Water", "Air", "Earth"},
    "primary_gaze_direction": {"left", "right", "front", "up_left", "up_right", "down_left", "down_right", "mixed", "none"},
    "body_facing": {"left", "right", "front", "back", "falling", "mixed", "none"},
    "motion_vector": {"toward_left", "toward_right", "downward_fall", "upward", "static_grounded", "static_suspended", "turbulent"},
    "spatial_openness": {"open_expansive", "constrained_enclosed", "cliff_threshold", "high_summit", "storm_chaotic", "still_plain"},
    "interpersonal_dynamic": {"solitary", "solitary_with_animal", "shared_crisis", "duel_conflict", "harmony", "hierarchy", "none"},
    "temperature": {"warm", "cold", "high_contrast", "muted_neutral"},
    "pillar": {"Mercy", "Severity", "Mildness", "Bridge_Mercy_Mildness", "Bridge_Severity_Mildness", "Bridge_Mercy_Severity"},
    "tree_node_type": {"path", "sephirah", "court_world_bridge"},
}


def load_parts():
    annotations = {}
    # Load pilot 5 cards first
    pilot = json.load(open(PILOT_PATH, encoding="utf-8"))
    for c in pilot["cards"]:
        cid = c["identity"]["id"]
        annotations[cid] = {
            "astrological_essence_zh": c["dim1_esoteric"]["astrology"].get("astrological_essence_zh", ""),
            "eastern_resonance": c["dim1_esoteric"].get("eastern_resonance", {}),
            "dim2_visual_clairvoyant": c["dim2_visual_clairvoyant"],
            "dim3_interpretation": c["dim3_interpretation"],
        }

    # Load all 5 subagent part files
    for fname in PART_FILES:
        fpath = os.path.join(PARTS_DIR, fname)
        if not os.path.exists(fpath):
            raise FileNotFoundError(f"Missing part file: {fpath}")
        pdata = json.load(open(fpath, encoding="utf-8"))
        items = pdata["cards"] if isinstance(pdata, dict) else pdata
        for item in items:
            cid = item["id"]
            if cid in annotations:
                raise ValueError(f"Duplicate annotation for {cid} in {fname}")
            annotations[cid] = item

    return annotations


def audit_card(card):
    errors = []
    cid = card["identity"]["id"]

    # Image check
    img = card["identity"]["rws_image_file"]
    if not os.path.exists(os.path.join(IMG_SRC, img)):
        errors.append(f"[{cid}] Missing image {img}")

    # Dim 1 checks
    d1 = card["dim1_esoteric"]
    if d1["element_primary"] not in VALID_ENUMS["element_primary"]:
        errors.append(f"[{cid}] Invalid element_primary: {d1['element_primary']}")
    if d1["kabbalah"]["pillar"] not in VALID_ENUMS["pillar"]:
        errors.append(f"[{cid}] Invalid pillar: {d1['kabbalah']['pillar']}")
    if d1["kabbalah"]["tree_node_type"] not in VALID_ENUMS["tree_node_type"]:
        errors.append(f"[{cid}] Invalid tree_node_type: {d1['kabbalah']['tree_node_type']}")
    if not d1["astrology"].get("astrological_essence_zh"):
        errors.append(f"[{cid}] Missing astrological_essence_zh")

    er = d1.get("eastern_resonance", {})
    if not er.get("wuxing_affinity") or not er.get("iching_hexagram_resonance"):
        errors.append(f"[{cid}] Incomplete eastern_resonance")

    # Dim 2 checks
    d2 = card["dim2_visual_clairvoyant"]
    if d2.get("verified_by_image_inspection") is not True:
        errors.append(f"[{cid}] verified_by_image_inspection is not True")
    sg = d2.get("spatial_geometry", {})
    for field in ["primary_gaze_direction", "body_facing", "motion_vector", "spatial_openness", "interpersonal_dynamic"]:
        val = sg.get(field)
        if val not in VALID_ENUMS[field]:
            errors.append(f"[{cid}] Invalid spatial_geometry.{field}: {val}")
    ca = d2.get("color_and_atmosphere", {})
    if ca.get("temperature") not in VALID_ENUMS["temperature"]:
        errors.append(f"[{cid}] Invalid temperature: {ca.get('temperature')}")
    if not ca.get("dominant_colors") or not ca.get("sensory_tone_zh"):
        errors.append(f"[{cid}] Incomplete color_and_atmosphere")
    if len(d2.get("iconography", [])) < 3:
        errors.append(f"[{cid}] Fewer than 3 iconography objects")
    if len(d2.get("clairvoyant_hooks_zh", [])) < 2:
        errors.append(f"[{cid}] Fewer than 2 clairvoyant_hooks_zh")
    if not d2.get("waite_1910_desc_excerpt"):
        errors.append(f"[{cid}] Missing waite_1910_desc_excerpt")

    # Dim 3 checks
    d3 = card["dim3_interpretation"]
    for req in ["core_archetype_zh", "core_archetype_en", "upright_core_zh", "upright_shadow_warning_zh"]:
        if not d3.get(req):
            errors.append(f"[{cid}] Missing dim3_interpretation.{req}")
    rev = d3.get("reversed_5d_matrix", {})
    for k in ["blocked", "internalized", "excessive", "delayed", "shadow_or_release"]:
        if not rev.get(k):
            errors.append(f"[{cid}] Missing reversed_5d_matrix.{k}")
    dom = d3.get("domain_slices", {})
    for k in ["love_relationship", "career_decision", "inner_psyche"]:
        if not dom.get(k):
            errors.append(f"[{cid}] Missing domain_slices.{k}")
    if len(d3.get("anti_cliche_rules_zh", [])) < 2:
        errors.append(f"[{cid}] Fewer than 2 anti_cliche_rules_zh")
    if len(d3.get("cross_card_hooks_zh", [])) < 2:
        errors.append(f"[{cid}] Fewer than 2 cross_card_hooks_zh")

    return errors


def main():
    dim1_data = json.load(open(DIM1_PATH, encoding="utf-8"))
    annotations = load_parts()

    merged_cards = []
    all_errors = []

    for base in dim1_data["cards"]:
        cid = base["identity"]["id"]
        if cid not in annotations:
            all_errors.append(f"[{cid}] Missing visual/interpretation annotation!")
            continue
        ann = annotations[cid]

        d1 = json.loads(json.dumps(base["dim1_esoteric"]))
        d1["astrology"]["astrological_essence_zh"] = ann.get("astrological_essence_zh", "")
        d1["eastern_resonance"] = ann.get("eastern_resonance", {})

        d2 = json.loads(json.dumps(ann["dim2_visual_clairvoyant"]))
        if not d2.get("waite_1910_desc_excerpt"):
            d2["waite_1910_desc_excerpt"] = base["raw_references"]["waite_1910_desc"][:450]

        card = {
            "identity": base["identity"],
            "dim1_esoteric": d1,
            "dim2_visual_clairvoyant": d2,
            "dim3_interpretation": ann["dim3_interpretation"],
        }
        all_errors.extend(audit_card(card))
        merged_cards.append(card)

    if len(merged_cards) != 78:
        all_errors.append(f"Expected 78 merged cards, got {len(merged_cards)}")

    # Global invariants
    paths = sorted(c["dim1_esoteric"]["kabbalah"]["path_number"] for c in merged_cards if c["identity"]["rank"] == "major")
    if paths != list(range(11, 33)):
        all_errors.append(f"Kabbalah paths invariant failed: {paths}")
    decans = {
        (c["dim1_esoteric"]["astrology"]["zodiac"], c["dim1_esoteric"]["astrology"]["decan_number"])
        for c in merged_cards if c["identity"]["rank"] == "pip"
    }
    if len(decans) != 36:
        all_errors.append(f"Decan invariant failed: {len(decans)} unique decans")

    if all_errors:
        print(f"❌ AUDIT FAILED with {len(all_errors)} error(s):")
        for e in all_errors[:40]:
            print("  -", e)
        sys.exit(1)

    master = {
        "schema_version": "1.0.0",
        "dataset_name": "esoteric-tarot-3d-master-78",
        "generated_at": "2026-11-29",
        "card_count": len(merged_cards),
        "provenance": {
            "primary_texts": [
                "A.E. Waite, The Pictorial Key to the Tarot (1910, Public Domain)",
                "Hermetic Order of the Golden Dawn, Book T (Public Domain)",
                "Aleister Crowley, Liber 777 (1909, via adamblvck/open_777, MIT)",
                "Tarotoo RWS Golden Dawn correspondences (MIT)"
            ],
            "image_source": "Rider-Waite-Smith scans (1971 U.S. Games printing) via metabismuth/tarot-json",
            "license": "MIT"
        },
        "cards": merged_cards,
    }

    with open(MASTER_JSON, "w", encoding="utf-8") as f:
        json.dump(master, f, ensure_ascii=False, indent=2)

    # Export HuggingFace-ready dataset folder (imagefolder metadata.jsonl + flat jsonl + images/)
    os.makedirs(HF_IMG_DIR, exist_ok=True)
    with open(HF_JSONL, "w", encoding="utf-8") as f_meta, open(HF_JSONL_DATA, "w", encoding="utf-8") as f_flat:
        for c in merged_cards:
            img_name = c["identity"]["rws_image_file"]
            shutil.copy2(os.path.join(IMG_SRC, img_name), os.path.join(HF_IMG_DIR, img_name))
            shutil.copy2(os.path.join(IMG_SRC, img_name), os.path.join(SKILL_IMG_DIR, img_name))

            row = {
                "file_name": f"images/{img_name}",
                "id": c["identity"]["id"],
                "number": c["identity"]["number"],
                "name_en": c["identity"]["name_en"],
                "name_zh": c["identity"]["name_zh"],
                "arcana": c["identity"]["arcana"],
                "suit": c["identity"]["suit"] or "major",
                "rank": c["identity"]["rank"],
                "book_t_title_en": c["dim1_esoteric"]["book_t_title_en"],
                "book_t_title_zh": c["dim1_esoteric"]["book_t_title_zh"],
                "element_primary": c["dim1_esoteric"]["element_primary"],
                "planet": c["dim1_esoteric"]["astrology"]["planet"] or "",
                "zodiac": c["dim1_esoteric"]["astrology"]["zodiac"] or "",
                "decan_number": c["dim1_esoteric"]["astrology"]["decan_number"] or 0,
                "zodiac_degrees": c["dim1_esoteric"]["astrology"]["zodiac_degrees"] or "",
                "kabbalah_pillar": c["dim1_esoteric"]["kabbalah"]["pillar"],
                "kabbalah_path_or_sephirah": (
                    f"Path {c['dim1_esoteric']['kabbalah']['path_number']} ({c['dim1_esoteric']['kabbalah']['hebrew_letter_name']})"
                    if c["dim1_esoteric"]["kabbalah"].get("path_number")
                    else (
                        f"Sephirah {c['dim1_esoteric']['kabbalah']['sephirah_number']} ({c['dim1_esoteric']['kabbalah']['sephirah_name']})"
                        if c["dim1_esoteric"]["kabbalah"].get("sephirah_number")
                        else f"Court ({c['dim1_esoteric']['kabbalah']['four_worlds']})"
                    )
                ),
                "gaze_direction": c["dim2_visual_clairvoyant"]["spatial_geometry"]["primary_gaze_direction"],
                "body_facing": c["dim2_visual_clairvoyant"]["spatial_geometry"]["body_facing"],
                "motion_vector": c["dim2_visual_clairvoyant"]["spatial_geometry"]["motion_vector"],
                "figure_count": c["dim2_visual_clairvoyant"]["spatial_geometry"]["figure_count"],
                "temperature": c["dim2_visual_clairvoyant"]["color_and_atmosphere"]["temperature"],
                "verified_by_image_inspection": c["dim2_visual_clairvoyant"]["verified_by_image_inspection"],
                "dim1_esoteric_json": json.dumps(c["dim1_esoteric"], ensure_ascii=False),
                "dim2_visual_clairvoyant_json": json.dumps(c["dim2_visual_clairvoyant"], ensure_ascii=False),
                "dim3_interpretation_json": json.dumps(c["dim3_interpretation"], ensure_ascii=False),
            }
            f_meta.write(json.dumps(row, ensure_ascii=False) + "\n")
            f_flat.write(json.dumps(c, ensure_ascii=False) + "\n")

    # Compute killer dataset stats!
    gaze_counts = Counter(c["dim2_visual_clairvoyant"]["spatial_geometry"]["primary_gaze_direction"] for c in merged_cards)
    facing_counts = Counter(c["dim2_visual_clairvoyant"]["spatial_geometry"]["body_facing"] for c in merged_cards)
    elem_counts = Counter(c["dim1_esoteric"]["element_primary"] for c in merged_cards)
    temp_counts = Counter(c["dim2_visual_clairvoyant"]["color_and_atmosphere"]["temperature"] for c in merged_cards)
    total_icons = sum(len(c["dim2_visual_clairvoyant"]["iconography"]) for c in merged_cards)
    total_hooks = sum(len(c["dim2_visual_clairvoyant"]["clairvoyant_hooks_zh"]) for c in merged_cards)
    total_anti = sum(len(c["dim3_interpretation"]["anti_cliche_rules_zh"]) for c in merged_cards)

    print("🎉 FULL 78-CARD AUDIT PASSED (0 errors)!")
    print(f"  Master JSON:   {MASTER_JSON}")
    print(f"  HF ImageFolder:{HF_JSONL} + {len(os.listdir(HF_IMG_DIR))} images")
    print(f"  Total annotated iconography objects: {total_icons}")
    print(f"  Total clairvoyant visual hooks:      {total_hooks}")
    print(f"  Total anti-cliche guardrails:        {total_anti}")
    print(f"  Element distribution:  {dict(elem_counts)}")
    print(f"  Body facing (78 RWS):  {dict(facing_counts)}")
    print(f"  Gaze direction (78):   {dict(gaze_counts)}")
    print(f"  Color temperature:     {dict(temp_counts)}")


if __name__ == "__main__":
    main()
