<div align="center">

# Esoteric Tarot 3D

### AI 塔罗师在线看牌！完整模拟真实线下过程

AI 解塔罗，以前只拿到一个牌名，凭记忆硬讲，经常把画说串了。这个工具让 AI 先看牌面，再开口。

**[打开网页，马上抽牌](https://gloriaowowo.github.io/esoteric-tarot-3d/zh/)** · [English](README.md)

**内测中**：网页里可以直接看 AI 结合你的情况讲的版本。私信我拿内测码。

![Esoteric Tarot 3D](assets/social_preview.png)

</div>

## 怎么用

**不用装**：[打开网页](https://gloriaowowo.github.io/esoteric-tarot-3d/zh/)抽三张牌，点「复制给我的 AI」，贴到 DeepSeek、豆包、ChatGPT 里。免费。你写的内容只留在自己的浏览器里。

**装进 agent**（Claude Code、Codex、Cursor 等），装好后说「帮我抽塔罗」：

```bash
npx skills add gloriaowowo/esoteric-tarot-3d
```

**手边有实体牌**：复制 [PROMPT.md](PROMPT.md) 里的提示词，填上你的问题和三张牌。

MCP、命令行和其他安装方式见[详细说明](docs/DETAILS_ZH.md)。

## 回答长这样

问「分手两个月，他最近给我朋友圈点了赞，他会回来吗？」，抽到高塔、圣杯五逆位、星星。试用时 AI 的回答开头这么写：

> 照现在这样走，偏向他不会很快回来，至少不是靠一个朋友圈的赞就能等来的那种回来。这个判断凭的是高塔和逆位的圣杯五。牌看不到他心里怎么想，我只讲你这边的走向。
>
> 高塔画的是塔顶被雷劈，人从上面往下掉。两年的关系，一句「太累了」就这么劈下来，你大概到现在还没站稳。

## AI 光凭记忆会讲错什么

| 牌 | AI 常见说法 | 牌图上画的 |
|---|---|---|
| 战车 | 手握宝剑和缰绳 | 手里是权杖，没有缰绳 |
| 宝剑七 | 夜里偷剑 | 明黄色的大白天 |
| 圣杯六 | 两个小孩 | 背景左边还有一个拿着长杖走开的大人 |

## 说明

- 塔罗没法告诉你确定的未来。病情、官司、投资这些事，请找医生、律师和专业人士。
- 代码和标注用 MIT 协议。牌图不在 MIT 范围内，来源见[详细说明](docs/DETAILS_ZH.md)。
- 数据集、方法出处、全部安装方式：[详细说明](docs/DETAILS_ZH.md)。发现标错请提 issue。
