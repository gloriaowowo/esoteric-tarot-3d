#!/usr/bin/env python3
"""
Zero-dependency Model Context Protocol (MCP) Server over stdio (JSON-RPC 2.0)
for Esoteric Tarot 3D. Works directly with Claude Desktop, Cursor, Windsurf,
Antigravity, or any MCP-compatible client using Python 3 stdlib only.

Usage in mcpServers config:
{
  "mcpServers": {
    "esoteric-tarot-3d": {
      "command": "python3",
      "args": ["/path/to/esoteric-tarot-skill/scripts/mcp_server.py"]
    }
  }
}
"""

import base64
import json
import os
import random
import re
import secrets
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import tarot_engine as engine  # noqa: E402

SERVER_INFO = {
    "name": "esoteric-tarot-3d",
    "version": "1.0.0",
}

TOOLS = [
    {
        "name": "tarot_draw_spread",
        "description": (
            "Cryptographically secure random tarot draw across 78 image-verified RWS cards (1971 printing), "
            "computing Golden Dawn Elemental Dignities, Kabbalah Tree of Life nodes/pillars, "
            "deterministic cross-card visual sightline geometry, anti-sycophancy guardrails, "
            "and optional I Ching 3-coin cross-verification. Also returns each card picture as image content: "
            "use the JSON for facing and gaze, and the pictures for storytelling detail."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "lang": {
                    "type": "string",
                    "enum": ["en", "zh"],
                    "default": "en",
                    "description": "Output language: English (default) or Chinese."
                },
                "spread": {
                    "type": "string",
                    "enum": ["daily", "three_card", "choice", "relationship", "celtic_cross"],
                    "default": "three_card",
                    "description": "Spread template to draw."
                },
                "question": {
                    "type": "string",
                    "default": "",
                    "description": "The querent's question."
                },
                "allow_reversed": {
                    "type": "boolean",
                    "default": True,
                    "description": "Whether cards can be drawn reversed (default 30% probability)."
                },
                "with_iching": {
                    "type": "boolean",
                    "default": False,
                    "description": "Also cast an I Ching hexagram via authentic 3-coin method for East-West cross-verification."
                },
                "seed": {
                    "type": "integer",
                    "description": "Optional integer seed for reproducible draws."
                },
                "brief": {
                    "type": "boolean",
                    "description": "true (default): return a compact reading sheet in plain words, with who faces whom between cards. false: return the full JSON with dignity scores, Tree of Life positions and decans."
                },
                "include_images": {
                    "type": "boolean",
                    "description": "Return the card pictures as image content next to the JSON so a vision model can look at them for storytelling detail. Default: true for spreads of up to 5 cards."
                },
                "count": {
                    "type": "integer",
                    "description": "Draw this many cards and ignore the spread size, e.g. 1 for a single clarifying card."
                },
                "exclude": {
                    "type": "string",
                    "description": "Comma-separated cards to leave out of the deck (names or IDs), e.g. the cards already on the table when drawing one more."
                },
                "save_journal": {
                    "type": "boolean",
                    "default": False,
                    "description": "Save this reading to the local privacy-first journal."
                }
            }
        }
    },
    {
        "name": "tarot_analyze_physical_cards",
        "description": (
            "Analyze physical tarot cards drawn by the user from their own deck. Supports Chinese names, "
            "English names, or IDs with optional ':rev' suffix (e.g. '宝剑骑士,圣杯五:rev,隐士'). "
            "Computes Golden Dawn Elemental Dignities, Kabbalah mapping, and RWS visual sightlines."
        ),
        "inputSchema": {
            "type": "object",
            "required": ["cards"],
            "properties": {
                "lang": {
                    "type": "string",
                    "enum": ["en", "zh"],
                    "default": "en",
                    "description": "Output language: English (default) or Chinese."
                },
                "cards": {
                    "type": "string",
                    "description": "Comma-separated list of drawn cards, e.g. '宝剑骑士,圣杯五:rev,隐士' or 'Knight of Swords,Five of Cups,The Hermit'."
                },
                "spread": {
                    "type": "string",
                    "default": "",
                    "description": "Optional spread label (daily, three_card, choice, relationship, celtic_cross)."
                },
                "question": {
                    "type": "string",
                    "default": ""
                },
                "with_iching": {
                    "type": "boolean",
                    "default": False
                },
                "brief": {
                    "type": "boolean",
                    "description": "true (default): return a compact reading sheet in plain words, with who faces whom between cards. false: return the full JSON with dignity scores, Tree of Life positions and decans."
                },
                "include_images": {
                    "type": "boolean",
                    "description": "Return the Rider-Waite-Smith pictures of the named cards as image content. Default: true for up to 5 cards. Set false when the user's deck has different art."
                },
                "save_journal": {
                    "type": "boolean",
                    "default": False
                }
            }
        }
    },
    {
        "name": "tarot_lookup_card",
        "description": (
            "Look up a specific card's complete 3D esoteric/visual/reversed-5D profile, or filter the "
            "78-card dataset by Golden Dawn element, zodiac sign, or RWS primary gaze direction."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "lang": {
                    "type": "string",
                    "enum": ["en", "zh"],
                    "default": "en",
                    "description": "Output language: English (default) or Chinese."
                },
                "card": {
                    "type": "string",
                    "description": "Card name in Chinese/English or ID (e.g. '圣杯五', 'Five of Cups', 'cups_05')."
                },
                "element": {
                    "type": "string",
                    "enum": ["Fire", "Water", "Air", "Earth"],
                    "description": "Filter all 78 cards by Golden Dawn primary element."
                },
                "gaze": {
                    "type": "string",
                    "enum": ["left", "right", "front", "up_left", "up_right", "down_left", "down_right", "mixed", "none"],
                    "description": "Filter all 78 cards by image-verified RWS primary gaze direction."
                },
                "zodiac": {
                    "type": "string",
                    "description": "Filter cards by astrological zodiac sign (e.g. 'Scorpio', 'Leo')."
                }
            }
        }
    },
    {
        "name": "tarot_journal_retro",
        "description": (
            "View local reading journal history, compute personal long-term card/element statistics, "
            "or log post-event outcome verification (验卦回填) for a past reading_id."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "action": {
                    "type": "string",
                    "enum": ["recent", "stats", "verify"],
                    "default": "stats"
                },
                "reading_id": {
                    "type": "string",
                    "description": "Required when action='verify'."
                },
                "outcome": {
                    "type": "string",
                    "description": "Real-world outcome notes when action='verify'."
                },
                "rating": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 5,
                    "default": 0,
                    "description": "Accuracy rating 1-5 when action='verify'."
                }
            }
        }
    }
]


def _maybe_brief(args, drawn, res, lang):
    """Reading tools answer with the compact reading sheet unless brief is false."""
    if args.get("brief") is False:
        return res
    return engine.reading_sheet(drawn, res, args.get("question", ""), lang)


def handle_tool_call(name, arguments):
    args = arguments or {}
    lang = args.get("lang", "en")
    if lang not in engine.LANGS:
        lang = "en"
    cards, dignity = engine.load_data()

    if name == "tarot_draw_spread":
        spread = args.get("spread", "three_card")
        seed = args.get("seed")
        rng = random.Random(seed) if seed is not None else secrets.SystemRandom()
        n = args.get("count") or len(engine.SPREADS[spread]["positions"])
        deck = list(cards)
        if args.get("exclude"):
            idx = engine.build_lookup_index(cards)
            skip = set()
            for tok in re.split(r"[,，]+", args["exclude"]):
                if tok.strip():
                    c, _ = engine.resolve_card(idx, tok)
                    skip.add(c["identity"]["id"])
            deck = [c for c in deck if c["identity"]["id"] not in skip]
        rng.shuffle(deck)
        allow_rev = args.get("allow_reversed", True)
        drawn = [
            {"card": c, "reversed": (rng.random() < 0.30 if allow_rev else False)}
            for c in deck[:n]
        ]
        res = engine.analyze_spread(drawn, dignity, spread, lang)
        iching = engine.cast_iching_hexagram(rng, lang) if args.get("with_iching") else None
        if iching:
            res["iching_cross_check"] = iching
        if args.get("save_journal"):
            rid, md_path = engine.save_journal_entry(args.get("question", ""), "mcp_draw", res, iching, lang)
            res["journal"] = {"reading_id": rid, "markdown_path": md_path}
        return _maybe_brief(args, drawn, res, lang)

    if name == "tarot_analyze_physical_cards":
        idx = engine.build_lookup_index(cards)
        tokens = [t.strip() for t in re.split(r"[,，]+", args["cards"]) if t.strip()]
        drawn = []
        for tok in tokens:
            c, is_rev = engine.resolve_card(idx, tok)
            drawn.append({"card": c, "reversed": is_rev})
        spread = args.get("spread") or (
            "daily" if len(drawn) == 1 else ("three_card" if len(drawn) == 3 else ("choice" if len(drawn) == 5 else "custom"))
        )
        res = engine.analyze_spread(drawn, dignity, spread, lang)
        iching = engine.cast_iching_hexagram(secrets.SystemRandom(), lang) if args.get("with_iching") else None
        if iching:
            res["iching_cross_check"] = iching
        if args.get("save_journal"):
            rid, md_path = engine.save_journal_entry(args.get("question", ""), "mcp_physical_manual", res, iching, lang)
            res["journal"] = {"reading_id": rid, "markdown_path": md_path}
        return _maybe_brief(args, drawn, res, lang)

    if name == "tarot_lookup_card":
        if args.get("card"):
            idx = engine.build_lookup_index(cards)
            c, _ = engine.resolve_card(idx, args["card"])
            return engine.localize(c, lang)
        filtered = cards
        if args.get("element"):
            filtered = [c for c in filtered if c["dim1_esoteric"]["element_primary"].lower() == args["element"].lower()]
        if args.get("gaze"):
            filtered = [c for c in filtered if c["dim2_visual_clairvoyant"]["spatial_geometry"]["primary_gaze_direction"] == args["gaze"]]
        if args.get("zodiac"):
            filtered = [c for c in filtered if (c["dim1_esoteric"]["astrology"]["zodiac"] or "").lower() == args["zodiac"].lower()]
        return {
            "count": len(filtered),
            "cards": [
                {
                    "id": c["identity"]["id"],
                    "name_en": c["identity"]["name_en"],
                    "name_zh": c["identity"]["name_zh"],
                    "element": c["dim1_esoteric"]["element_primary"],
                    "book_t_title": c["dim1_esoteric"]["book_t_title_en" if lang == "en" else "book_t_title_zh"],
                    "gaze": c["dim2_visual_clairvoyant"]["spatial_geometry"]["primary_gaze_direction"],
                    "facing": c["dim2_visual_clairvoyant"]["spatial_geometry"]["body_facing"],
                }
                for c in filtered
            ]
        }

    if name == "tarot_journal_retro":
        import io
        import contextlib
        action = args.get("action", "stats")

        class DummyArgs:
            pass

        da = DummyArgs()
        da.stats = (action == "stats")
        da.verify = args.get("reading_id", "") if action == "verify" else ""
        da.outcome = args.get("outcome", "")
        da.rating = args.get("rating", 0)
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            engine.cmd_journal(da)
        return json.loads(buf.getvalue())

    raise ValueError(f"Unknown tool: {name}")


def card_images(tname, args, payload):
    """Image content blocks for the cards of a reading, so a vision model can look at the pictures."""
    if tname not in ("tarot_draw_spread", "tarot_analyze_physical_cards") or not isinstance(payload, dict):
        return []
    cards = payload.get("cards") or []
    want = args.get("include_images")
    if want is False or (want is None and len(cards) > 5):
        return []
    zh = payload.get("language") == "zh"
    blocks = []
    for n, entry in enumerate(cards, 1):
        path = entry.get("image_path")
        if not path or not os.path.isfile(path):
            continue
        if "card" in entry:  # full JSON
            ident = entry["card"]["identity"]
            name = ident.get("name_zh" if zh else "name_en") or ident.get("name_en") or ident["id"]
        else:  # reading sheet
            name = entry.get("name", "")
        rev = entry.get("orientation") in ("reversed", "逆位")
        if zh:
            cap = f"牌图 {n}：{name}" + ("（逆位：图片是正放的，读的时候按倒过来看）" if rev else "")
        else:
            cap = f"Picture {n}: {name}" + (" (reversed: the image is shown upright, read it as turned upside down)" if rev else "")
        with open(path, "rb") as fh:
            data = base64.b64encode(fh.read()).decode("ascii")
        blocks.append({"type": "text", "text": cap})
        blocks.append({"type": "image", "data": data, "mimeType": "image/jpeg"})
    return blocks


def send_response(msg):
    sys.stdout.write(json.dumps(msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main():
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError as exc:
            send_response({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": str(exc)}})
            continue

        req_id = req.get("id")
        method = req.get("method", "")
        params = req.get("params") or {}

        if method == "notifications/initialized":
            continue

        try:
            if method == "initialize":
                result = {
                    "protocolVersion": params.get("protocolVersion", "2024-11-05"),
                    "capabilities": {"tools": {}},
                    "serverInfo": SERVER_INFO,
                }
            elif method == "ping":
                result = {}
            elif method == "tools/list":
                result = {"tools": TOOLS}
            elif method == "tools/call":
                tname = params.get("name")
                targs = params.get("arguments", {})
                payload = handle_tool_call(tname, targs)
                content = [{"type": "text", "text": json.dumps(payload, ensure_ascii=False, indent=2)}]
                content += card_images(tname, targs or {}, payload)
                result = {"content": content, "isError": False}
            else:
                if req_id is not None:
                    send_response({"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}})
                continue

            if req_id is not None:
                send_response({"jsonrpc": "2.0", "id": req_id, "result": result})
        except Exception as exc:
            if req_id is not None:
                send_response({
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {
                        "content": [{"type": "text", "text": f"Error: {exc}"}],
                        "isError": True,
                    }
                })


if __name__ == "__main__":
    main()
