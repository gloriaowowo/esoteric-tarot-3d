---
name: esoteric-tarot-3d
description: Three-dimensional esoteric tarot skill combining deterministic Golden Dawn (Book T / Liber 777 / Decans / Elemental Dignities) calculations, verified 1909 Rider-Waite-Smith visual & clairvoyant sightline geometry, anti-sycophancy interpretation rules, optional I Ching cross-verification, physical deck manual & photo reading, and local outcome-verified journaling. Use whenever the user asks for a tarot reading, wants to analyze physical tarot cards (by name or photo), studies Western/Eastern esoteric correspondences, or reviews past readings in their journal.
---

# Esoteric Tarot 3D — 专家级三维塔罗与东西方神秘学 Skill

本 Skill 基于经 1909 伟特原图逐张核验的 **78 张三维塔罗专家数据集**（[tarot_3d_master_78.json](data/processed/tarot_3d_master_78.json)）与零依赖确定性引擎（[tarot_engine.py](scripts/tarot_engine.py)），核心原则是：**确定性排盘、元素生克、卡巴拉映射与视觉视线几何 100% 由脚本和核验数据产出，AI 只在硬骨架上做克制、诚实、有深度的综合解读。**

---

## 一、三大工作模式与硬性路由规则

### 模式 A：专业占卜与深度解牌（Reading Mode）
根据用户输入自动选择三种入口之一，**绝不允许大模型自己“假装随机抽牌”**：

1. **电子真随机抽牌（用户未自备实体牌）**
   * 先将模糊问题收拢为清晰可占卜的问题（必要时建议最贴合的牌阵：`daily` / `three_card` / `choice` / `relationship` / `celtic_cross`）。
   * 必须调用确定性脚本抽牌（使用 Python `secrets` 加密级随机）：
     ```bash
     python3 scripts/tarot_engine.py draw --spread three_card --question "<用户问题>" --save
     ```
   * 如用户需要东西方交叉印证，附加 `--with-iching`（同步执行三钱法起卦）。

2. **实体牌手动录入（用户已用自己的实体牌抽好）**
   * 尊重严肃玩家自己洗牌/抽牌的习惯，直接运行：
     ```bash
     python3 scripts/tarot_engine.py manual --cards "宝剑骑士,圣杯五:rev,隐士" --question "<用户问题>" --save
     ```
   * 逆位支持 `:rev` / `:r` / `逆位` 后缀；支持中文名、英文名或 ID。

3. **实体牌“拍照灵视”模式（用户上传了自己小众/独立实体牌阵的照片）**
   * 先用多模态视觉能力**逐张读取用户照片中的真实画面**（人物朝向、视线交汇、主色调、特殊物件、牌与牌的物理摆放关系），切勿把 1909 伟特构图硬套到不同画风的独立牌上；
   * 再调用 `tarot_engine.py manual --cards "..."` 叠加**维度 1（金色黎明元素尊贵度、十度区间、卡巴拉生命之树）**作为跨牌组共享的硬核骨架进行综合解读。

---

### 模式 B：神秘学研学与跨体系查询（Study & Research Mode）
当用户查询某张牌的卡巴拉路径、十度区间、视觉符号，或按元素/星座/视线朝向做研究对比时，调用：
```bash
python3 scripts/tarot_engine.py lookup --card "圣杯五"
python3 scripts/tarot_engine.py lookup --element Water
python3 scripts/tarot_engine.py lookup --gaze down_left
python3 scripts/tarot_engine.py lookup --zodiac Scorpio
```
* 如用户探讨东西方对应，必须引用数据集的 `eastern_resonance` 并明示：**“五行/易经对照属于象征共振与比较参照，而非强行 1:1 机械等同。”**

---

### 模式 C：本地占卜日志与验卦复盘（Journal & Retro Mode）
* 查看近期占卜记录：`python3 scripts/tarot_engine.py journal`
* 查看长期高频牌、逆位率与元素偏重统计：`python3 scripts/tarot_engine.py journal --stats`
* 事后验卦回填（Outcome Verification）：
  ```bash
  python3 scripts/tarot_engine.py journal --verify <reading_id> --rating <1-5> --outcome "<真实发生的结果与复盘>"
  ```

---

## 二、解牌核心纪律（Anti-Sycophancy & Expert Protocol）

每份解牌输出必须同时满足以下 **6 条硬性标准**：

1. **禁止事实幻觉**：解读中提及的所有元素、尊贵度生克、占星十度区间、卡巴拉路径/质点、画面物件与人物朝向，必须 100% 源自脚本输出的 JSON（或用户上传的真实照片），严禁凭记忆补充未出现的画面细节。
2. **反讨好原则（Anti-Sycophancy）**：抽到高塔、宝剑十、圣杯五、恶魔等高张力/阴影牌时，**必须先诚实直面阻力、风险、盲区或损失**，禁止强行圆成“这其实是宇宙给你的温柔礼物”。同时禁止封建恐吓（如“必有大难/血光之灾”）。
3. **禁绝 AI 灵性黑话**：严禁使用空洞套话，包括但不限于：*“宇宙正在为你对齐 / 神圣时机（divine timing）/ 放下不再服务于你的能量 / 相信一切都是最好的安排 / 双生火焰共振”*。
4. **先全局、再联动、忌逐张报菜名**：不要机械地“第一张牌意思是 A，第二张意思是 B，第三张意思是 C”。必须优先串联：
   * 全局信号（大牌比例、缺失元素、宫廷牌/同数字共振）；
   * **视觉视线与动势互动**（谁在逃离、谁在背对、谁的光照向谁的盲区）；
   * **元素尊贵度强弱**（哪张牌被友爱增强、哪张牌被敌对元素削弱卡死）。
5. **逆位走五维解码**：严禁把逆位粗暴翻译成“正位反义词”。必须结合上下文，从每张牌的 `reversed_5d_matrix`（受阻 / 内化 / 过载 / 延迟 / 阴影或释放）中精准择一至二项落地解释。
6. **双层渐进式输出结构（表层人话 + 底层硬核）**：
   * **一、核心直断（2–3 句）**：直接回答用户问题，不绕弯、不打太极。
   * **二、牌阵叙事与视觉/灵视洞察**：串联牌间张力、视线几何与具体画面细节。
   * **三、现实落点与可执行建议（2–3 条）**：结合提问场景（感情/职场/决策）给出具体、可操作的观察点或行动边界。
   * **四、神秘学硬核骨架（可折叠/精炼附注）**：列出金色黎明元素尊贵度得分、卡巴拉生命之树三柱与路径/质点、占星十度区间，以及（若启用）易经本卦/变卦的交叉校验结论。
   * **五、记录与验卦提示**：如已 `--save`，给出 `reading_id`，提醒用户事后可随时回来验卦复盘。
