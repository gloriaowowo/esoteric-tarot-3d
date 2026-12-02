<div align="center">

# Esoteric Tarot 3D

### AI tarot that actually sees the cards

Ask a chatbot to read a tarot card and it usually has only the card's name. It describes the picture from memory and often gets it wrong. This tool has the AI look at the card first: who faces whom, what each figure holds, what sits in the background. All of that goes into the reading.

It uses the full 78-card Rider-Waite-Smith deck. The web page is free and needs no install: draw three cards, press "Copy for my AI", and paste into ChatGPT, Claude, Gemini or any assistant. You can also install it as an Agent Skill or MCP server, and the AI will draw, look at the pictures and read, all inside the chat.

[Draw online](https://gloriaowowo.github.io/esoteric-tarot-3d/) · [Copy-paste prompt](PROMPT.md) · [简体中文](README_ZH.md) · [Hugging Face dataset](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![Esoteric Tarot 3D](assets/social_preview.png)

</div>

---

## What you get

- **Readings that use the picture.** As a Skill or MCP server, the AI opens each card image after the draw and reads from what it sees. On the web page, each card's picture details (facing, gesture, background) are written out as text and handed to your AI.
- **How the cards relate.** With three cards on the table, a script works out who looks at whom and who has their back turned, before the AI says a word.
- **Plain, direct answers.** The first sentence gives the lean. The whole reading is about 200 to 350 words. Hard things are said plainly. When the question touches something cards cannot see (illness, court outcomes, exact dates), the reading says so.
- **Nothing to install.** The web page is free. Draw, copy the prompt, paste it into any AI chat.
- **Works with a physical deck.** Draw your own cards and type in their names.

## Four ways to use it

| You | What to do | Install? |
|---|---|---|
| Chat with ChatGPT, Claude or Gemini in the browser | Open the [web page](https://gloriaowowo.github.io/esoteric-tarot-3d/), draw three cards, press "Copy for my AI", paste and send | No |
| Have a physical deck at hand | Copy the prompt in [PROMPT.md](PROMPT.md), fill in your question and your three cards | No |
| Use an agent such as Claude Code, Codex or Cursor | Install the skill, then ask for a tarot reading | One command |
| Use an MCP client such as Claude Desktop | Connect the MCP server | One config block |

## What a reply looks like

Say the question is "We broke up two months ago and he just liked my post. Will he come back?" and the cards are The Tower, Five of Cups reversed and The Star. This is the opening of the AI's reply from a test run (translated from Chinese):

> As things stand, it leans toward him not coming back soon, at least not the kind of coming back that a single like can bring. That rests on The Tower and the reversed Five of Cups. The cards cannot see what he thinks, so I will only speak about how it looks from your side.
>
> The Tower shows lightning striking the top of a tower and people falling from it. Two years together, and one "I'm too tired" brought it down like that. You are probably still finding your feet.

The whole reply runs a few hundred words: the lean first, one picture detail per card, the hard part said plainly, one small thing to do this week, and one question back to you.

## What "seeing the cards" means

Take *Knight of Swords*, *Five of Cups* and *The Hermit*. The knight charges off to the left, away from the spread. In the middle, the figure in *Five of Cups* looks down at three spilled cups, with his back to the two cups still standing and to the bridge behind him. On the right, *The Hermit* faces left and holds his lantern up toward that exact spot. The help is already there, behind him, where he is not looking.

That story comes from which way the figures face and what they look at. The dataset records this for every card, and the script computes it for any spread.

## Install

### Agent skill (Claude Code, Codex, Cursor and others)

```bash
npx skills add gloriaowowo/esoteric-tarot-3d
```

Or with the GitHub CLI:

```bash
gh skill install gloriaowowo/esoteric-tarot-3d
```

Or by hand: clone the repo and copy the skill folder into your agent's skills folder.

```bash
git clone https://github.com/gloriaowowo/esoteric-tarot-3d && cp -R esoteric-tarot-3d/skills/esoteric-tarot-3d ~/.claude/skills/
```

If you cloned the whole repo into your skills folder before December 2026, the skill has moved to `skills/esoteric-tarot-3d`; reinstall with one of the commands above.

Then ask your agent for a tarot reading. Instructions: [SKILL.md](skills/esoteric-tarot-3d/SKILL.md) (English), [SKILL_ZH.md](skills/esoteric-tarot-3d/SKILL_ZH.md) (Chinese).

### MCP server (Claude Desktop, Cursor, Windsurf, Antigravity)

Python 3 standard library only. No `pip install`.

```json
{
  "mcpServers": {
    "esoteric-tarot-3d": {
      "command": "python3",
      "args": ["/ABSOLUTE/PATH/TO/esoteric-tarot-3d/skills/esoteric-tarot-3d/scripts/mcp_server.py"]
    }
  }
}
```

Four tools:

- `tarot_draw_spread`: random draw, with the card pictures attached to the result
- `tarot_analyze_physical_cards`: read cards you drew from your own deck
- `tarot_lookup_card`: look up any card, or filter by element, zodiac sign or gaze direction
- `tarot_journal_retro`: local reading history

Every tool takes `lang`: `"en"` (default) or `"zh"`.

### Command line

Run these from the skill folder, `skills/esoteric-tarot-3d`.

```bash
# Draw three cards at random and print a one-page reading sheet
python3 scripts/tarot_engine.py draw --spread three_card --question "Should I change roles in the next three months?" --brief

# Physical deck: name your cards, add :rev for reversed
python3 scripts/tarot_engine.py manual --cards "Knight of Swords,Five of Cups:rev,The Hermit" --brief
```

Add `--lang zh` for Chinese output.

## Picture details AI often gets wrong

| Card | What AI often says | What the card shows |
|---|---|---|
| The Fool, Knight of Swords | Moving to the right | Both move toward the left of the picture |
| Ace of Cups | Four streams from the cup | Five streams are drawn (Waite's 1910 text says four) |
| The Chariot | Holds a drawn sword and reins | Holds a wand, and there are no reins |
| Seven of Swords | Stealing swords at night | Bright yellow daylight |
| Six of Cups | Two children | A third figure, an adult with a staff, walks away in the left background |
| Wheel of Fortune, The World | Same four corner creatures | In the Wheel all four hold open books; in The World the books are gone |

## Dataset

[tarot_3d_master_78.json](skills/esoteric-tarot-3d/data/processed/tarot_3d_master_78.json), also on [Hugging Face](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d). Each of the 78 cards has:

- facing, gaze and figure count, plus 290 picture details across the deck
- upright and reversed meanings
- Golden Dawn correspondences: astrology, elements, Tree of Life

Annotations were made against scans of the 1971 printing. An item-by-item human review is still under way. If you find a wrong label, please open an issue.

```python
from datasets import load_dataset

ds = load_dataset("gigiiii2025/esoteric-tarot-3d", split="train")
card = ds[0]
print(card["name_en"], card["body_facing"], card["gaze_direction"])
```

## Where the method comes from

| Part of the reading | Where it comes from |
|---|---|
| Reading who faces whom across cards | An old card-reading practice. Philippe Camoin calls it the [Law of the Regard](https://en.camoin.com/tarot/Law-Regard-Card.html); Enrique Enriquez and [Caitlín Matthews](https://caitlin-matthews.blogspot.com/2018/09/the-art-of-tarot-tableau-reading.html) teach their own versions. |
| Elements, decans, Tree of Life | The Golden Dawn's *Book T*. |
| Flipping a figure's facing when a card is reversed | This project's own rule. No source checked for this project states it. |

## A few honest notes

- Tarot cannot tell you a certain future. This tool is for sorting out your own thinking.
- For illness, legal trouble or investments, please see a doctor, a lawyer or another professional.
- The reading is written by the AI you use, so different assistants will word it differently.

## Contributing

Contributions are welcome, especially:

- corrections to picture labels
- picture data for other decks, such as Thoth (1944) and Tarot de Marseille

The scoring sheet used for comparing readings is in [eval/blind_eval_rubric.md](eval/blind_eval_rubric.md).

## License and sources

- Code, schema and annotations: MIT, see [LICENSE](LICENSE).
- Text sources: A.E. Waite, *The Pictorial Key to the Tarot* (1910); the Golden Dawn's *Book T*; Aleister Crowley, *Liber 777* (via `adamblvck/open_777`, MIT); decan cross-checks via `Tarotoo-com/tarotoo-tarot-dataset` (MIT).
- Card images: scans of the 1971 U.S. Games Systems printing of Pamela Colman Smith's 1909 artwork, obtained via `metabismuth/tarot-json`. The 1909 artwork is in the public domain in the United States; U.S. Games Systems asserts copyright in its 1971 edition. The MIT License covers the code, schema and annotations and does not cover the card images.
