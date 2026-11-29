#!/usr/bin/env python3
"""
Render a 1280x640 GitHub Social Preview & README hero visual card using the actual
1909 Rider-Waite-Smith scans (Knight of Swords, Five of Cups, The Hermit) overlaid
with deterministic sightline arrows, Golden Dawn Elemental Dignity scores, and
dataset stats.
"""

import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "dataset/images")
OUT_PATH = os.path.join(ROOT, "assets/social_preview.png")

FONT_SERIF_BOLD = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
FONT_SERIF = "/System/Library/Fonts/Supplemental/Georgia.ttf"
FONT_CJK = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_SANS = "/System/Library/Fonts/HelveticaNeue.ttc"


def load_font(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.load_default()


def draw_arrow(draw, start, end, color, width=4, head_len=13):
    import math
    x1, y1 = start
    x2, y2 = end
    draw.line([(x1, y1), (x2, y2)], fill=color, width=width)
    angle = math.atan2(y2 - y1, x2 - x1)
    a1 = angle + math.radians(150)
    a2 = angle - math.radians(150)
    p1 = (x2 + head_len * math.cos(a1), y2 + head_len * math.sin(a1))
    p2 = (x2 + head_len * math.cos(a2), y2 + head_len * math.sin(a2))
    draw.polygon([(x2, y2), p1, p2], fill=color)


def draw_pill(draw, box, fill, outline, text, font, text_color):
    draw.rounded_rectangle(box, radius=14, fill=fill, outline=outline, width=1)
    tb = draw.textbbox((0, 0), text, font=font)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    cx = (box[0] + box[2]) / 2 - tw / 2
    cy = (box[1] + box[3]) / 2 - th / 2 - 2
    draw.text((cx, cy), text, font=font, fill=text_color)


def main():
    W, H = 1280, 640
    bg = Image.new("RGBA", (W, H), (11, 14, 24, 255))

    # Subtle radial gold aura behind the 3 cards & right header
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([40, 80, 740, 560], fill=(212, 175, 92, 26))
    gd.ellipse([760, 40, 1240, 360], fill=(78, 114, 196, 22))
    glow = glow.filter(ImageFilter.GaussianBlur(65))
    bg = Image.alpha_composite(bg, glow)
    draw = ImageDraw.Draw(bg)

    # Outer antique-gold double border
    GOLD = (214, 178, 98, 255)
    GOLD_DIM = (115, 96, 56, 255)
    TEXT_MAIN = (244, 241, 232, 255)
    TEXT_MUTED = (165, 173, 192, 255)
    CYAN = (103, 212, 232, 255)
    CORAL = (242, 108, 108, 255)
    EMERALD = (92, 214, 152, 255)
    PANEL_BG = (19, 24, 40, 235)

    draw.rounded_rectangle([18, 18, W - 18, H - 18], radius=16, outline=GOLD_DIM, width=2)
    draw.rounded_rectangle([26, 26, W - 26, H - 26], radius=12, outline=(52, 58, 82, 255), width=1)

    # Fonts
    f_kicker = load_font(FONT_SANS, 14, index=1)
    f_title = load_font(FONT_SERIF_BOLD, 42)
    f_sub_zh = load_font(FONT_CJK, 19, index=0)
    f_card_title = load_font(FONT_CJK, 16, index=0)
    f_card_sub = load_font(FONT_SANS, 13, index=0)
    f_badge = load_font(FONT_CJK, 13, index=0)
    f_pill = load_font(FONT_SANS, 14, index=1)
    f_box_hdr = load_font(FONT_CJK, 15, index=0)
    f_box_body = load_font(FONT_CJK, 13, index=0)
    f_small = load_font(FONT_SANS, 12, index=0)

    # === LEFT HALF: 3 REAL 1909 RWS CARDS + VISUAL SIGHTLINES + DIGNITIES ===
    draw.text((54, 46), "LIVE DETERMINISTIC SIGHTLINE & ELEMENTAL DIGNITY DEMO", font=f_kicker, fill=GOLD)
    draw.text((54, 68), "无需 LLM 脑补 · 100% 源自 1909 原图核验与金色黎明规则引擎", font=f_badge, fill=TEXT_MUTED)

    card_specs = [
        ("s12.jpg", "宝剑骑士", "Knight of Swords · Air", "MOTION: LEFT (rushing out)", 62),
        ("c05.jpg", "圣杯五",   "Five of Cups · Water",   "GAZE: DOWN-LEFT (blind right)", 276),
        ("m09.jpg", "隐士",     "The Hermit · Earth",     "LANTERN: LEFT (lights back)", 490),
    ]
    cw, ch = 178, 304
    cy = 132

    for fname, zh, en, cue, cx in card_specs:
        # Card shadow + gold frame
        draw.rounded_rectangle([cx - 4, cy - 4, cx + cw + 4, cy + ch + 4], radius=10, fill=(26, 31, 50, 255), outline=GOLD, width=2)
        im = Image.open(os.path.join(IMG_DIR, fname)).convert("RGBA").resize((cw, ch), Image.Resampling.LANCZOS)
        bg.paste(im, (cx, cy), im)

        # Card caption below
        tb = draw.textbbox((0, 0), zh, font=f_card_title)
        draw.text((cx + (cw - (tb[2] - tb[0])) / 2, cy + ch + 12), zh, font=f_card_title, fill=TEXT_MAIN)
        tb2 = draw.textbbox((0, 0), en, font=f_card_sub)
        draw.text((cx + (cw - (tb2[2] - tb2[0])) / 2, cy + ch + 36), en, font=f_card_sub, fill=TEXT_MUTED)

        # Cue pill
        draw_pill(draw, [cx + 4, cy + ch + 58, cx + cw - 4, cy + ch + 84], (22, 28, 48, 255), GOLD_DIM, cue, f_small, GOLD)

    # Sightline arrows ABOVE cards showing exact RWS 1909 geometry!
    # Left card rushes left
    draw_arrow(draw, (180, 114), (72, 114), CORAL, width=4)
    draw.text((88, 92), "← 冲离", font=f_badge, fill=CORAL)

    # Center card gazes down-left, back turned to right
    draw_arrow(draw, (395, 114), (318, 114), CYAN, width=4)
    draw.text((314, 92), "↙ 盯三倒杯(背对右)", font=f_badge, fill=CYAN)

    # Right card shines 6-pointed star lantern leftward onto Center's back!
    draw_arrow(draw, (604, 114), (456, 114), GOLD, width=4)
    draw.text((488, 92), "★ 六芒星光照背后", font=f_badge, fill=GOLD)

    # Elemental Dignity connectors at bottom-left
    draw.rounded_rectangle([54, 540, 676, 594], radius=12, fill=PANEL_BG, outline=GOLD_DIM, width=1)
    draw.text((74, 549), "Golden Dawn Elemental Dignities（主牌：圣杯五 · Water）", font=f_badge, fill=GOLD)
    draw.text((74, 571), "Air + Water: 中性 (0)   |   Earth + Water: 水土滋养 (+1)   >>   净分 +1 尊贵增强", font=f_badge, fill=EMERALD)

    # Vertical divider
    draw.line([(710, 48), (710, H - 48)], fill=(48, 56, 82, 255), width=1)

    # === RIGHT HALF: EDITORIAL TITLE + STATS + RAW LLM VS 3D ENGINE CONTRAST ===
    rx = 742
    draw.text((rx, 50), "OPEN-SOURCE DATASET · MCP · AGENT SKILL", font=f_kicker, fill=GOLD)
    draw.text((rx, 76), "Esoteric Tarot 3D", font=f_title, fill=TEXT_MAIN)
    draw.text((rx, 132), "首个 78 张 1909 原图核验的三维塔罗专家库", font=f_sub_zh, fill=(224, 200, 142, 255))

    # 3 Stat pills
    draw_pill(draw, [rx, 174, rx + 236, 208], (28, 36, 58, 255), GOLD, "78 / 78 RWS Image-Verified", f_pill, TEXT_MAIN)
    draw_pill(draw, [rx + 248, 174, rx + 494, 208], (28, 36, 58, 255), CYAN, "290 Symbols · 234 Visual Hooks", f_pill, CYAN)
    draw_pill(draw, [rx, 218, rx + 236, 252], (28, 36, 58, 255), EMERALD, "36 Decans · 22 Kabbalah Paths", f_pill, EMERALD)
    draw_pill(draw, [rx + 248, 218, rx + 494, 252], (28, 36, 58, 255), CORAL, "156 Anti-Sycophancy Rules", f_pill, CORAL)

    # Comparison Box 1: Raw LLM
    draw.rounded_rectangle([rx, 276, rx + 494, 412], radius=12, fill=(38, 20, 26, 220), outline=(145, 62, 68, 255), width=1)
    # Crisp vector X badge
    draw.ellipse([rx + 18, 290, rx + 36, 308], fill=CORAL)
    draw.line([(rx + 23, 295), (rx + 31, 303)], fill=(18, 12, 14, 255), width=2)
    draw.line([(rx + 31, 295), (rx + 23, 303)], fill=(18, 12, 14, 255), width=2)
    draw.text((rx + 46, 291), "普通裸大模型解塔罗的典型翻车", font=f_box_hdr, fill=CORAL)
    bad_lines = [
        "• 视觉幻觉：把愚者/宝剑骑士朝向说反、把宝剑七脑补成黑夜",
        "• 规则失真：漏算邻牌元素生克，把逆位粗暴翻译成反义词",
        "• 讨好鸡汤：抽到高塔/圣杯五仍硬圆“宇宙正在为你对齐”",
    ]
    for idx, line in enumerate(bad_lines):
        draw.text((rx + 18, 322 + idx * 27), line, font=f_box_body, fill=(228, 206, 208, 255))

    # Comparison Box 2: Esoteric Tarot 3D
    draw.rounded_rectangle([rx, 428, rx + 494, 594], radius=12, fill=(18, 34, 34, 225), outline=(66, 152, 118, 255), width=1)
    # Crisp vector checkmark badge
    draw.ellipse([rx + 18, 442, rx + 36, 460], fill=EMERALD)
    draw.line([(rx + 22, 451), (rx + 26, 455), (rx + 32, 447)], fill=(12, 24, 20, 255), width=2)
    draw.text((rx + 46, 443), "Esoteric Tarot 3D 确定性骨架 + 专家纪律", font=f_box_hdr, fill=EMERALD)
    good_lines = [
        "• 真图视觉几何：自动推演跨牌视线交汇、盲区背离与光源指向",
        "• 金色黎明硬算：元素尊贵度 + 卡巴拉三柱 + 十度区间零幻觉",
        "• 支持实体牌录入 + 拍图灵视 + 易经三钱互证 + 验卦日记",
        "• MIT 开源 · 零依赖 Python CLI · 标准 MCP Server · HF 数据集",
    ]
    for idx, line in enumerate(good_lines):
        draw.text((rx + 18, 474 + idx * 27), line, font=f_box_body, fill=(216, 240, 228, 255))

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    bg.convert("RGB").save(OUT_PATH, "PNG", optimize=True)
    print("✅ Saved 1280x640 social preview ->", OUT_PATH)


if __name__ == "__main__":
    main()
