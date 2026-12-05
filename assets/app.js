/* Esoteric Tarot 3D — live demo. One codebase, two pages (English at /, Chinese at /zh/).
   No backend and no language model: every sentence comes from the dataset and from
   deterministic rules about which way the figures face. */
(function () {
  "use strict";
  const LANG = window.APP_LANG === "zh" ? "zh" : "en";
  const BASE = window.APP_BASE || "./";
  /* data files share the page's asset version, so a data fix reaches visitors with the next release instead of waiting on their browser cache */
  const QV = ((document.currentScript && document.currentScript.src.split("?")[1]) || "").replace(/^/, "?").replace(/^\?$/, "");
  const EN = LANG === "en";
  /* closed beta: a relay that calls a model for testers who open the page with #beta=<passcode> */
  const RELAY = window.APP_AI_RELAY || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://localhost:8792/" : "");
  const BETA_CODE = (/[#&]beta=([^&]+)/.exec(location.hash) || [])[1] ? decodeURIComponent((/[#&]beta=([^&]+)/.exec(location.hash))[1]) : "";
  const BETA = !!(RELAY && BETA_CODE);

  const DICT = {
    en: {
      loading: "Loading the 78 cards…",
      loadFail: "Could not load the card data. If you opened this file directly, run `python3 -m http.server 8000` in the repo folder and visit http://localhost:8000",
      roles: ["What led here", "Where you are now", "The next step"],
      roleInline: ["what led here", "where you are now", "the next step"],
      eg: "e.g. ",
      exLabel: "Not sure how to ask? Tap one to try:",
      exMore: "Show others",
      examples: [
        ["Where is this relationship heading?", "Together for six months; lately the replies come slower."],
        ["Should I reach out to them first?", "We argued last month and neither of us has spoken since."],
        ["How do they really feel about me?", "Three months of talking and still no word on what we are."],
        ["When will I meet the right person?", "Single for two years, and everyone keeps asking."],
        ["Is there still a chance with my ex?", "Six months apart, then a message from them last week."],
        ["Should I take on this new project?", "My plate is already full, but a chance like this is rare."],
        ["How can I ease things with my manager?", "I pushed back in a meeting and it has been tense since."],
        ["A coworker keeps handing me their work. What should I do?", "I find it hard to say no, and I have stayed late several times this month."],
        ["Why have I felt so flat lately?", "I sleep enough, but I wake up tired every day."],
        ["Where should I put my energy in the next three months?", "Too many things I want to do, and none of them finished."],
        ["How do I bring this up with my family?", "I have thought about it for a long time, and I fear it turns into a fight."],
        ["Should I keep this friendship going?", "Ten years in, and for the last two every meetup has felt off."],
      ],
      topics: { general: "Anything", love: "Love", work: "Work", self: "Myself" },
      topicLead: { love: "In love:", work: "At work:", self: "For you:" },
      reversed: "reversed",
      pickLeft: (n) => (n === 0 ? "Three cards chosen." : `Pick ${n} more card${n > 1 ? "s" : ""}.`),
      shuffleFirst: "Click “Shuffle the deck” first.",
      gaze: { left: "looks ←", right: "looks →", down_left: "looks ↙", up_left: "looks ↖", down_right: "looks ↘", up_right: "looks ↗", front: "looks out of the picture", blind: "blindfolded", mixed: "several gazes", none: "no figure" },
      facing: { left: "faces left", right: "faces right", front: "faces forward", back: "seen from behind", mixed: "several, facing each other", falling: "falling", none: "none in the picture" },
      link: { face: ["⇄", "face to face"], apart: ["⇠ ⇢", "turned apart"], behind: ["⇠ ⇠", "back turned"], onward: ["⇢ ⇢", "moving on"], toward: ["⇢", "looks over"], away: ["⇠", "looks away"], seen: ["⇠", "is watched"], leaves: ["⇢", "moves on"], none: ["·", "side by side"] },
      sess: {
        positions: "All three are down. The left card shows how you got here, the middle one where you are now, the right one the next step. Tap the first card to turn it. We go one at a time, and I check with you after each.",
        turnFirst: "Turn the first card", turnNext: "Turn the next card", toSynth: "Put the three together",
        tapHint: "Tap this card to turn it", tapWait: "This one comes later. Turn the glowing card first.", tapAnswer: "Answer the question below first, then the next card turns.",
        heavy: "This one looks heavy. No need to panic; I will tell you plainly what it shows.",
        light: "This is a kind card to find here.",
        major: "A Major Arcana card, so it carries more weight than the others.",
        picLead: "Look at the picture:", youLead: ["For you, the road here had this in it:", "For you, the present looks like this:", "For you, the way forward points here:"],
        checks: ["Does this sound like the road that brought you here?", "Does this sound like where you are now?", "Is this a direction you have already thought about?"],
        yes: "Yes", partly: "A little", no: "No",
        rYes: "Good. I will go on from there.",
        rPartly: "Let us keep that in mind and see how the next card picks it up.",
        rNo: "Then let me look at this card from another side.",
        altUp: "It has another side:", altRev: "It may also be this:",
        altEnd: "If it still does not fit, that is fine. Note it and we go on.",
        synthTitle: "The three together",
        fbAll: "You said all three fit, so this account deserves a little more trust.",
        fbNo: (n) => `You said ${n} did not fit, so treat the parts that rest on it as a suggestion only.`,
        clarifyAsk: "Which part would you like to see more clearly? I can draw one more card for it.",
        none: "No need",
        extraLead: (role, name) => `One more card for "${role}": ${name}.`,
        extraAdds: "What it adds:",
        closeTitle: "Two last things",
        you: "You",
      },
      revNote: "This card came out upside-down: what the picture shows is held back or delayed.",
      overview: {
        sameWay: "All three figures face the same way; no two of them meet face to face.",
        majors: (n) => `${n} of the three are Major Arcana, the heavyweight cards, so this spread carries weight.`,
        suit: (n, theme) => `${n} of the three share a suit: the weight is on ${theme}.`,
        oneMajor: (name) => `One Major Arcana card, ${name}, carries the most weight here.`,
        minors: "All three are everyday cards: this is about day-to-day matters.",
      },
      suitTheme: { cups: "feelings and relationships", swords: "thinking and talking", wands: "drive and action", pentacles: "money, body and practical matters" },
      storyLink: {
        face: (a, b) => `${cap(a)} and ${b} face each other.`,
        apart: (a, b) => `${cap(a)} and ${b} stand back to back, each looking their own way.`,
        behind: (a, b, light) => `${cap(a)} has turned away from ${b}, who looks on from behind.${light ? ` The light in this picture falls right where ${a} is not looking.` : ""}`,
        behindAgain: (a, b, light) => `${cap(a)} has their back to ${b} in the same way.${light ? ` The light in this picture falls right where ${a} is not looking.` : ""}`,
        onward: (a, b) => `${cap(a)} faces ${b}, and ${b} looks further on.`,
        toward: (a, b, light, bFront) => `${cap(a)} faces ${b}.${bFront ? ` ${cap(b)} looks straight out at you.` : ""}`,
        away: (a, b) => `${cap(a)} has turned away from ${b}.`,
        seen: (a, b, light) => `${cap(b)} faces ${a}.${light ? ` The light in this picture falls on ${a}.` : ""}`,
        leaves: (a, b) => `${cap(b)} looks the other way, past ${a}.`,
        none: (a, b) => `${cap(a)} and ${b} each keep to their own scene.`,
      },
      oneLine: "The three pictures:",
      askedLine: (q) => `You asked: “${q}”`,
      qEcho: (q) => `Your question: ${q}`,
      noQ: "You did not type a question, so this is read as an open one. Go back to step 1 and add one, and this part is rebuilt.",
      qKind: {
        decide: "This is a should-I question, read here as: if things go on as they are, what does this path look like? The decision stays with you.",
        will: "This is a question about how something turns out, read here as: if things go on as they are, which way does it lean in the near term?",
        why: "This is a question about causes, so the first card matters most.",
        how: "This is a question about what to do, so the third card matters most.",
        when: "This is a question about timing, read here as an order of events: what has to shift first, and what comes after.",
        choice: "This is a question about choosing between options, read here as the state you are choosing from.",
        howmuch: "This is a how-much question. Cards cannot give a number, so it is read here as: if things go on as they are, how much momentum does this have?",
        open: "It is read here in the order of the three cards.",
      },
      thirdParty: "Cards cannot tell what another person thinks. This reads your side: what you need to see about this.",
      generalNote: "Your question falls outside love, work and yourself, so what follows uses each card's general meaning, and matching it to your matter is left to you. For a reading that speaks to your own situation, use the version at the bottom of the page.",
      stepFrom: (n) => `(from the third card, ${n})`,
      takeFrom: (n) => `(asked from the picture on the second card, ${n}; hold it up against the thing you asked about)`,
      sensitive: "Questions about health, pregnancy, court cases, death or lottery numbers are not for cards; please ask the right professional. Treat what follows only as a way to sort your thoughts.",
      crisis: "If you are in a very hard place or thinking about harming yourself, please reach out now to someone you trust or a local crisis line.",
      readAs: (t, auto) => `Read as a question about ${t.toLowerCase()}${auto ? " (guessed from what you wrote; you can change it in step 1)" : ""}.`,
      leanLabel: "Where it is heading:",
      lean: {
        decide: {
          toward: "This leans toward going ahead.",
          back: "This leans toward waiting: what is in front of you needs dealing with first.",
          front: "The cards do not choose for you. Both ways are open, and it comes down to which one you want more.",
          none: "The cards show no clear lean.",
        },
        other: {
          toward: "As things stand, this moves forward.",
          back: "As things stand, this stalls for a while: what is in front of you needs dealing with first.",
          front: "Which way this goes depends mostly on what you do next.",
          none: "It is too early to tell which way this goes.",
        },
        decideLate: {
          toward: "You are ready to move, but the timing is not there yet. This leans toward waiting a little.",
          back: "This leans toward staying put: what is in front of you is unfinished, and the next step is not ready either.",
          front: "The cards do not choose for you, and there is no need to decide yet: the next step is not ready.",
          none: "This leans toward waiting: the next step is not ready yet.",
        },
        otherLate: {
          toward: "You are already moving forward, but the next step will come later than you want. Do not rush it.",
          back: "As things stand, this stalls for a while: what is in front of you comes first, and the next step will be late too.",
          front: "Which way this goes depends mostly on what you do next. The next step will come late, so there is no need to decide yet.",
          none: "The next step will come later than you want. Do not rush it.",
        },
        decideGo: {
          toward: "This leans toward going ahead.",
          back: "This leans toward going ahead, once you have dealt with what is in front of you.",
          front: "The cards do not choose for you. If you do take this step, the way ahead is open.",
          none: "The way ahead is open, so this leans toward going ahead.",
        },
        otherGo: {
          toward: "As things stand, this moves forward.",
          back: "What is in front of you needs dealing with first. After that, this moves forward.",
          front: "The way ahead is open, and whether you take it depends mostly on what you do next.",
          none: "As things stand, this has forward momentum.",
        },
        decideHard: {
          toward: "You want to move, but the next step is a hard one. Weigh the cost before you decide.",
          back: "What is in front of you is unfinished, and the next step is a hard one too. Weigh the cost before you decide.",
          front: "The cards do not choose for you. If you do take this step, weigh the cost first.",
          none: "The next step is a hard one. Weigh the cost before you decide.",
        },
        otherHard: {
          toward: "You want to move forward, but the stretch ahead is a hard one.",
          back: "What is in front of you is unfinished, and the stretch ahead is a hard one too.",
          front: "The stretch ahead is a hard one, and which way it goes depends mostly on what you do next.",
          none: "The stretch ahead is a hard one. Steady yourself first.",
        },
        ahead: "What you are likely to meet:",
        watch: "What to watch for:",
      },
      leanNote: "This describes the near term as things stand. If the situation changes, so does the outcome.",
      leanRule: (a, b) => `This rests on ${a} and ${b}.`,
      stepLabel: "One thing to do this week:",
      stepLabelRev: "While that is held back, one small thing for this week:",
      takeLabel: "A question to take with you:",
      closing: "Which line fits your situation? The decision is yours.",
      disclaimer: "This is a tool for sorting your thoughts. It does not replace medical, legal, financial or mental-health help.",
      moreTitle: "Card-by-card meanings and how the cards relate",
      endLine: "The reading on this page ends here.",
      moreLead: "Open the sections below if you want more detail on the cards.",
      aiTitle: "Want a reading that uses your own situation?",
      aiLeadEmpty: "Hand these three cards to the AI you already use and tell it your situation. It will work that in, and you can ask follow-up questions.",
      aiLead: "The reading above only used the cards and the kind of question you asked. What you wrote about your situation has not been used yet. Press the button below to hand the three cards and what you wrote to the AI you already use. It will work your situation in, and you can ask follow-up questions.",
      noAi: "The reading on this page is generated by a program from the card data. No AI is used.",
      aiChatgpt: "Open in ChatGPT",
      aiClaude: "Open in Claude",
      betaTitle: "Beta: get the AI version right here",
      betaNote: "When you press the button below, your question and what you wrote are sent with the three cards to an AI model (DeepSeek for now), which writes the reading. The text passes through this site's relay, and the relay does not store it. If you would rather not send it, use \"Copy for my AI\" below.",
      betaBtn: "Have the AI read it for my situation",
      betaWait: "The AI is looking at the cards and will start writing in a moment…",
      betaAgain: "Read it again",
      betaAfter: "To keep talking or ask follow-up questions, use \"Copy for my AI\" below and continue in your own AI.",
      betaErr: { 401: "That beta passcode is not right. Please reopen the page from the beta link you received.", 429: "Today's beta readings are used up. Come back tomorrow, or use \"Copy for my AI\" below.", 402: "The beta budget is used up. You can use \"Copy for my AI\" below.", other: "Could not reach the AI this time. Try again later, or use \"Copy for my AI\" below." },
      betaTail: "Reply with this one message only; I cannot answer you here. Leave the final question for me to think about and do not wait for my answer.",
      betaPrivacy: "What you write stays in your own browser. It is not uploaded or saved. It is sent to an AI model only if you press \"Have the AI read it for my situation\" at the end.",
      aiCopy: "Copy for my AI",
      aiNote: "Press Copy, then paste into ChatGPT, Claude, Gemini, Copilot or any other assistant and send. The card facts and the way to answer are already written in, so there is nothing to install.",
      aiPeek: "See what gets copied",
      storyTitle: "What happens between the three cards",
      youAsked: "You asked:",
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
      copied: "Copied. Open your AI, paste and send.",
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
    },
    zh: {
      loading: "正在加载 78 张牌…",
      loadFail: "牌面数据加载失败。如果你是直接双击打开文件，请在仓库目录运行 `python3 -m http.server 8000` 后访问 http://localhost:8000",
      roles: ["怎么走到这里", "现在的处境", "下一步"],
      roleInline: ["过去的成因", "现在的处境", "下一步"],
      eg: "例如：",
      exLabel: "不知道怎么问？点一个试试：",
      exMore: "换一批",
      examples: [
        ["这段感情接下来会怎么走？", "在一起半年，最近对方回消息越来越慢。"],
        ["我该不该主动联系 TA？", "上个月吵了一架，之后谁都没先开口。"],
        ["TA 对我到底是什么想法？", "聊了三个月，一直没说清楚是什么关系。"],
        ["我什么时候会遇到合适的人？", "单身两年，身边的人都在催。"],
        ["我和前任还有可能吗？", "分开半年，上周对方突然发来消息。"],
        ["要不要接下这个新项目？", "手上的事已经很满，但这样的机会不常有。"],
        ["我和领导的关系怎么才能缓和？", "上次开会顶了一句，之后气氛一直很僵。"],
        ["同事总把活推给我，我该怎么办？", "我不太会拒绝，这个月已经加了好几次班。"],
        ["我最近为什么总是提不起劲？", "睡得不少，但每天醒来都觉得累。"],
        ["接下来三个月我该把心思放在哪？", "想做的事太多，哪件都没做完。"],
        ["我该怎么跟家里说这件事？", "已经想了很久，一开口就怕吵起来。"],
        ["这段友情还要不要维持？", "认识十年，这两年每次见面都不太舒服。"],
      ],
      topics: { general: "都可以", love: "感情", work: "工作", self: "自己" },
      topicLead: { love: "放到感情里：", work: "放到工作里：", self: "对你自己：" },
      reversed: "逆位",
      pickLeft: (n) => (n === 0 ? "三张牌选好了。" : `再选 ${n} 张。`),
      shuffleFirst: "先点「洗牌」。",
      gaze: { left: "看向 ←", right: "看向 →", down_left: "看向 ↙", up_left: "看向 ↖", down_right: "看向 ↘", up_right: "看向 ↗", front: "看向画面外", blind: "蒙着眼", mixed: "多道视线", none: "画面无人物" },
      facing: { left: "朝左", right: "朝右", front: "朝正面", back: "背对画面", mixed: "几个人彼此相对", falling: "在坠落", none: "画面里没有人" },
      link: { face: ["⇄", "面对面"], apart: ["⇠ ⇢", "各朝一边"], behind: ["⇠ ⇠", "背对着"], onward: ["⇢ ⇢", "一路向前"], toward: ["⇢", "望过去"], away: ["⇠", "别过头"], seen: ["⇠", "被看着"], leaves: ["⇢", "往前走"], none: ["·", "并排"] },
      sess: {
        positions: "三张都在这了，先别急。左边这张看你怎么走到这里，中间看你现在的处境，右边看下一步。点第一张牌把它翻开，一张一张来，每翻一张我问你一句。",
        turnFirst: "翻开第一张", turnNext: "翻开下一张", toSynth: "三张合起来看",
        tapHint: "点这张牌翻开", tapWait: "这张晚一点翻，先翻发光的那张。", tapAnswer: "先回答下面那句，下一张就会翻开。",
        heavy: "这张看着重。别慌，我照实讲它在说什么。",
        light: "这张在这个位置上，是张让人松口气的牌。",
        major: "这是一张大牌，分量比另外几张重。",
        picLead: "你看画面：", youLead: ["落到你身上，走到今天之前是这样：", "落到你身上，现在的处境是这样：", "落到你身上，往下走指的是这个方向："],
        checks: ["这像你走到今天的那段路吗？", "这像你现在的处境吗？", "这个方向，你心里其实想过吗？"],
        yes: "像", partly: "有一点", no: "不像",
        rYes: "好，那我顺着往下讲。",
        rPartly: "那先记着，看下一张怎么接。",
        rNo: "那我换个角度看这张。",
        altUp: "它还有另一面：", altRev: "也可能是这样：",
        altEnd: "还是对不上也没关系，先记下，往下看。",
        synthTitle: "三张合起来看",
        fbAll: "三张你都说像，这个说法可以多信几分。",
        fbNo: (n) => `${n}你说不像，下面的话里靠它的部分只当参考。`,
        clarifyAsk: "哪一块想再看清楚？我可以为它加抽一张。",
        none: "不用了",
        extraLead: (role, name) => `为「${role}」加抽的一张：${name}。`,
        extraAdds: "它补充的是：",
        closeTitle: "最后两件事",
        you: "你",
      },
      revNote: "这张牌是倒着出现的：画面里的事被压住或延后了。",
      overview: {
        sameWay: "三张牌里的人都朝着同一边，没有谁和谁面对面。",
        majors: (n) => `三张里有 ${n} 张大牌，这副牌的分量偏重。`,
        suit: (n, theme) => `三张里有 ${n} 张是同一种花色：重点在${theme}。`,
        oneMajor: (name) => `三张里有一张大牌【${name}】，它的分量最重。`,
        minors: "三张都是小牌：讲的是日常层面的事。",
      },
      suitTheme: { cups: "感受和关系", swords: "想法和沟通", wands: "行动和冲劲", pentacles: "钱、身体和实际的事" },
      storyLink: {
        face: (a, b) => `${a}和${b}面对着面。`,
        apart: (a, b) => `${a}和${b}背对着背，各朝一边。`,
        behind: (a, b, light) => `${a}背对着${b}，没有回头；${b}在后面看着这边。${light ? `这张牌里的光，正好落在${a}没看的地方。` : ""}`,
        behindAgain: (a, b, light) => `${a}同样背对着${b}。${light ? `这张牌里的光，正好落在${a}没看的地方。` : ""}`,
        onward: (a, b) => `${a}朝着${b}，${b}又朝着更远的地方。`,
        toward: (a, b, light, bFront) => `${a}朝着${b}。${bFront ? `${b}直直地看着你。` : ""}`,
        away: (a, b) => `${a}背对着${b}。`,
        seen: (a, b, light) => `${b}朝着${a}这边。${light ? `这张牌里的光落在${a}身上。` : ""}`,
        leaves: (a, b) => `${b}朝着另一边，没有看${a}。`,
        none: (a, b) => `${a}和${b}各在各的画面里，谁也没看谁。`,
      },
      oneLine: "画面总结：",
      askedLine: (q) => `你问的是「${q}」。`,
      qEcho: (q) => `你问的是：${q}`,
      noQ: "你没有填问题，这里按开放的问题来读。回到第一步填上问题，这一段会重新生成。",
      qKind: {
        decide: "这是一个「该不该」的问题，这里把它读成：照现在这样走，这条路会怎样。决定在你手上。",
        will: "这是一个问结果的问题，这里把它读成：照现在这样走，近期会往哪边去。",
        why: "这是一个问原因的问题，重点看第一张牌。",
        how: "这是一个问怎么做的问题，重点看第三张牌。",
        when: "这是一个问时间的问题，这里把它读成先后顺序：什么先松动，什么才会来。",
        choice: "这是一个做选择的问题，这里读的是你做选择时的状态。",
        howmuch: "这是一个问「多少」的问题。牌给不出具体数字，这里把它读成：照现在这样走，这件事的势头怎么样。",
        open: "这里按三张牌的先后顺序来读。",
      },
      thirdParty: "别人心里怎么想，牌说不准。这里读你这一侧：关于这件事，你需要看清什么。",
      generalNote: "你问的事不在感情、工作、自己这三类里，下面用的是每张牌通用的意思，和你这件事怎么对上，需要你自己对一下。想让解读直接对上你的情况，看最下面结合你情况的版本。",
      stepFrom: (n) => `（来自第三张【${n}】）`,
      takeFrom: (n) => `（照着第二张【${n}】的画面问的，拿它对照你问的这件事来想）`,
      sensitive: "健康、怀孕、官司、生死、彩票这类问题不适合用牌来答，请找对应的专业人士。下面的内容只当作整理心情的参考。",
      crisis: "如果你现在很难受，或者有伤害自己的念头，请马上联系你信任的人或当地的心理援助热线。",
      readAs: (t, auto) => `按「${t}」来读${auto ? "（从你写的内容里判断的，可以回第一步改）" : ""}。`,
      leanLabel: "走向预测：",
      lean: {
        decide: {
          toward: "偏向可以去做。",
          back: "偏向先等一等，眼前还有事没处理完。",
          front: "牌没有替你选。两条路都走得通，看你自己更想要哪一边。",
          none: "牌没有给出明显的倾向。",
        },
        other: {
          toward: "照现在这样走，这件事会往前推进。",
          back: "照现在这样走，这件事会先停一阵，眼前的事得先处理完。",
          front: "接下来往哪边走，主要看你自己怎么做。",
          none: "接下来往哪边走，现在还看不出来。",
        },
        decideLate: {
          toward: "你自己已经想动了，只是时机还没到，偏向再等一等。",
          back: "偏向先不动：眼前的事还没处理完，下一步也还没到时候。",
          front: "牌没有替你选，眼下也不用急着定：下一步还没到时候。",
          none: "偏向先等一等，下一步还没到时候。",
        },
        otherLate: {
          toward: "你这边已经在往前走，只是下一步会来得晚一些，先别急。",
          back: "照现在这样走，这件事会先停一阵：眼前的事要先处理，下一步也会来得晚。",
          front: "接下来往哪边走，主要看你自己怎么做。下一步会来得晚一些，不用急着定。",
          none: "下一步会来得晚一些，先别急。",
        },
        decideGo: {
          toward: "偏向可以去做。",
          back: "偏向可以去做，只是眼前没处理完的事要先处理掉。",
          front: "牌没有替你选。真要走这一步的话，前面的路是通的。",
          none: "前面的路是通的，偏向可以去做。",
        },
        otherGo: {
          toward: "照现在这样走，这件事会往前推进。",
          back: "眼前还有事要先处理，处理完之后这件事会往前走。",
          front: "前面的路是通的，能不能接住这个机会主要看你自己怎么做。",
          none: "照现在这样走，这件事有往前走的势头。",
        },
        decideHard: {
          toward: "你自己想往前走，只是下一步不轻松，先想清楚代价再定。",
          back: "眼前还有事没处理完，下一步也不轻松，先想清楚代价再定。",
          front: "牌没有替你选。真要走这一步的话，先想清楚代价。",
          none: "下一步不轻松，先想清楚代价再定。",
        },
        otherHard: {
          toward: "你这边想往前走，只是前面这一段不好走。",
          back: "眼前的事还没处理完，前面这一段也不好走。",
          front: "接下来这一段不轻松，往哪边走主要看你自己怎么做。",
          none: "接下来这一段不轻松，先稳住。",
        },
        ahead: "接下来会遇到的：",
        watch: "要留意的是：",
      },
      leanNote: "这说的是照现在走的近期走向。情况变了，结果也会变。",
      leanRule: (a, b) => `这个判断看的是【${a}】和【${b}】两张牌。`,
      stepLabel: "这周可以做的一件事：",
      stepLabelRev: "在它松动之前，这周可以先做一件小事：",
      takeLabel: "带走一个问题：",
      closing: "哪一句对得上你的情况？决定在你。",
      disclaimer: "这是一个帮你整理想法的工具，不能替代医疗、法律、财务或心理方面的专业帮助。",
      moreTitle: "逐张的牌义，以及牌与牌之间的关系",
      endLine: "网页上的读牌到这里就结束了。",
      moreLead: "想多看一点牌面，可以展开下面几项。",
      aiTitle: "想听结合你具体情况的版本？",
      aiLeadEmpty: "把这三张牌交给你平时用的 AI，再告诉它你的情况，它会结合着讲，你还可以追问。",
      aiLead: "上面的解读只看了牌和你问的是哪类问题，你写的具体情况还没用上。点下面的按钮，把三张牌和你写的内容交给你平时用的 AI，它会结合你的情况来讲，你还可以追问。",
      noAi: "本页的解读由程序按牌面数据生成，没有用 AI。",
      aiChatgpt: "在 ChatGPT 里打开",
      aiClaude: "在 Claude 里打开",
      betaTitle: "内测：直接在这里看 AI 版",
      betaNote: "点下面的按钮，你写的问题和情况会连同三张牌一起发给 AI 模型（目前是 DeepSeek）来写解读。内容会经过本站的中转，中转不保存。不想发送的话，用下面的「复制给我的 AI」。",
      betaBtn: "让 AI 结合我的情况讲",
      betaWait: "AI 正在看牌，马上开始写…",
      betaAgain: "再讲一次",
      betaAfter: "想接着聊或者追问，用下面的「复制给我的 AI」，到你自己的 AI 里继续。",
      betaErr: { 401: "内测口令不对。请用收到的内测链接重新打开页面。", 429: "今天的内测次数用完了。明天再来，或者用下面的「复制给我的 AI」。", 402: "内测额度用完了。可以用下面的「复制给我的 AI」。", other: "这次没连上 AI。稍后再试，或者用下面的「复制给我的 AI」。" },
      betaTail: "这次你只回这一条，我没法在这里回复你。最后那个问题留给我自己想，不用等我回答。",
      betaPrivacy: "你写的内容只留在你自己的浏览器里，不会上传，也不会保存。只有你在最后点「让 AI 结合我的情况讲」时，它才会发给 AI 模型。",
      aiCopy: "复制给我的 AI",
      aiNote: "点「复制」，再粘贴到 DeepSeek、豆包、Kimi、元宝、ChatGPT 或任何 AI 的对话框里发送。牌面内容和回答方式都写在里面了，不用装任何东西。",
      aiPeek: "看看复制的内容",
      storyTitle: "三张牌之间发生了什么",
      youAsked: "你问的是：",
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
      copied: "已复制。打开你常用的 AI，粘贴发送。",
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
  const img = (c) => `${BASE}skills/esoteric-tarot-3d/images/${c.identity.rws_image_file}`;

  let CARDS = [], BY_ID = {}, DIGNITY = null, ICHING = {};
  let deck = [], picked = [], topic = "general", lastSpread = null, lastIching = null;

  function rnd(max) { const a = new Uint32Array(1); let x; const lim = Math.floor(0xffffffff / max) * max; do { window.crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % max; }

  const BLINDFOLDED = { swords_02: 1, swords_08: 1 };
  const FLIP_GAZE = { left: "right", right: "left", up_left: "down_right", down_right: "up_left", down_left: "up_right", up_right: "down_left" };
  const FLIP_FACE = { left: "right", right: "left" };
  function geo(item) {
    const g = item.card.dim2_visual_clairvoyant.spatial_geometry;
    let face = g.body_facing, gaze = g.primary_gaze_direction;
    if (item.reversed) { face = FLIP_FACE[face] || face; gaze = FLIP_GAZE[gaze] || gaze; }
    if (BLINDFOLDED[item.card.identity.id]) gaze = "blind"; /* the figure cannot look at anyone */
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
    if (picked.length === 3) { const mine = picked; setTimeout(() => { if (picked === mine) reveal(mine); }, 450); }
  }
  function resetSlots() {
    for (let i = 0; i < 3; i++) {
      $("flip" + i).classList.remove("flipped", "next");
      $("flip" + i).querySelector(".flip-inner").innerHTML = `<div class="face empty">${i + 1}</div>`;
      $("name" + i).innerHTML = ""; $("gaze" + i).textContent = "";
    }
    $("link0").classList.remove("show"); $("link1").classList.remove("show");
  }
  function placeFaceDown(i) {
    $("flip" + i).querySelector(".flip-inner").innerHTML = `<div class="face bk">✦</div>`;
  }
  /* ---------- the guided session: one card at a time, with a check-in after each ---------- */
  let S = null;
  const HEAVY = ["major_13", "major_15", "major_16", "swords_03", "swords_08", "swords_09", "swords_10", "cups_05", "pentacles_05", "wands_10"];
  /* what the third card, upright, says about the way ahead; the forecast wording must not run against it.
     Checked against upright_core; AHEAD_TOPIC holds the cards whose love / work text points another way. */
  const AHEAD_GO = ["major_00", "major_01", "major_03", "major_07", "major_10", "major_17", "major_19", "major_21", "wands_01", "wands_03", "wands_04", "wands_06", "wands_08", "wands_11", "wands_12", "wands_13", "wands_14", "cups_01", "cups_02", "cups_03", "cups_09", "cups_10", "cups_11", "cups_12", "swords_01", "swords_06", "swords_12", "pentacles_01", "pentacles_03", "pentacles_06", "pentacles_09", "pentacles_10", "pentacles_14"];
  const AHEAD_HOLD = ["major_02", "major_09", "major_12", "major_14", "cups_04", "cups_07", "swords_02", "swords_04", "pentacles_04", "pentacles_07"];
  const AHEAD_HARD = ["major_13", "major_15", "major_16", "major_18", "wands_05", "wands_09", "wands_10", "cups_05", "cups_08", "swords_03", "swords_05", "swords_08", "swords_09", "swords_10", "pentacles_05"];
  const AHEAD_TOPIC = {
    love: { Go: ["major_06", "major_08", "major_14", "major_20", "cups_13", "cups_14", "pentacles_13"], Late: ["pentacles_12"], Hard: ["swords_07"], "": ["swords_01", "swords_06", "pentacles_09"] },
    work: { Hard: ["swords_07"], Go: ["major_04", "major_05", "major_11", "major_14", "major_20", "wands_02", "cups_06", "cups_13", "cups_14", "swords_11", "swords_13", "swords_14", "pentacles_08", "pentacles_11", "pentacles_12", "pentacles_13"] },
  };
  function aheadTone(item) {
    if (item.reversed) return "Late";
    const id = item.card.identity.id, ov = AHEAD_TOPIC[useTopic];
    if (ov) for (const k of Object.keys(ov)) if (ov[k].indexOf(id) >= 0) return k;
    return AHEAD_GO.indexOf(id) >= 0 ? "Go" : AHEAD_HOLD.indexOf(id) >= 0 ? "Late" : AHEAD_HARD.indexOf(id) >= 0 ? "Hard" : "";
  }
  const LIGHT = ["major_17", "major_19", "major_21", "cups_01", "cups_03", "cups_09", "cups_10", "wands_04", "wands_06", "pentacles_10"];
  function reveal(spread) {
    lastSpread = spread;
    lastIching = $("withIching").checked ? castIching() : null;
    resolveTopic();
    S = { spread, fb: [null, null, null], extra: null, done: false, A: analyse(spread), names: spread.map((x) => cname(x.card)),
      rels: [relation(spread[0], spread[1]), relation(spread[1], spread[2])], lights: [hasLight(spread[1]), hasLight(spread[2])] };
    spread.forEach((item, i) => {
      $("flip" + i).classList.remove("flipped");
      $("flip" + i).querySelector(".flip-inner").innerHTML =
        `<div class="face bk">✦</div><div class="face ft${item.reversed ? " rev" : ""}"><img src="${img(item.card)}" alt="${esc(item.card.identity.name_en)}"></div>`;
      $("name" + i).innerHTML = ""; $("gaze" + i).textContent = "";
    });
    $("link0").classList.remove("show"); $("link1").classList.remove("show");
    $("details").innerHTML = "";
    $("story").innerHTML = `<div id="log" class="log"></div>`;
    $("storyWrap").classList.remove("hidden");
    setStep("read");
    say(`<p>${esc(T.sess.positions)}</p>`, [{ label: T.sess.turnFirst, fn: () => turnCard(0), turn: 0 }]);
  }
  /* add one message from the reader; buttons are the visitor's possible answers */
  function say(html, buttons, cls) {
    const m = document.createElement("div");
    m.className = "msg" + (cls ? " " + cls : "");
    m.innerHTML = html + (buttons && buttons.length ? `<div class="choices">${buttons.map((b, k) => `<button class="${b.ghost ? "ghost" : "primary"}" data-k="${k}"${b.turn != null ? ` data-turn="${b.turn}"` : ""}>${esc(b.label)}</button>`).join("")}</div>` : "");
    $("log").appendChild(m);
    if (buttons && buttons.length) m.querySelector(".choices").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const pick = buttons[+b.dataset.k];
      m.querySelectorAll(".choices button").forEach((x) => { x.disabled = true; });
      b.classList.add("chosen");
      pick.fn();
    });
    (buttons || []).forEach((b) => { if (b.turn != null) armCard(b.turn); });
    m.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return m;
  }
  /* the next card to turn glows and can be tapped; tapping it presses the matching button */
  function armCard(i) {
    for (let k = 0; k < 3; k++) $("flip" + k).classList.toggle("next", k === i);
    $("gaze" + i).textContent = T.sess.tapHint;
  }
  function onCardTap(i) {
    const f = $("flip" + i);
    if (!S || f.classList.contains("flipped")) return;
    const b = document.querySelector(`#log .choices button[data-turn="${i}"]:not(:disabled)`);
    if (b) { b.click(); return; }
    toast(document.querySelector(".flip.next") ? T.sess.tapWait : T.sess.tapAnswer);
  }
  function turnCard(i) {
    const item = S.spread[i], g = geo(item);
    for (let k = 0; k < 3; k++) $("flip" + k).classList.remove("next");
    $("flip" + i).classList.add("flipped");
    $("name" + i).innerHTML = esc(cname(item.card)) + (item.reversed ? ` <span class="rv">(${T.reversed})</span>` : "");
    $("gaze" + i).textContent = "";
    if (i > 0) {
      const r = S.rels[i - 1];
      $("link" + (i - 1)).innerHTML = `<b>${T.link[r][0]}</b>${T.link[r][1]}`;
      $("link" + (i - 1)).classList.add("show");
    }
    $("flip" + i).scrollIntoView({ behavior: "smooth", block: "nearest" });
    setTimeout(() => cardMsg(i), 800);
  }
  function cardMsg(i) {
    const x = S.spread[i], id = x.card.identity.id, sp = EN ? " " : "";
    const react = !x.reversed && LIGHT.indexOf(id) >= 0 ? T.sess.light : HEAVY.indexOf(id) >= 0 ? T.sess.heavy : x.card.identity.arcana === "major" ? T.sess.major : "";
    const beat = tx(d2of(x), "story_beat") || tx(d2of(x).spatial_geometry, "horizon_or_exit_cue");
    let link = "";
    if (i > 0) {
      const again = i === 2 && S.rels[1] === S.rels[0] && S.rels[1] === "behind";
      link = T.storyLink[again ? "behindAgain" : S.rels[i - 1]](tagOf(S.spread[i - 1]), tagOf(x), S.lights[i - 1], geo(x).gaze === "front");
    }
    let h = `<span class="who">${esc(T.roles[i])} · ${esc(S.names[i])}${x.reversed ? ` <span class="rv">(${T.reversed})</span>` : ""}</span>`;
    if (react) h += `<p class="react">${esc(react)}</p>`;
    h += `<p><strong>${T.sess.picLead}</strong>${sp}${esc(beat)}${x.reversed ? sp + esc(T.revNote) : ""}</p>`;
    if (link) h += `<p class="lk">${esc(link)}</p>`;
    h += `<p><strong>${T.sess.youLead[i]}</strong>${sp}${esc(answerText(x, true, i))}</p>`;
    h += `<p class="ask">${esc(T.sess.checks[i])}</p>`;
    say(h, [
      { label: T.sess.yes, ghost: true, fn: () => feedback(i, "yes") },
      { label: T.sess.partly, ghost: true, fn: () => feedback(i, "partly") },
      { label: T.sess.no, ghost: true, fn: () => feedback(i, "no") },
    ], "card");
  }
  function altReading(x) {
    const d3 = x.card.dim3_interpretation;
    if (x.reversed) return tx(d3.reversed_5d_matrix, "internalized") || tx(d3.reversed_5d_matrix, "delayed") || "";
    const other = ["inner_psyche", "career_decision", "love_relationship"].filter((k) => k !== SLICE_KEY[useTopic]);
    return tx(d3, "upright_shadow_warning") || tx(d3.domain_slices, other[0]) || "";
  }
  function feedback(i, v) {
    S.fb[i] = v;
    const next = () => (i < 2 ? turnCard(i + 1) : synth());
    if (v !== "no") { say(`<p>${esc(v === "yes" ? T.sess.rYes : T.sess.rPartly)}</p>`, null, "reply"); setTimeout(next, 700); return; }
    const alt = altReading(S.spread[i]);
    say(`<p>${esc(T.sess.rNo)}</p>${alt ? `<p><strong>${S.spread[i].reversed ? T.sess.altRev : T.sess.altUp}</strong>${EN ? " " : ""}${rich(alt)}</p>` : ""}<p class="muted">${esc(T.sess.altEnd)}</p>`,
      [i < 2 ? { label: T.sess.turnNext, fn: next, turn: i + 1 } : { label: T.sess.toSynth, fn: next }], "reply");
  }
  function synthHtml() {
    const sp = EN ? " " : "", spread = S.spread;
    const q = $("question").value.trim(), bg = $("background").value.trim(), kind = qKind(q), all = (q + " " + bg).toLowerCase();
    let h = `<h2>${T.sess.synthTitle}</h2><p>${esc(overview(spread))}</p>`;
    const gists = spread.map((x) => tx(d2of(x), "story_gist")).filter(Boolean);
    if (gists.length === 3) h += `<p class="headline"><strong>${T.oneLine}</strong> ${esc(EN ? cap(gists.join("; ")) + "." : gists.join("；") + "。")}</p>`;
    const noes = S.names.filter((_, k) => S.fb[k] === "no");
    if (S.fb.every((v) => v === "yes")) h += `<p class="kind">${esc(T.sess.fbAll)}</p>`;
    else if (noes.length) h += `<p class="kind">${esc(T.sess.fbNo(noes.join(EN ? " and " : "、")))}</p>`;
    if (CRISIS.test(all)) h += `<p class="warn">${T.crisis}</p>`;
    else if (SENS.test(all)) h += `<p class="warn">${T.sensitive}</p>`;
    let k = q ? T.askedLine(q) + " " + T.qKind[kind] : T.noQ;
    if (q && OTHER.test(q.toLowerCase()) && (kind === "will" || kind === "why" || kind === "when")) k += sp + T.thirdParty;
    if (q && useTopic === "general") k += sp + T.generalNote;
    if (useTopic !== "general") k += sp + T.readAs(T.topics[useTopic], topicGuessed);
    h += `<p class="kind">${esc(k)}</p>`;
    const late = spread[2].reversed;
    const lean = T.lean[(kind === "decide" ? "decide" : "other") + aheadTone(spread[2])][stance(spread[1])];
    const ahead = firstSentence(answerText(spread[2], true, 2));
    h += `<div class="answer"><p class="lean" style="border-top:0;padding-top:0;margin-top:0"><strong>${T.leanLabel}</strong> ${esc(lean)}</p>`;
    if (ahead) h += `<p class="lean" style="border-top:0;padding-top:0"><strong>${late ? T.lean.watch : T.lean.ahead}</strong> ${esc(ahead)}</p>`;
    h += `<p class="rule">${T.leanNote}${sp}${esc(T.leanRule(S.names[1], S.names[2]))}</p></div>`;
    return h;
  }
  function synth() {
    const m = say(`<div id="synthBody">${synthHtml()}</div><p class="ask">${esc(T.sess.clarifyAsk)}</p>`,
      T.roles.map((r, k) => ({ label: r, ghost: true, fn: () => clarify(k) })).concat([{ label: T.sess.none, ghost: true, fn: closeSession }]), "synth");
    m.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function clarify(k) {
    const used = S.spread.map((x) => x.card.identity.id);
    const pool = CARDS.filter((c) => used.indexOf(c.identity.id) < 0);
    const x = { card: pool[rnd(pool.length)], reversed: false };
    S.extra = { pos: k, item: x };
    const sp = EN ? " " : "", beat = tx(d2of(x), "story_beat") || "";
    say(`<div class="extra"><img src="${img(x.card)}" alt="${esc(x.card.identity.name_en)}"><div><p><strong>${esc(T.sess.extraLead(T.roles[k], cname(x.card)))}</strong></p><p><strong>${T.sess.picLead}</strong>${sp}${esc(beat)}</p><p><strong>${T.sess.extraAdds}</strong>${sp}${esc(answerText(x, true, k))}</p></div></div>`, null, "card");
    setTimeout(closeSession, 500);
  }
  function closeSession() {
    const spread = S.spread;
    let h = `<h2>${T.sess.closeTitle}</h2><div class="answer">`;
    const step = tx(spread[2].card.dim3_interpretation, "next_step");
    if (step) h += `<p class="step" style="margin-top:0"><strong>${spread[2].reversed ? T.stepLabelRev : T.stepLabel}</strong> ${esc(step)} <span class="src">${esc(T.stepFrom(S.names[2]))}</span></p>`;
    const ask = tx(spread[1].card.dim3_interpretation, "reflection_question");
    if (ask) h += `<p class="take"><strong>${T.takeLabel}</strong> ${esc(ask)} <span class="src">${esc(T.takeFrom(S.names[1]))}</span></p>`;
    h += `</div>`;
    h += `<p class="endline">${T.endLine}</p>`;
    say(h, null, "closing");
    S.done = true;
    renderDetails();
    $("btnCopy").onclick = () => copyBrief(spread, S.A, S.rels, S.lights);
    refreshLinks();
  }
  function refreshLinks() {
    if (!S || !S.done) return;
    const brief = encodeURIComponent(compactBrief(S.spread, S.A, S.rels, S.lights));
    $("aiChatgpt").href = "https://chatgpt.com/?q=" + brief;
    $("aiClaude").href = "https://claude.ai/new?q=" + brief;
    $("aiText").value = aiPrompt(S.spread, S.A, S.rels, S.lights);
  }
  /* the question, situation or topic changed mid-session: refresh the parts that depend on them */
  function refreshSession() {
    if (!S) return;
    resolveTopic();
    if ($("synthBody")) $("synthBody").innerHTML = synthHtml();
    refreshLinks();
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
    ["howmuch", /多少|几成|几斤|几公斤|多大程度|\bhow (much|many)\b/],
    ["why", /为什么|为啥|为何|怎么会|什么原因|\bwhy\b|how come/],
    /* plain should-I wording wins even when the sentence ends in 怎么样 */
    ["decide", /要不要|该不该|应不应该|值不值得|适不适合|可不可以|^should (i|we)\b|[,.;?!] ?(and |or |so |but )?should (i|we)\b/],
    ["how", /该怎么|该如何|该怎样|应该怎么|我(要|能|可以)?怎么(办|做)|\b(what|how) should (i|we)\b/],
    /* "how will it go / how are things" asks for an outlook */
    ["open", /会怎么|会怎样|会如何|(^|[^该要能以])(怎么样|怎样|如何)[了呢啊呀吧]?\s*[？?。!！…]*$|\bhow (is|are|will|does|do) (my|this|the|our|things|it)\b.*\b(go|going|look|looking|turn out|develop|unfold|play out)\b/],
    ["how", /怎么办|怎么做|怎样|如何|怎么|\bhow (do|can|should|could|to)\b|what (should|can|do) i do/],
    /* 要…了吗 and 他/公司 要…吗 ask what will happen, not what to do */
    ["will", /(^|[^不])要[^不，,]{0,8}了吗|^(他|她|它|他们|她们|对方|公司|老板|领导|前任|房价)[^，,]{0,6}要[^，,]{0,8}吗/],
    /* 要…吗 counts as should-I only when 要 is the verb itself: 能要回来吗 / 想要…吗 / 重要吗 are not decisions */
    ["decide", /应该|是否(应该|该|要|值得|可以|适合)|值得|适合|(去|做|换|辞|留|走|接|试|买|搬|考|分手|复合|表白|结婚|在一起|创业|跳槽|这样|现在)[^，,。？?]{0,10}(好不好|行不行)|(^|[^能会想重主只将快])要(?!是|求|紧).{0,8}吗|(^|[^活应])该(?!不会|得)[^，,。？?]{1,8}吗|\bshould (i|we)\b|shall i|is it worth|do i (need|have) to|is it (time|right|wise)|\bis (this|that|it|now) (the |a )?(right|best|good) (time|moment|idea|move|choice|decision|step)\b|\bis (this|that|it) (the |a )?(right|best) \w+( \w+)? for (me|us)\b/],
    ["will", /会不会|能不能|能否|是否|有没有可能|有没有机会|会.{0,10}吗|能.{0,10}吗|吗\s*[？?]?\s*$|^(will|is|are|does|do|can|could|am|would)\b|\bwill (i|he|she|it|we|they|this|my)\b/],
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
    love: /感情|恋爱|喜欢|爱|他|她|男友|女友|男朋友|女朋友|老公|老婆|丈夫|妻子|前任|复合|分手|暧昧|曖昧|结婚|离婚|对象|相亲|表白|在一起|脱单|单身|桃花|暗恋|\b(relationship|love|boyfriend|girlfriend|husband|wife|ex|partner|dating|date|marriage|marry|divorce|breakup|break up|crush)\b/g,
    self: /自己|焦虑|迷茫|状态|情绪|成长|内耗|自信|拖延|提不起劲|没劲|没动力|没精神|\b(myself|anxiety|anxious|lost|stuck|growth|confidence|burnout|burned out|procrastinat\w*|motivation|unmotivated)\b/g,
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
  function answerText(item, full, pos) {
    const d3 = item.card.dim3_interpretation;
    let s;
    if (item.reversed) s = tx(d3.reversed_5d_matrix, "blocked");
    else s = (pos !== 0 && useTopic !== "general" && tx(d3.domain_slices, SLICE_KEY[useTopic])) || tx(d3, "upright_core");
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
  const d2of = (x) => x.card.dim2_visual_clairvoyant;
  const tagOf = (x) => tx(d2of(x), "story_tag") || cname(x.card);
  const suitOf = (c) => (c.identity.arcana === "major" ? "major" : c.identity.id.split("_")[0]);
  const SENS = /怀孕|癌|绝症|诊断|手术|病情|会不会死|去世|寿命|官司|判决|彩票|中奖|pregnan|cancer|diagnos|surgery|\bdie\b|\bdeath\b|lawsuit|court case|lottery/;
  const CRISIS = /自杀|不想活|想死|轻生|伤害自己|自残|kill myself|suicid|end my life|self.?harm|hurt myself/;
  const OTHER = /他|她|对方|前任|\b(he|she|him|her|they|them|my ex|partner)\b/;

  /* ---------- pieces shared by the session messages ---------- */
  function overview(spread) {
    const sides = spread.map((x) => { const st = stance(x); return st === "toward" || st === "back" ? st : ""; });
    if (sides[0] && sides[0] === sides[1] && sides[1] === sides[2]) return T.overview.sameWay;
    const majors = spread.filter((x) => x.card.identity.arcana === "major");
    if (majors.length >= 2) return T.overview.majors(majors.length);
    const cnt = {};
    spread.forEach((x) => { const su = suitOf(x.card); if (su !== "major") cnt[su] = (cnt[su] || 0) + 1; });
    const top = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0];
    if (top && cnt[top] >= 2 && T.suitTheme[top]) return T.overview.suit(cnt[top], T.suitTheme[top]);
    if (majors.length === 1) return T.overview.oneMajor(cname(majors[0].card));
    return T.overview.minors;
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
  /* the older card-by-card view, kept behind a fold */
  function moreHtml(spread, A, names, rels, lights) {
    let h = "";
    spread.forEach((item, i) => {
      h += `<div class="beat"><h3>${T.roles[i]}</h3>
        <p class="cardline">${esc(names[i])}${item.reversed ? ` <span class="rv" style="color:var(--coral);font-size:14px;font-weight:500">(${T.reversed})</span>` : ""}</p>
        ${beatBody(item)}</div>`;
      if (i < 2) {
        const r = rels[i], rel = DIGNITY.matrix[A.els[i]][A.els[i + 1]];
        h += `<div class="between"><span class="tag">${T.between}</span>${esc(T.connect[r](names[i], names[i + 1], T.roleInline[i], T.roleInline[i + 1], lights[i], geo(spread[i + 1]).gaze === "front"))}
          <span class="el">${T.elements}: ${T.el[A.els[i]]} + ${T.el[A.els[i + 1]]} — ${esc(tx(rel, "effect"))}</span></div>`;
      }
    });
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
    const hook = (tx(centre.dim2_visual_clairvoyant, "clairvoyant_hooks") || [])[0];
    if (hook) li += `<li><strong>${T.lookClosely}</strong> ${rich(hook)}</li>`;
    return h + `<div class="whole"><h3>${T.whole}</h3><ul>${li}</ul></div>`;
  }
  function renderDetails() {
    const spread = S.spread, A = S.A, names = S.names, rels = S.rels, lights = S.lights;
    const wrote = !!($("question").value.trim() || $("background").value.trim());
    let d = `<div class="cta"><h3>${T.aiTitle}</h3><p>${wrote ? T.aiLead : T.aiLeadEmpty}</p>${BETA ? `<div class="beta"><h4>${T.betaTitle}</h4><p class="note">${T.betaNote}</p><button class="primary" id="btnBeta">${T.betaBtn}</button><div id="betaOut" class="beta-out hidden"></div><p id="betaAfter" class="note hidden">${T.betaAfter}</p></div>` : ""}<div class="row" style="margin-top:0"><button class="primary" id="btnCopy">${T.aiCopy}</button><a class="btn ghost" id="aiChatgpt" target="_blank" rel="noopener">${T.aiChatgpt}</a><a class="btn ghost" id="aiClaude" target="_blank" rel="noopener">${T.aiClaude}</a></div><p class="note">${T.aiNote}</p><details class="peek"><summary>${T.aiPeek}</summary><textarea id="aiText" readonly rows="12"></textarea></details></div>`;
    d += `<p class="endline morelead">${T.moreLead}</p><details><summary>${T.moreTitle}</summary><div class="inner">${moreHtml(spread, A, names, rels, lights)}</div></details>`;
    spread.concat(S.extra ? [S.extra.item] : []).forEach((item) => { d += `<details><summary>${esc(T.detailsTitle(cname(item.card)))}</summary><div class="inner">${cardDetail(item.card)}</div></details>`; });
    let tech = `<h5>${T.dignity}</h5><ul>` + spread.map((x, i) => `<li><strong>${esc(names[i])}</strong> (${T.el[A.els[i]]}) — ${esc(A.dign[i].status)}, ${T.net} ${A.dign[i].net >= 0 ? "+" : ""}${A.dign[i].net}<br><span class="muted">${A.dign[i].notes.map(esc).join(" · ")}</span></li>`).join("") + "</ul>";
    if (lastIching) {
      const p = lastIching.primary, c2 = lastIching.changed;
      tech += `<h5>${T.iching}</h5><p>#${p.number} ${esc(tx(p, "name"))} — ${lastIching.moving.length ? `${T.moving}: ${lastIching.moving.join(", ")} → ${T.changesTo} #${c2.number} ${esc(tx(c2, "name"))}` : T.noMoving}</p>`;
    }
    d += `<details><summary>${T.techTitle}</summary><div class="inner">${tech}</div></details>`;
    d += `<p class="disclaimer">${T.noAi}${EN ? " " : ""}${T.disclaimer}</p>`;
    $("details").innerHTML = d;
    if ($("btnBeta")) $("btnBeta").onclick = betaAsk;
  }
  /* closed beta: send the same text "Copy for my AI" copies to the relay and stream the answer in */
  async function betaAsk() {
    const out = $("betaOut"), btn = $("btnBeta"), after = $("betaAfter");
    btn.disabled = true; after.classList.add("hidden");
    out.classList.remove("hidden"); out.textContent = T.betaWait;
    let text = "";
    try {
      const r = await fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: BETA_CODE, prompt: aiPrompt(S.spread, S.A, S.rels, S.lights) + "\n" + T.betaTail }) });
      if (!r.ok || !r.body) { out.textContent = T.betaErr[r.status] || T.betaErr.other; btn.disabled = false; return; }
      const reader = r.body.getReader(), dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (line.indexOf("data:") !== 0) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") continue;
          try { const j = JSON.parse(data), c = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content; if (c) { text += c; out.textContent = text; } } catch (e) { /* keep-alive or partial line */ }
        }
      }
    } catch (e) { /* network error: handled below */ }
    if (text) after.classList.remove("hidden"); else out.textContent = T.betaErr.other;
    btn.disabled = false; btn.textContent = T.betaAgain;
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
      const pic = en(c.dim2_visual_clairvoyant, "story_beat");
      L.push(`${i + 1}. ${cap(TEN.roleInline[i])}: ${nm(x)}${EN ? "" : " (" + c.identity.name_zh + ")"}, ${x.reversed ? "reversed" : "upright"}, ${A.els[i]}.${pic ? " Picture: " + pic : ""} Figure faces ${g.face}, gaze ${g.gaze.replace("_", " ")}. Meaning: ${mean}${sl}`);
    });
    L.push("");
    [0, 1].forEach((i) => L.push(`Between cards ${i + 1} and ${i + 2}: ${TEN.connect[rels[i]](nm(spread[i]), nm(spread[i + 1]), TEN.roleInline[i], TEN.roleInline[i + 1], lights[i], geo(spread[i + 1]).gaze === "front")}`));
    if (S && S.spread === spread) {
      const FB = { yes: "fits", partly: "fits a little", no: "does not fit" };
      const fbs = spread.map((x, i) => (S.fb[i] ? `${nm(x)}: ${FB[S.fb[i]]}` : "")).filter(Boolean);
      if (fbs.length) L.push("", `The person already heard a short scripted reading and said how well each card fits: ${fbs.join("; ")}. Build on what fits; for a card that does not fit, try another side of it.`);
      if (S.extra) L.push(`One clarifying card was drawn for "${TEN.roles[S.extra.pos]}": ${S.extra.item.card.identity.name_en}. Picture: ${en(S.extra.item.card.dim2_visual_clairvoyant, "story_beat")} Meaning: ${en(S.extra.item.card.dim3_interpretation, "upright_core")}`);
    }
    const all = q + " " + bg;
    if (CRISIS.test(all)) L.push("", "The message shows signs of self-harm or acute distress: set the reading aside and ask them to reach someone they trust or a local crisis line now.");
    else if (SENS.test(all)) L.push("", "This is a health, legal or life-and-death question the cards cannot answer: say so in the first line and point to the doctor or lawyer; read the cards only for this person's own state and what they can do, and do not predict the outcome.");
    if (A.missing.length) L.push("", `The side none of these cards touch: ${A.missing.map((e) => MISS.en[e].replace(/\bI myself want\b/, "they themselves want").replace(/\bI feel\b/, "they feel")).join("; ")}. Pick the one that fits best and name it in one sentence.`);
    L.push("", "How to answer: write the way a friend who reads cards would text back. First line: the lean as things stand, which card it rests on, and what it would take to change; cards cannot tell what another person thinks, so speak of how it looks from this person's side. Then run the three cards together, one picture detail each, tied straight to this person's matter; anything they did not say goes in as an 'if'. Say the hard part plainly, no comforting, no scaring. If the question touches something cards cannot see (illness, court outcomes, exact dates), say so. Hedge once only. End with one concrete thing to do this week and one question for them. " + (EN ? "200 to 350 words" : "300 到 500 个汉字") + ", no headings, no lists, no bold, no talk of elements, and do not echo these instructions as labels. Use only the picture facts above.");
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
  /* the side of the matter that goes unsaid when a whole element is absent, in the asker's own voice */
  const MISS = {
    zh: { Fire: "我自己想要什么、想不想做", Water: "我心里的感受，和这件事里的人情", Air: "把事情想明白、把话说出口", Earth: "钱、身体和每天怎么过这些实际安排" },
    en: { Fire: "what I myself want", Water: "how I feel about it and the people in it", Air: "thinking it through and saying it out loud", Earth: "money, health and the day-to-day practicalities" },
  };
  const GAZE_WORDS = {
    zh: { front: "看向画面外", blind: "蒙着眼", left: "看向左边", right: "看向右边", down_left: "看向左下", down_right: "看向右下", up_left: "看向左上", up_right: "看向右上", mixed: "几道视线方向不同", none: "" },
    en: { front: "looking straight out of the picture", blind: "blindfolded", left: "looking left", right: "looking right", down_left: "looking down to the left", down_right: "looking down to the right", up_left: "looking up to the left", up_right: "looking up to the right", mixed: "gazes in different directions", none: "" },
  };
  /* the text a visitor pastes into their own assistant: card facts in the page language plus how to answer */
  function aiPrompt(spread, A, rels, lights) {
    const zh = !EN, sep = zh ? "；" : "; ", L = [];
    const q = $("question").value.trim(), bg = $("background").value.trim();
    L.push(zh ? "你是一位说话直接、口语化的塔罗师。像朋友在微信上回我消息那样写。" : "You are a tarot reader who talks plainly and directly. Write the way a friend would text me back.");
    L.push("", (zh ? "我的问题：" : "My question: ") + (q || (zh ? "（没写，当成开放的问题来看）" : "(none given; read it as an open question)")));
    if (bg) L.push((zh ? "我的情况：" : "My situation: ") + bg);
    L.push("", zh ? "我抽到的三张牌（伟特牌，从左到右）：" : "The three cards I drew (Rider-Waite-Smith, left to right):");
    const cardLine = (x, label) => {
      const c = x.card, g = geo(x), d2 = c.dim2_visual_clairvoyant, d3 = c.dim3_interpretation;
      const objs = (d2.iconography || []).map((o) => tx(o, "object")).filter(Boolean).slice(0, 3).join(sep);
      const facing = [T.facing[g.face], GAZE_WORDS[LANG][g.gaze]].filter(Boolean).join(zh ? "，" : ", ");
      const rv = d3.reversed_5d_matrix || {};
      const mean = x.reversed ? [tx(rv, "blocked"), tx(rv, "internalized")].filter(Boolean).join(zh ? " 也可能是：" : " Or: ") : tx(d3, "upright_core");
      let t = `${label}${zh ? "｜" : ": "}${cname(c)}${zh ? "，" : ", "}${x.reversed ? T.reversed : T.upright}${zh ? "。" : "."}`;
      t += zh ? `\n   画面：${tx(d2, "story_beat")}` : `\n   Picture: ${tx(d2, "story_beat")}`;
      if (objs) t += zh ? `\n   画面里还有：${objs}` : `\n   Also in the picture: ${objs}`;
      if (facing) t += zh ? `\n   人物：${facing}${x.reversed ? "（这张牌是倒着的，朝向已经按倒过来算）" : ""}` : `\n   Figure: ${facing}${x.reversed ? " (the card is upside-down; directions already account for that)" : ""}`;
      t += zh ? `\n   ${x.reversed ? "逆位的意思" : "意思"}：${mean}` : `\n   ${x.reversed ? "Reversed, it means" : "Meaning"}: ${mean}`;
      return t;
    };
    spread.forEach((x, i) => L.push(cardLine(x, `${i + 1}. ${T.roles[i]}`)));
    const links = [0, 1].filter((i) => rels[i] !== "none").map((i) => T.connect[rels[i]](cname(spread[i].card), cname(spread[i + 1].card), T.roleInline[i], T.roleInline[i + 1], lights[i], geo(spread[i + 1]).gaze === "front"));
    if (links.length) L.push("", (zh ? "牌和牌之间：" : "Between the cards: ") + links.map((t) => t.replace(/[【】]/g, "")).join(zh ? "" : " "));
    if (A.missing.length) L.push("", (zh ? "这三张牌都没碰到的一面：" : "The side none of these cards touch: ") + A.missing.map((e) => MISS[LANG][e]).join(sep) + (zh ? "。" : "."));
    if (S && S.spread === spread) {
      const fbs = spread.map((x, i) => (S.fb[i] ? `${cname(x.card)}${zh ? "：" : ": "}${T.sess[S.fb[i]]}` : "")).filter(Boolean);
      if (fbs.length) L.push("", (zh ? "我已经看过一版简短的解读，每张牌像不像我的情况：" : "I already read a short scripted version; how well each card fits me: ") + fbs.join(sep) + (zh ? "。像的接着讲；不像的那张，换它的另一面来看。" : ". Build on what fits; for a card that does not fit, try another side of it."));
      if (S.extra) L.push("", cardLine(S.extra.item, (zh ? "补抽的一张，看的是「" : "One extra card, drawn for \"") + T.roles[S.extra.pos] + (zh ? "」" : "\"")));
    }
    const all = q + " " + bg, crisis = CRISIS.test(all), sens = !crisis && SENS.test(all), other = !sens && OTHER.test(q.toLowerCase());
    if (crisis) L.push("", zh ? "注意：如果我的话里有伤害自己的念头，先放下占卜，请我马上联系信任的人或当地的心理援助热线。" : "Note: if my message shows thoughts of self-harm, set the reading aside and ask me to reach someone I trust or a local crisis line now.");
    if (sens) L.push("", zh ? "注意：这是牌答不了结果的问题（健康、法律、生死）。开头就说牌看不到结果，让我去问医生或律师；三张牌只用来看我自己的状态和我能做的事，不预测结果，吓人的牌要说明讲的是我的心情，第三张读成我接下来能怎么照顾自己、怎么陪家人。" : "Note: this is a question cards cannot answer (health, legal, life and death). Say in the first line that cards cannot see the outcome and point me to the doctor or lawyer; use the three cards only for my own state and what I can do, do not predict the outcome, say that a frightening card is about how I feel, and read the third card as how I can look after myself and be there for my family.");
    const R = zh ? [
      sens ? "第一句先说牌看不到这件事的结果，再说牌能看的是什么。" : "第一句就给倾向：照现在这样走，偏向哪边，凭的是哪张牌，要变需要什么。" + (other ? "别人心里怎么想牌说不准，只讲从我这边看到的走向。" : ""),
      "接着把三张牌连起来讲。每张只挑一处画面细节，马上接到我的事上。我没说过的事，用「如果」来讲。",
      "难听的话直接说。别安慰我，别把每张牌都圆成好话，也别吓我。",
      A.missing.length ? "「这三张牌都没碰到的一面」里，挑最贴我这件事的一条，用一句话点出来。" : "",
      "我的问题碰到牌看不到的事（病情、官司、具体日期）时，直说看不到；没碰到就不用提。留余地的话全文只说一次。",
      "最后给一件这周就能做的具体小事，再问我一个问题。我回答了，你再往下讲。",
      "全文 300 到 500 字，口语，长短句混着写。不要小标题、列表、加粗，不讲元素和牌义理论。画面只用上面给的，不要自己补细节。这几条是写给你看的，别把里面的字眼（比如「难听的话」「没碰到的一面」）当标签写进回答。",
    ] : [
      sens ? "First line: say cards cannot see the outcome of this, then say what they can show." : "First line: the lean as things stand, which card it rests on, and what it would take to change." + (other ? " Cards cannot tell what another person thinks; speak only of how it looks from my side." : ""),
      "Then run the three cards together. One picture detail per card, tied straight to my matter. Anything I did not tell you goes in as an 'if'.",
      "Say the hard part plainly. No comforting, no turning every card into good news, no scaring.",
      A.missing.length ? "From the side none of these cards touch, pick the one item that fits my matter best and name it in one sentence." : "",
      "If my question touches something cards cannot see (illness, court outcomes, exact dates), say so; if it does not, leave that out. Hedge once in the whole reply.",
      "End with one concrete thing I can do this week, then ask me one question. When I answer, go on from there.",
      "200 to 350 words, spoken style, mixed sentence lengths. No headings, lists or bold, no talk of elements or card theory. Use only the picture facts above; add none of your own. These rules are for you: do not echo their wording as labels (such as \"the hard part\" or \"the side not touched\").",
    ];
    L.push("", zh ? "怎么回我：" : "How to answer:");
    R.filter(Boolean).forEach((r, i) => L.push(`${i + 1}. ${r}`));
    return L.join("\n");
  }
  function copyBrief(spread, A, rels, lights) {
    const text = aiPrompt(spread, A, rels, lights);
    const done = () => toast(T.copied);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2200); }

  /* ---------- atlas ---------- */
  /* upright keywords shown under each card in the atlas: [zh, en] */
  const KEYWORDS = {"major_00":["新的开始 · 冒险 · 天真","new beginnings · leap of faith · innocence"],"major_01":["行动力 · 资源在手 · 专注","willpower · skill · making it happen"],"major_02":["直觉 · 沉默 · 没说出口的事","intuition · silence · what is hidden"],"major_03":["丰盛 · 滋养 · 享受","abundance · nurture · pleasure"],"major_04":["秩序 · 掌控 · 责任","structure · authority · responsibility"],"major_05":["传统 · 规矩 · 求教","tradition · rules · guidance"],"major_06":["选择 · 亲密 · 心意相通","choice · intimacy · shared values"],"major_07":["意志 · 前进 · 掌握方向","drive · victory · self-control"],"major_08":["温柔的力量 · 耐心 · 勇气","gentle strength · patience · courage"],"major_09":["独处 · 内省 · 寻找答案","solitude · reflection · seeking"],"major_10":["转变 · 时机 · 起落","change · timing · ups and downs"],"major_11":["公平 · 因果 · 做决定","fairness · consequences · decision"],"major_12":["暂停 · 换个角度 · 放手","pause · new perspective · surrender"],"major_13":["结束 · 告别 · 转变","endings · letting go · transformation"],"major_14":["平衡 · 调和 · 慢慢来","balance · moderation · patience"],"major_15":["束缚 · 欲望 · 上瘾","bondage · temptation · attachment"],"major_16":["突变 · 崩塌 · 真相暴露","sudden upheaval · collapse · revelation"],"major_17":["希望 · 疗愈 · 平静","hope · healing · calm"],"major_18":["不安 · 迷雾 · 潜意识","uncertainty · illusion · the subconscious"],"major_19":["喜悦 · 成功 · 明朗","joy · success · clarity"],"major_20":["觉醒 · 清算 · 重新开始","awakening · reckoning · second chance"],"major_21":["完成 · 圆满 · 新的阶段","completion · wholeness · next chapter"],"wands_01":["新的热情 · 灵感 · 起步","spark · inspiration · fresh start"],"wands_02":["规划 · 远望 · 做选择","planning · looking ahead · decision"],"wands_03":["扩展 · 远见 · 等待成果","expansion · foresight · waiting for results"],"wands_04":["庆祝 · 安定 · 归属","celebration · home · stability"],"wands_05":["竞争 · 摩擦 · 各说各话","competition · friction · clashing views"],"wands_06":["胜利 · 被认可 · 自信","victory · recognition · confidence"],"wands_07":["坚守立场 · 防御 · 不退让","standing your ground · defense · persistence"],"wands_08":["进展迅速 · 消息 · 行动","swift movement · news · momentum"],"wands_09":["带伤坚持 · 戒备 · 最后一关","resilience · guardedness · last stretch"],"wands_10":["负担过重 · 责任 · 硬撑","overload · burden · pushing through"],"wands_11":["好奇 · 探索 · 新消息","curiosity · exploration · eager start"],"wands_12":["冲劲 · 冒险 · 急躁","energy · adventure · impulsiveness"],"wands_13":["自信 · 热情 · 有魅力","confidence · warmth · magnetism"],"wands_14":["领导力 · 远见 · 果断","leadership · vision · boldness"],"cups_01":["新的感情 · 情感涌动 · 敞开","new feeling · overflowing emotion · openness"],"cups_02":["相互吸引 · 结合 · 对等","mutual attraction · partnership · connection"],"cups_03":["友情 · 庆祝 · 相聚","friendship · celebration · community"],"cups_04":["倦怠 · 无动于衷 · 没看见的机会","apathy · boredom · missed offer"],"cups_05":["失落 · 懊悔 · 只看到失去的","loss · regret · dwelling on what's gone"],"cups_06":["回忆 · 旧人旧事 · 单纯","nostalgia · the past · innocence"],"cups_07":["选择太多 · 幻想 · 看不清","too many options · fantasy · confusion"],"cups_08":["离开 · 放下 · 去找更重要的","walking away · letting go · seeking more"],"cups_09":["心满意足 · 愿望成真 · 享受","contentment · wish fulfilled · satisfaction"],"cups_10":["家庭幸福 · 圆满 · 情感安定","family happiness · harmony · fulfilment"],"cups_11":["敏感 · 好奇 · 情感的消息","sensitivity · curiosity · a tender message"],"cups_12":["浪漫 · 邀请 · 追随内心","romance · an offer · following the heart"],"cups_13":["体贴 · 共情 · 直觉","compassion · empathy · intuition"],"cups_14":["情绪稳定 · 包容 · 成熟","emotional balance · tolerance · maturity"],"swords_01":["清晰 · 真相 · 决断","clarity · truth · breakthrough"],"swords_02":["僵持 · 回避 · 难以抉择","stalemate · avoidance · hard choice"],"swords_03":["心碎 · 伤痛 · 难过","heartbreak · grief · painful truth"],"swords_04":["休息 · 恢复 · 暂停","rest · recovery · pause"],"swords_05":["赢了也输 · 冲突 · 不欢而散","hollow victory · conflict · hard feelings"],"swords_06":["离开困境 · 过渡 · 慢慢好转","moving on · transition · calmer waters"],"swords_07":["取巧 · 隐瞒 · 独自行动","cunning · secrecy · going it alone"],"swords_08":["受困 · 自我设限 · 无力感","feeling trapped · self-limitation · helplessness"],"swords_09":["焦虑 · 失眠 · 担忧","anxiety · sleepless nights · worry"],"swords_10":["跌到谷底 · 彻底结束 · 痛到尽头","rock bottom · painful ending · finality"],"swords_11":["警觉 · 好奇 · 观察","alertness · curiosity · watchfulness"],"swords_12":["冲动 · 直言 · 快速行动","haste · bluntness · charging ahead"],"swords_13":["清醒 · 独立 · 有话直说","clear-sighted · independent · honest"],"swords_14":["理性 · 权威 · 公正","intellect · authority · fairness"],"pentacles_01":["新的机会 · 踏实的起点 · 收入","new opportunity · solid start · prosperity"],"pentacles_02":["平衡 · 应变 · 两头兼顾","juggling · adaptability · balance"],"pentacles_03":["合作 · 手艺 · 被认可","teamwork · craft · recognition"],"pentacles_04":["守住 · 不安全感 · 抓得太紧","holding on · security · control"],"pentacles_05":["匮乏 · 困难 · 被冷落","hardship · lack · feeling left out"],"pentacles_06":["给予 · 接受 · 资源分配","giving · receiving · sharing resources"],"pentacles_07":["耐心 · 评估 · 等待收成","patience · assessment · waiting for harvest"],"pentacles_08":["专注 · 练习 · 打磨技能","diligence · practice · craftsmanship"],"pentacles_09":["独立 · 富足 · 享受成果","independence · comfort · enjoying the results"],"pentacles_10":["家业 · 长久的富足 · 传承","legacy · lasting wealth · family"],"pentacles_11":["学习 · 踏实 · 新的计划","study · diligence · a new plan"],"pentacles_12":["稳健 · 勤恳 · 慢但可靠","steady · hardworking · reliable"],"pentacles_13":["务实 · 照顾 · 安稳","practical · nurturing · security"],"pentacles_14":["富足 · 稳重 · 经营有成","wealth · stability · business success"]};
  const kw = (c) => (KEYWORDS[c.identity.id] || ["", ""])[EN ? 1 : 0];
  function renderAtlas() {
    const q = $("aSearch").value.trim().toLowerCase(), st = $("aSuit").value;
    const list = CARDS.filter((c) => {
      const g = c.dim2_visual_clairvoyant.spatial_geometry;
      if (st && (c.identity.suit || "major") !== st) return false;
      if (!q) return true;
      const hay = [c.identity.name_en, c.identity.name_zh, c.identity.id, (KEYWORDS[c.identity.id] || []).join(" "), c.dim1_esoteric.book_t_title_en, c.dim1_esoteric.book_t_title_zh, c.dim1_esoteric.astrology.zodiac || "",
        (c.dim2_visual_clairvoyant.iconography || []).map((o) => o.object_en + " " + o.object_zh).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    $("aCount").textContent = T.atlasCount(list.length);
    $("grid").innerHTML = list.map((c) => {
      const g = c.dim2_visual_clairvoyant.spatial_geometry;
      return `<div class="acard" data-id="${c.identity.id}"><img loading="lazy" src="${img(c)}" alt="${esc(c.identity.name_en)}"><div class="n">${esc(cname(c))}</div><div class="g">${esc(kw(c))}</div></div>`;
    }).join("");
  }
  function openCard(id) {
    const c = BY_ID[id], g = c.dim2_visual_clairvoyant.spatial_geometry, d3 = c.dim3_interpretation;
    $("modalBody").innerHTML = `<div class="modal-top"><img src="${img(c)}" alt="${esc(c.identity.name_en)}"><div>
      <h2 style="margin:0">${esc(cname(c))}</h2><div class="muted">${esc(tx(d3, "core_archetype"))}</div>
      <div class="tagrow">${kw(c).split(" · ").map((k) => `<span class="tag-s">${esc(k)}</span>`).join("")}</div></div></div><div class="inner" style="padding:0">${cardDetail(c)}</div>`;
    $("modalBg").classList.remove("hidden");
  }

  /* ---------- the three step pages: question, draw, reading ---------- */
  let markWay = () => {};
  function setStep(name, push) {
    if (name === "read" && !lastSpread) name = "draw";
    ["ask", "draw", "read"].forEach((p) => $("page-" + p).classList.toggle("hidden", p !== name));
    const q = $("question").value.trim();
    ["qEcho", "qEcho2"].forEach((id) => { $(id).textContent = q ? T.qEcho(q) : ""; $(id).classList.toggle("hidden", !q); });
    if (name === "draw" && (!deck.length || picked.length || lastSpread)) { markWay(""); $("manualBox").classList.add("hidden"); shuffle(); }
    document.querySelectorAll("#stepsBar .stp").forEach((b) => { b.classList.toggle("on", b.dataset.step === name); if (b.dataset.step === "read") b.disabled = !lastSpread; });
    $("btnBackRead").classList.toggle("hidden", !lastSpread);
    window.scrollTo(0, 0);
    if (push !== false && (history.state || {}).step !== name) history.pushState({ step: name }, "");
  }

  /* ---------- boot ---------- */
  function setTab(name) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    $("tab-read").classList.toggle("hidden", name !== "read");
    $("tab-atlas").classList.toggle("hidden", name !== "atlas");
    if (name === "atlas") renderAtlas();
  }
  async function boot() {
    if (BETA && $("privacyNote")) $("privacyNote").textContent = T.betaPrivacy;
    $("status").textContent = T.loading;
    try {
      const [m, d, ic] = await Promise.all([
        fetch(BASE + "skills/esoteric-tarot-3d/data/processed/tarot_3d_master_78.json" + QV).then((r) => r.json()),
        fetch(BASE + "skills/esoteric-tarot-3d/data/processed/elemental_dignities_rules.json" + QV).then((r) => r.json()),
        fetch(BASE + "skills/esoteric-tarot-3d/data/processed/iching_64.json" + QV).then((r) => r.json()),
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
      refreshSession();
    }));
    ["question", "background"].forEach((id) => $(id).addEventListener("change", refreshSession));
    /* the four ways to get three cards look alike until one is picked; the picked one lights up */
    const WAYS = ["btnAuto", "btnExample", "btnManual"];
    markWay = (id) => WAYS.forEach((w) => $(w).classList.toggle("chosen", w === id));
    $("btnShuffle").onclick = () => { markWay(""); $("manualBox").classList.add("hidden"); shuffle(); };
    $("allowRev").addEventListener("change", () => { markWay(""); shuffle(); });
    document.querySelectorAll("#stepsBar .stp").forEach((b) => b.addEventListener("click", () => setStep(b.dataset.step)));
    $("btnToDraw").onclick = () => setStep("draw");
    $("question").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("question").blur(); setStep("draw"); } });
    $("btnBackRead").onclick = () => setStep("read");
    $("btnBackAsk").onclick = () => setStep("ask");
    $("btnEditQ").onclick = () => setStep("ask");
    $("btnRedraw").onclick = () => setStep("draw");
    window.addEventListener("popstate", (e) => setStep((e.state && e.state.step) || "ask", false));
    /* example questions: three random ones to tap, a fourth as the grey placeholder; "show others" never repeats the current set */
    let exShown = [];
    const drawExamples = () => {
      const pool = T.examples.map((_, i) => i).filter((i) => !exShown.includes(i));
      for (let i = pool.length - 1; i > 0; i--) { const j = rnd(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      exShown = pool.slice(0, 3);
      const ph = T.examples[pool[3]];
      $("question").placeholder = T.eg + ph[0];
      $("background").placeholder = T.eg + ph[1];
      $("exChips").innerHTML = exShown.map((i) => `<button type="button" class="chip ex" data-ex="${i}">${esc(T.examples[i][0])}</button>`).join("");
    };
    $("exLabel").textContent = T.exLabel;
    $("exMore").textContent = T.exMore;
    $("exMore").onclick = drawExamples;
    $("exChips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ex]");
      if (!b) return;
      const pair = T.examples[+b.dataset.ex];
      $("question").value = pair[0];
      $("background").placeholder = T.eg + pair[1];
      $("exChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
      refreshSession();
    });
    $("question").addEventListener("input", () => $("exChips").querySelectorAll(".chip.on").forEach((x) => { if (x.textContent !== $("question").value) x.classList.remove("on"); }));
    drawExamples();
    history.replaceState({ step: "ask" }, "");
    $("btnAuto").onclick = () => { markWay("btnAuto"); $("manualBox").classList.add("hidden"); drawForMe(); };
    $("btnExample").onclick = () => { markWay("btnExample"); $("manualBox").classList.add("hidden"); example(); };
    $("btnManual").onclick = () => { const open = $("manualBox").classList.toggle("hidden") === false; markWay(open ? "btnManual" : ""); };
    $("btnManualGo").onclick = manualRead;
    [0, 1, 2].forEach((i) => $("flip" + i).addEventListener("click", () => onCardTap(i)));
    $("deck").addEventListener("click", onPick);
    $("deck").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(e); } });
    ["aSearch", "aSuit"].forEach((id) => $(id).addEventListener("input", renderAtlas));
    $("grid").addEventListener("click", (e) => { const a = e.target.closest(".acard"); if (a) openCard(a.dataset.id); });
    $("modalClose").onclick = () => $("modalBg").classList.add("hidden");
    $("modalBg").addEventListener("click", (e) => { if (e.target === $("modalBg")) $("modalBg").classList.add("hidden"); });
    resetSlots();
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
