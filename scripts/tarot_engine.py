#!/usr/bin/env python3
"""
Deterministic 3D Esoteric Tarot Engine (CLI).
Zero third-party dependencies — Python 3 stdlib only.

Supports:
  1. draw    — Cryptographically secure (secrets) shuffle & spread draw (optional --seed, --with-iching)
  2. manual  — Analyze physical deck cards drawn by the user (supports CN/EN names, IDs, :rev suffix)
  3. lookup  — Inspect any card's full 3D esoteric/visual/interpretation profile or filter by attribute
  4. journal — List, verify outcome (验卦回填), and compute long-term personal pattern statistics

draw / manual / lookup take --lang en|zh (default en): the output then carries one language only.
"""

import argparse
import csv
import datetime
import json
import os
import random
import re
import secrets
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASTER_PATH = os.path.join(ROOT, "data/processed/tarot_3d_master_78.json")
DIGNITY_PATH = os.path.join(ROOT, "data/processed/elemental_dignities_rules.json")
WILHELM_CSV = os.path.join(ROOT, "data/raw/iching-wilhelm-dataset/data/iching_wilhelm_translation.csv")
JOURNAL_DIR = os.path.join(ROOT, "journal")
IMAGE_DIR = os.path.join(ROOT, "dataset", "images")
JOURNAL_JSONL = os.path.join(JOURNAL_DIR, "readings.jsonl")

SPREADS = {
    "daily": {
        "name_zh": "每日一牌（单牌指引）",
        "name_en": "Daily Single Card",
        "positions": [
            {"index": 1, "label_zh": "今日核心能量与观察点", "label_en": "Core Energy & Focal Point"}
        ]
    },
    "three_card": {
        "name_zh": "经典三牌阵（过去—现在—未来 / 成因—核心—趋势）",
        "name_en": "Three-Card Spread (Past / Present / Future)",
        "positions": [
            {"index": 1, "label_zh": "左：过去 / 显性成因", "label_en": "Left: Past / Root Cause"},
            {"index": 2, "label_zh": "中：当下 / 核心张力", "label_en": "Center: Present / Core Tension"},
            {"index": 3, "label_zh": "右：趋势 / 破局走向", "label_en": "Right: Trajectory / Advice"}
        ]
    },
    "choice": {
        "name_zh": "二选一决策阵（5 张）",
        "name_en": "Two-Path Choice Spread (5 Cards)",
        "positions": [
            {"index": 1, "label_zh": "核心现状与纠结点", "label_en": "Current State"},
            {"index": 2, "label_zh": "选项 A 的过程与阻力", "label_en": "Option A: Process"},
            {"index": 3, "label_zh": "选项 A 的阶段结果", "label_en": "Option A: Outcome"},
            {"index": 4, "label_zh": "选项 B 的过程与阻力", "label_en": "Option B: Process"},
            {"index": 5, "label_zh": "选项 B 的阶段结果", "label_en": "Option B: Outcome"}
        ]
    },
    "relationship": {
        "name_zh": "关系镜像阵（5 张）",
        "name_en": "Relationship Mirror Spread (5 Cards)",
        "positions": [
            {"index": 1, "label_zh": "你的真实状态与期待", "label_en": "Your State"},
            {"index": 2, "label_zh": "对方的真实状态与防线", "label_en": "Their State"},
            {"index": 3, "label_zh": "关系当下的核心纽带/张力", "label_en": "Shared Dynamic"},
            {"index": 4, "label_zh": "被忽视的盲区或阻力", "label_en": "Blindspot / Friction"},
            {"index": 5, "label_zh": "近期发展与行动建议", "label_en": "Near-Term Trajectory"}
        ]
    },
    "celtic_cross": {
        "name_zh": "凯尔特十字（10 张深度全盘）",
        "name_en": "Celtic Cross (10 Cards)",
        "positions": [
            {"index": 1, "label_zh": "核心现状", "label_en": "Present Situation"},
            {"index": 2, "label_zh": "横向阻力/交叉影响", "label_en": "Crossing Challenge"},
            {"index": 3, "label_zh": "潜意识根基", "label_en": "Subconscious Foundation"},
            {"index": 4, "label_zh": "近期过去", "label_en": "Recent Past"},
            {"index": 5, "label_zh": "显意识目标/高阶可能", "label_en": "Crown / Conscious Aim"},
            {"index": 6, "label_zh": "即将到来的能量", "label_en": "Near Future"},
            {"index": 7, "label_zh": "自我定位与态度", "label_en": "Self / Attitude"},
            {"index": 8, "label_zh": "外部环境与他人", "label_en": "Environment"},
            {"index": 9, "label_zh": "内心希望与恐惧", "label_en": "Hopes & Fears"},
            {"index": 10, "label_zh": "综合结果", "label_en": "Outcome"}
        ]
    }
}

# Standard King Wen binary (bottom line -> top line, 1=Yang, 0=Yin) lookup for 3-coin I Ching cast
TRIGRAM_BIN = {
    (1, 1, 1): ("乾", "天"), (0, 0, 0): ("坤", "地"), (1, 0, 0): ("震", "雷"), (0, 1, 1): ("巽", "风"),
    (0, 1, 0): ("坎", "水"), (1, 0, 1): ("离", "火"), (0, 0, 1): ("艮", "山"), (1, 1, 0): ("兑", "泽"),
}
KING_WEN = {
    (1,1,1,1,1,1): (1, "乾为天"), (0,0,0,0,0,0): (2, "坤为地"), (1,0,0,0,1,0): (3, "水雷屯"), (0,1,0,0,0,1): (4, "山水蒙"),
    (1,1,1,0,1,0): (5, "水天需"), (0,1,0,1,1,1): (6, "天水讼"), (0,1,0,0,0,0): (7, "地水师"), (0,0,0,0,1,0): (8, "水地比"),
    (1,1,1,0,1,1): (9, "风天小畜"), (1,1,0,1,1,1): (10, "天泽履"), (1,1,1,0,0,0): (11, "地天泰"), (0,0,0,1,1,1): (12, "天地否"),
    (1,0,1,1,1,1): (13, "天火同人"), (1,1,1,1,0,1): (14, "火天大有"), (0,0,1,0,0,0): (15, "地山谦"), (0,0,0,1,0,0): (16, "雷地豫"),
    (1,0,0,1,1,0): (17, "泽雷随"), (0,1,1,0,0,1): (18, "山风蛊"), (1,1,0,0,0,0): (19, "地泽临"), (0,0,0,0,1,1): (20, "风地观"),
    (1,0,0,1,0,1): (21, "火雷噬嗑"), (1,0,1,0,0,1): (22, "山火贲"), (0,0,0,0,0,1): (23, "山地剥"), (1,0,0,0,0,0): (24, "地雷复"),
    (1,0,0,1,1,1): (25, "天雷无妄"), (1,1,1,0,0,1): (26, "山天大畜"), (1,0,0,0,0,1): (27, "山雷颐"), (0,1,1,1,1,0): (28, "泽风大过"),
    (0,1,0,0,1,0): (29, "坎为水"), (1,0,1,1,0,1): (30, "离为火"), (0,0,1,1,1,0): (31, "泽山咸"), (0,1,1,1,0,0): (32, "雷风恒"),
    (0,0,1,1,1,1): (33, "天山遁"), (1,1,1,1,0,0): (34, "雷天大壮"), (0,0,0,1,0,1): (35, "火地晋"), (1,0,1,0,0,0): (36, "地火明夷"),
    (1,0,1,0,1,1): (37, "风火家人"), (1,1,0,1,0,1): (38, "火泽睽"), (0,0,1,0,1,0): (39, "水山蹇"), (0,1,0,1,0,0): (40, "雷水解"),
    (1,1,0,0,0,1): (41, "山泽损"), (1,0,0,0,1,1): (42, "风雷益"), (1,1,1,1,1,0): (43, "泽天夬"), (0,1,1,1,1,1): (44, "天风姤"),
    (0,0,0,1,1,0): (45, "泽地萃"), (0,1,1,0,0,0): (46, "地风升"), (0,1,0,1,1,0): (47, "泽水困"), (0,1,1,0,1,0): (48, "水风井"),
    (1,0,1,1,1,0): (49, "泽火革"), (0,1,1,1,0,1): (50, "火风鼎"), (1,0,0,1,0,0): (51, "震为雷"), (0,0,1,0,0,1): (52, "艮为山"),
    (0,0,1,0,1,1): (53, "风山渐"), (1,1,0,1,0,0): (54, "雷泽归妹"), (1,0,1,1,0,0): (55, "雷火丰"), (0,0,1,1,0,1): (56, "火山旅"),
    (0,1,1,0,1,1): (57, "巽为风"), (1,1,0,1,1,0): (58, "兑为泽"), (0,1,0,0,1,1): (59, "风水涣"), (1,1,0,0,1,0): (60, "水泽节"),
    (1,1,0,0,1,1): (61, "风泽中孚"), (0,0,1,1,0,0): (62, "雷山小过"), (1,0,1,0,1,0): (63, "水火既济"), (0,1,0,1,0,1): (64, "火水未济"),
}


HEXAGRAM_EN = {
    1: "Qian (The Creative)", 2: "Kun (The Receptive)", 3: "Zhun (Difficulty at the Beginning)", 4: "Meng (Youthful Folly)",
    5: "Xu (Waiting)", 6: "Song (Conflict)", 7: "Shi (The Army)", 8: "Bi (Holding Together)",
    9: "Xiao Xu (The Taming Power of the Small)", 10: "Lu (Treading)", 11: "Tai (Peace)", 12: "Pi (Standstill)",
    13: "Tong Ren (Fellowship with Men)", 14: "Da You (Possession in Great Measure)", 15: "Qian (Modesty)", 16: "Yu (Enthusiasm)",
    17: "Sui (Following)", 18: "Gu (Work on What Has Been Spoiled)", 19: "Lin (Approach)", 20: "Guan (Contemplation)",
    21: "Shi He (Biting Through)", 22: "Bi (Grace)", 23: "Bo (Splitting Apart)", 24: "Fu (Return)",
    25: "Wu Wang (Innocence)", 26: "Da Xu (The Taming Power of the Great)", 27: "Yi (The Corners of the Mouth)", 28: "Da Guo (Preponderance of the Great)",
    29: "Kan (The Abysmal, Water)", 30: "Li (The Clinging, Fire)", 31: "Xian (Influence)", 32: "Heng (Duration)",
    33: "Dun (Retreat)", 34: "Da Zhuang (The Power of the Great)", 35: "Jin (Progress)", 36: "Ming Yi (Darkening of the Light)",
    37: "Jia Ren (The Family)", 38: "Kui (Opposition)", 39: "Jian (Obstruction)", 40: "Xie (Deliverance)",
    41: "Sun (Decrease)", 42: "Yi (Increase)", 43: "Guai (Breakthrough)", 44: "Gou (Coming to Meet)",
    45: "Cui (Gathering Together)", 46: "Sheng (Pushing Upward)", 47: "Kun (Oppression)", 48: "Jing (The Well)",
    49: "Ge (Revolution)", 50: "Ding (The Cauldron)", 51: "Zhen (The Arousing, Thunder)", 52: "Gen (Keeping Still, Mountain)",
    53: "Jian (Development)", 54: "Gui Mei (The Marrying Maiden)", 55: "Feng (Abundance)", 56: "Lu (The Wanderer)",
    57: "Xun (The Gentle, Wind)", 58: "Dui (The Joyous, Lake)", 59: "Huan (Dispersion)", 60: "Jie (Limitation)",
    61: "Zhong Fu (Inner Truth)", 62: "Xiao Guo (Preponderance of the Small)", 63: "Ji Ji (After Completion)", 64: "Wei Ji (Before Completion)",
}
TRIGRAM_EN = {"乾": "Heaven", "坤": "Earth", "震": "Thunder", "巽": "Wind", "坎": "Water", "离": "Fire", "艮": "Mountain", "兑": "Lake"}
LANGS = ("en", "zh")
_CJK = re.compile("[\u4e00-\u9fff]")


def localize(obj, lang):
    """Return a copy of a card (or any nested value) holding one language only.

    en: drop *_zh keys, and drop a Chinese-only key K when a K_en sibling exists.
    zh: drop *_en keys (the English card name is kept for reference).
    """
    if isinstance(obj, list):
        return [localize(x, lang) for x in obj]
    if not isinstance(obj, dict):
        return obj
    out = {}
    for k, v in obj.items():
        if lang == "en":
            if k.endswith("_zh"):
                continue
            if (k + "_en") in obj and not k.endswith("_en"):
                continue
        else:
            if k.endswith("_en") and k != "name_en":
                continue
        out[k] = localize(v, lang)
    return out


def load_data():
    master = json.load(open(MASTER_PATH, encoding="utf-8"))
    dignity = json.load(open(DIGNITY_PATH, encoding="utf-8"))
    return master["cards"], dignity


def build_lookup_index(cards):
    idx = {}
    for c in cards:
        ident = c["identity"]
        for key in [ident["id"], ident["name_en"], ident["name_zh"], ident["name_en"].replace("The ", "")]:
            idx[key.strip().lower()] = c
    return idx


def resolve_card(idx, token):
    raw = token.strip()
    is_rev = False
    for suf in [":rev", ":r", "（逆位）", "(逆位)", "逆位", " reversed", " rev"]:
        if raw.lower().endswith(suf):
            is_rev = True
            raw = raw[: -len(suf)].strip()
            break
    c = idx.get(raw.lower())
    if not c:
        # Fuzzy substring fallback
        matches = [v for k, v in idx.items() if raw.lower() in k]
        unique = {m["identity"]["id"]: m for m in matches}
        if len(unique) == 1:
            c = next(iter(unique.values()))
        else:
            raise ValueError(
                f"Unknown card '{token}'. Use the full English name (e.g. 'Five of Cups'), the Chinese name (e.g. '圣杯五') or the ID (e.g. 'cups_05'). "
                f"无法识别牌名 '{token}'。"
            )
    return c, is_rev


def cast_iching_hexagram(rng, lang="en"):
    # Authentic 3-coin method: 6=Old Yin(0->1), 7=Young Yang(1), 8=Young Yin(0), 9=Old Yang(1->0)
    lines = []
    for _ in range(6):
        coins = [rng.choice([2, 3]) for _ in range(3)]
        lines.append(sum(coins))
    primary_bits = tuple(1 if x in (7, 9) else 0 for x in lines)
    changed_bits = tuple(0 if x == 9 else (1 if x == 6 else (1 if x == 7 else 0)) for x in lines)
    moving = [i + 1 for i, x in enumerate(lines) if x in (6, 9)]

    p_num, p_zh = KING_WEN[primary_bits]
    c_num, c_zh = KING_WEN[changed_bits]
    p_low = TRIGRAM_BIN[primary_bits[:3]]
    p_up = TRIGRAM_BIN[primary_bits[3:]]

    if lang == "en":
        return {
            "method": "Three-coin cast (lines listed bottom to top)",
            "line_values": lines,
            "primary_hexagram": {
                "number": p_num,
                "name_en": HEXAGRAM_EN[p_num],
                "name_zh": p_zh,
                "trigrams_en": f"upper {TRIGRAM_EN[p_up[0]]}, lower {TRIGRAM_EN[p_low[0]]}"
            },
            "moving_lines": moving,
            "changed_hexagram": (
                {"number": c_num, "name_en": HEXAGRAM_EN[c_num], "name_zh": c_zh} if moving else None
            )
        }
    return {
        "method": "Three-Coin Cast (三钱法，初爻至上爻)",
        "line_values": lines,
        "primary_hexagram": {
            "number": p_num,
            "name_zh": p_zh,
            "trigrams_zh": f"上{p_up[0]}({p_up[1]}) 下{p_low[0]}({p_low[1]})"
        },
        "moving_lines": moving,
        "changed_hexagram": (
            {"number": c_num, "name_zh": c_zh} if moving else None
        )
    }


FLIP_GAZE_180 = {
    "left": "right", "right": "left",
    "up_left": "down_right", "down_right": "up_left",
    "down_left": "up_right", "up_right": "down_left",
    "front": "front", "mixed": "mixed", "none": "none",
}
FLIP_FACING_180 = {
    "left": "right", "right": "left",
    "front": "front", "back": "back",
    "falling": "falling", "mixed": "mixed", "none": "none",
}


def effective_geometry(item):
    g = item["card"]["dim2_visual_clairvoyant"]["spatial_geometry"]
    if not item["reversed"]:
        return g["body_facing"], g["primary_gaze_direction"], False
    return (
        FLIP_FACING_180.get(g["body_facing"], g["body_facing"]),
        FLIP_GAZE_180.get(g["primary_gaze_direction"], g["primary_gaze_direction"]),
        True,
    )


def analyze_spread(drawn, dignity_rules, spread_key, lang="en"):
    en = lang == "en"
    nk = "name_en" if en else "name_zh"
    lk = "label_en" if en else "label_zh"
    matrix = dignity_rules["matrix"]
    positions = SPREADS.get(spread_key, {}).get("positions", [])

    # 1. Pairwise Golden Dawn Elemental Dignities for each card with immediate neighbors
    per_card_dignity = []
    for i, item in enumerate(drawn):
        c = item["card"]
        e_cur = c["dim1_esoteric"]["element_primary"]
        neighbors = []
        net = 0
        if i > 0:
            left_c = drawn[i - 1]["card"]
            e_l = left_c["dim1_esoteric"]["element_primary"]
            rel = matrix[e_cur][e_l]
            net += rel["weight"]
            neighbors.append(
                f"Left neighbour [{left_c['identity'][nk]} ({e_l})] → {rel[lk]} ({rel['weight']:+d})" if en
                else f"左邻【{left_c['identity'][nk]}({e_l})】→ {rel[lk]} ({rel['weight']:+d})"
            )
        if i < len(drawn) - 1:
            right_c = drawn[i + 1]["card"]
            e_r = right_c["dim1_esoteric"]["element_primary"]
            rel = matrix[e_cur][e_r]
            net += rel["weight"]
            neighbors.append(
                f"Right neighbour [{right_c['identity'][nk]} ({e_r})] → {rel[lk]} ({rel['weight']:+d})" if en
                else f"右邻【{right_c['identity'][nk]}({e_r})】→ {rel[lk]} ({rel['weight']:+d})"
            )

        status_label = "Single card, no neighbours" if en else "单牌独立"
        if neighbors:
            for r in dignity_rules["triad_summary_rules"]:
                if net >= r["min_score"]:
                    status_label = r[lk]
                    break

        per_card_dignity.append({
            "position": i + 1,
            "card": c["identity"][nk],
            "element": e_cur,
            "reversed": item["reversed"],
            "neighbor_interactions": neighbors,
            "net_dignity_score": net,
            "dignity_status": status_label
        })

    # 2. Spread-level Element & Kabbalah & Pattern Signals
    elem_counts = Counter(x["card"]["dim1_esoteric"]["element_primary"] for x in drawn)
    missing_elems = [e for e in ["Fire", "Water", "Air", "Earth"] if elem_counts[e] == 0]
    pillar_counts = Counter(x["card"]["dim1_esoteric"]["kabbalah"]["pillar"] for x in drawn)
    major_count = sum(1 for x in drawn if x["card"]["identity"]["arcana"] == "major")
    court_count = sum(1 for x in drawn if x["card"]["identity"]["rank"] == "court")
    rev_count = sum(1 for x in drawn if x["reversed"])
    num_counts = Counter(
        x["card"]["identity"]["number"] for x in drawn if x["card"]["identity"]["arcana"] == "minor"
    )
    repeated_nums = {k: v for k, v in num_counts.items() if v >= 2}

    pattern_signals = []
    if len(drawn) >= 3 and major_count / len(drawn) >= 0.5:
        pattern_signals.append(
            f"High share of Major Arcana ({major_count}/{len(drawn)}): the question touches a core life theme or a long-term turning point." if en
            else f"大阿卡纳占比高（{major_count}/{len(drawn)}）：议题触及核心人生课题或长期转折，不只是琐碎日常。")
    if len(drawn) >= 3 and court_count >= 2:
        pattern_signals.append(
            f"Court cards cluster ({court_count}/{len(drawn)}): key people, social roles, or the querent's own way of acting are the main thread." if en
            else f"宫廷牌扎堆（{court_count}/{len(drawn)}）：外部关键人物、人际角色或自我行事人格的博弈是主线。")
    if repeated_nums:
        pattern_signals.append(
            f"Repeated numbers among the Minor Arcana: {repeated_nums}. The same stage of a lesson shows up in several areas at once." if en
            else f"小牌同数字共振：{repeated_nums} — 同一阶段课题在多个维度同时显现。")
    if missing_elems and len(drawn) >= 3:
        pattern_signals.append(
            f"Missing elements: {', '.join(missing_elems)} (the side of the situation most easily overlooked)." if en
            else f"缺失元素：{', '.join(missing_elems)}（提示当前局势最容易被忽略的能量面向）。")
    if len(drawn) >= 3 and rev_count / len(drawn) >= 0.6:
        pattern_signals.append(
            f"High share of reversed cards ({rev_count}/{len(drawn)}): much of the energy is internalized, blocked or delayed. Deal with the inner sticking points before pushing outward." if en
            else f"高逆位比例（{rev_count}/{len(drawn)}）：能量大量内化、受阻或处于延迟调整期，先处理内部卡点再谈外部推进。")

    # 3. Cross-Card Visual & Clairvoyant Sightline Analysis (100% deterministic from dim2, accounting for 180° reversed flip!)
    visual_interactions = []
    for i in range(len(drawn) - 1):
        c1 = drawn[i]["card"]
        c2 = drawn[i + 1]["card"]
        face1, gaze1, rev1 = effective_geometry(drawn[i])
        face2, gaze2, rev2 = effective_geometry(drawn[i + 1])
        rev_tag = " (reversed, flipped 180°)" if en else "(逆位·180°翻转)"
        n1 = c1["identity"][nk] + (rev_tag if rev1 else "")
        n2 = c2["identity"][nk] + (rev_tag if rev2 else "")
        l1 = c1["dim2_visual_clairvoyant"]["color_and_atmosphere"]["light_source"]
        l2 = c2["dim2_visual_clairvoyant"]["color_and_atmosphere"]["light_source"]

        c1_looks_right = face1 == "right" or "right" in gaze1
        c1_looks_left = face1 == "left" or "left" in gaze1
        c2_looks_left = face2 == "left" or "left" in gaze2
        c2_looks_right = face2 == "right" or "right" in gaze2

        if c1_looks_right and c2_looks_left:
            visual_interactions.append(
                f"Position {i+1} [{n1}] and position {i+2} [{n2}] face each other on the table: the two cards are in direct dialogue or direct confrontation." if en
                else f"位置 {i+1}【{n1}】与位置 {i+2}【{n2}】在桌面上形成面朝彼此（对视/能量交汇），两张牌产生直接对话、共振或正面交锋。"
            )
        elif c1_looks_left and c2_looks_right:
            visual_interactions.append(
                f"Position {i+1} [{n1}] faces left and position {i+2} [{n2}] faces right: they turn away from each other, each going their own way." if en
                else f"位置 {i+1}【{n1}】桌面朝左、位置 {i+2}【{n2}】桌面朝右，两人彼此背对背离，形成显著的‘各行其是 / 视线错位’视觉张力。"
            )
        elif c1_looks_left and c2_looks_left:
            has_light = not rev2 and ("star" in l2 or "sun" in l2 or "lantern" in l2)
            if en:
                extra = f" (light source: {l2}, pointing at the first card's back)" if has_light else ""
                visual_interactions.append(
                    f"Position {i+1} [{n1}] has its back to position {i+2} [{n2}], while [{n2}] looks toward [{n1}] from behind{extra}. The first card is likely to miss the reminder, support or pressure the second one brings."
                )
            else:
                extra = f"（光源：{l2} 指向前者背后）" if has_light else ""
                visual_interactions.append(
                    f"位置 {i+1}【{n1}】背对位置 {i+2}【{n2}】，而【{n2}】正从背后望向【{n1}】{extra}——前者容易忽视后者带来的提醒、支持或尾随压力。"
                )
        elif c1_looks_right and c2_looks_right:
            visual_interactions.append(
                f"Position {i+1} [{n1}] moves right toward [{n2}], and [{n2}] also faces right into the distance: the spread reads as steady forward movement into the next stage." if en
                else f"位置 {i+1}【{n1}】朝右推进指向【{n2}】，且【{n2}】也面向右侧远方，整体画面呈现顺向延展、不断向未来/下一阶段推进的动势。"
            )

        t1 = c1["dim2_visual_clairvoyant"]["color_and_atmosphere"]["temperature"]
        t2 = c2["dim2_visual_clairvoyant"]["color_and_atmosphere"]["temperature"]
        if {t1, t2} == {"warm", "cold"}:
            visual_interactions.append(
                f"Position {i+1} [{n1} ({t1})] → position {i+2} [{n2} ({t2})]: a clear break between warm and cold colours, pointing to a sudden change in emotional temperature or atmosphere." if en
                else f"位置 {i+1}【{n1}({t1})】→ 位置 {i+2}【{n2}({t2})】出现明显冷暖色调断层，暗示情绪温度或局势氛围发生骤变。"
            )

    # Assemble structured card payloads
    cards_payload = []
    for i, item in enumerate(drawn):
        c = item["card"]
        pos_meta = positions[i] if i < len(positions) else {"index": i + 1, "label_zh": f"第 {i+1} 位", "label_en": f"Position {i+1}"}
        entry = {
            "position": {"index": pos_meta["index"], "label": pos_meta[lk]},
            "orientation": "reversed" if item["reversed"] else "upright",
            "card": localize(c, lang)
        }
        if not en:
            entry["orientation_zh"] = "逆位" if item["reversed"] else "正位"
        img_path = os.path.join(IMAGE_DIR, c["identity"].get("rws_image_file", ""))
        if os.path.isfile(img_path):
            # Path of the card picture, for agents that can open images. The file always shows the card upright.
            entry["image_path"] = img_path
        cards_payload.append(entry)

    spread_name = SPREADS.get(spread_key, {}).get(nk, "Custom spread" if en else "自定义牌阵")
    return {
        "language": lang,
        "spread_type": spread_key,
        "spread_name": spread_name,
        "cards": cards_payload,
        "deterministic_analysis": {
            "element_counts": dict(elem_counts),
            "missing_elements": missing_elems,
            "kabbalah_pillars": dict(pillar_counts),
            "pattern_signals": pattern_signals,
            "elemental_dignities": per_card_dignity,
            "visual_sightline_interactions": visual_interactions
        }
    }


def save_journal_entry(question, mode, result, iching=None, lang="en"):
    en = lang == "en"
    os.makedirs(JOURNAL_DIR, exist_ok=True)
    now = datetime.datetime.now()
    rid = now.strftime("%Y%m%d_%H%M%S")
    record = {
        "reading_id": rid,
        "timestamp": now.isoformat(timespec="seconds"),
        "mode": mode,
        "question": question,
        "spread_type": result["spread_type"],
        "cards_summary": [
            {
                "pos": x["position"]["index"],
                "id": x["card"]["identity"]["id"],
                "name": x["card"]["identity"]["name_en"],
                "orientation": x["orientation"],
                "element": x["card"]["dim1_esoteric"]["element_primary"],
                "pillar": x["card"]["dim1_esoteric"]["kabbalah"]["pillar"],
            }
            for x in result["cards"]
        ],
        "iching": iching,
        "outcome_verification": None
    }
    with open(JOURNAL_JSONL, "a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")

    md_path = os.path.join(JOURNAL_DIR, f"{rid}.md")
    da = result["deterministic_analysis"]
    if en:
        lines = [
            f"# Reading {rid}",
            f"- **Time**: {record['timestamp']}",
            f"- **Mode**: {mode}",
            f"- **Question**: {question or '(none given)'}",
            f"- **Spread**: {result['spread_name']}",
            "",
            "## Cards",
        ]
        for x in result["cards"]:
            ident = x["card"]["identity"]
            d1 = x["card"]["dim1_esoteric"]
            lines.append(
                f"{x['position']['index']}. **{x['position']['label']}**: {ident['name_en']} — {x['orientation']} | {d1['element_primary']} | {d1.get('book_t_title_en', '')}"
            )
        lines += ["", "## Computed summary", f"- **Elements**: {da['element_counts']} (missing: {da['missing_elements'] or 'none'})"]
        lines += [f"- {s}" for s in da["pattern_signals"]]
        lines += [f"- [Sightline] {v}" for v in da["visual_sightline_interactions"]]
        if iching:
            lines.append(f"- [I Ching] Primary hexagram: {iching['primary_hexagram']['name_en']} (moving lines: {iching['moving_lines'] or 'none'})")
        lines += ["", "## Outcome", "_Not recorded yet. Run `python3 scripts/tarot_engine.py journal --verify " + rid + " --rating <1-5> --outcome \"...\"` to record what happened._"]
    else:
        lines = [
            f"# 占卜记录 {rid}",
            f"- **时间**: {record['timestamp']}",
            f"- **模式**: {mode}",
            f"- **问题**: {question or '（未填写）'}",
            f"- **牌阵**: {result['spread_name']}",
            "",
            "## 牌面",
        ]
        for x in result["cards"]:
            ident = x["card"]["identity"]
            d1 = x["card"]["dim1_esoteric"]
            lines.append(
                f"{x['position']['index']}. **{x['position']['label']}**: {ident['name_zh']} ({ident['name_en']}) — {x['orientation_zh']} | {d1['element_primary']} | {d1['book_t_title_zh']}"
            )
        lines += ["", "## 确定性骨架摘要", f"- **元素分布**: {da['element_counts']}（缺失：{da['missing_elements'] or '无'}）"]
        lines += [f"- {s}" for s in da["pattern_signals"]]
        lines += [f"- [视觉联动] {v}" for v in da["visual_sightline_interactions"]]
        if iching:
            lines.append(f"- [易经互证] 本卦：{iching['primary_hexagram']['name_zh']}（动爻：{iching['moving_lines'] or '无'}）")
        lines += ["", "## 事后验卦（Outcome Verification）", "_待回填：使用 `python3 scripts/tarot_engine.py journal --verify " + rid + " --outcome \"...\"` 更新。_"]

    with open(md_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return rid, md_path


def cmd_draw(args):
    cards, dignity = load_data()
    rng = random.Random(args.seed) if args.seed is not None else secrets.SystemRandom()
    n = args.count or len(SPREADS[args.spread]["positions"])
    deck = list(cards)
    if getattr(args, "exclude", ""):
        idx = build_lookup_index(cards)
        skip = set()
        for tok in args.exclude.split(","):
            tok = tok.strip()
            if tok:
                c, _ = resolve_card(idx, tok)
                skip.add(c["identity"]["id"])
        deck = [c for c in deck if c["identity"]["id"] not in skip]
    rng.shuffle(deck)
    picked = deck[:n]
    drawn = [
        {"card": c, "reversed": (False if args.no_reversed else (rng.random() < args.rev_prob))}
        for c in picked
    ]
    res = analyze_spread(drawn, dignity, args.spread, args.lang)
    iching = cast_iching_hexagram(rng, args.lang) if args.with_iching else None
    if iching:
        res["iching_cross_check"] = iching
    if args.save:
        rid, md_path = save_journal_entry(args.question, "digital_draw", res, iching, args.lang)
        res["journal"] = {"reading_id": rid, "markdown_path": md_path}
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_manual(args):
    cards, dignity = load_data()
    idx = build_lookup_index(cards)
    tokens = [t.strip() for t in re.split(r"[,，]+", args.cards) if t.strip()]
    drawn = []
    for tok in tokens:
        c, is_rev = resolve_card(idx, tok)
        drawn.append({"card": c, "reversed": is_rev})
    spread_key = args.spread
    if not spread_key:
        spread_key = "daily" if len(drawn) == 1 else ("three_card" if len(drawn) == 3 else ("choice" if len(drawn) == 5 else "custom"))
    res = analyze_spread(drawn, dignity, spread_key, args.lang)
    iching = cast_iching_hexagram(secrets.SystemRandom(), args.lang) if args.with_iching else None
    if iching:
        res["iching_cross_check"] = iching
    if args.save:
        rid, md_path = save_journal_entry(args.question, "physical_deck_manual", res, iching, args.lang)
        res["journal"] = {"reading_id": rid, "markdown_path": md_path}
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_lookup(args):
    cards, _ = load_data()
    if args.card:
        idx = build_lookup_index(cards)
        c, _ = resolve_card(idx, args.card)
        print(json.dumps(localize(c, args.lang), ensure_ascii=False, indent=2))
        return
    filtered = cards
    if args.element:
        filtered = [c for c in filtered if c["dim1_esoteric"]["element_primary"].lower() == args.element.lower()]
    if args.gaze:
        filtered = [c for c in filtered if c["dim2_visual_clairvoyant"]["spatial_geometry"]["primary_gaze_direction"] == args.gaze]
    if args.zodiac:
        filtered = [c for c in filtered if (c["dim1_esoteric"]["astrology"]["zodiac"] or "").lower() == args.zodiac.lower()]
    summary = [
        {
            "id": c["identity"]["id"],
            "name_en": c["identity"]["name_en"],
            "name_zh": c["identity"]["name_zh"],
            "element": c["dim1_esoteric"]["element_primary"],
            "book_t_title": c["dim1_esoteric"]["book_t_title_en" if args.lang == "en" else "book_t_title_zh"],
            "gaze": c["dim2_visual_clairvoyant"]["spatial_geometry"]["primary_gaze_direction"],
            "facing": c["dim2_visual_clairvoyant"]["spatial_geometry"]["body_facing"],
        }
        for c in filtered
    ]
    print(json.dumps({"count": len(summary), "cards": summary}, ensure_ascii=False, indent=2))


def cmd_journal(args):
    if not os.path.exists(JOURNAL_JSONL):
        print(json.dumps({"message": "No readings saved yet. Add --save when drawing to record one. / 暂无占卜日志记录，抽牌时加上 --save 即可。"}, ensure_ascii=False))
        return
    records = [json.loads(line) for line in open(JOURNAL_JSONL, encoding="utf-8") if line.strip()]

    if args.verify:
        updated = False
        for r in records:
            if r["reading_id"] == args.verify:
                r["outcome_verification"] = {
                    "verified_at": datetime.datetime.now().isoformat(timespec="seconds"),
                    "accuracy_rating": args.rating,
                    "outcome_notes": args.outcome
                }
                updated = True
                md_path = os.path.join(JOURNAL_DIR, f"{args.verify}.md")
                if os.path.exists(md_path):
                    with open(md_path, "a", encoding="utf-8") as mf:
                        mf.write(f"\n- **Verified at / 验卦时间**: {r['outcome_verification']['verified_at']}\n- **Accuracy / 准确度评分**: {args.rating}/5\n- **Outcome / 真实结果复盘**: {args.outcome}\n")
        if not updated:
            print(f"reading_id not found / 未找到 reading_id: {args.verify}", file=sys.stderr)
            sys.exit(1)
        with open(JOURNAL_JSONL, "w", encoding="utf-8") as f:
            for r in records:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print(json.dumps({"status": "verified", "reading_id": args.verify}, ensure_ascii=False))
        return

    if args.stats:
        card_freq = Counter()
        elem_freq = Counter()
        rev_total = 0
        card_total = 0
        verified_count = 0
        for r in records:
            if r.get("outcome_verification"):
                verified_count += 1
            for c in r["cards_summary"]:
                card_freq[c.get("name") or c.get("name_zh")] += 1
                elem_freq[c["element"]] += 1
                card_total += 1
                if c["orientation"] == "reversed":
                    rev_total += 1
        print(json.dumps({
            "total_readings": len(records),
            "verified_readings": verified_count,
            "total_cards_drawn": card_total,
            "reversal_rate": round(rev_total / card_total, 3) if card_total else 0,
            "element_distribution": dict(elem_freq),
            "top_drawn_cards": card_freq.most_common(10)
        }, ensure_ascii=False, indent=2))
        return

    print(json.dumps({"total_readings": len(records), "recent": records[-10:]}, ensure_ascii=False, indent=2))


def main():
    p = argparse.ArgumentParser(description="3D Esoteric Tarot Deterministic Engine")
    sub = p.add_subparsers(dest="cmd", required=True)

    pd = sub.add_parser("draw", help="True random draw + Golden Dawn & Visual analysis")
    pd.add_argument("--spread", choices=list(SPREADS.keys()), default="three_card")
    pd.add_argument("--count", type=int, default=None)
    pd.add_argument("--rev-prob", type=float, default=0.30)
    pd.add_argument("--no-reversed", action="store_true")
    pd.add_argument("--seed", type=int, default=None)
    pd.add_argument("--exclude", type=str, default="", help="Comma-separated cards to leave out of the deck, e.g. the cards already on the table when drawing one more")
    pd.add_argument("--with-iching", action="store_true")
    pd.add_argument("--question", type=str, default="")
    pd.add_argument("--save", action="store_true")
    pd.add_argument("--lang", choices=LANGS, default="en", help="Output language (default: en)")
    pd.set_defaults(func=cmd_draw)

    pm = sub.add_parser("manual", help="Analyze physical deck cards drawn by the user")
    pm.add_argument("--cards", type=str, required=True, help="Comma-separated cards, e.g. 'Knight of Swords,Five of Cups:rev,The Hermit' (Chinese names and IDs also work)")
    pm.add_argument("--spread", type=str, default="")
    pm.add_argument("--with-iching", action="store_true")
    pm.add_argument("--question", type=str, default="")
    pm.add_argument("--save", action="store_true")
    pm.add_argument("--lang", choices=LANGS, default="en", help="Output language (default: en)")
    pm.set_defaults(func=cmd_manual)

    pl = sub.add_parser("lookup", help="Query a single card or filter across the 78-card 3D database")
    pl.add_argument("--card", type=str, default="")
    pl.add_argument("--element", type=str, default="")
    pl.add_argument("--gaze", type=str, default="")
    pl.add_argument("--zodiac", type=str, default="")
    pl.add_argument("--lang", choices=LANGS, default="en", help="Output language (default: en)")
    pl.set_defaults(func=cmd_lookup)

    pj = sub.add_parser("journal", help="List readings, verify outcomes, or view long-term pattern stats")
    pj.add_argument("--stats", action="store_true")
    pj.add_argument("--verify", type=str, default="", help="reading_id to verify")
    pj.add_argument("--outcome", type=str, default="")
    pj.add_argument("--rating", type=int, default=0)
    pj.set_defaults(func=cmd_journal)

    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
