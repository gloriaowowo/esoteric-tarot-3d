<div align="center">

# Esoteric Tarot 3D

**AI That Actually *Sees* the Cards — Visual-Storytelling Rider–Waite Dataset (Full 78-Card Deck), Sightline Engine, Zero-Dependency MCP Server & Anti-Sycophancy Skill**

[English](README.md) · [简体中文](README_ZH.md) · [Interactive Live Demo](https://gloriaowowo.github.io/esoteric-tarot-3d/) · [Hugging Face Dataset](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Full Deck: 78 Cards](https://img.shields.io/badge/RWS%20Full%20Deck-78%20Cards-brightgreen.svg)](data/processed/tarot_3d_master_78.json)
[![Hugging Face Dataset](https://img.shields.io/badge/%F0%9F%A4%97%20Dataset-esoteric--tarot--3d-yellow.svg)](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)
[![MCP Server](https://img.shields.io/badge/MCP-Zero--Dep%20Stdio%20JSON--RPC%202.0-purple.svg)](scripts/mcp_server.py)
[![Python Stdlib Only](https://img.shields.io/badge/Python%20Deps-Zero%20(Stdlib%20Only)-orange.svg)](scripts/tarot_engine.py)

<br/>

![Esoteric Tarot 3D Social Preview](assets/social_preview.png)

</div>

---

## Why This Project Exists

Someone draws three cards: *Knight of Swords*, *Five of Cups*, and *The Hermit*. The knight charges off to the left, away from the spread. In the center, the grieving figure in *Five of Cups* looks down at the three spilled cups. His back is turned on the two cups still standing and on the bridge behind him. On the right, *The Hermit* faces left and holds up his lantern toward that exact spot. The help is already there, behind you, where you are not looking.

That story comes from which way the figures face and what they look at. A chatbot working from a keyword list has no access to that, gets picture details wrong, and tends to soften hard cards.

Esoteric Tarot 3D records, for all 78 cards of the Rider-Waite-Smith deck (1971 U.S. Games printing), which way each figure faces, where it looks, and what is in the picture, and computes how the cards in a spread look at each other before any language model speaks.

What you get:

1. **78-Card Visual Dataset** ([tarot_3d_master_78.json](data/processed/tarot_3d_master_78.json) · [HF Dataset](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)): Look up facing directions, gaze lines, 290 picture details, reversed meanings, and Golden Dawn correspondences for all 78 cards checked against scans of the 1971 printing.
2. **Sightline & Reading Engine** ([scripts/tarot_engine.py](scripts/tarot_engine.py)): Draw a spread or type in cards from a physical deck to compute cross-card sightlines, elemental dignities, an optional *I Ching* cross-check, and a local reading journal.
3. **MCP Server & Agent Skill** ([scripts/mcp_server.py](scripts/mcp_server.py) · [SKILL.md](SKILL.md)): Run the tools in Claude Desktop, Cursor, Windsurf, or Antigravity using Python 3 with zero dependencies and no `pip install`.
4. **Live Demo & Card Atlas** ([Launch Live Workbench](https://gloriaowowo.github.io/esoteric-tarot-3d/)): Draw spreads, enter physical deck cards, inspect sightlines, filter all 78 cards, and copy prompts in a live demo that runs in the browser.

---

## Where the Method Comes From

| Part of the reading | Where it comes from |
|---|---|
| Reading who faces whom across cards | An old card-reading practice. Philippe Camoin calls it the [Law of the Regard](https://en.camoin.com/tarot/Law-Regard-Card.html); Enrique Enriquez and [Caitlín Matthews](https://caitlin-matthews.blogspot.com/2018/09/the-art-of-tarot-tableau-reading.html) teach their own versions. |
| Elemental dignities, decans, Tree of Life | The Golden Dawn's *Book T*. |
| Flipping a figure's facing when a card is reversed | This project's own rule. No source checked for this project states it. |

---

## How Is This Different from Other Tarot Repos & MCPs?

| Capability | Generic AI Tarot Prompts | Typical Tarot JSON / MCPs | **Esoteric Tarot 3D** |
| :--- | :---: | :---: | :---: |
| **Image-Verified RWS Visual Geometry** (`facing`, `gaze`, `290` symbols) | ❌ Hallucinates directions | ❌ Text keywords only | ✅ **78/78 Verified Scans** |
| **Deterministic Cross-Card Sightlines & Blindspots** | ❌ None | ❌ None | ✅ **Computed before LLM** |
| **Golden Dawn Dignities + 36 Decans + 22 Kabbalah Paths** | ⚠️ Frequent hallucinations | ⚠️ Static / incomplete | ✅ **100% Unit-Tested Engine** |
| **5D Reversed Decoding** (beyond naive opposite words) | ❌ Opposite word | ❌ Opposite word | ✅ **390 Entries (5D Matrix)** |
| **Physical Deck Manual Input + Custom Deck Photo Mode** | ❌ Digital draw only | ⚠️ Rare | ✅ **First-Class Support** |
| **Anti-Sycophancy Guardrails & Blind Eval Rubric** | ❌ Sugarcoats hard cards | ❌ None | ✅ **156 Rules + 30-Spread Rubric** |
| **Zero-Dep MCP + Agent Skill + Live Interactive Workbench** | ❌ Prompt only | ⚠️ Node / API deps | ✅ **Python Stdlib + GitHub Pages** |

---

## 6 Visual & Primary-Text Traps Most LLMs Fail (Verified Against the Card Images)

Direct inspection of all 78 card images (Pamela Colman Smith's 1909 artwork, 1971 U.S. Games printing) surfaced striking ground-truth details that text-only LLMs routinely hallucinate:

| Card | Common LLM Hallucination | Verified RWS Ground Truth (Encoded in Dataset) |
| :--- | :--- | :--- |
| **The Fool & Knight of Swords** | Walking/charging toward the **right** | Both move **toward the LEFT** (`body_facing: "left"`, `motion_vector: "toward_left"`). Across all 78 RWS cards, **14 face left**, 12 face right, 29 face front, and 5 turn their back completely. |
| **Ace of Cups** | 4 streams flowing from the chalice | Pamela Colman Smith actually drew **5 overflowing streams** (corresponding to the 5 senses), contradicting A.E. Waite's 1910 prose ("four streams"). |
| **The Chariot** | Holds a drawn sword & reins | Charioteer holds a **wand/scepter** and **zero reins**, despite Waite's text mentioning a "drawn sword". |
| **Seven of Swords** | Sneaking away at **night** | Takes place in **glaring bright-yellow daylight**; figure clutches 5 swords awkwardly by their **bare blades** while walking left and looking back right. |
| **Six of Cups** | Only 2 children in the scene | **`figure_count: 3`** — a third robed adult/guard carrying a staff walks away into the mid-left background. |
| **Wheel of Fortune vs. The World** | Identical corner creatures | All 4 corner fixed-sign creatures hold **open books** in *Wheel of Fortune*; in *The World*, **their books are gone** (mastery embodied). |

### Example: Deterministic Cross-Card Sightlines (Zero LLM Required)
Given `[Knight of Swords — Five of Cups — The Hermit]`, `tarot_engine.py` deterministically computes:
* **Golden Dawn Elemental Dignity (Center: Five of Cups · Water):** `Air ↔ Water (0)` + `Earth ↔ Water (+1)` → **Net `+1` (Dignified)**
* **Kabbalah Tree Map:** `Court (Yetzirah)` → `Sephirah 5 (Geburah · Severity)` → `Path 20 (Yod)`
* **Visual Sightline Geometry:**
  1. Left card (*Knight of Swords*) charges **leftward** away from the spread;
  2. Center card (*Five of Cups*) stares **down-left** at 3 spilled cups (red & green liquid), **turning his back completely** on the right card and on the bridge behind him;
  3. Right card (*The Hermit*) stands facing **left**, holding up his **6-pointed star lantern** directly illuminating the blindspot behind *Five of Cups*.

---

## Dataset Statistics (`78 / 78` Cards Verified)

| Metric | Count / Breakdown |
| :--- | :--- |
| Verified RWS Cards | **78** (22 Major Arcana + 56 Minor Arcana) |
| Verified Esoteric Invariants | **22** Kabbalah Paths (11–32) · **36** Chaldean Decans (12 × 3) · **16** Dual-Element Courts |
| Annotated Iconography Objects | **290** (with exact frame positions & meanings) |
| Visual / Clairvoyant Hooks | **234** (3 per card) |
| Anti-Sycophancy / Anti-Cliché Rules | **156** (2 per card) |
| 5D Reversed Decoding Entries | **390** (`blocked`, `internalized`, `excessive`, `delayed`, `shadow_or_release`) |
| Body Facing Distribution (78 RWS) | `front`: 29 · `left`: 14 · `right`: 12 · `none`: 9 · `mixed`: 8 · `back`: 5 · `falling`: 1 |
| Primary Gaze Distribution (78 RWS) | Leftward: 20 · Rightward: 18 · `front`: 16 · `mixed`: 13 · `none`: 11 |

---

## Quick Start

### 0. Install as an Agent Skill (Claude Code, Cursor, Codex and others)
```bash
npx skills add gloriaowowo/esoteric-tarot-3d
```
Or clone it straight into your agent's skills folder:
```bash
git clone https://github.com/gloriaowowo/esoteric-tarot-3d ~/.claude/skills/esoteric-tarot-3d
```
Then ask your agent for a tarot reading. The skill instructions are in [SKILL.md](SKILL.md) (English) and [SKILL_ZH.md](SKILL_ZH.md) (Chinese).

### 1. Plug into Claude Desktop / Cursor / Windsurf / Antigravity (MCP Server)
Zero dependencies — Python 3 stdlib only. Clone the repo and add to your MCP config:

```json
{
  "mcpServers": {
    "esoteric-tarot-3d": {
      "command": "python3",
      "args": ["/ABSOLUTE/PATH/TO/esoteric-tarot-3d/scripts/mcp_server.py"]
    }
  }
}
```

Exposes 4 deterministic tools:
* `tarot_draw_spread` — cryptographically secure draw + dignities + sightlines + optional *I Ching*
* `tarot_analyze_physical_cards` — analyze cards drawn from your own physical deck (`"Knight of Swords,Five of Cups:rev,The Hermit"`)
* `tarot_lookup_card` — inspect any card's full 3D profile or filter by element / zodiac / gaze direction
* `tarot_journal_retro` — local reading history, long-term pattern stats & post-event outcome verification

Every tool takes `lang`: `"en"` (default) or `"zh"`. The reply then carries one language only.

### 2. Load the Dataset from Hugging Face
```python
import json
from datasets import load_dataset

ds = load_dataset("gigiiii2025/esoteric-tarot-3d", split="train")
card = ds[0]
print(card["name_en"], card["body_facing"], card["gaze_direction"])
dim2 = json.loads(card["dim2_visual_clairvoyant_json"])
```

### 3. Run the CLI Locally
```bash
# Cryptographic 3-card draw + I Ching 3-coin cross-check + save to local journal
python3 scripts/tarot_engine.py draw --spread three_card --with-iching --question "Should I pivot roles in Q1?" --save

# Physical deck manual input (supports EN/CN names, IDs, and :rev suffix)
python3 scripts/tarot_engine.py manual --cards "Knight of Swords,Five of Cups,The Hermit"

# Same reading in Chinese (default output language is English)
python3 scripts/tarot_engine.py manual --cards "Knight of Swords,Five of Cups,The Hermit" --lang zh

# Query by image-verified gaze direction across all 78 cards
python3 scripts/tarot_engine.py lookup --gaze down_left

# Launch the interactive web workbench & 78-card atlas locally
python3 -m http.server 8000
```

---

## Repository Structure

```text
esoteric-tarot-3d/
├── index.html                            # Zero-backend live workbench & 78-card 3D atlas (GitHub Pages)
├── assets/social_preview.png             # 1280×640 visual sightline & dignity showcase
├── SKILL.md                              # Agent Skill spec (Antigravity / Claude Code / Cursor)
├── schema/tarot_3d_schema.json           # JSON Schema (Draft 2020-12)
├── data/processed/
│   ├── tarot_3d_master_78.json           # Canonical 78-card 3D master dataset (720 KB)
│   └── elemental_dignities_rules.json    # Golden Dawn Elemental Dignities matrix
├── dataset/                              # Hugging Face ImageFolder release package (metadata.jsonl + 78 JPGs)
├── scripts/
│   ├── tarot_engine.py                   # Zero-dependency CLI engine + I Ching + journal/retro
│   ├── mcp_server.py                     # Zero-dependency MCP Server (JSON-RPC 2.0 over stdio)
│   ├── build_dim1_esoteric.py            # Deterministic Dim 1 builder & invariant unit tests
│   └── merge_and_audit_78.py             # Full 78-card audit & HF export pipeline
└── eval/blind_eval_rubric.md             # Pairwise Blind Eval rubric & 30-spread stress-test design
```

---

## Evaluation & Contributing

We include a ready-to-use **Pairwise Blind Evaluation Rubric** ([eval/blind_eval_rubric.md](eval/blind_eval_rubric.md)) designed for testing frontier LLMs against human tarot practitioners across 30 high-difficulty stress-test spreads (all-shadow spreads, ill-dignified traps, blindspot sightlines).

Contributions welcome — especially:
* Additional pluggable visual packs (`dim2_visual_clairvoyant`) for **Thoth (1944)** and **Tarot de Marseille**
* Anonymized outcome-verified reading records & blind-eval scores

## License & Provenance
* Code, schema, and 3D annotations: **MIT License** ([LICENSE](LICENSE))
* Primary public-domain sources: A.E. Waite *The Pictorial Key to the Tarot* (1910), Hermetic Order of the Golden Dawn *Book T*, Aleister Crowley *Liber 777* (via `adamblvck/open_777`, MIT), decan cross-checks via `Tarotoo-com/tarotoo-tarot-dataset` (MIT).
* Card images: scans of the **1971 U.S. Games Systems printing** of Pamela Colman Smith's 1909 Rider–Waite–Smith artwork, sourced via `metabismuth/tarot-json`. The 1909 artwork is in the public domain in the United States; U.S. Games Systems asserts copyright in its 1971 edition. The MIT License here covers the code, schema, and annotations and does not cover the card images. Facing, gaze, and symbol annotations follow the 1909 line art; colour descriptions follow the 1971 printing.
