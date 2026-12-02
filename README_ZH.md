<div align="center">

# Esoteric Tarot 3D

### 真正能看到牌的 AI 塔罗

你让 AI 解一张塔罗牌，它以前可能只拿到一个牌名，凭记忆硬讲，经常把画说串了。这个工具让 AI 先看牌面，再开口：谁看着谁、手里拿着什么、背景里藏着什么，全部看进眼里，写进解读。

用的是经典伟特牌，78 张全有。网页打开就能用，免费、不用装。抽完牌点一下「复制给我的 AI」，贴到 DeepSeek、豆包、ChatGPT 里就行。想装成 Agent Skill 或 MCP 也可以，AI 会在聊天里抽牌、看图、解读。

[在线抽牌](https://gloriaowowo.github.io/esoteric-tarot-3d/zh/) · [直接复制的 prompt](PROMPT.md) · [English](README.md) · [Hugging Face 数据集](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![Esoteric Tarot 3D](assets/social_preview.png)

</div>

---

## 特点

- **每张牌都看图说话**：装成 Skill 或 MCP 时，AI 抽完牌会打开牌面图片，盯着画面讲。网页版会提前把每张牌的画面细节（人物朝向、动作、背景）转成文字，交给你的 AI 用。
- **牌和牌的关系也考虑**：三张牌摆在一起，谁看着谁、谁背对谁，这些位置关系先由脚本算好，不靠 AI 瞎猜。
- **大白话解读，不绕弯子**：第一句就给倾向，全文大约 400 字。难听的话直接说，碰到牌确实看不到的事（病情、官司、具体日期），直接告诉你「看不到」。
- **零安装，随便用**：网页免费，抽牌后一键复制提示词，贴到 DeepSeek、豆包、ChatGPT 等任何 AI 对话里。
- **有实体牌也能用**：自己抽好牌，报上牌名，把提示词填好就行。

## 四种用法，挑一种

| 你的情况 | 怎么操作 | 要安装吗 |
|---|---|---|
| 平常在网页用 DeepSeek、豆包、ChatGPT | 打开[网页](https://gloriaowowo.github.io/esoteric-tarot-3d/zh/)抽三张牌，点「复制给我的 AI」，贴到聊天框发送 | 不用 |
| 手边有实体牌 | 复制 [PROMPT.md](PROMPT.md) 里的提示词，填上你的问题和抽到的三张牌 | 不用 |
| 用 Claude Code、Codex、Cursor 等 agent 工具 | 把项目装成 skill，直接说「帮我抽塔罗」 | 一条命令 |
| 用 Claude Desktop 等支持 MCP 的客户端 | 连上 MCP server | 改一段配置 |

## 回答大概长这样

比如问「分手两个月，他最近给我朋友圈点了赞，他会回来吗？」，抽到高塔、圣杯五逆位、星星。试用时 AI 的回答开头这么写：

> 照现在这样走，偏向他不会很快回来，至少不是靠一个朋友圈的赞就能等来的那种回来。这个判断凭的是高塔和逆位的圣杯五。牌看不到他心里怎么想，我只讲你这边的走向。
>
> 高塔画的是塔顶被雷劈，人从上面往下掉。两年的关系，一句「太累了」就这么劈下来，你大概到现在还没站稳。

整段回答 400 字上下：开头先给倾向，每张牌讲一处画面细节，难听的话不藏着，结尾给你一件这周能做的小事，再反问你一个问题。

## 安装

### Agent skill（Claude Code、Codex、Cursor 等）

```bash
npx skills add gloriaowowo/esoteric-tarot-3d
```

或者用 GitHub CLI：

```bash
gh skill install gloriaowowo/esoteric-tarot-3d
```

也可以手动装：克隆仓库，把里面的 skill 文件夹复制到 agent 的 skills 目录。

```bash
git clone https://github.com/gloriaowowo/esoteric-tarot-3d && cp -R esoteric-tarot-3d/skills/esoteric-tarot-3d ~/.claude/skills/
```

2026 年 12 月之前把整个仓库克隆进 skills 目录的，skill 已经搬到 `skills/esoteric-tarot-3d`，请用上面任意一条命令重装。

装好后让 agent 帮你抽塔罗就行。说明见 [SKILL_ZH.md](skills/esoteric-tarot-3d/SKILL_ZH.md)。

### MCP server（Claude Desktop、Cursor、Windsurf、Antigravity）

只用 Python 3 标准库，不需要 `pip install`。

```json
{
  "mcpServers": {
    "esoteric-tarot-3d": {
      "command": "python3",
      "args": ["/绝对路径/esoteric-tarot-3d/skills/esoteric-tarot-3d/scripts/mcp_server.py"]
    }
  }
}
```

提供 4 个工具：`tarot_draw_spread`、`tarot_analyze_physical_cards`、`tarot_lookup_card`、`tarot_journal_retro`。传 `"lang": "zh"` 输出中文。

### 命令行

下面的命令在 skill 文件夹 `skills/esoteric-tarot-3d` 里运行。

```bash
# 随机抽三张，输出一页中文解读表
python3 scripts/tarot_engine.py draw --spread three_card --question "接下来三个月换赛道合适吗？" --lang zh --brief

# 实体牌：自己报牌名，逆位加 :rev
python3 scripts/tarot_engine.py manual --cards "宝剑骑士,圣杯五:rev,隐士" --lang zh --brief
```

## 牌图上 AI 常讲错的地方

| 牌 | AI 常见说法 | 牌图上画的 |
|---|---|---|
| 愚者、宝剑骑士 | 朝右走 | 两张都朝画面左边 |
| 圣杯王牌 | 杯里流出 4 股水 | 画了 5 股 |
| 战车 | 手握宝剑和缰绳 | 手里是权杖，没有缰绳 |
| 宝剑七 | 夜里偷剑 | 明黄色的大白天 |
| 圣杯六 | 两个小孩 | 背景左边还有一个拿着长杖走开的大人 |
| 命运之轮、世界 | 四角的图案一样 | 命运之轮四角都捧着翻开的书，世界牌里没有书 |

## 数据集

[tarot_3d_master_78.json](skills/esoteric-tarot-3d/data/processed/tarot_3d_master_78.json)（也在 [Hugging Face](https://huggingface.co/datasets/gigiiii2025/esoteric-tarot-3d)）。每张牌有：

- 人物朝向、视线、人数，290 条画面细节
- 正位和逆位的意思
- 金色黎明体系里的占星、元素和生命之树对应

标注对照的是 1971 年印刷版的扫描图。逐题人工复核还在进行，发现标错请提 issue。

## 方法的出处

| 解读里的哪一部分 | 出自哪里 |
|---|---|
| 看牌与牌之间谁朝着谁 | 一种老的读牌做法。Philippe Camoin 把它叫作 [Law of the Regard](https://en.camoin.com/tarot/Law-Regard-Card.html)，Enrique Enriquez 和 [Caitlín Matthews](https://caitlin-matthews.blogspot.com/2018/09/the-art-of-tarot-tableau-reading.html) 各有自己的教法。 |
| 元素、占星十度区间、生命之树 | 金色黎明的 *Book T*。 |
| 逆位时把人物朝向翻过来 | 本项目自己的规则。为这个项目查过的资料里没有人这样写。 |

## 几句实话

- 塔罗没法告诉你确定的未来。这个工具更适合帮自己理一理想法。
- 遇到病情、官司、投资这些事，请直接找医生、律师和专业人士。
- 解读由你用的 AI 写出来，不同 AI 写出来的话不一样，都很正常。

## 协议和牌图来源

- 代码、Schema 和标注：MIT，见 [LICENSE](LICENSE)。
- 牌图：Pamela Colman Smith 1909 年的原画，用的是 1971 年 U.S. Games Systems 印刷版的扫描，经 `metabismuth/tarot-json` 获取。1909 年原画在美国属于公有领域；U.S. Games Systems 对 1971 年版本主张版权。MIT 只覆盖代码、Schema 和标注，不覆盖牌图。
- 评分表：[eval/blind_eval_rubric.md](eval/blind_eval_rubric.md)
