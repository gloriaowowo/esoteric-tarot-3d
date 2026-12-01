---
language:
- zh
- en
license: mit
pretty_name: Esoteric Tarot 3D — Golden Dawn, RWS Visual Geometry & Expert Reading Dataset
size_categories:
- n<1K
task_categories:
- image-to-text
- visual-question-answering
- text-generation
tags:
- tarot
- esotericism
- golden-dawn
- kabbalah
- multimodal
- visual-reasoning
- symbolism
- iconographic-analysis
- anti-sycophancy
- benchmark
- chinese
- english
- rider-waite-smith
configs:
- config_name: default
  data_files:
  - split: train
    path: metadata.jsonl
---

# Esoteric Tarot 3D (`esoteric-tarot-3d-master-78`)

![Esoteric Tarot 3D](https://raw.githubusercontent.com/gloriaowowo/esoteric-tarot-3d/main/assets/social_preview.png)

**The first open-source, image-verified 3D Tarot Expert Dataset** linking **Rider–Waite–Smith (RWS)** card scans (1971 printing) with Golden Dawn correspondences, verified visual sightline geometry, and anti-sycophancy interpretation rules.

* **GitHub Repository (Engine + MCP Server + Agent Skill):** [gloriaowowo/esoteric-tarot-3d](https://github.com/gloriaowowo/esoteric-tarot-3d)
* **Interactive Live Workbench & 78-Card Atlas:** [gloriaowowo.github.io/esoteric-tarot-3d](https://gloriaowowo.github.io/esoteric-tarot-3d/)

---

## How This Dataset Differs from Existing Tarot Datasets

| Feature | Typical Tarot Image / Text Datasets (HF / Kaggle) | Synthetic LLM Tarot Datasets | **Esoteric Tarot 3D (This Dataset)** |
| :--- | :---: | :---: | :---: |
| **RWS Image-Verified Visual Geometry** (`body_facing`, `gaze_direction`, `motion_vector`, `temperature`) | ❌ Raw image + keywords only | ❌ No visual grounding | ✅ **78/78 Directly Verified Scans** |
| **Structured Iconography Objects & Frame Positions** | ❌ Unstructured prose | ❌ Often hallucinated | ✅ **290 Verified Objects + 234 Visual Hooks** |
| **Golden Dawn *Book T* + *Liber 777* + 36 Decans** | ⚠️ Partial / unvalidated | ⚠️ Frequent errors | ✅ **100% Unit-Tested Invariants** |
| **5D Reversed Card Matrix** | ❌ Single opposite keyword | ⚠️ Generic / inconsistent | ✅ **390 Structured 5D Entries** |
| **Anti-Sycophancy / Anti-Cliché Guardrails** | ❌ None | ❌ Heavy sycophancy | ✅ **156 Card-Specific Rules + Eval Rubric** |
| **Bilingual Support + Comparative *I Ching* Resonance** | ❌ English only | ❌ English only | ✅ **Full Chinese & English (MIT)** |

1. **Dimension 1 — Deterministic Western Esoteric & Comparative Graph (`dim1_esoteric`)**
   * Hermetic Order of the Golden Dawn (*Book T*) official card titles (EN/ZH)
   * Complete **36 Chaldean astrological decans** (12 signs × 3 decans, 100% invariant-tested)
   * Complete **Kabbalah Tree of Life** mapping: 22 Paths (11–32) with Hebrew letters & King Scale colors (*Liber 777*), 10 Sephiroth, Three Pillars, and Four Worlds
   * Explicit **Court Card dual-element lineage** preserving both modern RWS and classical *Book T* attributions
   * Comparative **Eastern symbolic resonance** (Wuxing / King Wen *I Ching* hexagram analogies, explicitly framed as non-dogmatic comparative references)
2. **Dimension 2 — Image-Verified Visual & Clairvoyant-Intuitive Geometry (`dim2_visual_clairvoyant`)**
   * Every single card (**78/78**) was directly inspected against the 1971-printing scan of Pamela Colman Smith's artwork (`verified_by_image_inspection: true`)
   * Structured spatial & sightline geometry (`primary_gaze_direction`, `body_facing`, `motion_vector`, `figure_count`, `spatial_openness`, `interpersonal_dynamic`, `light_source`, `temperature`) enabling **deterministic cross-card sightline and blindspot analysis**
   * **290 verified iconography objects** with frame positions and symbolic meanings + **234 clairvoyant/visual-intuitive reading hooks** + A.E. Waite (1910) *Pictorial Key* primary excerpts
3. **Dimension 3 — Expert Interpretation, 5D Reversals & Anti-Sycophancy Guardrails (`dim3_interpretation`)**
   * Honest upright core + explicit upright shadow/warning (preventing sugarcoating)
   * **5-dimensional reversed decoding matrix** (`blocked`, `internalized`, `excessive`, `delayed`, `shadow_or_release`) — replacing naive opposite-word lookup
   * High-frequency domain slices (`love_relationship`, `career_decision`, `inner_psyche`)
   * **156 card-specific anti-cliché / anti-sycophancy rules** + cross-card interaction hooks

---

## Why This Dataset Exists (Verified Visual Catches LLMs Regularly Hallucinate)

Text-only LLMs routinely hallucinate RWS card directions, counts, and iconography from folklore rather than the actual card artwork. Direct inspection across all 78 cards surfaced dozens of concrete visual ground-truth signals encoded here:

* **Facing direction myths:** *The Fool*, *Knight of Swords*, *Five of Cups*, *The Hermit*, *Two of Wands*, and *King of Wands* all face **LEFT** in the RWS deck.
* **Text vs. Artwork divergences:**
  * *Ace of Cups*: Pamela Colman Smith drew **5 overflowing streams** (the 5 senses), contradicting Waite's 1910 prose ("four streams").
  * *The Chariot*: The charioteer holds a **wand/scepter** and **no reins**, despite Waite's prose mentioning a "drawn sword".
  * *High Priestess*: Black pillar **B** stands on the viewer's **left** and white pillar **J** on the **right**.
* **Hidden visual storytelling details:**
  * *Five of Cups*: Both **red and green** liquids spill from the 3 prone cups, while the bridge to the left-bank castle lies **behind him on the right** past the 2 upright cups.
  * *Seven of Swords*: The figure grabs 5 swords by their **bare blades in glaring yellow daylight** (not night) while walking left and glancing right.
  * *Six of Cups*: Contains **3 figures**, not 2 — a third robed figure with a staff walks away in the mid-left background.
  * *Wheel of Fortune* vs. *The World*: All four corner fixed-sign creatures hold **open books** in *Wheel*, whereas in *The World* their books vanish (embodied mastery).
  * *Wands Court progression*: Page & Knight wear **open-ended salamanders** on their tunics, while the King wears **closed tail-biting Ouroboros salamanders** plus a live salamander at his feet.

---

## Dataset Statistics (All 78 RWS Cards Verified)

| Metric | Value |
| :--- | :--- |
| Total Cards (`verified_by_image_inspection: true`) | **78** (22 Major + 56 Minor) |
| Verified Iconography Objects | **290** |
| Clairvoyant / Visual Reading Hooks | **234** |
| Card-Specific Anti-Cliché / Anti-Sycophancy Rules | **156** |
| 5D Reversed Decoding Entries | **390** (78 × 5) |
| Golden Dawn Elements | Fire `21` · Air `19` · Water `19` · Earth `19` |
| Body Facing Distribution (78 RWS) | `front`: 29 · `left`: 14 · `right`: 12 · `none`: 9 · `mixed`: 8 · `back`: 5 · `falling`: 1 |
| Primary Gaze Distribution (78 RWS) | Leftward (`left`/`down_left`/`up_left`): 20 · Rightward (`right`/`down_right`/`up_right`): 18 · `front`: 16 · `mixed`: 13 · `none`: 11 |
| Color Temperature | `warm`: 30 · `high_contrast`: 19 · `muted_neutral`: 18 · `cold`: 11 |

---

## Quick Usage

```python
import json
from datasets import load_dataset

# Load via Hugging Face Datasets (includes the card images + flat & nested JSON columns)
ds = load_dataset("gigiiii2025/esoteric-tarot-3d", split="train")

sample = ds[0]
print(sample["name_en"], sample["name_zh"], sample["gaze_direction"], sample["body_facing"])

# Parse full nested 3D dimensions
dim1 = json.loads(sample["dim1_esoteric_json"])
dim2 = json.loads(sample["dim2_visual_clairvoyant_json"])
dim3 = json.loads(sample["dim3_interpretation_json"])
print(dim2["clairvoyant_hooks_zh"])
```

---

## Story fields (schema 1.2.0)

Each card also carries five short plain-language lines, in Chinese and English:

| Field | Where | What it is |
|---|---|---|
| `story_tag` | `dim2_visual_clairvoyant` | A short name for the main figure or object, usable inside a sentence |
| `story_beat` | `dim2_visual_clairvoyant` | One sentence saying what is visibly happening in the picture |
| `story_gist` | `dim2_visual_clairvoyant` | The same picture in under ten words |
| `next_step` | `dim3_interpretation` | One small thing a person could do this week |
| `reflection_question` | `dim3_interpretation` | One question that grows out of a visible detail |

These lines were written by a language model from the picture and interpretation fields already in this dataset, then checked by script and spot-checked by hand. They add no new picture facts.

## Languages

Every text field comes in Chinese and English. A field named `x_zh` has an `x_en` sibling; a Chinese field without a suffix (for example `reversed_5d_matrix.blocked`) has an `_en` sibling next to it (`blocked_en`). The Chinese text is the source of record. The English text was machine-translated from it in November 2026 and spot-checked.

## Provenance & Licensing

* **Dataset & Schema License:** `MIT` (annotations and schema; the card images are not covered, see Card Artwork below)
* **Primary Public-Domain Texts:** A.E. Waite, *The Pictorial Key to the Tarot* (1910); Hermetic Order of the Golden Dawn, *Book T*; Aleister Crowley, *Liber 777* (1909, via `adamblvck/open_777`, MIT); Golden Dawn decan cross-checks via `Tarotoo-com/tarotoo-tarot-dataset` (MIT).
* **Card Artwork:** scans of the **1971 U.S. Games Systems printing** of Pamela Colman Smith's 1909 Rider–Waite–Smith artwork, sourced via `metabismuth/tarot-json`. The 1909 artwork is in the public domain in the United States; U.S. Games Systems asserts copyright in its 1971 edition. Facing, gaze, and symbol annotations follow the 1909 line art; colour descriptions follow the 1971 printing.
