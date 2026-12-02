#!/usr/bin/env python3
"""
Deterministic validator and 3D spread-analysis demo for the Esoteric Tarot 3D Dataset.
Checks:
  1. Required keys, enum values, and structural completeness against schema rules.
  2. Image file existence in data/raw/tarot-json/cards/.
  3. Golden Dawn esoteric consistency (Major path numbers 11-32, Minor sephirah 1-10, Court dual elements).
  4. Runs a live 3-card spread demo computing BOTH:
     - Golden Dawn Elemental Dignities (pairwise + triad score)
     - Visual / Clairvoyant Cross-Card Sightline & Motion Interaction
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PILOT_PATH = os.path.join(ROOT, "data/processed/pilot_5_cards.json")
DIGNITY_PATH = os.path.join(ROOT, "skills/esoteric-tarot-3d/data/processed/elemental_dignities_rules.json")
IMAGE_DIR = os.path.join(ROOT, "data/raw/tarot-json/cards")


def validate_dataset(data):
    errors = []
    cards = data.get("cards", [])
    if not cards:
        errors.append("Dataset has no cards.")
        return errors

    seen_ids = set()
    valid_elements = {"Fire", "Water", "Air", "Earth"}
    valid_gaze = {"left", "right", "front", "up_left", "up_right", "down_left", "down_right", "mixed", "none"}

    for c in cards:
        cid = c.get("identity", {}).get("id", "<missing>")
        if cid in seen_ids:
            errors.append(f"Duplicate card id: {cid}")
        seen_ids.add(cid)

        # 1. Image check
        img_file = c["identity"]["rws_image_file"]
        img_path = os.path.join(IMAGE_DIR, img_file)
        if not os.path.exists(img_path):
            errors.append(f"[{cid}] Missing RWS image: {img_path}")

        # 2. Dim 1 Esoteric check
        d1 = c["dim1_esoteric"]
        if d1["element_primary"] not in valid_elements:
            errors.append(f"[{cid}] Invalid primary element: {d1['element_primary']}")
        rank = c["identity"]["rank"]
        kab = d1["kabbalah"]
        if rank == "major":
            if not (11 <= (kab.get("path_number") or 0) <= 32):
                errors.append(f"[{cid}] Major arcana missing valid Kabbalah path (11-32)")
            if not kab.get("hebrew_letter"):
                errors.append(f"[{cid}] Major arcana missing Hebrew letter")
        elif rank == "pip":
            if not (2 <= (kab.get("sephirah_number") or 0) <= 10):
                errors.append(f"[{cid}] Minor pip missing valid Sephirah (2-10)")
            if d1["astrology"]["attribution_type"] != "decan":
                errors.append(f"[{cid}] Minor pip should use decan attribution")
        elif rank == "court":
            if not d1.get("court_dual_element"):
                errors.append(f"[{cid}] Court card missing court_dual_element")

        # 3. Dim 2 Visual check
        d2 = c["dim2_visual_clairvoyant"]
        if not d2.get("verified_by_image_inspection"):
            errors.append(f"[{cid}] Not verified by image inspection")
        sg = d2["spatial_geometry"]
        if sg["primary_gaze_direction"] not in valid_gaze:
            errors.append(f"[{cid}] Invalid gaze direction: {sg['primary_gaze_direction']}")
        if len(d2.get("iconography", [])) < 3:
            errors.append(f"[{cid}] Fewer than 3 iconography objects")

        # 4. Dim 3 Interpretation & Anti-cliche check
        d3 = c["dim3_interpretation"]
        rev = d3.get("reversed_5d_matrix", {})
        for k in ["blocked", "internalized", "excessive", "delayed", "shadow_or_release"]:
            if not rev.get(k):
                errors.append(f"[{cid}] Missing reversed_5d_matrix.{k}")
        if len(d3.get("anti_cliche_rules_zh", [])) < 2:
            errors.append(f"[{cid}] Fewer than 2 anti_cliche_rules_zh")

    return errors


def analyze_three_card_spread(cards_by_id, dignity_rules, spread_ids):
    spread = [cards_by_id[cid] for cid in spread_ids]
    left, center, right = spread
    matrix = dignity_rules["matrix"]

    e_left = left["dim1_esoteric"]["element_primary"]
    e_center = center["dim1_esoteric"]["element_primary"]
    e_right = right["dim1_esoteric"]["element_primary"]

    rel_lc = matrix[e_center][e_left]
    rel_rc = matrix[e_center][e_right]
    total_score = rel_lc["weight"] + rel_rc["weight"]

    dignity_status = None
    for rule in dignity_rules["triad_summary_rules"]:
        if total_score >= rule["min_score"]:
            dignity_status = rule
            break

    # Cross-card visual sightline analysis (purely deterministic from dim2!)
    g_l = left["dim2_visual_clairvoyant"]["spatial_geometry"]
    g_c = center["dim2_visual_clairvoyant"]["spatial_geometry"]
    g_r = right["dim2_visual_clairvoyant"]["spatial_geometry"]

    visual_signals = []
    if g_l["motion_vector"] == "toward_left":
        visual_signals.append(
            f"左牌【{left['identity']['name_zh']}】朝画面左侧高速离去（背离中心牌），视觉上呈现‘急着冲出局外 / 远离现状’的拉力。"
        )
    if "left" in g_c["primary_gaze_direction"] and g_c["body_facing"] == "left":
        visual_signals.append(
            f"中牌【{center['identity']['name_zh']}】身体朝左、视线落在左下方，完全背对右牌【{right['identity']['name_zh']}】，形成强烈的‘沉溺过往 / 忽视眼前出路’视觉盲区。"
        )
    if "left" in g_r["primary_gaze_direction"] and g_r["body_facing"] == "left":
        light = right["dim2_visual_clairvoyant"]["color_and_atmosphere"]["light_source"]
        visual_signals.append(
            f"右牌【{right['identity']['name_zh']}】面朝左侧（光束/视线直指中心牌背后，光源={light}），正在直接照亮中牌背对而不愿看到的转机与退路。"
        )

    return {
        "spread": [
            f"{c['identity']['name_zh']} ({c['identity']['name_en']}) [{c['dim1_esoteric']['element_primary']}]"
            for c in spread
        ],
        "golden_dawn_dignity": {
            "center_card": center["identity"]["name_zh"],
            "left_interaction": f"{e_left} ↔ {e_center}: {rel_lc['label_zh']} (weight={rel_lc['weight']})",
            "right_interaction": f"{e_right} ↔ {e_center}: {rel_rc['label_zh']} (weight={rel_rc['weight']})",
            "net_score": total_score,
            "status": dignity_status["label_zh"],
            "note": dignity_status["note_zh"]
        },
        "kabbalah_map": [
            {
                "card": c["identity"]["name_zh"],
                "pillar": c["dim1_esoteric"]["kabbalah"]["pillar"],
                "node": (
                    f"Sephirah {c['dim1_esoteric']['kabbalah']['sephirah_number']} ({c['dim1_esoteric']['kabbalah']['sephirah_name']})"
                    if c["dim1_esoteric"]["kabbalah"].get("sephirah_number")
                    else (
                        f"Path {c['dim1_esoteric']['kabbalah']['path_number']} ({c['dim1_esoteric']['kabbalah']['hebrew_letter_name']})"
                        if c["dim1_esoteric"]["kabbalah"].get("path_number")
                        else f"Court / {c['dim1_esoteric']['kabbalah'].get('four_worlds')}"
                    )
                )
            }
            for c in spread
        ],
        "visual_clairvoyant_sightlines": visual_signals
    }


def main():
    data = json.load(open(PILOT_PATH, encoding="utf-8"))
    dignity = json.load(open(DIGNITY_PATH, encoding="utf-8"))

    errors = validate_dataset(data)
    if errors:
        print("❌ VALIDATION FAILED:")
        for e in errors:
            print("  -", e)
        sys.exit(1)

    print(f"✅ VALIDATION PASSED: {len(data['cards'])} cards checked (Esoteric + Visual + Anti-Cliche + Image Paths).")

    cards_by_id = {c["identity"]["id"]: c for c in data["cards"]}
    demo = analyze_three_card_spread(cards_by_id, dignity, ["swords_12", "cups_05", "major_09"])
    print("\n=== DETERMINISTIC 3D SPREAD ANALYSIS DEMO ===")
    print(json.dumps(demo, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
