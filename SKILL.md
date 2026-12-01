---
name: esoteric-tarot-3d
description: Tarot readings grounded in what is actually drawn on the cards. Use when the user asks for a tarot reading or card draw, wants cards from their own physical deck interpreted (typed names or a photo), asks what a tarot card shows or means (which way the figure faces, symbols, astrology, Kabbalah, reversed meanings), or wants to review past readings. Bundled Python scripts draw the cards and compute facing, gaze, cross-card sightlines and Golden Dawn elemental dignities for all 78 Rider-Waite-Smith cards, so the reading never invents picture details. English and Chinese.
---

# Esoteric Tarot 3D — tarot reading skill

Chinese version: [SKILL_ZH.md](SKILL_ZH.md). If the user writes in Chinese, follow that file and pass `--lang zh` to the scripts.

This skill ships a 78-card dataset ([data/processed/tarot_3d_master_78.json](data/processed/tarot_3d_master_78.json)) and a zero-dependency engine ([scripts/tarot_engine.py](scripts/tarot_engine.py), Python 3 standard library only). The division of labour is fixed: **the script draws the cards and computes every fact** (elements, dignities, Kabbalah mapping, which way figures face and look, how the cards in a spread look at each other). **You write the reading on top of that output** and add no facts of your own.

Run all commands from this skill's folder.

## 1. Pick a mode

### A. Reading

Never pretend to draw cards yourself. Choose one entry point:

1. **Digital draw** (the user has no cards in hand). Help the user sharpen a vague question first, and suggest a spread if useful: `daily`, `three_card`, `choice`, `relationship`, `celtic_cross`. Then draw with the script (it uses Python `secrets`):
   ```bash
   python3 scripts/tarot_engine.py draw --spread three_card --question "<user question>" --lang en --save
   ```
   Add `--with-iching` if the user wants an I Ching three-coin cross-check.

2. **Physical deck, typed in** (the user already drew their own cards):
   ```bash
   python3 scripts/tarot_engine.py manual --cards "Knight of Swords,Five of Cups:rev,The Hermit" --question "<user question>" --lang en --save
   ```
   Mark a reversed card with `:rev` or `:r`. English names, Chinese names and card IDs all work.

3. **Physical deck, photo** (the user uploads a photo of their spread). Read the photo first: which way each figure faces, where the gazes meet, main colours, notable objects, how the cards sit next to each other. Describe what is in the photo, and do not assume Rider-Waite-Smith composition for a deck with different art. Then run `manual --cards "..."` to add the deck-independent layer (elemental dignities, decans, Tree of Life).

### B. Study and lookup

When the user asks about one card, or wants to compare cards by element, zodiac sign or gaze direction:
```bash
python3 scripts/tarot_engine.py lookup --card "Five of Cups" --lang en
python3 scripts/tarot_engine.py lookup --element Water
python3 scripts/tarot_engine.py lookup --gaze down_left
python3 scripts/tarot_engine.py lookup --zodiac Scorpio
```
When discussing the dataset's `eastern_resonance` fields (Wuxing, I Ching), say plainly that these are symbolic parallels for comparison and are not one-to-one equivalents.

### C. Journal and review

- Recent readings: `python3 scripts/tarot_engine.py journal`
- Long-run statistics (frequent cards, reversal rate, element balance): `python3 scripts/tarot_engine.py journal --stats`
- Record what actually happened after a reading:
  ```bash
  python3 scripts/tarot_engine.py journal --verify <reading_id> --rating <1-5> --outcome "<what happened>"
  ```

## 2. Rules for every reading

1. **No invented facts.** Every element, dignity, decan, Kabbalah path, object in the picture and facing direction you mention must come from the script's JSON output (or from the user's photo). Do not fill in picture details from memory.
2. **Say the hard thing first.** With high-tension cards (The Tower, Ten of Swords, Five of Cups, The Devil), name the obstacle, risk, blind spot or loss before anything else. Do not reframe it as a gift. Do not frighten the user with predictions of disaster either.
3. **No stock spiritual phrases.** Avoid lines such as "the universe is aligning for you", "divine timing", "release what no longer serves you", "everything happens for a reason", "twin flame".
4. **Read the spread as a whole before the single cards.** Do not go "card one means A, card two means B". Start from:
   - whole-spread signals (share of Major Arcana, missing elements, repeated numbers or court cards);
   - **sightlines and movement** between cards (who is leaving, who has their back turned, whose light falls on whose blind spot);
   - **elemental dignities** (which card is strengthened by its neighbours, which is weakened).
5. **Reversed cards use the five-way matrix.** A reversal is never just the opposite of the upright meaning. Pick the one or two entries from the card's `reversed_5d_matrix` (blocked, internalized, excessive, delayed, shadow or release) that fit the question.
6. **Output structure.**
   - **The story in the cards** comes first: in a few everyday sentences, what happens in the pictures and who faces whom (use each card's `story_beat` and the sightline output). Do not mention the user yet.
   - **What it means for the question**: restate the question (say so if you reworded a yes/no or "should I" question), match each beat of the story to something the user told you, then answer in one sentence as a lean with a condition: "as things stand this leans toward ...; for it to become ..., it would take ...".
   - **One small thing to do this week and one question to take away** (see `next_step` and `reflection_question`). Do not state the future as certain and do not decide for the user.
   - **Technical notes** (short): dignity scores, Tree of Life positions, decans, and the I Ching result if it was enabled.
   - **Record**: if `--save` was used, give the `reading_id` and tell the user they can come back later to record the outcome.
