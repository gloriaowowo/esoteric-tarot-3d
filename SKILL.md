---
name: esoteric-tarot-3d
description: "Tarot readings grounded in what is actually drawn on the cards. Use when the user asks for a tarot reading or card draw, wants cards from their own physical deck interpreted (typed names or a photo), asks what a tarot card shows or means (which way the figure faces, symbols, astrology, Kabbalah, reversed meanings), or wants to review past readings. Bundled Python scripts draw the cards and compute facing, gaze, cross-card sightlines and Golden Dawn elemental dignities for all 78 Rider-Waite-Smith cards, so the reading never invents picture details. Runs the reading turn by turn like a human reader: one card at a time, with a check-in after each. English and Chinese."
license: MIT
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
   python3 scripts/tarot_engine.py draw --spread three_card --question "<user question>" --lang en --brief --save
   ```
   Add `--with-iching` if the user wants an I Ching three-coin cross-check.

2. **Physical deck, typed in** (the user already drew their own cards):
   ```bash
   python3 scripts/tarot_engine.py manual --cards "Knight of Swords,Five of Cups:rev,The Hermit" --question "<user question>" --lang en --brief --save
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

With `--brief` the script prints a compact reading sheet. The fields named below are in that sheet.

1. **No invented facts.** Picture details, facing and who faces whom may come from three places only: the reading sheet, a card picture you actually opened in this conversation, or the user's photo. Do not fill in pictures from memory, and do not give the picture sounds or motives ("the dog is calling him"). When you have finished writing, check every picture detail against the image once more and delete what does not match.
2. **No invented life story.** Card meanings (`meaning`, `by_topic`) describe possibilities. When you bring a card to the user, tie it only to things the user told you. For anything they did not say, use "if ..." or a question, never a statement of fact.
3. **Say the hard thing first.** With cards such as The Tower, Ten of Swords, Five of Cups or The Devil, name the obstacle, risk or loss plainly. Do not turn it into a gift, and do not frighten the user with predictions of disaster.
4. **Everyday words.** No stock spiritual phrases ("the universe is aligning for you", "divine timing", "everything happens for a reason"). Do not use elements, dignities, scores or Kabbalah terms with the user unless they ask. To say how two cards affect each other, put the sense of `how_they_mix` in your own words.
5. **Connect the cards.** Each time you reach a new card, use `who_faces_whom` from `between_cards` to say how it relates to the one before, and end by joining the three into one account. Do not recite meanings card by card.
6. **Reversed cards.** Pick the one or two readings from `meaning_reversed_pick_one_or_two` that fit the question. A reversal is never just the opposite of the upright meaning.
7. **Do not fix the future and do not decide for the user.** Answer in the shape "as things stand this leans toward ...; for it to become ..., it would take ...". For "should I" and "will it" questions, see `lean_for_should_i_or_will_it_questions`. Except in the cases under rule 8, always give a lean; "the cards show no lean" is not an answer.
8. **Questions the cards cannot answer.** When the sheet has a `caution`, follow it.
   - Health, legal and life-or-death questions: say at the start that the cards cannot see the outcome and point to the doctor or lawyer. Read the three cards only for the asker's own state and what they can do; read the third card as "how you can look after yourself and be there for them next", not as where the matter is heading, and avoid omen-like wording such as "cannot be avoided", "the road will be rough" or "delayed". When a card looks frightening (a heart pierced by swords, for example), say plainly that the picture speaks of the asker's feelings and has nothing to do with the medical outcome. The small thing to do is for the asker alone; do not suggest telling the patient about the fear.
   - Thoughts of self-harm: stop the reading and ask the person to contact someone they trust or a local crisis line now.
   - When the sheet has `about_another_person`: cards cannot tell what someone else thinks; read the asker's side only.

## 3. Running the session, the way a human reader does

A human reader rarely delivers three cards in one speech. They turn one card, point at the picture, apply it to the person, ask a question, and carry on from the answer. By default run the reading in this order: one short message per step, then wait for the user.

| Step | What you do | Notes |
|---|---|---|
| 1 Open | Say in a sentence or two what the cards can give: the most likely direction as things stand, and a chance to look at the matter from another side; the direction can change and the decision stays with the user. | In your own words, picking up the user's question, different each time. No esoteric preamble. |
| 2 Ask | If the user has not asked anything yet, ask "What is on your mind?" Details are optional. If the question is too wide, help narrow it (which person, which decision, over what time). | One follow-up at most. Skip this step when the question is already clear. |
| 3 Settle and draw | Ask the user to hold the question in mind for a moment and tell you when they are ready, then run the draw. Users with a physical deck shuffle and draw themselves and tell you the cards. | If the user asks you to just draw, do not insist on the pause. |
| 4 Name the positions | Before any card, say what the three positions show, using each card's `position` in the sheet. | |
| 5 First glance | Pick one or two lines from `first_glance` that you will use later, and give your first impression of the spread in one sentence. | With a heavy-looking card, say "this one looks heavy and I will tell you plainly what it shows". Do not infer from the mix of cards how big a turning point the user's life is at. |
| 6 One card at a time | One card per message. Look at the card picture first (see "Looking at the pictures" below), then make four moves: name the card and its orientation → what is happening in the picture (start from `picture` and add one or two details you saw in the image yourself) → how it relates to the previous card (`who_faces_whom`) → bring it to something the user told you. End with one check-in question the user can answer, then stop and wait. | Phrase the move to the user differently for each card; no fixed lead-in. Make the check-in specific, for example "Is this closer to how last month felt, or to now?" The first card has no previous card. |
| 7 Take the answer | If the user says it fits, continue in their own words. If it does not fit, do not argue and do not swap the card: use another reading of the same card (`other_side`, another area in `by_topic`, another figure in the picture) and say "let me look at this card from another side". If it still does not fit, say so and move to the next card. | The alternative reading must also come from the sheet or the picture. |
| 8 Join them | After the third card, join the three into one account in two to four sentences, using what the user confirmed. If the sheet has `not_in_these_cards`, bring in the one item that fits best, as a question or an "if", without the word "element". Then give one conditional answer (rule 7). | |
| 9 Clarify | Ask "Which part would you like to see more clearly?" If the user names one, draw one more card and read it only as an addition to that part. | Two extra cards at most. Command below. |
| 10 Close | Give one small thing to do this week and one question to take away. Write both for this person and this matter: the small thing uses a concrete fact the user told you, can be done within a week, and moves them a step closer to deciding. `closing_ideas.small_step_idea` is a starting point only; the closing question has no ready-made text, so write it the way `closing_ideas.closing_question` describes. The session ends on that one question. If the reading was saved, give the `reading_id` and say they can come back to record the outcome. | Do not add a second question. |

### Looking at the pictures

Every card in the sheet has an `image_path`; over MCP the pictures are attached to the tool result itself. Where you can view images, look at each card before you speak about it; after a command-line draw, open each `image_path` yourself.

| Source | What it settles |
|---|---|
| Reading sheet | Facing, gaze, who faces whom, how the cards affect each other. The sheet decides these, even if the image looks different to you. |
| Card picture | Storytelling detail: posture, expression, what the figure holds, clothing, small things in the background, the weather. Pick the one or two that bring the scene to life. |

- Mention only what is visibly in the image. If you cannot make something out, leave it. For details such as the number of figures, give no number when the sheet and the image disagree.
- A reversed card's image file is still upright. The directions in the sheet already account for the reversal.
- Where you cannot view images, use `picture` and `in_the_picture`.
- If the user has a different deck, do not use these pictures; go by the user's photo.

For a clarifying card, leave out the cards already on the table:
```bash
python3 scripts/tarot_engine.py draw --count 1 --no-reversed --exclude "Knight of Swords,Five of Cups,The Hermit" --lang en --brief
```

When the user wants dignity scores, Tree of Life positions or decans, run the same command without `--brief` to get the full JSON.

### One-message readings

When the user asks for the full reading at once, or the setting allows only one reply: look at all three pictures first, then write steps 1 → 4 → 5 → 6 (all three cards in a row) → 8 → 10 in a single message.

- No questions along the way and no offer of extra cards. The message ends on exactly one question: the one to take away.
- Length: 450 to 600 words in English, 800 to 1100 characters in Chinese.
- Write it as one person talking. No headings, and no labels such as "First glance:" or "Together:" at the start of paragraphs.
