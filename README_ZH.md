<div align="center">

# Esoteric Tarot 3D — 三维专家级塔罗数据集、确定性神秘学引擎、MCP Server 与 AI Agent Skill

[English](README.md) · [简体中文](README_ZH.md) · [在线交互推演台](https://gloriaowowo.github.io/esoteric-tarot-3d/zh/) · [Hugging Face 数据集](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![RWS Verified: 78/78](https://img.shields.io/badge/RWS%20Verified-78%2F78-brightgreen.svg)](data/processed/tarot_3d_master_78.json)
[![Hugging Face Dataset](https://img.shields.io/badge/%F0%9F%A4%97%20Dataset-esoteric--tarot--3d-yellow.svg)](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)
[![MCP Server](https://img.shields.io/badge/MCP-Zero--Dep%20Stdio%20JSON--RPC%202.0-purple.svg)](scripts/mcp_server.py)

<br/>

![Esoteric Tarot 3D Social Preview](assets/social_preview.png)

</div>

---

## 为什么做这个项目？

绝大多数 AI 塔罗工具只是一张关键词表 + 讨好型鸡汤 Prompt——哪怕顶级大模型也会频繁**把牌面人物朝向说反、张冠李戴占星与卡巴拉对应关系、把高塔/圣杯五强行圆成“宇宙的温柔礼物”**。

**Esoteric Tarot 3D** 用数据工程与确定性计算解决这三个痛点：
* **78/78 经 1971 版伟特牌图逐张核验的三维专家数据集**（[tarot_3d_master_78.json](data/processed/tarot_3d_master_78.json) · [HF 数据集](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)）：涵盖 **290 条核验画面符号、234 条图景/灵视切入点、390 条五维逆位解码、156 条反套话纪律**，以及 100% 通过单元测试的金色黎明 36 十度区间、卡巴拉 22 路径与 16 张宫廷双重元素。
* **纯静态零后端在线推演台 & 78 张图鉴**（[点击在线体验 →](https://gloriaowowo.github.io/esoteric-tarot-3d/zh/)）：免安装环境，打开即可加密真随机抽牌、**实体牌手选录入**、同步易经三钱互证、自动推导跨牌视线互动与元素尊贵度，并一键复制专家骨架 Prompt 给任意 AI。
* **零依赖标准 MCP Server & Agent Skill**（[scripts/mcp_server.py](scripts/mcp_server.py) · [SKILL.md](SKILL.md)）：纯 Python 3 标准库，无需 `pip install`，10 秒接入 Claude Desktop / Cursor / Windsurf / Antigravity。

---

## 方法的出处

| 解读里的哪一部分 | 出自哪里 |
|---|---|
| 看牌与牌之间谁朝着谁 | 一种老的读牌做法。Philippe Camoin 把它叫作 [Law of the Regard](https://en.camoin.com/tarot/Law-Regard-Card.html)，Enrique Enriquez 和 [Caitlín Matthews](https://caitlin-matthews.blogspot.com/2018/09/the-art-of-tarot-tableau-reading.html) 各有自己的教法。 |
| 元素尊贵度、占星十度区间、生命之树 | 金色黎明的 *Book T*。 |
| 逆位时把人物朝向翻过来 | 本项目自己的规则。为这个项目查过的资料里没有人这样写。 |

---

## 与市面上其他塔罗开源项目 / MCP 有什么区别？

| 维度 | 普通 AI 塔罗 Prompt | 现有塔罗 JSON / MCP | **Esoteric Tarot 3D** |
| :--- | :---: | :---: | :---: |
| **1971 版牌图核验视觉几何**（朝向 / 视线 / 290 符号） | ❌ 频繁幻觉说反 | ❌ 仅文本关键词 | ✅ **78/78 真图核验** |
| **跨牌视线交汇与盲区自动推导** | ❌ 无 | ❌ 无 | ✅ **脚本确定性先算** |
| **金色黎明元素尊贵度 + 36 十度区间 + 22 路径** | ⚠️ 经常张冠李戴 | ⚠️ 静态查表或缺失 | ✅ **100% 单元测试引擎** |
| **逆位五维专家解码**（拒绝粗暴反义词） | ❌ 正位取反 | ❌ 正位取反 | ✅ **390 条五维矩阵** |
| **实体牌手动录入 + 独立牌拍图灵视模式** | ❌ 强迫电子抽牌 | ⚠️ 极少支持 | ✅ **原生一等公民支持** |
| **反讨好纪律与真人双盲评测标准** | ❌ 强行圆好话 | ❌ 无 | ✅ **156 条禁区 + 30 题 Rubric** |
| **零依赖 MCP + Skill + 免安装在线推演台** | ❌ 仅提示词 | ⚠️ 依赖 Node/外部 API | ✅ **纯标准库 + GitHub Pages** |

---

## 6 个普通大模型最常翻车的牌图实测陷阱（1971 版）

逐张直读 78 张牌图（Pamela Colman Smith 1909 年原画，1971 年 U.S. Games 印刷版扫描）后，我们把大量大模型凭记忆必错的真实视觉证据编码进了 `dim2_visual_clairvoyant`：

| 牌名 | 大模型常见幻觉 | 1971 版伟特牌图核验真相（已编码入库） |
| :--- | :--- | :--- |
| **愚者 & 宝剑骑士** | 朝右前行/冲锋 | 两者均**朝画面左侧**移动（全副 78 张中 **14 张身体朝左**、12 张朝右、29 张正面、5 张彻底背对观者）。 |
| **圣杯王牌** | 圣杯溢出 4 股水流 | 画家实画了 **5 股水流**（对应五感），与 Waite 1910 原典文字写的“four streams”存在偏差。 |
| **战车** | 手握出鞘宝剑与缰绳 | 御者手里拿的是**权杖**且**完全没有缰绳**（Waite 原文却写成了“drawn sword”）。 |
| **宝剑七** | 摸黑在夜晚偷剑 | 发生在**刺眼明黄的大白天**；人物徒手抓着 5 把**裸露剑刃**向左溜走、头却扭向右后方。 |
| **圣杯六** | 画面只有 2 个小孩 | **`figure_count: 3`** —— 背景中左方还有**第 3 位持杖离去的成年守卫**。 |
| **命运之轮 vs 世界** | 四角神兽画面一致 | 命运之轮四角神兽全捧着**翻开的书**；而在世界牌中，**书全部消失**（象征功课已内化圆满）。 |

---

## 快速使用

### 0. 作为 Agent Skill 安装（Claude Code、Cursor、Codex 等）
```bash
npx skills add gloriaowowo/esoteric-tarot-3d
```
或者直接克隆到 agent 的 skills 目录：
```bash
git clone https://github.com/gloriaowowo/esoteric-tarot-3d ~/.claude/skills/esoteric-tarot-3d
```
装好后直接让 agent 帮你抽塔罗即可。中文说明见 [SKILL_ZH.md](SKILL_ZH.md)，英文见 [SKILL.md](SKILL.md)。脚本和 MCP 工具默认输出英文，加 `--lang zh`（MCP 里传 `"lang": "zh"`）输出中文。

### 1. MCP Server 一键接入（Claude Desktop / Cursor / Windsurf / Antigravity）
```json
{
  "mcpServers": {
    "esoteric-tarot-3d": {
      "command": "python3",
      "args": ["/绝对路径/esoteric-tarot-3d/scripts/mcp_server.py"]
    }
  }
}
```
暴露 4 个确定性工具：`tarot_draw_spread` · `tarot_analyze_physical_cards` · `tarot_lookup_card` · `tarot_journal_retro`。

### 2. Python 加载 Hugging Face 数据集
```python
import json
from datasets import load_dataset

ds = load_dataset("gigiiii2025/esoteric-tarot-3d", split="train")
card = ds[0]
print(card["name_zh"], card["body_facing"], card["gaze_direction"])
```

### 3. 本地 CLI 命令
```bash
# 加密真随机抽三牌 + 易经三钱法互证 + 存入本地隐私日记
python3 scripts/tarot_engine.py draw --spread three_card --with-iching --question "接下来三个月换赛道是否合适？" --save

# 实体牌手动录入模式（支持中英文/ID，逆位加 :rev）
python3 scripts/tarot_engine.py manual --cards "宝剑骑士,圣杯五,隐士"

# 按核验视线方向筛选全部 78 张牌
python3 scripts/tarot_engine.py lookup --gaze down_left

# 本地起静态服务体验在线推演台
python3 -m http.server 8000
```

---

## 专家评测与开源协议
* 内置真人塔罗师双盲评测标准与 30 组高难度压力测试设计：[eval/blind_eval_rubric.md](eval/blind_eval_rubric.md)
* 本仓库代码、Schema 与三维标注采用 **MIT License** 开源，详见 [LICENSE](LICENSE)。
* 牌图来源：Pamela Colman Smith 1909 年伟特塔罗原画的 **1971 年 U.S. Games Systems 印刷版**扫描，经 `metabismuth/tarot-json` 获取。1909 年原画在美国属于公有领域；U.S. Games Systems 对其 1971 年版本主张版权。MIT 协议只覆盖代码、Schema 与标注，不覆盖牌图。朝向、视线与符号标注依据 1909 年线稿，颜色描述依据 1971 年印刷版。
