#!/usr/bin/env python3
"""
Render a minimalist, gallery-editorial 1280x640 pure-English GitHub Social Preview
using headless Chrome at 2x Retina DPR + LANCZOS downsampling for razor-sharp
typography, studio shadows, and fine SVG sightline arcs over the real RWS scans (1971 printing).
"""

import os
import subprocess
import tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "skills/esoteric-tarot-3d/images")
OUT_PATH = os.path.join(ROOT, "assets/social_preview.png")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1280px;
    height: 640px;
    overflow: hidden;
    background: #08090f;
    color: #f4efe4;
    font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Inter", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: 1280px;
    height: 640px;
    background:
      radial-gradient(ellipse 680px 520px at 29% 52%, rgba(212, 176, 98, 0.14) 0%, rgba(212, 176, 98, 0.03) 45%, transparent 72%),
      radial-gradient(ellipse 560px 440px at 84% 24%, rgba(92, 118, 198, 0.12) 0%, transparent 68%),
      linear-gradient(135deg, #090a12 0%, #0d101c 52%, #0a0b13 100%);
    display: flex;
    align-items: center;
    padding: 0 72px;
  }

  /* Subtle celestial astrolabe geometry */
  .astrolabe {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* Fine editorial frame */
  .frame {
    position: absolute;
    inset: 22px;
    border: 1px solid rgba(216, 184, 114, 0.22);
    border-radius: 14px;
    pointer-events: none;
  }

  /* LEFT VISUAL STAGE */
  .stage {
    position: relative;
    width: 630px;
    height: 500px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .sightline-svg {
    position: absolute;
    top: 2px;
    left: 0;
    width: 630px;
    height: 100px;
    overflow: visible;
    z-index: 5;
  }

  .cards-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    margin-top: 44px;
    position: relative;
    z-index: 2;
  }

  .tarot-card {
    position: relative;
    width: 166px;
    border-radius: 10px;
    padding: 4px;
    background: linear-gradient(160deg, rgba(232, 200, 128, 0.72), rgba(118, 95, 48, 0.35));
    box-shadow:
      0 26px 52px rgba(0, 0, 0, 0.68),
      0 6px 16px rgba(0, 0, 0, 0.45);
  }
  .tarot-card.center {
    transform: translateY(-8px) scale(1.03);
    background: linear-gradient(160deg, rgba(242, 214, 146, 0.92), rgba(148, 118, 58, 0.45));
    box-shadow:
      0 32px 64px rgba(0, 0, 0, 0.78),
      0 0 36px rgba(216, 180, 98, 0.16);
  }
  .tarot-card img {
    display: block;
    width: 100%;
    height: 264px;
    object-fit: cover;
    border-radius: 6px;
  }

  .lantern-glow {
    position: absolute;
    top: 96px;
    left: 416px;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245, 214, 120, 0.34) 0%, rgba(245, 214, 120, 0.08) 48%, transparent 74%);
    pointer-events: none;
    z-index: 4;
  }

  .card-captions {
    display: flex;
    justify-content: center;
    gap: 24px;
    margin-top: 12px;
    width: 100%;
  }
  .cap {
    width: 166px;
    text-align: center;
  }
  .cap .name {
    font-family: "Baskerville", "Georgia", serif;
    font-size: 14.5px;
    letter-spacing: 0.3px;
    color: #efe7d4;
  }
  .cap .meta {
    margin-top: 2px;
    font-size: 10.5px;
    letter-spacing: 0.9px;
    text-transform: uppercase;
    color: rgba(186, 193, 212, 0.65);
  }

  .story-quote {
    margin-top: 16px;
    padding-top: 15px;
    border-top: 1px solid rgba(218, 188, 122, 0.24);
    width: 616px;
    text-align: center;
    font-family: "Baskerville", "Georgia", serif;
    font-style: italic;
    font-size: 21px;
    line-height: 1.42;
    color: #f7ebd0;
    letter-spacing: 0.15px;
  }
  .story-quote em {
    font-style: italic;
    color: #f0d082;
  }

  /* RIGHT EDITORIAL COPY */
  .editorial {
    margin-left: 56px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .eyebrow {
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 2.6px;
    text-transform: uppercase;
    color: #d8b56c;
    margin-bottom: 20px;
  }

  .title {
    font-family: "Didot", "Baskerville", "Georgia", serif;
    font-size: 70px;
    font-weight: 400;
    line-height: 1.02;
    letter-spacing: -0.6px;
    color: #f8f4ea;
    margin-bottom: 24px;
  }
  .title .accent {
    background: linear-gradient(120deg, #f3dc9f 0%, #c99f4d 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .subtitle {
    font-size: 17.5px;
    line-height: 1.55;
    font-weight: 300;
    color: rgba(224, 227, 238, 0.8);
    max-width: 472px;
    margin-bottom: 40px;
  }

  .stats {
    display: flex;
    align-items: center;
    gap: 28px;
    margin-bottom: 40px;
  }
  .stat {
    display: flex;
    flex-direction: column;
  }
  .stat .num {
    font-family: "Baskerville", "Georgia", serif;
    font-size: 28px;
    color: #f4e6c2;
    line-height: 1.1;
  }
  .stat .lbl {
    margin-top: 5px;
    font-size: 11px;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: rgba(168, 176, 198, 0.72);
  }
  .stat-div {
    width: 1px;
    height: 36px;
    background: rgba(216, 184, 114, 0.24);
  }

  .footer-meta {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 12px;
    letter-spacing: 1.1px;
    text-transform: uppercase;
    color: rgba(182, 189, 208, 0.56);
  }
  .dot {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: rgba(216, 184, 114, 0.65);
  }
</style>
</head>
<body>
  <div class="canvas">
    <!-- Subtle celestial arcs -->
    <svg class="astrolabe" viewBox="0 0 1280 640" fill="none">
      <circle cx="385" cy="320" r="285" stroke="rgba(216,184,114,0.08)" stroke-width="1" />
      <circle cx="385" cy="320" r="340" stroke="rgba(216,184,114,0.045)" stroke-width="1" stroke-dasharray="3 7" />
      <circle cx="1140" cy="110" r="210" stroke="rgba(140,168,238,0.06)" stroke-width="1" />
      <line x1="686" y1="74" x2="686" y2="566" stroke="rgba(216,184,114,0.14)" stroke-width="1" />
    </svg>
    <div class="frame"></div>

    <!-- LEFT: 3 real RWS scans (1971 printing) + refined sightline arcs -->
    <div class="stage">
      <svg class="sightline-svg" viewBox="0 0 630 92" fill="none">
        <defs>
          <marker id="arr-coral" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#e8837c" />
          </marker>
          <marker id="arr-cyan" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#8ad8ea" />
          </marker>
          <marker id="arr-gold" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#e8c87e" />
          </marker>
        </defs>

        <!-- Left card rushes left -->
        <path d="M 164 62 Q 114 44 64 56" stroke="#e8837c" stroke-width="2" marker-end="url(#arr-coral)" />
        <text x="116" y="34" text-anchor="middle" fill="#e8837c" font-size="11.5" font-weight="600" letter-spacing="1.0" font-family="Helvetica Neue, sans-serif">01 · RUSHES AWAY</text>

        <!-- Center card looks down-left, turning back on right -->
        <path d="M 352 54 Q 312 38 272 56" stroke="#8ad8ea" stroke-width="2" marker-end="url(#arr-cyan)" />
        <text x="315" y="26" text-anchor="middle" fill="#8ad8ea" font-size="11.5" font-weight="600" letter-spacing="1.0" font-family="Helvetica Neue, sans-serif">02 · STUCK IN LOSS</text>

        <!-- Right card shines lantern arc leftward toward Center's back -->
        <path d="M 524 60 Q 464 32 408 50" stroke="#f0d186" stroke-width="2.2" marker-end="url(#arr-gold)" />
        <text x="484" y="30" text-anchor="middle" fill="#f0d186" font-size="11.5" font-weight="600" letter-spacing="1.0" font-family="Helvetica Neue, sans-serif">03 · ★ LIGHTS THE WAY</text>
      </svg>

      <div class="lantern-glow"></div>

      <div class="cards-row">
        <div class="tarot-card">
          <img src="file://__IMG_DIR__/s12.jpg" alt="Knight of Swords" />
        </div>
        <div class="tarot-card center">
          <img src="file://__IMG_DIR__/c05.jpg" alt="Five of Cups" />
        </div>
        <div class="tarot-card">
          <img src="file://__IMG_DIR__/m09.jpg" alt="The Hermit" />
        </div>
      </div>

      <div class="card-captions">
        <div class="cap">
          <div class="name">Knight of Swords</div>
          <div class="meta">Air · Leftward</div>
        </div>
        <div class="cap">
          <div class="name">Five of Cups</div>
          <div class="meta">Water · Geburah</div>
        </div>
        <div class="cap">
          <div class="name">The Hermit</div>
          <div class="meta">Earth · Path 20</div>
        </div>
      </div>

      <div class="story-quote">
        “One rushes away, one mourns what spilled—<br/>
        <em>blind to the lantern lighting the bridge behind him.</em>”
      </div>
    </div>

    <!-- RIGHT: Luxury minimal editorial typography -->
    <div class="editorial">
      <div class="eyebrow">Tarot Dataset · MCP Server · Agent Skill</div>
      <div class="title">Esoteric<br/><span class="accent">Tarot 3D</span></div>
      <div class="subtitle">
        AI that actually <em style="color:#f3dc9f;font-style:normal;font-weight:400;">sees</em> the cards—reading sightlines,<br/>
        hidden symbols &amp; Golden Dawn as one living story.
      </div>

      <div class="stats">
        <div class="stat">
          <div class="num">78</div>
          <div class="lbl">Full Deck</div>
        </div>
        <div class="stat-div"></div>
        <div class="stat">
          <div class="num">290</div>
          <div class="lbl">Visual Symbols</div>
        </div>
        <div class="stat-div"></div>
        <div class="stat">
          <div class="num">0</div>
          <div class="lbl">Dependencies</div>
        </div>
      </div>

      <div class="footer-meta">
        <span>MIT License</span>
        <span class="dot"></span>
        <span>GitHub Pages Demo</span>
        <span class="dot"></span>
        <span>Hugging Face</span>
      </div>
    </div>
  </div>
</body>
</html>
"""


def main():
    html = HTML_TEMPLATE.replace("__IMG_DIR__", IMG_DIR)
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        html_path = os.path.join(td, "preview.html")
        raw_png = os.path.join(td, "raw_2x.png")
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(html)

        cmd = [
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=2",
            "--window-size=1280,640",
            f"--screenshot={raw_png}",
            f"file://{html_path}",
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        im = Image.open(raw_png).convert("RGB")
        if im.size != (1280, 640):
            im = im.resize((1280, 640), Image.Resampling.LANCZOS)
        im.save(OUT_PATH, "PNG", optimize=True)
        print(f"✅ Rendered gallery-editorial 1280x640 social preview -> {OUT_PATH}")


if __name__ == "__main__":
    main()
