#!/usr/bin/env python3
"""
Deterministic builder & unit-tester for Dimension 1 (Golden Dawn Book T + Liber 777
+ Astrological Decans + Court Dual Elements + Waite 1910 Primary Descriptions)
across all 78 Tarot cards.

Outputs: data/processed/dim1_esoteric_78.json
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data/raw")
OUT_PATH = os.path.join(ROOT, "data/processed/dim1_esoteric_78.json")
IMG_DIR = os.path.join(RAW, "tarot-json/cards")

# Canonical Golden Dawn 22 Major Arcana (Book T & Liber 777)
MAJORS_GD = {
    0:  ("愚者",   "The Spirit of Aether", "以太之灵", "Air",   "element_mother_letter", "Uranus (modern overlay; classical Golden Dawn: pure Air)", None, 11, ["1_Kether", "2_Chokmah"], "א", "Aleph", "Ox (牛/生命吐息)", "Bridge_Mercy_Mildness", "Atziluth", "Bright pale yellow"),
    1:  ("魔术师", "The Magus of Power", "力量之魔法师", "Air",   "planet", "Mercury", None, 12, ["1_Kether", "3_Binah"], "ב", "Beth", "House (居所/器皿)", "Bridge_Severity_Mildness", "Yetzirah", "Yellow"),
    2:  ("女祭司", "The Priestess of the Silver Star", "银星女祭司", "Water", "planet", "Moon", None, 13, ["1_Kether", "6_Tiphareth"], "ג", "Gimel", "Camel (骆驼/穿越深渊)", "Mildness", "Briah", "Blue"),
    3:  ("女皇",   "The Daughter of the Mighty Ones", "强者之女", "Earth", "planet", "Venus", None, 14, ["2_Chokmah", "3_Binah"], "ד", "Daleth", "Door (门扉/丰饶入口)", "Bridge_Mercy_Severity", "Assiah", "Emerald green"),
    4:  ("皇帝",   "Son of the Morning, Chief among the Mighty", "晨星之子/强者之首", "Fire",  "zodiac", "Mars (ruler of Aries)", "Aries", 15, ["2_Chokmah", "6_Tiphareth"], "ה", "Heh", "Window (窗/秩序视野)", "Bridge_Mercy_Mildness", "Atziluth", "Scarlet"),
    5:  ("教皇",   "The Magus of the Eternal", "永恒之魔法师", "Earth", "zodiac", "Venus (ruler of Taurus)", "Taurus", 16, ["2_Chokmah", "4_Chesed"], "ו", "Vav", "Nail (钉/连结纽带)", "Mercy", "Assiah", "Red orange"),
    6:  ("恋人",   "The Children of the Voice; The Oracle of the Mighty Gods", "声音之子/诸神神谕", "Air",   "zodiac", "Mercury (ruler of Gemini)", "Gemini", 17, ["3_Binah", "6_Tiphareth"], "ז", "Zayin", "Sword (剑/辨识与抉择)", "Bridge_Severity_Mildness", "Yetzirah", "Orange"),
    7:  ("战车",   "The Child of the Powers of the Waters; The Lord of the Triumph of Light", "水力之子/光明凯旋之主", "Water", "zodiac", "Moon (ruler of Cancer)", "Cancer", 18, ["3_Binah", "5_Geburah"], "ח", "Cheth", "Fence (围栏/载具护甲)", "Severity", "Briah", "Amber"),
    8:  ("力量",   "The Daughter of the Flaming Sword", "烈焰之剑的女儿", "Fire",  "zodiac", "Sun (ruler of Leo)", "Leo", 19, ["4_Chesed", "5_Geburah"], "ט", "Teth", "Serpent (蛇/驯服本能之力)", "Bridge_Mercy_Severity", "Atziluth", "Yellow, greenish"),
    9:  ("隐士",   "The Magus of the Voice of Power; The Prophet of the Eternal", "力量之声的魔法师/永恒先知", "Earth", "zodiac", "Mercury (ruler of Virgo)", "Virgo", 20, ["4_Chesed", "6_Tiphareth"], "י", "Yod", "Hand (手/创世种点)", "Bridge_Mercy_Mildness", "Yetzirah", "Yellowish green"),
    10: ("命运之轮", "The Lord of the Forces of Life", "生命力量之主", "Fire",  "planet", "Jupiter", None, 21, ["4_Chesed", "7_Netzach"], "כ", "Kaph", "Palm of Hand (手掌/承接流转)", "Mercy", "Atziluth", "Violet"),
    11: ("正义",   "The Daughter of the Lords of Truth; The Ruler of the Balance", "真理之主之女/平衡统治者", "Air",   "zodiac", "Venus (ruler of Libra)", "Libra", 22, ["5_Geburah", "6_Tiphareth"], "ל", "Lamed", "Ox Goad (牧鞭/校准平衡)", "Bridge_Severity_Mildness", "Yetzirah", "Emerald green"),
    12: ("倒吊人", "The Spirit of the Mighty Waters", "浩瀚水域之灵", "Water", "element_mother_letter", "Neptune (modern overlay; classical Golden Dawn: pure Water)", None, 23, ["5_Geburah", "8_Hod"], "מ", "Mem", "Water (水/倒影与臣服)", "Severity", "Briah", "Deep blue"),
    13: ("死神",   "The Child of the Great Transformers; The Lord of the Gate of Death", "大转化者之子/死亡之门主宰", "Water", "zodiac", "Mars / Pluto (ruler of Scorpio)", "Scorpio", 24, ["6_Tiphareth", "7_Netzach"], "נ", "Nun", "Fish (鱼/深水蜕变)", "Bridge_Mercy_Mildness", "Briah", "Green blue"),
    14: ("节制",   "The Daughter of the Reconcilers; The Bringer-Forth of Life", "调和者之女/生命催生者", "Fire",  "zodiac", "Jupiter (ruler of Sagittarius)", "Sagittarius", 25, ["6_Tiphareth", "9_Yesod"], "ס", "Samekh", "Prop (支柱/炼金熔炉)", "Mildness", "Atziluth", "Blue"),
    15: ("恶魔",   "The Lord of the Gates of Matter; The Child of the Forces of Time", "物质之门主宰/时间之力之子", "Earth", "zodiac", "Saturn (ruler of Capricorn)", "Capricorn", 26, ["6_Tiphareth", "8_Hod"], "ע", "Ayin", "Eye (眼/幻象与直视执念)", "Bridge_Severity_Mildness", "Assiah", "Indigo"),
    16: ("高塔",   "The Lord of the Hosts of the Mighty", "强者之军的主宰", "Fire",  "planet", "Mars", None, 27, ["7_Netzach", "8_Hod"], "פ", "Peh", "Mouth (口/爆发之言)", "Bridge_Mercy_Severity", "Atziluth", "Scarlet"),
    17: ("星星",   "The Daughter of the Firmament; The Dweller between the Waters", "苍穹之女/水域间栖居者", "Air",   "zodiac", "Saturn / Uranus (ruler of Aquarius)", "Aquarius", 28, ["7_Netzach", "9_Yesod"], "צ", "Tzaddi", "Fish Hook (鱼钩/希望牵引)", "Bridge_Mercy_Mildness", "Yetzirah", "Violet"),
    18: ("月亮",   "The Ruler of Flux and Reflux; The Child of the Sons of the Mighty", "潮汐涨落统治者/潜意识之子", "Water", "zodiac", "Jupiter / Neptune (ruler of Pisces)", "Pisces", 29, ["7_Netzach", "10_Malkuth"], "ק", "Qoph", "Back of Head (后脑/梦境与本能)", "Bridge_Mercy_Mildness", "Briah", "Crimson (ultra violet)"),
    19: ("太阳",   "The Lord of the Fire of the World", "世界之火主宰", "Fire",  "planet", "Sun", None, 30, ["8_Hod", "9_Yesod"], "ר", "Resh", "Head (头颅/清明觉照)", "Bridge_Severity_Mildness", "Atziluth", "Orange"),
    20: ("审判",   "The Spirit of the Primal Fire", "原初之火的灵", "Fire",  "element_mother_letter", "Pluto (modern overlay; classical Golden Dawn: pure Fire)", None, 31, ["8_Hod", "10_Malkuth"], "ש", "Shin", "Tooth (齿/觉醒之火)", "Bridge_Severity_Mildness", "Atziluth", "Glowing orange scarlet"),
    21: ("世界",   "The Great One of the Night of Time", "时间之夜的伟大者", "Earth", "planet", "Saturn", None, 32, ["9_Yesod", "10_Malkuth"], "ת", "Tav", "Cross (十字/封印与圆满)", "Mildness", "Assiah", "Indigo"),
}

SEPHIROTH = {
    1:  ("Kether",    "王冠", "Mildness", "Brilliance"),
    2:  ("Chokmah",   "智慧", "Mercy",    "Pure soft blue"),
    3:  ("Binah",     "理解", "Severity", "Crimson"),
    4:  ("Chesed",    "慈悲", "Mercy",    "Deep violet"),
    5:  ("Geburah",   "严厉", "Severity", "Orange"),
    6:  ("Tiphareth", "美丽", "Mildness", "Clear pink rose"),
    7:  ("Netzach",   "胜利", "Mercy",    "Amber"),
    8:  ("Hod",       "光辉", "Severity", "Violet purple"),
    9:  ("Yesod",     "基础", "Mildness", "Indigo"),
    10: ("Malkuth",   "王国", "Mildness", "Yellow"),
}

SUIT_META = {
    "wands":     ("权杖", "Fire",  "Atziluth", "Root of the Powers of Fire",  "火元素力量之根"),
    "cups":      ("圣杯", "Water", "Briah",    "Root of the Powers of Water", "水元素力量之根"),
    "swords":    ("宝剑", "Air",   "Yetzirah", "Root of the Powers of Air",   "风元素力量之根"),
    "pentacles": ("星币", "Earth", "Assiah",   "Root of the Powers of Earth", "土元素力量之根"),
}

RANK_ZH = {
    1: "王牌", 2: "二", 3: "三", 4: "四", 5: "五",
    6: "六", 7: "七", 8: "八", 9: "九", 10: "十",
    11: "侍从", 12: "骑士", 13: "王后", 14: "国王"
}

# Exact Book T 36 Minor Pip titles + Chaldean Decan table (Golden Dawn canonical)
# Format: (suit, num): (book_t_en, book_t_zh, planet, zodiac, decan_num, degrees)
PIPS_GD = {
    # Wands (Fire: Aries, Leo, Sagittarius)
    ("wands", 2):  ("Lord of Dominion", "统治之主", "Mars", "Aries", 1, "0°-10° Aries"),
    ("wands", 3):  ("Lord of Established Strength", "确立力量之主", "Sun", "Aries", 2, "10°-20° Aries"),
    ("wands", 4):  ("Lord of Perfected Work", "圆满功业之主", "Venus", "Aries", 3, "20°-30° Aries"),
    ("wands", 5):  ("Lord of Strife", "纷争之主", "Saturn", "Leo", 1, "0°-10° Leo"),
    ("wands", 6):  ("Lord of Victory", "胜利之主", "Jupiter", "Leo", 2, "10°-20° Leo"),
    ("wands", 7):  ("Lord of Valour", "勇毅之主", "Mars", "Leo", 3, "20°-30° Leo"),
    ("wands", 8):  ("Lord of Swiftness", "迅捷之主", "Mercury", "Sagittarius", 1, "0°-10° Sagittarius"),
    ("wands", 9):  ("Lord of Great Strength", "巨力之主", "Moon", "Sagittarius", 2, "10°-20° Sagittarius"),
    ("wands", 10): ("Lord of Oppression", "压迫之主", "Saturn", "Sagittarius", 3, "20°-30° Sagittarius"),
    # Cups (Water: Cancer, Scorpio, Pisces)
    ("cups", 2):   ("Lord of Love", "爱之主", "Venus", "Cancer", 1, "0°-10° Cancer"),
    ("cups", 3):   ("Lord of Abundance", "丰盛之主", "Mercury", "Cancer", 2, "10°-20° Cancer"),
    ("cups", 4):   ("Lord of Blended Pleasure", "混合欢愉之主", "Moon", "Cancer", 3, "20°-30° Cancer"),
    ("cups", 5):   ("Lord of Loss in Pleasure", "欢愉失落之主", "Mars", "Scorpio", 1, "0°-10° Scorpio"),
    ("cups", 6):   ("Lord of Pleasure", "欢愉之主", "Sun", "Scorpio", 2, "10°-20° Scorpio"),
    ("cups", 7):   ("Lord of Illusionary Success", "虚幻成功之主", "Venus", "Scorpio", 3, "20°-30° Scorpio"),
    ("cups", 8):   ("Lord of Abandoned Success", "舍弃成功之主", "Saturn", "Pisces", 1, "0°-10° Pisces"),
    ("cups", 9):   ("Lord of Material Happiness", "物质幸福之主", "Jupiter", "Pisces", 2, "10°-20° Pisces"),
    ("cups", 10):  ("Lord of Perfected Success", "圆满成功之主", "Mars", "Pisces", 3, "20°-30° Pisces"),
    # Swords (Air: Libra, Aquarius, Gemini)
    ("swords", 2):  ("Lord of Peace Restored", "复归和平之主", "Moon", "Libra", 1, "0°-10° Libra"),
    ("swords", 3):  ("Lord of Sorrow", "悲伤之主", "Saturn", "Libra", 2, "10°-20° Libra"),
    ("swords", 4):  ("Lord of Rest from Strife", "止争休整之主", "Jupiter", "Libra", 3, "20°-30° Libra"),
    ("swords", 5):  ("Lord of Defeat", "败北之主", "Venus", "Aquarius", 1, "0°-10° Aquarius"),
    ("swords", 6):  ("Lord of Earned Success", "历得成功之主", "Mercury", "Aquarius", 2, "10°-20° Aquarius"),
    ("swords", 7):  ("Lord of Unstable Effort", "不稳努力之主", "Moon", "Aquarius", 3, "20°-30° Aquarius"),
    ("swords", 8):  ("Lord of Shortened Force", "受限之力之主", "Jupiter", "Gemini", 1, "0°-10° Gemini"),
    ("swords", 9):  ("Lord of Despair and Cruelty", "绝望与残酷之主", "Mars", "Gemini", 2, "10°-20° Gemini"),
    ("swords", 10): ("Lord of Ruin", "毁灭之主", "Sun", "Gemini", 3, "20°-30° Gemini"),
    # Pentacles (Earth: Capricorn, Taurus, Virgo)
    ("pentacles", 2):  ("Lord of Harmonious Change", "和谐变动之主", "Jupiter", "Capricorn", 1, "0°-10° Capricorn"),
    ("pentacles", 3):  ("Lord of Material Works", "物质劳作之主", "Mars", "Capricorn", 2, "10°-20° Capricorn"),
    ("pentacles", 4):  ("Lord of Earthly Power", "世俗权力之主", "Sun", "Capricorn", 3, "20°-30° Capricorn"),
    ("pentacles", 5):  ("Lord of Material Trouble", "物质困境之主", "Mercury", "Taurus", 1, "0°-10° Taurus"),
    ("pentacles", 6):  ("Lord of Material Success", "物质成功之主", "Moon", "Taurus", 2, "10°-20° Taurus"),
    ("pentacles", 7):  ("Lord of Success Unfulfilled", "未竟成功之主", "Saturn", "Taurus", 3, "20°-30° Taurus"),
    ("pentacles", 8):  ("Lord of Prudence", "审慎之主", "Sun", "Virgo", 1, "0°-10° Virgo"),
    ("pentacles", 9):  ("Lord of Material Gain", "物质收获之主", "Venus", "Virgo", 2, "10°-20° Virgo"),
    ("pentacles", 10): ("Lord of Wealth", "财富之主", "Mercury", "Virgo", 3, "20°-30° Virgo"),
}

# Exact Book T Court Cards (preserving BOTH RWS common convention and Golden Dawn Book T lineage!)
COURTS_GD = {
    # Page = Earth of Suit (Princess in Book T: Quadrant of Heavens around North Pole / earthly throne)
    ("wands", 11):     ("Princess of the Shining Flame", "耀焰公主 / 权杖侍从", "Earth of Fire (火中之土)", "Earth of Fire (Book T Princess)", "Fire quadrant (mutable spark)", "Bridge_Mercy_Mildness"),
    ("cups", 11):      ("Princess of the Waters", "水域公主 / 圣杯侍从", "Earth of Water (水中之土)", "Earth of Water (Book T Princess)", "Water quadrant (receptive vessel)", "Bridge_Mercy_Mildness"),
    ("swords", 11):    ("Princess of the Rushing Winds", "疾风公主 / 宝剑侍从", "Earth of Air (风中之土)", "Earth of Air (Book T Princess)", "Air quadrant (alert observer)", "Bridge_Severity_Mildness"),
    ("pentacles", 11): ("Princess of the Echoing Hills", "回响群山公主 / 星币侍从", "Earth of Earth (土中之土)", "Earth of Earth (Book T Princess)", "Earth quadrant (grounded apprentice)", "Mildness"),
    # Knight = Fire of Suit in RWS common (mounted charger); Book T maps mounted=Knight(Fire) & chariot=Prince(Air)
    ("wands", 12):     ("Lord of the Flame and Lightning / Prince of the Chariot of Fire", "烈焰雷电之主 / 火战车王子", "Fire of Fire (火中之火)", "Air of Fire (if mapped to Book T Prince: 20° Cancer - 20° Leo) / Fire of Fire (if mapped to mounted Book T Knight: 20° Scorpio - 20° Sagittarius)", "20° Scorpio - 20° Sagittarius (mounted Fire of Fire)", "Bridge_Mercy_Severity"),
    ("cups", 12):      ("Lord of the Waves and the Waters / Prince of the Chariot of the Waters", "波涛水域之主 / 水战车王子", "Fire of Water (水中之火)", "Air of Water (if Book T Prince: 20° Libra - 20° Scorpio) / Fire of Water (if mounted Book T Knight: 20° Aquarius - 20° Pisces)", "20° Aquarius - 20° Pisces (mounted Fire of Water)", "Bridge_Mercy_Mildness"),
    ("swords", 12):    ("Lord of the Wind and the Breezes / Prince of the Chariot of the Winds", "狂风微风之主 / 风战车王子", "Fire of Air (风中之火)", "Air of Air (if Book T Prince: 20° Capricorn - 20° Aquarius) / Fire of Air (if mounted Book T Knight: 20° Taurus - 20° Gemini)", "20° Taurus - 20° Gemini (mounted Fire of Air)", "Bridge_Mercy_Severity"),
    ("pentacles", 12): ("Lord of the Wild and Fertile Land / Prince of the Chariot of Earth", "沃野原荒之主 / 土战车王子", "Fire of Earth (土中之火)", "Air of Earth (if Book T Prince: 20° Aries - 20° Taurus) / Fire of Earth (if mounted Book T Knight: 20° Leo - 20° Virgo)", "20° Leo - 20° Virgo (mounted Fire of Earth)", "Bridge_Severity_Mildness"),
    # Queen = Water of Suit (exact match in both RWS & Book T!)
    ("wands", 13):     ("Queen of the Thrones of Flame", "烈焰宝座王后", "Water of Fire (火中之水)", "Water of Fire (Book T Queen: 20° Pisces - 20° Aries)", "20° Pisces - 20° Aries", "Mercy"),
    ("cups", 13):      ("Queen of the Thrones of the Waters", "水域宝座王后", "Water of Water (水中之水)", "Water of Water (Book T Queen: 20° Gemini - 20° Cancer)", "20° Gemini - 20° Cancer", "Mercy"),
    ("swords", 13):    ("Queen of the Thrones of Air", "风之宝座王后", "Water of Air (风中之水)", "Water of Air (Book T Queen: 20° Virgo - 20° Libra)", "20° Virgo - 20° Libra", "Severity"),
    ("pentacles", 13): ("Queen of the Thrones of Earth", "大地宝座王后", "Water of Earth (土中之水)", "Water of Earth (Book T Queen: 20° Sagittarius - 20° Capricorn)", "20° Sagittarius - 20° Capricorn", "Mercy"),
    # King = Air of Suit in RWS (or Fire of Suit in traditional Book T Knight-King mapping)
    ("wands", 14):     ("Lord of the Flame and Lightning (Book T Knight / RWS King)", "烈焰与雷电之主（权杖国王）", "Air of Fire (RWS seated sovereign) / Fire of Fire (Book T Knight)", "Fire of Fire (Book T: 20° Scorpio - 20° Sagittarius) / Air of Fire (RWS King)", "20° Scorpio - 20° Sagittarius / 20° Cancer - 20° Leo", "Mercy"),
    ("cups", 14):      ("Lord of the Waves and the Waters (Book T Knight / RWS King)", "波涛与水域之主（圣杯国王）", "Air of Water (RWS seated sovereign) / Fire of Water (Book T Knight)", "Fire of Water (Book T: 20° Aquarius - 20° Pisces) / Air of Water (RWS King)", "20° Aquarius - 20° Pisces / 20° Libra - 20° Scorpio", "Mercy"),
    ("swords", 14):    ("Lord of the Wind and the Breezes (Book T Knight / RWS King)", "狂风与微风之主（宝剑国王）", "Air of Air (RWS seated sovereign) / Fire of Air (Book T Knight)", "Fire of Air (Book T: 20° Taurus - 20° Gemini) / Air of Air (RWS King)", "20° Taurus - 20° Gemini / 20° Capricorn - 20° Aquarius", "Severity"),
    ("pentacles", 14): ("Lord of the Wild and Fertile Land (Book T Knight / RWS King)", "沃野与原荒之主（星币国王）", "Air of Earth (RWS seated sovereign) / Fire of Earth (Book T Knight)", "Fire of Earth (Book T: 20° Leo - 20° Virgo) / Air of Earth (RWS King)", "20° Leo - 20° Virgo / 20° Aries - 20° Taurus", "Mildness"),
}


def load_raw_maps():
    tarotoo = json.load(open(os.path.join(RAW, "tarotoo-tarot-dataset/data/cards.json"), encoding="utf-8"))
    tjson = json.load(open(os.path.join(RAW, "tarot-json/tarot-images.json"), encoding="utf-8"))["cards"]
    tapi = json.load(open(os.path.join(RAW, "tarot-api/static/card_data.json"), encoding="utf-8"))["cards"]

    tj_map = {c["name"].lower(): c for c in tjson}
    ta_map = {c["name"].lower(): c for c in tapi}
    # Normalize Waite 1910 titles
    ta_map["strength"] = ta_map["fortitude"]
    ta_map["judgement"] = ta_map["the last judgment"]
    return tarotoo, tj_map, ta_map


def clean_waite_desc(raw_desc):
    if not raw_desc:
        return ""
    # Trim any accidentally appended "Divinatory Meanings:" / "Divanatory Meanings:"
    for marker in ["Divinatory Meanings:", "Divanatory Meanings:", "Reversed:"]:
        if marker in raw_desc:
            raw_desc = raw_desc.split(marker)[0].strip()
    # Keep concise primary excerpt (<= 500 chars)
    return raw_desc.strip()


def build():
    tarotoo, tj_map, ta_map = load_raw_maps()
    cards = []

    for c in tarotoo:
        name_en = c["name"]
        key = name_en.lower()
        arcana = c["arcana"]
        suit = c["suit"]
        num = c["number_numerology"]
        tj = tj_map[key]
        ta = ta_map[key]
        img_file = tj["img"]

        if arcana == "major":
            cid = f"major_{num:02d}"
            rank = "major"
            (name_zh, bt_en, bt_zh, elem, attr_type, planet, zodiac,
             path_num, path_conn, heb_char, heb_name, heb_mean,
             pillar, world, kcolor) = MAJORS_GD[num]
            dim1 = {
                "book_t_title_en": bt_en,
                "book_t_title_zh": bt_zh,
                "element_primary": elem,
                "court_dual_element": None,
                "astrology": {
                    "attribution_type": attr_type,
                    "planet": planet,
                    "zodiac": zodiac,
                    "decan_number": None,
                    "zodiac_degrees": None
                },
                "kabbalah": {
                    "tree_node_type": "path",
                    "sephirah_number": None,
                    "sephirah_name": None,
                    "sephirah_zh": None,
                    "path_number": path_num,
                    "path_connects": path_conn,
                    "hebrew_letter": heb_char,
                    "hebrew_letter_name": heb_name,
                    "hebrew_letter_meaning": heb_mean,
                    "pillar": pillar,
                    "four_worlds": world,
                    "king_scale_color": kcolor
                }
            }
        else:
            suit_zh, elem, world, ace_en, ace_zh = SUIT_META[suit]
            cid = f"{suit}_{num:02d}"
            name_zh = f"{suit_zh}{RANK_ZH[num]}"
            if num == 1:
                rank = "ace"
                s_name, s_zh, s_pillar, s_color = SEPHIROTH[1]
                dim1 = {
                    "book_t_title_en": ace_en,
                    "book_t_title_zh": ace_zh,
                    "element_primary": elem,
                    "court_dual_element": None,
                    "astrology": {
                        "attribution_type": "suit_root",
                        "planet": None,
                        "zodiac": None,
                        "decan_number": None,
                        "zodiac_degrees": None
                    },
                    "kabbalah": {
                        "tree_node_type": "sephirah",
                        "sephirah_number": 1,
                        "sephirah_name": s_name,
                        "sephirah_zh": s_zh,
                        "path_number": None,
                        "path_connects": None,
                        "hebrew_letter": None,
                        "hebrew_letter_name": None,
                        "hebrew_letter_meaning": None,
                        "pillar": s_pillar,
                        "four_worlds": world,
                        "king_scale_color": s_color
                    }
                }
            elif 2 <= num <= 10:
                rank = "pip"
                bt_en, bt_zh, planet, zodiac, decan_num, degrees = PIPS_GD[(suit, num)]
                s_name, s_zh, s_pillar, s_color = SEPHIROTH[num]
                # Cross-check against tarotoo decan!
                assert c["planet"] == planet and c["zodiac"] == zodiac, (
                    f"Decan mismatch on {name_en}: tarotoo=({c['planet']},{c['zodiac']}) vs GD=({planet},{zodiac})"
                )
                dim1 = {
                    "book_t_title_en": bt_en,
                    "book_t_title_zh": bt_zh,
                    "element_primary": elem,
                    "court_dual_element": None,
                    "astrology": {
                        "attribution_type": "decan",
                        "planet": planet,
                        "zodiac": zodiac,
                        "decan_number": decan_num,
                        "zodiac_degrees": degrees
                    },
                    "kabbalah": {
                        "tree_node_type": "sephirah",
                        "sephirah_number": num,
                        "sephirah_name": s_name,
                        "sephirah_zh": s_zh,
                        "path_number": None,
                        "path_connects": None,
                        "hebrew_letter": None,
                        "hebrew_letter_name": None,
                        "hebrew_letter_meaning": None,
                        "pillar": s_pillar,
                        "four_worlds": world,
                        "king_scale_color": s_color
                    }
                }
            else:
                rank = "court"
                bt_en, bt_zh, rws_dual, gd_dual, zspan, pillar = COURTS_GD[(suit, num)]
                dim1 = {
                    "book_t_title_en": bt_en,
                    "book_t_title_zh": bt_zh,
                    "element_primary": elem,
                    "court_dual_element": {
                        "rws_common": rws_dual,
                        "golden_dawn_book_t": gd_dual,
                        "lineage_note_zh": "同时保留现代伟特主流与金色黎明 Book T 原典宫廷双重元素标注，避免骑士/国王流派混淆。"
                    },
                    "astrology": {
                        "attribution_type": "court_zodiac_span",
                        "planet": c.get("planet"),
                        "zodiac": c.get("zodiac"),
                        "decan_number": None,
                        "zodiac_degrees": zspan
                    },
                    "kabbalah": {
                        "tree_node_type": "court_world_bridge",
                        "sephirah_number": None,
                        "sephirah_name": None,
                        "sephirah_zh": None,
                        "path_number": None,
                        "path_connects": None,
                        "hebrew_letter": None,
                        "hebrew_letter_name": None,
                        "hebrew_letter_meaning": None,
                        "pillar": pillar,
                        "four_worlds": world,
                        "king_scale_color": f"{elem} / {world}"
                    }
                }

        cards.append({
            "identity": {
                "id": cid,
                "number": num,
                "name_en": name_en,
                "name_zh": name_zh,
                "arcana": arcana,
                "suit": suit,
                "rank": rank,
                "rws_image_file": img_file
            },
            "dim1_esoteric": dim1,
            "raw_references": {
                "waite_1910_desc": clean_waite_desc(ta.get("desc", "")),
                "waite_1910_up": ta.get("meaning_up", ""),
                "waite_1910_rev": ta.get("meaning_rev", ""),
                "tarotoo_keywords_up": c.get("keywords_upright", []),
                "tarotoo_keywords_rev": c.get("keywords_reversed", []),
                "tarotoo_love": c.get("love", ""),
                "tarotoo_career": c.get("career", ""),
                "tarotoo_spiritual": c.get("spiritual", "")
            }
        })

    # === STRICT UNIT TESTS ===
    assert len(cards) == 78, f"Expected 78 cards, got {len(cards)}"
    assert len({x["identity"]["id"] for x in cards}) == 78, "Duplicate IDs"

    # 1. All 78 images exist on disk
    for x in cards:
        p = os.path.join(IMG_DIR, x["identity"]["rws_image_file"])
        assert os.path.exists(p), f"Missing image: {p}"

    # 2. All 22 Kabbalah paths 11..32 covered exactly once
    paths = sorted(x["dim1_esoteric"]["kabbalah"]["path_number"] for x in cards if x["identity"]["rank"] == "major")
    assert paths == list(range(11, 33)), f"Path mismatch: {paths}"

    # 3. All 36 zodiac decans (12 signs x 3 decans) covered exactly once!
    decan_set = {
        (x["dim1_esoteric"]["astrology"]["zodiac"], x["dim1_esoteric"]["astrology"]["decan_number"])
        for x in cards if x["identity"]["rank"] == "pip"
    }
    assert len(decan_set) == 36, f"Expected 36 unique decans, got {len(decan_set)}"

    # 4. All 16 court cards have dual elements
    courts = [x for x in cards if x["identity"]["rank"] == "court"]
    assert len(courts) == 16 and all(x["dim1_esoteric"]["court_dual_element"] for x in courts)

    out = {
        "schema_version": "1.0.0",
        "card_count": len(cards),
        "verified_invariants": [
            "78 unique cards",
            "78 RWS 1909 image files verified on disk",
            "22 unique Kabbalah Tree of Life paths (11-32)",
            "36 unique Chaldean astrological decans (12 signs x 3 decans), 100% cross-checked against Tarotoo",
            "16 court cards with explicit dual-element lineage (RWS + Golden Dawn Book T)"
        ],
        "cards": cards
    }
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print("✅ SUCCESS! Built & unit-tested all 78 cards ->", OUT_PATH)
    for inv in out["verified_invariants"]:
        print("   ✓", inv)


if __name__ == "__main__":
    build()
