<div align="center">

# Esoteric Tarot 3D

### An AI tarot reader, online. A full simulation of an in-person reading.

Ask a chatbot to read a tarot card and it usually has only the card's name, so it describes the picture from memory and often gets it wrong. This tool has the AI look at the card first.

**[Open the web page and draw now](https://gloriaowowo.github.io/esoteric-tarot-3d/)** · [简体中文](README_ZH.md)

**Closed beta**: the web page can also give an AI reading that uses your own situation. Message me for a beta code.

![Esoteric Tarot 3D](assets/social_preview.png)

</div>

## How to use it

**No install**: [open the web page](https://gloriaowowo.github.io/esoteric-tarot-3d/), draw three cards, press "Copy for my AI", and paste into ChatGPT, Claude or Gemini. Free. What you write stays in your own browser.

**In an agent** (Claude Code, Codex, Cursor and others). Install, then ask for a tarot reading:

```bash
npx skills add gloriaowowo/esoteric-tarot-3d
```

**With a physical deck**: copy the prompt in [PROMPT.md](PROMPT.md) and fill in your question and your three cards.

MCP, command line and other install routes are in the [details](docs/DETAILS.md).

## What a reply looks like

The question: "We broke up two months ago and he just liked my post. Will he come back?" The cards: The Tower, Five of Cups reversed, The Star. The opening of the AI's reply from a test run (translated from Chinese):

> As things stand, it leans toward him not coming back soon, at least not the kind of coming back that a single like can bring. That rests on The Tower and the reversed Five of Cups. The cards cannot see what he thinks, so I will only speak about how it looks from your side.
>
> The Tower shows lightning striking the top of a tower and people falling from it. Two years together, and one "I'm too tired" brought it down like that. You are probably still finding your feet.

## What AI gets wrong from memory

| Card | What AI often says | What the card shows |
|---|---|---|
| The Chariot | Holds a drawn sword and reins | Holds a wand, and there are no reins |
| Seven of Swords | Stealing swords at night | Bright yellow daylight |
| Six of Cups | Two children | A third figure, an adult with a staff, walks away in the left background |

## Notes

- Tarot cannot tell you a certain future. For illness, legal trouble or investments, please see a doctor, a lawyer or another professional.
- Code and annotations are MIT. The card images are not covered by MIT; their source is in the [details](docs/DETAILS.md).
- Dataset, where the method comes from, every install route: [details](docs/DETAILS.md). If you find a wrong label, please open an issue.
