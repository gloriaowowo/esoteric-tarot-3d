/* Esoteric Tarot 3D — live demo. One codebase, two pages (English at /, Chinese at /zh/).
   No backend and no language model: every sentence comes from the dataset and from
   deterministic rules about which way the figures face. */
(function () {
  "use strict";
  const LANG = window.APP_LANG === "zh" ? "zh" : "en";
  const BASE = window.APP_BASE || "./";
  const EN = LANG === "en";

  const DICT = {
    en: {
      loading: "Loading the 78 cards…",
      loadFail: "Could not load the card data. If you opened this file directly, run `python3 -m http.server 8000` in the repo folder and visit http://localhost:8000",
      roles: ["What led here", "Where you are now", "Where it is heading"],
      roleInline: ["what led here", "where you are now", "where it is heading"],
      topics: { general: "Anything", love: "Love", work: "Work", self: "Myself" },
      topicLead: { love: "In love:", work: "At work:", self: "For you:" },
      reversed: "reversed",
      pickLeft: (n) => (n === 0 ? "Three cards chosen. Turning them over…" : `Pick ${n} more card${n > 1 ? "s" : ""}.`),
      shuffleFirst: "Click “Shuffle the deck” first.",
      gaze: { left: "looks ←", right: "looks →", down_left: "looks ↙", up_left: "looks ↖", down_right: "looks ↘", up_right: "looks ↗", front: "looks straight at you", mixed: "several gazes", none: "no figure" },
      facing: { left: "faces left", right: "faces right", front: "faces you", back: "back to you", mixed: "figures face each other", falling: "falling", none: "no figure" },
      link: { face: ["⇄", "face to face"], apart: ["⇠ ⇢", "turned apart"], behind: ["⇠ ⇠", "back turned"], onward: ["⇢ ⇢", "moving on"], toward: ["⇢", "looks over"], away: ["⇠", "looks away"], seen: ["⇠", "is watched"], leaves: ["⇢", "moves on"], none: ["·", "side by side"] },
      ansTitle: "First, your question",
      noQ: "You did not type a question, so this is read as an open one. Add a question above and the answer is rebuilt.",
      qKind: {
        decide: "This is a should-I question.",
        will: "This is a question about how something turns out.",
        why: "This is a question about causes, so the first card carries most of the answer.",
        how: "This is a question about what to do, so the third card carries most of the answer.",
        when: "This is a question about timing. Three cards give an order of events.",
        choice: "This is a question about choosing between options. The cards describe your state as you choose.",
        open: "This is an open question, read in the order of the three cards.",
      },
      readAs: (t, auto) => `Read as a question about ${t.toLowerCase()}${auto ? " (guessed from what you wrote; change it above)" : ""}.`,
      rowLabels: {
        decide: ["", "What holds you before you decide", "What you meet if you go ahead"],
        will: ["", "Where things stand", "Where this leads if nothing changes"],
        why: ["The cause", "What it has become", ""],
        how: ["", "See this first", "The next step"],
        when: ["", "What has to shift first", "What comes after"],
        choice: ["", "Your state as you choose", "What follows the choice"],
        open: ["How it started", "Now", "Where it is going"],
      },
      leanLabel: "The lean of the cards:",
      viewLabel: "From the pictures:",
      lean: {
        toward: "The middle card faces the third card: you are already looking at the next step.",
        back: "The middle card has its back to the third card and faces the first: your attention is still on what happened, and that needs dealing with first.",
        front: "The middle card looks straight at you: the decision is in your hands.",
        none: "The middle card shows no clear direction, so the lean comes from what the third card says.",
        futRev: "The third card is reversed: the next step is held back or delayed for now, so do not rush it.",
      },
      leanRule: "Rule used here: the way the middle card faces shows whether you are ready; the third card shows what you meet if you go on.",
      aiLead: "The answer above is assembled from fixed rules; this page has no AI inside. For a full reading written around your situation, hand these three cards to the AI you already use:",
      aiChatgpt: "Open in ChatGPT",
      aiClaude: "Open in Claude",
      aiCopy: "Copy the brief",
      aiNote: "No API key needed; a free account is enough. Your question and the card facts are carried into that assistant's message box. The copied brief works in Gemini, Copilot or any other assistant.",
      storyTitle: "What happens between the three cards",
      youAsked: "You asked:",
      youSaid: "Your situation:",
      between: "Between the two cards",
      elements: "Elements",
      lookClosely: "Look closely:",
      revLead: "Reversed, this is held back or turned inward:",
      whole: "Taken together",
      missing: (els) => `Nothing in this spread carries ${els}. That is the side of the situation easiest to overlook.`,
      el: { Fire: "Fire", Water: "Water", Air: "Air", Earth: "Earth" },
      elMeaning: { Fire: "Fire (drive and action)", Water: "Water (feeling and relationships)", Air: "Air (thinking and talking)", Earth: "Earth (money, body and practical matters)" },
      centre: (name, status, note) => `The middle card, ${name}, is ${status.toLowerCase()}. ${note}`,
      honest: "The honest part:",
      majors: (n) => `${n} of the 3 cards are Major Arcana: this touches a bigger life theme, beyond day-to-day matters.`,
      manyRev: (n) => `${n} of the 3 cards are reversed: much of this is happening inside you or is being delayed.`,
      copied: "Copied. Paste it into any AI assistant.",
      detailsTitle: (name) => `More about ${name}`,
      techTitle: "Technical notes (elements, Tree of Life, I Ching)",
      picture: "The scene",
      symbols: "What is in the picture",
      hooks: "Reading hints from the picture",
      astro: "Astrology and Tree of Life",
      rev5: "Five ways the card reads reversed",
      revKeys: { blocked: "Blocked", internalized: "Turned inward", excessive: "Too much", delayed: "Delayed", shadow_or_release: "Shadow or release" },
      dont: "What a reader should not say",
      cross: "Next to other cards",
      dignity: "Elemental dignities",
      net: "net",
      iching: "I Ching cross-check",
      moving: "moving lines",
      changesTo: "changes to",
      noMoving: "no moving lines",
      upright: "upright",
      atlasCount: (n) => `${n} cards`,
      close: "Close",
      storyQ: (q) => `“${q}”`,
      pos: ["left", "middle", "right"],
      connect: {
        face: (a, b, ra, rb) => `${a} and ${b} face each other. ${cap(ra)} and ${rb} are in open conversation, and the matter between them is still live.`,
        apart: (a, b, ra, rb) => `${a} looks left and ${b} looks right. They turn away from each other: ${ra} and ${rb} are pulling in different directions.`,
        behind: (a, b, ra, rb, light) => `${a} has its back to ${b}, while ${b} looks toward ${a} from behind.${light ? ` The light in ${b} falls on exactly what ${a} is not looking at.` : ""} ${a} does not turn around.`,
        onward: (a, b, ra, rb) => `${a} looks toward ${b}, and ${b} looks further on to the right. The story keeps moving, from ${ra} into ${rb}.`,
        toward: (a, b, ra, rb, light, bFront) => `${a} looks toward ${b}.${bFront ? ` ${b} looks straight out at you: the question is handed to you.` : ` ${b} does not look back.`}`,
        away: (a, b, ra, rb) => `${a} looks away from ${b}. ${cap(ra)} is not paying attention to ${rb} yet.`,
        seen: (a, b, ra, rb, light) => `${b} looks back toward ${a}.${light ? ` Its light falls on ${a}.` : ""} ${cap(rb)} is still watching ${ra}.`,
        leaves: (a, b, ra, rb) => `${b} looks on to the right, past ${a}. ${cap(rb)} is already turning toward what comes next.`,
        none: (a, b) => `Neither ${a} nor ${b} looks at the other. Read them as two separate facts that sit side by side.`,
      },
      headline: {
        face: (a, b) => `${a} and ${b} face each other`,
        apart: (a, b) => `${a} and ${b} turn away from each other`,
        behind: (a, b, light) => (light ? `${b} shines a light on what ${a} has its back to` : `${a} has its back to ${b}`),
        onward: (a, b) => `${a} hands the story on to ${b}`,
        toward: (a, b) => `${a} looks toward ${b}`,
        away: (a, b) => `${a} looks away from ${b}`,
        seen: (a, b) => `${b} looks back at ${a}`,
        leaves: (a, b) => `${b} is already looking past ${a}`,
        none: (a, b) => `${a} and ${b} stand side by side`,
      },
      promptIntro: "You are an experienced, plain-spoken tarot reader. Write a reading for the person below, in English.\n\nRules:\n1. Use only the facts in the JSON (cards, picture details, sightlines, elements). Do not invent picture details.\n2. Tell it as one story across the three cards, built on who faces whom, and weave in the person's situation.\n3. Name the hard part first. No stock phrases such as \"the universe is aligning\" or \"divine timing\".\n4. Structure: a direct answer in 2-3 sentences; the story in the spread; 2-3 concrete things to do.\n\n",
    },
    zh: {
      loading: "正在加载 78 张牌…",
      loadFail: "牌面数据加载失败。如果你是直接双击打开文件，请在仓库目录运行 `python3 -m http.server 8000` 后访问 http://localhost:8000",
      roles: ["怎么走到这里", "现在卡在哪", "接下来往哪走"],
      roleInline: ["过去的成因", "现在的处境", "接下来的走向"],
      topics: { general: "都可以", love: "感情", work: "工作", self: "自己" },
      topicLead: { love: "放到感情里：", work: "放到工作里：", self: "对你自己：" },
      reversed: "逆位",
      pickLeft: (n) => (n === 0 ? "三张牌选好了，正在翻开…" : `再选 ${n} 张。`),
      shuffleFirst: "先点「洗牌」。",
      gaze: { left: "看向 ←", right: "看向 →", down_left: "看向 ↙", up_left: "看向 ↖", down_right: "看向 ↘", up_right: "看向 ↗", front: "直视着你", mixed: "多道视线", none: "画面无人物" },
      facing: { left: "面朝左", right: "面朝右", front: "正对着你", back: "背对着你", mixed: "人物相对", falling: "坠落中", none: "无人物" },
      link: { face: ["⇄", "面对面"], apart: ["⇠ ⇢", "各朝一边"], behind: ["⇠ ⇠", "背对着"], onward: ["⇢ ⇢", "一路向前"], toward: ["⇢", "望过去"], away: ["⇠", "别过头"], seen: ["⇠", "被看着"], leaves: ["⇢", "往前走"], none: ["·", "并排"] },
      ansTitle: "先回答你的问题",
      noQ: "你没有填问题，这里按开放的问题来读。在上面填上问题，这一段会重新生成。",
      qKind: {
        decide: "这是一个「要不要」的问题。",
        will: "这是一个问结果的问题。",
        why: "这是一个问原因的问题，答案主要在第一张牌。",
        how: "这是一个问怎么做的问题，答案主要在第三张牌。",
        when: "这是一个问时间的问题。三张牌给的是先后顺序。",
        choice: "这是一个做选择的问题。三张牌讲的是你做选择时的状态。",
        open: "这是一个开放的问题，按三张牌的先后顺序来读。",
      },
      readAs: (t, auto) => `按「${t}」来读${auto ? "（从你写的内容里判断的，可以在上面改）" : ""}。`,
      rowLabels: {
        decide: ["", "决定之前卡住你的", "顺着走下去会遇到的"],
        will: ["", "现在的状况", "照现在这样走下去"],
        why: ["原因在这里", "它现在的样子", ""],
        how: ["", "先看清的事", "下一步"],
        when: ["", "先要松动的", "然后轮到的"],
        choice: ["", "你做选择时的状态", "选完之后要面对的"],
        open: ["起因", "现在", "走向"],
      },
      leanLabel: "牌面的倾向：",
      viewLabel: "从画面看：",
      lean: {
        toward: "中间这张牌朝着第三张牌：你已经在往下一步看了。",
        back: "中间这张牌背对着第三张牌，朝着第一张：你的注意力还留在过去那件事上，眼前这件事要先处理。",
        front: "中间这张牌直视着你：决定在你手上。",
        none: "中间这张牌看不出明显的朝向，倾向要靠第三张牌的内容来判断。",
        futRev: "第三张牌是逆位：下一步现在被压住或延后，先别急着定。",
      },
      leanRule: "这里用的规则：中间这张牌的朝向说明你准备好了没有，第三张牌说明走下去会遇到什么。",
      aiLead: "上面这段是按固定规则拼出来的，页面里没有 AI。想要一份围绕你的处境写的完整解读，把这三张牌交给你平时用的 AI：",
      aiChatgpt: "在 ChatGPT 里打开",
      aiClaude: "在 Claude 里打开",
      aiCopy: "复制材料",
      aiNote: "不需要 API key，有免费账号就能用。点开后，你的问题和牌面内容会带进那个 AI 的输入框。复制的材料可以贴给豆包、DeepSeek、Kimi、Gemini 等任意助手。",
      storyTitle: "三张牌之间发生了什么",
      youAsked: "你问的是：",
      youSaid: "你的处境：",
      between: "两张牌之间",
      elements: "元素",
      lookClosely: "细看画面：",
      revLead: "逆位时，这股力量被压住或转向内心：",
      whole: "合起来看",
      missing: (els) => `这三张牌里没有${els}。这是眼下最容易被忽略的一面。`,
      el: { Fire: "火", Water: "水", Air: "风", Earth: "土" },
      elMeaning: { Fire: "火（行动和冲劲）", Water: "水（感受和关系）", Air: "风（想法和沟通）", Earth: "土（钱、身体和实际的事）" },
      centre: (name, status, note) => `中间这张【${name}】的状态是「${status}」。${note}`,
      honest: "要直说的一点：",
      majors: (n) => `三张里有 ${n} 张大阿卡纳：这件事碰到的是人生里比较大的课题，不只是日常琐事。`,
      manyRev: (n) => `三张里有 ${n} 张逆位：很多事情发生在你心里，或者正被拖着。`,
      copied: "已复制，直接贴给任意 AI 助手。",
      detailsTitle: (name) => `【${name}】的更多细节`,
      techTitle: "技术附注（元素、生命之树、易经）",
      picture: "画面",
      symbols: "画面里有什么",
      hooks: "从画面读出的提示",
      astro: "占星与生命之树",
      rev5: "逆位的五种读法",
      revKeys: { blocked: "受阻", internalized: "内化", excessive: "过载", delayed: "延迟", shadow_or_release: "阴影或释放" },
      dont: "解牌时不该说的话",
      cross: "和别的牌放在一起时",
      dignity: "元素尊贵度",
      net: "净分",
      iching: "易经三钱互证",
      moving: "动爻",
      changesTo: "变卦",
      noMoving: "无动爻",
      upright: "正位",
      atlasCount: (n) => `共 ${n} 张`,
      close: "关闭",
      storyQ: (q) => `「${q}」`,
      pos: ["左", "中", "右"],
      connect: {
        face: (a, b, ra, rb) => `【${a}】和【${b}】面对着面。${ra}和${rb}正在直接对话，两者之间的事还没有了结。`,
        apart: (a, b, ra, rb) => `【${a}】朝左，【${b}】朝右，两张牌各朝一边：${ra}和${rb}在往不同的方向拉。`,
        behind: (a, b, ra, rb, light) => `【${a}】背对着【${b}】，【${b}】却从背后看着【${a}】。${light ? `【${b}】手里的光，正好照在【${a}】没有回头看的地方。` : ""}【${a}】没有回头。`,
        onward: (a, b, ra, rb) => `【${a}】望向【${b}】，【${b}】又望向更右边。故事在往前走，从${ra}走进${rb}。`,
        toward: (a, b, ra, rb, light, bFront) => `【${a}】望向【${b}】。${bFront ? `【${b}】直视着你：问题被交到了你手上。` : `【${b}】没有回看。`}`,
        away: (a, b, ra, rb) => `【${a}】别过头，没有看【${b}】。${ra}还顾不上${rb}。`,
        seen: (a, b, ra, rb, light) => `【${b}】回头望着【${a}】。${light ? "它的光落在前一张牌上。" : ""}${rb}还在看着${ra}。`,
        leaves: (a, b, ra, rb) => `【${b}】望向右边，视线越过了【${a}】。${rb}已经在转向下一步。`,
        none: (a, b) => `【${a}】和【${b}】谁也没有看谁。把它们当成并排放着的两件事来读。`,
      },
      headline: {
        face: (a, b) => `【${a}】和【${b}】面对着面`,
        apart: (a, b) => `【${a}】和【${b}】各朝一边`,
        behind: (a, b, light) => (light ? `【${b}】的光照着【${a}】背后没看的地方` : `【${a}】背对着【${b}】`),
        onward: (a, b) => `【${a}】把故事交给了【${b}】`,
        toward: (a, b) => `【${a}】望向【${b}】`,
        away: (a, b) => `【${a}】没有看【${b}】`,
        seen: (a, b) => `【${b}】回头望着【${a}】`,
        leaves: (a, b) => `【${b}】的视线已经越过【${a}】`,
        none: (a, b) => `【${a}】和【${b}】并排站着`,
      },
      promptIntro: "你是一位经验丰富、说话直接的塔罗师。请用中文为下面这个人写一份解读。\n\n规则：\n1. 只用 JSON 里给出的事实（牌、画面细节、视线关系、元素），不要编造画面。\n2. 把三张牌讲成一个连贯的故事，以「谁面向谁、谁背对谁」为骨架，并把这个人的处境织进去。\n3. 先说难听的部分。不要用「宇宙正在为你对齐」「神圣时机」这类套话。\n4. 结构：先用两三句话直接回答问题；再讲牌阵里的故事；最后给两三条具体可做的事。\n\n",
    },
  };
  const T = DICT[LANG], TEN = DICT.en;

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  /* text field in the page language: x_zh / x_en pairs, or unsuffixed Chinese with an _en sibling */
  function tx(obj, base) {
    if (!obj) return "";
    if (EN) return obj[base + "_en"] != null ? obj[base + "_en"] : (obj[base] != null ? obj[base] : "");
    return obj[base + "_zh"] != null ? obj[base + "_zh"] : (obj[base] != null ? obj[base] : "");
  }
  const cname = (c) => tx(c.identity, "name");
  const img = (c) => `${BASE}dataset/images/${c.identity.rws_image_file}`;

  let CARDS = [], BY_ID = {}, DIGNITY = null, ICHING = {};
  let deck = [], picked = [], topic = "general", lastSpread = null, lastIching = null;

  function rnd(max) { const a = new Uint32Array(1); let x; const lim = Math.floor(0xffffffff / max) * max; do { window.crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % max; }

  const FLIP_GAZE = { left: "right", right: "left", up_left: "down_right", down_right: "up_left", down_left: "up_right", up_right: "down_left" };
  const FLIP_FACE = { left: "right", right: "left" };
  function geo(item) {
    const g = item.card.dim2_visual_clairvoyant.spatial_geometry;
    let face = g.body_facing, gaze = g.primary_gaze_direction;
    if (item.reversed) { face = FLIP_FACE[face] || face; gaze = FLIP_GAZE[gaze] || gaze; }
    return { face, gaze, left: face === "left" || gaze.indexOf("left") >= 0, right: face === "right" || gaze.indexOf("right") >= 0 };
  }
  function relation(a, b) {
    const ga = geo(a), gb = geo(b);
    const aTo = ga.right, aAway = ga.left, bTo = gb.left, bAway = gb.right;
    if (aTo && bTo) return "face";
    if (aAway && bAway) return "apart";
    if (aAway && bTo) return "behind";
    if (aTo && bAway) return "onward";
    if (aTo) return "toward";
    if (aAway) return "away";
    if (bTo) return "seen";
    if (bAway) return "leaves";
    return "none";
  }
  function hasLight(item) {
    if (item.reversed) return false;
    return /star|sun|lantern/.test(item.card.dim2_visual_clairvoyant.color_and_atmosphere.light_source || "");
  }

  /* ---------- drawing ---------- */
  function shuffle() {
    const allowRev = $("allowRev").checked;
    const d = CARDS.slice();
    for (let i = d.length - 1; i > 0; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
    deck = d.map((c) => ({ card: c, reversed: allowRev ? rnd(100) < 30 : false }));
    picked = []; lastSpread = null;
    resetSlots();
    $("storyWrap").classList.add("hidden");
    const el = $("deck");
    el.innerHTML = deck.map((_, i) => `<div class="back" data-i="${i}" role="button" tabindex="0" aria-label="card ${i + 1}"></div>`).join("");
    el.classList.remove("shuffling"); void el.offsetWidth; el.classList.add("shuffling");
    $("pickHint").textContent = T.pickLeft(3);
    $("pickPanel").classList.remove("hidden");
  }
  function onPick(e) {
    const b = e.target.closest(".back");
    if (!b || picked.length >= 3 || b.classList.contains("gone")) return;
    b.classList.add("gone");
    picked.push(deck[+b.dataset.i]);
    placeFaceDown(picked.length - 1);
    $("pickHint").textContent = T.pickLeft(3 - picked.length);
    if (picked.length === 3) reveal(picked);
  }
  function resetSlots() {
    for (let i = 0; i < 3; i++) {
      $("flip" + i).classList.remove("flipped");
      $("flip" + i).querySelector(".flip-inner").innerHTML = `<div class="face empty">${i + 1}</div>`;
      $("name" + i).innerHTML = ""; $("gaze" + i).textContent = "";
    }
    $("link0").classList.remove("show"); $("link1").classList.remove("show");
  }
  function placeFaceDown(i) {
    $("flip" + i).querySelector(".flip-inner").innerHTML = `<div class="face bk">✦</div>`;
  }
  function reveal(spread) {
    lastSpread = spread;
    lastIching = $("withIching").checked ? castIching() : null;
    spread.forEach((item, i) => {
      const c = item.card;
      $("flip" + i).classList.remove("flipped");
      $("flip" + i).querySelector(".flip-inner").innerHTML =
        `<div class="face bk">✦</div><div class="face ft${item.reversed ? " rev" : ""}"><img src="${img(c)}" alt="${esc(c.identity.name_en)}"></div>`;
      setTimeout(() => {
        $("flip" + i).classList.add("flipped");
        const g = geo(item);
        $("name" + i).innerHTML = esc(cname(c)) + (item.reversed ? ` <span class="rv">(${T.reversed})</span>` : "");
        $("gaze" + i).textContent = `${T.facing[g.face] || g.face} · ${T.gaze[g.gaze] || g.gaze}`;
      }, 350 + i * 750);
    });
    setTimeout(() => {
      [0, 1].forEach((k) => {
        const r = relation(spread[k], spread[k + 1]);
        $("link" + k).innerHTML = `<b>${T.link[r][0]}</b>${T.link[r][1]}`;
        $("link" + k).classList.add("show");
      });
      renderStory(spread, true);
    }, 350 + 3 * 750 + 400);
  }
  function drawForMe() {
    if (!deck.length || picked.length) shuffle();
    const backs = Array.from(document.querySelectorAll("#deck .back:not(.gone)"));
    const take = [];
    while (take.length < 3) { const b = backs[rnd(backs.length)]; if (take.indexOf(b) < 0) take.push(b); }
    take.forEach((b, k) => setTimeout(() => b.click(), 500 + k * 450));
  }
  function example() {
    $("pickPanel").classList.add("hidden");
    resetSlots();
    const ids = ["swords_12", "cups_05", "major_09"];
    reveal(ids.map((id) => ({ card: BY_ID[id], reversed: false })));
  }
  function manualRead() {
    const spread = [0, 1, 2].map((i) => ({ card: BY_ID[$("pick" + i).value], reversed: $("pickRev" + i).checked }));
    if (new Set(spread.map((x) => x.card.identity.id)).size < 3) return;
    $("pickPanel").classList.add("hidden");
    resetSlots();
    reveal(spread);
  }
  function castIching() {
    const lines = [];
    for (let i = 0; i < 6; i++) { let s = 0; for (let c = 0; c < 3; c++) s += rnd(2) === 0 ? 2 : 3; lines.push(s); }
    const prim = lines.map((v) => (v === 7 || v === 9 ? 1 : 0)).join("");
    const chg = lines.map((v) => (v === 9 ? 0 : v === 6 ? 1 : v === 7 ? 1 : 0)).join("");
    const moving = lines.map((v, i) => (v === 6 || v === 9 ? i + 1 : 0)).filter(Boolean);
    return { primary: ICHING[prim], changed: moving.length ? ICHING[chg] : null, moving };
  }


  /* ---------- reading the question ---------- */
  const Q_RULES = [
    ["when", /什么时候|啥时候|何时|几时|多久|哪天|哪年|\bwhen\b|how long|how soon/],
    ["why", /为什么|为啥|为何|怎么会|什么原因|\bwhy\b|how come/],
    ["how", /怎么办|怎么做|怎样|如何|怎么|\bhow (do|can|should|could|to)\b|what (should|can|do) i do/],
    ["decide", /要不要|该不该|应不应该|应该|是否|值不值得|值得|可不可以|适不适合|适合|要.{0,8}吗|\bshould (i|we)\b|shall i|is it worth|do i (need|have) to|is it (time|right|wise)/],
    ["will", /会不会|能不能|能否|有没有可能|有没有机会|会.{0,10}吗|能.{0,10}吗|吗\s*[？?]?\s*$|^(will|is|are|does|do|can|could|am|would)\b|\bwill (i|he|she|it|we|they|this|my)\b/],
    ["choice", /还是|或者|哪个|哪一个|选哪|二选一|\bor\b|\bwhich\b/],
  ];
  function qKind(q) {
    const t = q.toLowerCase().trim();
    if (!t) return "open";
    for (const [k, re] of Q_RULES) if (re.test(t)) return k;
    return "open";
  }
  const TOPIC_WORDS = {
    work: /工作|上班|跳槽|辞职|离职|裸辞|老板|领导|同事|面试|升职|加薪|创业|项目|公司|事业|职业|裁员|转行|读博|考研|学业|offer|\b(job|work|career|boss|manager|interview|promotion|quit|resign|startup|business|company|layoff|laid off|school|degree|salary)\b/g,
    love: /感情|恋爱|喜欢|爱|他|她|男友|女友|男朋友|女朋友|老公|老婆|丈夫|妻子|前任|复合|分手|暧昧|曖昧|结婚|离婚|对象|相亲|表白|在一起|\b(relationship|love|boyfriend|girlfriend|husband|wife|ex|partner|dating|date|marriage|marry|divorce|breakup|break up|crush)\b/g,
    self: /自己|焦虑|迷茫|状态|情绪|成长|内耗|自信|拖延|\b(myself|anxiety|anxious|lost|stuck|growth|confidence|burnout|burned out)\b/g,
  };
  function guessTopic(text) {
    const t = text.toLowerCase();
    let best = "general", n = 0;
    Object.keys(TOPIC_WORDS).forEach((k) => { const m = (t.match(TOPIC_WORDS[k]) || []).length; if (m > n) { n = m; best = k; } });
    return best;
  }
  /* the topic used for this reading: the chip if the visitor chose one, else a guess from their words */
  let useTopic = "general", topicGuessed = false;
  function resolveTopic() {
    if (topic !== "general") { useTopic = topic; topicGuessed = false; return; }
    useTopic = guessTopic($("question").value + " " + $("background").value);
    topicGuessed = useTopic !== "general";
  }
  const SLICE_KEY = { love: "love_relationship", work: "career_decision", self: "inner_psyche" };
  function firstSentence(s) { const m = String(s || "").match(/^(.+?[。；;!?！？]|.+?\.(?=\s|$))/); return m ? m[1].replace(/[；;]$/, EN ? "." : "。") : String(s || ""); }
  function answerText(item, full) {
    const d3 = item.card.dim3_interpretation;
    let s;
    if (item.reversed) s = tx(d3.reversed_5d_matrix, "blocked");
    else s = (useTopic !== "general" && tx(d3.domain_slices, SLICE_KEY[useTopic])) || tx(d3, "upright_core");
    return full ? s : firstSentence(s);
  }
  function stance(item) {
    const g = geo(item);
    if (g.gaze.indexOf("right") >= 0) return "toward";
    if (g.gaze.indexOf("left") >= 0) return "back";
    if (g.face === "right") return "toward";
    if (g.face === "left") return "back";
    if (g.gaze === "front" || g.face === "front") return "front";
    return "none";
  }
  function renderAnswer(spread, names, q) {
    const kind = qKind(q);
    const labels = T.rowLabels[kind];
    const fullIdx = { why: 0, how: 2, will: 2 }[kind];
    let h = `<div class="answer"><h3>${T.ansTitle}</h3>`;
    h += `<p class="kind">${q ? T.qKind[kind] : T.noQ}${useTopic !== "general" ? " " + esc(T.readAs(T.topics[useTopic], topicGuessed)) : ""}</p><ul>`;
    spread.forEach((item, i) => {
      if (!labels[i]) return;
      h += `<li><span class="lab">${labels[i]}</span><b>${esc(names[i])}</b>${item.reversed ? ` <span class="rv">(${T.reversed})</span>` : ""}<span class="txt">${esc(answerText(item, i === fullIdx))}</span></li>`;
    });
    h += "</ul>";
    const leanKinds = { decide: 1, will: 1, when: 1, choice: 1 };
    let lean = T.lean[stance(spread[1])];
    if (spread[2].reversed) lean += (EN ? " " : "") + T.lean.futRev;
    h += `<p class="lean"><strong>${leanKinds[kind] ? T.leanLabel : T.viewLabel}</strong> ${esc(lean)}</p>`;
    if (leanKinds[kind]) h += `<p class="rule">${T.leanRule}</p>`;
    return h + "</div>";
  }

  /* ---------- story ---------- */
  function analyse(spread) {
    const els = spread.map((x) => x.card.dim1_esoteric.element_primary);
    const counts = { Fire: 0, Water: 0, Air: 0, Earth: 0 };
    els.forEach((e) => { counts[e] = (counts[e] || 0) + 1; });
    const missing = ["Fire", "Water", "Air", "Earth"].filter((e) => !counts[e]);
    const dign = spread.map((x, i) => {
      let net = 0; const notes = [];
      [i - 1, i + 1].forEach((j) => {
        if (j < 0 || j >= spread.length) return;
        const rel = DIGNITY.matrix[els[i]][els[j]];
        net += rel.weight;
        notes.push(`${cname(spread[j].card)} (${T.el[els[j]]}): ${tx(rel, "label")} (${rel.weight >= 0 ? "+" : ""}${rel.weight})`);
      });
      const rule = DIGNITY.triad_summary_rules.find((r) => net >= r.min_score);
      return { net, notes, status: tx(rule, "label"), note: tx(rule, "note") };
    });
    return { els, counts, missing, dign };
  }
  function meaning(item) {
    const d3 = item.card.dim3_interpretation;
    if (!item.reversed) return esc(tx(d3, "upright_core"));
    return `${T.revLead} ${esc(tx(d3.reversed_5d_matrix, "blocked"))}`;
  }
  function slice(item) {
    if (useTopic === "general" || item.reversed) return "";
    const s = tx(item.card.dim3_interpretation.domain_slices, SLICE_KEY[useTopic]);
    return s ? `<p><strong>${T.topicLead[useTopic]}</strong> ${esc(s)}</p>` : "";
  }
  function beatBody(item) {
    return `<p>${meaning(item)}</p>${slice(item)}`;
  }
  function renderStory(spread, scroll) {
    resolveTopic();
    const A = analyse(spread);
    const names = spread.map((x) => cname(x.card));
    const rels = [relation(spread[0], spread[1]), relation(spread[1], spread[2])];
    const lights = [hasLight(spread[1]), hasLight(spread[2])];
    const q = $("question").value.trim(), bg = $("background").value.trim();
    const sep = EN ? "; " : "；", end = EN ? "." : "。";
    let h = "";
    if (q) h += `<p class="asked">${T.youAsked} <b>${esc(T.storyQ(q))}</b></p>`;
    if (bg) h += `<p class="asked">${T.youSaid} <b>${esc(bg)}</b></p>`;
    h += renderAnswer(spread, names, q);
    h += `<div class="cta"><p>${T.aiLead}</p><div class="row" style="margin-top:0"><a class="btn primary" id="aiChatgpt" target="_blank" rel="noopener">${T.aiChatgpt}</a><a class="btn primary" id="aiClaude" target="_blank" rel="noopener">${T.aiClaude}</a><button class="ghost" id="btnCopy">${T.aiCopy}</button></div><p class="note">${T.aiNote}</p></div>`;
    h += `<h2 class="sub">${T.storyTitle}</h2>`;
    const h1 = T.headline[rels[0]](names[0], names[1], lights[0]);
    const h2 = T.headline[rels[1]](names[1], names[2], lights[1]);
    h += `<p class="headline">${esc(EN ? cap(h1) : h1)}${sep}${esc(h2)}${end}</p>`;
    spread.forEach((item, i) => {
      h += `<div class="beat"><h3>${T.roles[i]}</h3>
        <p class="cardline">${esc(names[i])}${item.reversed ? ` <span class="rv" style="color:var(--coral);font-size:14px;font-weight:500">(${T.reversed})</span>` : ""}</p>
        ${beatBody(item)}</div>`;
      if (i < 2) {
        const r = rels[i], rel = DIGNITY.matrix[A.els[i]][A.els[i + 1]];
        const light = lights[i], bFront = geo(spread[i + 1]).gaze === "front";
        h += `<div class="between"><span class="tag">${T.between}</span>${esc(T.connect[r](names[i], names[i + 1], T.roleInline[i], T.roleInline[i + 1], light, bFront))}
          <span class="el">${T.elements}: ${T.el[A.els[i]]} + ${T.el[A.els[i + 1]]} — ${esc(tx(rel, "effect"))}</span></div>`;
      }
    });
    /* whole-spread notes */
    const centre = spread[1].card, cd3 = centre.dim3_interpretation;
    const majors = spread.filter((x) => x.card.identity.arcana === "major").length;
    const revs = spread.filter((x) => x.reversed).length;
    let li = "";
    if (A.missing.length) li += `<li>${esc(T.missing(A.missing.map((e) => T.elMeaning[e]).join(EN ? " or " : "、")))}</li>`;
    li += `<li>${esc(T.centre(names[1], A.dign[1].status, A.dign[1].note))}</li>`;
    if (majors >= 2) li += `<li>${esc(T.majors(majors))}</li>`;
    if (revs >= 2) li += `<li>${esc(T.manyRev(revs))}</li>`;
    const honest = spread[1].reversed ? (tx(cd3, "anti_cliche_rules") || [])[0] : tx(cd3, "upright_shadow_warning");
    if (honest) li += `<li><strong>${T.honest}</strong> ${rich(honest)}</li>`;
    const hook = (tx(spread[1].card.dim2_visual_clairvoyant, "clairvoyant_hooks") || [])[0];
    if (hook) li += `<li><strong>${T.lookClosely}</strong> ${rich(hook)}</li>`;
    h += `<div class="whole"><h3>${T.whole}</h3><ul>${li}</ul></div>`;
    $("story").innerHTML = h;
    $("btnCopy").onclick = () => copyBrief(spread, A, rels, lights);
    const brief = encodeURIComponent(compactBrief(spread, A, rels, lights));
    $("aiChatgpt").href = "https://chatgpt.com/?q=" + brief;
    $("aiClaude").href = "https://claude.ai/new?q=" + brief;
    /* details */
    let d = "";
    spread.forEach((item) => { d += `<details><summary>${esc(T.detailsTitle(cname(item.card)))}</summary><div class="inner">${cardDetail(item.card)}</div></details>`; });
    let tech = `<h5>${T.dignity}</h5><ul>` + spread.map((x, i) => `<li><strong>${esc(names[i])}</strong> (${T.el[A.els[i]]}) — ${esc(A.dign[i].status)}, ${T.net} ${A.dign[i].net >= 0 ? "+" : ""}${A.dign[i].net}<br><span class="muted">${A.dign[i].notes.map(esc).join(" · ")}</span></li>`).join("") + "</ul>";
    if (lastIching) {
      const p = lastIching.primary, c2 = lastIching.changed;
      tech += `<h5>${T.iching}</h5><p>#${p.number} ${esc(tx(p, "name"))} — ${lastIching.moving.length ? `${T.moving}: ${lastIching.moving.join(", ")} → ${T.changesTo} #${c2.number} ${esc(tx(c2, "name"))}` : T.noMoving}</p>`;
    }
    d += `<details><summary>${T.techTitle}</summary><div class="inner">${tech}</div></details>`;
    $("details").innerHTML = d;
    $("storyWrap").classList.remove("hidden");
    if (scroll) $("storyWrap").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  /* a short English fact sheet that fits in a link; the assistant is told which language to answer in */
  function compactBrief(spread, A, rels, lights) {
    const en = (o, b) => (o && (o[b + "_en"] != null ? o[b + "_en"] : o[b])) || "";
    const q = $("question").value.trim(), bg = $("background").value.trim();
    const nm = (x) => x.card.identity.name_en;
    const L = [`You are an experienced, plain-spoken tarot reader. Write the reading in ${EN ? "English" : "Simplified Chinese (use the Chinese card names given)"}.`, ""];
    L.push(`Question: ${q || "(none given: read it as an open question)"}`);
    if (bg) L.push(`Their situation: ${bg}`);
    if (useTopic !== "general") L.push(`Topic: ${TEN.topics[useTopic]}`);
    L.push("", "Three Rider-Waite-Smith cards, left to right:");
    spread.forEach((x, i) => {
      const c = x.card, g = geo(x), d3 = c.dim3_interpretation;
      const mean = x.reversed ? `Reversed, read as blocked: ${en(d3.reversed_5d_matrix, "blocked")}` : en(d3, "upright_core");
      const sl = !x.reversed && useTopic !== "general" ? ` For this topic: ${en(d3.domain_slices, SLICE_KEY[useTopic])}` : "";
      L.push(`${i + 1}. ${cap(TEN.roleInline[i])}: ${nm(x)}${EN ? "" : " (" + c.identity.name_zh + ")"}, ${x.reversed ? "reversed" : "upright"}, ${A.els[i]}. Figure faces ${g.face}, gaze ${g.gaze.replace("_", " ")}. ${mean}${sl}`);
    });
    L.push("");
    [0, 1].forEach((i) => L.push(`Between cards ${i + 1} and ${i + 2}: ${TEN.connect[rels[i]](nm(spread[i]), nm(spread[i + 1]), TEN.roleInline[i], TEN.roleInline[i + 1], lights[i], geo(spread[i + 1]).gaze === "front")}`));
    L.push("", "Rules: use only the facts above and do not invent picture details. Open with a direct answer to the question in 2-3 sentences, tied to their situation. Then tell the three cards as one story built on who faces whom. Name the hard part first. No stock phrases such as 'the universe is aligning'. End with 2-3 concrete things to do.");
    return L.join("\n");
  }
  function cardDetail(c) {
    const d1 = c.dim1_esoteric, d2 = c.dim2_visual_clairvoyant, d3 = c.dim3_interpretation, k = d1.kabbalah;
    const list = (arr) => (arr || []).map((x) => `<li>${rich(x)}</li>`).join("");
    let h = `<h5>${T.picture}</h5><p>${rich(tx(d2.spatial_geometry, "horizon_or_exit_cue"))}</p><p class="muted">${esc(tx(d3, "upright_core"))}</p><h5>${T.symbols}</h5><ul>` + (d2.iconography || []).map((o) => `<li><strong>${esc(tx(o, "object"))}</strong>: ${rich(tx(o, "visual_detail"))} <span class="muted">${rich(tx(o, "symbolic_meaning"))}</span></li>`).join("") + "</ul>";
    h += `<h5>${T.hooks}</h5><ul>${list(tx(d2, "clairvoyant_hooks"))}</ul>`;
    h += `<h5>${T.rev5}</h5><ul>` + Object.keys(T.revKeys).map((key) => `<li><strong>${T.revKeys[key]}</strong>: ${esc(tx(d3.reversed_5d_matrix, key))}</li>`).join("") + "</ul>";
    h += `<h5>${T.cross}</h5><ul>${list(tx(d3, "cross_card_hooks"))}</ul>`;
    h += `<h5>${T.dont}</h5><ul>${list(tx(d3, "anti_cliche_rules"))}</ul>`;
    const node = k.sephirah_name ? `Sephirah ${k.sephirah_number} (${k.sephirah_name})` : (k.path_number ? `Path ${k.path_number}${k.hebrew_letter_name ? " (" + k.hebrew_letter_name + ")" : ""}` : "");
    h += `<h5>${T.astro}</h5><p>${esc(tx(d1, "book_t_title"))} · ${d1.element_primary}${node ? " · " + esc(node) : ""}${k.pillar ? " · " + esc(k.pillar.replace(/_/g, " ")) : ""}</p><p class="muted">${esc(tx(d1.astrology, "astrological_essence"))}</p>`;
    return h;
  }
  function copyBrief(spread, A, rels, lights) {
    const payload = {
      question: $("question").value.trim(), situation: $("background").value.trim(), topic: useTopic,
      cards: spread.map((x, i) => {
        const c = x.card, g = geo(x);
        return {
          position: T.roles[i], card: c.identity.name_en + (EN ? "" : ` / ${c.identity.name_zh}`), orientation: x.reversed ? "reversed" : "upright",
          element: A.els[i], facing: g.face, gaze: g.gaze,
          picture: tx(c.dim2_visual_clairvoyant.spatial_geometry, "horizon_or_exit_cue"),
          symbols: (c.dim2_visual_clairvoyant.iconography || []).map((o) => `${tx(o, "object")}: ${tx(o, "visual_detail")}`),
          core: x.reversed ? c.dim3_interpretation.reversed_5d_matrix && Object.keys(T.revKeys).reduce((m, key) => { m[key] = tx(c.dim3_interpretation.reversed_5d_matrix, key); return m; }, {}) : tx(c.dim3_interpretation, "upright_core"),
          do_not_say: tx(c.dim3_interpretation, "anti_cliche_rules"),
        };
      }),
      between_cards: [0, 1].map((i) => T.connect[rels[i]](cname(spread[i].card), cname(spread[i + 1].card), T.roleInline[i], T.roleInline[i + 1], lights[i], geo(spread[i + 1]).gaze === "front")),
      elemental_dignities: A.dign.map((x, i) => ({ card: cname(spread[i].card), status: x.status, net: x.net })),
      missing_elements: A.missing,
      iching: lastIching ? { primary: tx(lastIching.primary, "name"), moving_lines: lastIching.moving, changed: lastIching.changed ? tx(lastIching.changed, "name") : null } : undefined,
    };
    const text = T.promptIntro + "```json\n" + JSON.stringify(payload, null, 2) + "\n```";
    const done = () => toast(T.copied);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2200); }

  /* ---------- atlas ---------- */
  function renderAtlas() {
    const q = $("aSearch").value.trim().toLowerCase(), el = $("aElement").value, fc = $("aFacing").value, gz = $("aGaze").value;
    const list = CARDS.filter((c) => {
      const g = c.dim2_visual_clairvoyant.spatial_geometry;
      if (el && c.dim1_esoteric.element_primary !== el) return false;
      if (fc && g.body_facing !== fc) return false;
      if (gz && g.primary_gaze_direction !== gz) return false;
      if (!q) return true;
      const hay = [c.identity.name_en, c.identity.name_zh, c.identity.id, c.dim1_esoteric.book_t_title_en, c.dim1_esoteric.book_t_title_zh, c.dim1_esoteric.astrology.zodiac || "",
        (c.dim2_visual_clairvoyant.iconography || []).map((o) => o.object_en + " " + o.object_zh).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    $("aCount").textContent = T.atlasCount(list.length);
    $("grid").innerHTML = list.map((c) => {
      const g = c.dim2_visual_clairvoyant.spatial_geometry;
      return `<div class="acard" data-id="${c.identity.id}"><img loading="lazy" src="${img(c)}" alt="${esc(c.identity.name_en)}"><div class="n">${esc(cname(c))}</div><div class="g">${T.facing[g.body_facing] || g.body_facing}</div></div>`;
    }).join("");
  }
  function openCard(id) {
    const c = BY_ID[id], g = c.dim2_visual_clairvoyant.spatial_geometry, d3 = c.dim3_interpretation;
    $("modalBody").innerHTML = `<div class="modal-top"><img src="${img(c)}" alt="${esc(c.identity.name_en)}"><div>
      <h2 style="margin:0">${esc(cname(c))}</h2><div class="muted">${esc(tx(d3, "core_archetype"))}</div>
      <div class="tagrow"><span class="tag-s">${c.dim1_esoteric.element_primary}</span><span class="tag-s">${T.facing[g.body_facing] || g.body_facing}</span><span class="tag-s">${T.gaze[g.primary_gaze_direction] || g.primary_gaze_direction}</span></div></div></div><div class="inner" style="padding:0">${cardDetail(c)}</div>`;
    $("modalBg").classList.remove("hidden");
  }

  /* ---------- boot ---------- */
  function setTab(name) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    $("tab-read").classList.toggle("hidden", name !== "read");
    $("tab-atlas").classList.toggle("hidden", name !== "atlas");
    if (name === "atlas") renderAtlas();
  }
  async function boot() {
    $("status").textContent = T.loading;
    try {
      const [m, d, ic] = await Promise.all([
        fetch(BASE + "data/processed/tarot_3d_master_78.json").then((r) => r.json()),
        fetch(BASE + "data/processed/elemental_dignities_rules.json").then((r) => r.json()),
        fetch(BASE + "data/processed/iching_64.json").then((r) => r.json()),
      ]);
      CARDS = m.cards; DIGNITY = d; ICHING = ic;
      CARDS.forEach((c) => { BY_ID[c.identity.id] = c; });
    } catch (err) { $("status").textContent = T.loadFail + " (" + err.message + ")"; return; }
    $("status").classList.add("hidden");
    $("app").classList.remove("hidden");
    const opts = CARDS.map((c) => `<option value="${c.identity.id}">${esc(cname(c))}</option>`).join("");
    ["swords_12", "cups_05", "major_09"].forEach((id, i) => { $("pick" + i).innerHTML = opts; $("pick" + i).value = id; });
    document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
    document.querySelectorAll("#topics .chip").forEach((ch) => ch.addEventListener("click", () => {
      topic = ch.dataset.topic;
      document.querySelectorAll("#topics .chip").forEach((x) => x.classList.toggle("on", x === ch));
      if (lastSpread) renderStory(lastSpread);
    }));
    ["question", "background"].forEach((id) => $(id).addEventListener("change", () => { if (lastSpread) renderStory(lastSpread); }));
    $("btnShuffle").onclick = shuffle;
    $("btnAuto").onclick = drawForMe;
    $("btnExample").onclick = example;
    $("btnManual").onclick = () => $("manualBox").classList.toggle("hidden");
    $("btnManualGo").onclick = manualRead;
    $("deck").addEventListener("click", onPick);
    $("deck").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(e); } });
    ["aSearch", "aElement", "aFacing", "aGaze"].forEach((id) => $(id).addEventListener("input", renderAtlas));
    $("grid").addEventListener("click", (e) => { const a = e.target.closest(".acard"); if (a) openCard(a.dataset.id); });
    $("modalClose").onclick = () => $("modalBg").classList.add("hidden");
    $("modalBg").addEventListener("click", (e) => { if (e.target === $("modalBg")) $("modalBg").classList.add("hidden"); });
    resetSlots();
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
