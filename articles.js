const articles = [
  {
    id: 1,
    title: '焦虑不是敌人：如何与焦虑和平共处',
    coverImageUrl: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&q=80',
    summary: '焦虑是人类进化赋予我们的保护机制。本文带你重新认识焦虑，学会与它对话而非对抗。',
    fullContent: '焦虑是人类进化赋予我们的保护机制。当我们面对不确定性时，大脑的杏仁核会被激活，触发下丘脑-垂体-肾上腺轴（HPA轴）释放皮质醇和肾上腺素，使身体进入高度警觉状态。这种"战斗或逃跑"反应在远古环境中至关重要——它帮助我们的祖先在猛兽面前存活。然而，现代生活中的焦虑往往并非来自真正的生存威胁，而是被工作压力、社交评价、未来不确定性等因素持续激活，形成了慢性焦虑状态。认知行为疗法的核心观点指出，焦虑的维持机制中，灾难化思维和回避行为扮演了关键角色：当我们反复通过回避来应对焦虑情境时，大脑的恐惧回路会被不断强化。建立与焦虑的"新关系"意味着练习暴露与接纳——不是消除焦虑本身，而是改变我们回应焦虑的方式，让焦虑从凌驾于理性之上的暴君，回归为提醒我们注意风险的温和信号。'
  },
  {
    id: 2,
    title: '依恋类型：理解你与亲密关系的密码',
    coverImageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&q=80',
    summary: '安全型、焦虑型、回避型——你的依恋模式如何影响你的爱情与友谊？深度解读依恋理论。',
    fullContent: '依恋理论由英国精神分析学家约翰·鲍尔比于20世纪50年代首次系统提出，后经玛丽·安斯沃斯的"陌生情境实验"得到实证支持。安斯沃斯通过观察婴儿在与母亲分离和重聚时的行为反应，识别出三种核心依恋模式：安全型、焦虑-矛盾型和回避型。这一分类框架后来被成人依恋研究所借鉴，揭示了早期依恋经历如何内化为"内部工作模型"——一种无意识的对自我价值与他人可靠性的核心信念。安全型依恋的人拥有"我值得被爱，他人是可以依靠的"的内部工作模型，能够建立健康的边界与信任；焦虑型依恋者的内部工作模型则倾向于"我不确定自己是否值得被爱，我必须不断确认对方的存在"，这样的信念驱动着他们在亲密关系中的反复寻求和测试；回避型依恋者内化了"表达需求是危险的，独立才是安全的"这一信念，在靠近与疏远之间反复徘徊。值得注意的是，依恋类型并非终身不变的宿命——通过长期的健康关系和系统的自我觉察练习，一个人可以从不安全依恋走向安全依恋，这个过程在依恋理论中被称为"获得性安全依恋"。'
  },
  {
    id: 3,
    title: '正念冥想：在喧嚣中找回内心的宁静',
    coverImageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80',
    summary: '正念不是逃避现实，而是更清醒地活在当下。从呼吸练习到身体扫描，开启你的正念之旅。',
    fullContent: '正念（Mindfulness）源自东方禅修传统，经乔恩·卡巴金等研究者于1979年在麻省大学医学中心创立正念减压疗法（MBSR），开启了正念在现代医学和心理学领域的科学化应用。从神经科学的视角来看，正念训练的核心机制在于调节大脑的"默认模式网络"（Default Mode Network, DMN）——这是一个当大脑处于静息状态、不执行外部任务时高度活跃的神经网络，与思维漫游、自我参照和反刍思维密切相关。研究表明，长期抑郁和焦虑患者往往表现出过度活跃的DMN，导致他们沉浸在反复的消极思维循环中难以脱离。正念冥想通过训练注意力在呼吸、身体感受或当下经验上的锚定，降低了DMN的过度活跃程度，同时增强了前额叶皮层对情绪调控的执行控制功能。近年来的研究还发现，八周的正念训练即可在MRI扫描中观察到前额叶皮层灰质密度的增加和杏仁核体积的减少，这为正念的神经可塑性效应提供了直观的生物学证据。正念的核心并非追求头脑的空白，而是培养一种"去中心化"的观察能力——将念头视为脑海中飘过的云，而非必须沉浸其中的天气系统。'
  },
  {
    id: 4,
    title: '认知行为疗法：改变思维，改变生活',
    coverImageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80',
    summary: 'CBT是当代最有效的心理治疗方法之一。学会识别自动化负性思维，用更理性的方式回应生活。',
    fullContent: '认知行为疗法（Cognitive Behavioral Therapy, CBT）由阿伦·贝克于20世纪60年代发展创立，是当代心理治疗领域中实证基础最为坚实的治疗取向之一。CBT的核心理论框架是"认知模型"：事件本身并不直接引发情绪和行为，而是个体对事件的解释和评价——即认知——决定了情绪反应和行为选择。贝克在临床实践中识别出一系列系统性的认知扭曲模式，包括灾难化思维（将小概率风险夸大为必然灾难）、非黑即白思维（仅以极端两极分类看待事物）、过度概括（基于单一负面经验做出全局性结论）和情绪推理（将感受等同于事实）等。CBT的治疗过程通常包括三个核心阶段：首先是心理教育，帮助来访者理解认知模型和情绪-思维-行为的三角关系；其次是认知重建，通过苏格拉底式提问和行为实验等技术，引导来访者识别自动化负性思维、评估其合理性和证据基础，并发展更加平衡的替代性思维；最后是行为激活和技能巩固，鼓励来访者在日常生活中实践新的思维和行为模式。数十年来累计超过五百项随机对照试验的元分析研究表明，CBT对抑郁障碍、广泛性焦虑障碍、惊恐障碍、强迫症等多种心理问题的治疗效果与药物相当，且复发率显著低于单纯药物治疗，这一优势很可能源于CBT所传授的自我调节技能具有持久的保护效应。'
  },
  {
    id: 5,
    title: '情绪粒度：为什么你需要更丰富的情感词汇',
    coverImageUrl: 'https://images.unsplash.com/photo-1518600506278-4e8ef466b810?w=800&q=80',
    summary: '你能区分"失望"和"沮丧"吗？提升情绪粒度，是情绪管理的关键第一步。',
    fullContent: '"情绪粒度"（Emotional Granularity）这一概念由心理学家丽莎·费尔德曼·巴雷特在其建构主义情绪理论中系统阐述。情绪粒度反映了一个人在体验和标签化自身情绪状态时的精细程度——高情绪粒度的个体能够准确区分"失望"与"沮丧"、"焦躁"与"恐惧"、"羞耻"与"内疚"之间的微妙差异，而低情绪粒度的个体则可能将所有不愉快的感受笼统地归结为"难受"或"糟糕"。情绪粒度的神经科学基础与内感受（Interoception）密切相关——即大脑对来自身体内脏器官信号的感知和解读能力。巴雷特的理论认为，情绪并非天生预设的神经回路自动触发的产物，而是大脑通过整合内感受信号、过去的经验记忆和当前情境信息，在特定概念系统的指导下主动构建的心身体验。因此，拥有更丰富的情感词汇储备，实际上意味着大脑拥有了更精细的"概念工具箱"来解析身体信号，从而产生更精准的情绪体验和更有效的调节策略。相反，低情绪粒度的极端表现形式在临床上被称为"述情障碍"（Alexithymia），患者无法识别和描述自己的情绪，这被广泛发现与多种心身障碍、物质滥用和人际困难显著相关。提升情绪粒度的实践方法包括：定期练习用至少三个不同的词汇描述同一情感体验、阅读文学作品中的人物情感描写以扩展情感词汇库、以及在日常生活中养成"情绪标注"的习惯——即当情绪出现时，暂停片刻，尝试用语言精确地描述它。'
  },
  {
    id: 6,
    title: '自我关怀：对自己温柔一点的力量',
    coverImageUrl: 'https://images.unsplash.com/photo-1492551557933-34265f7af79e?w=800&q=80',
    summary: '我们常常对他人温柔，却对自己苛刻。学会自我关怀，是内心真正强大的开始。',
    fullContent: '自我关怀（Self-Compassion）由得克萨斯大学心理学教授克里斯汀·内夫博士于2003年首次系统化为一个可测量的心理学构念。内夫提出的自我关怀模型包含三个相互关联的核心维度：第一是自我善意（Self-Kindness），即在面对失败和痛苦时，以温暖和理解对待自己，而非冷硬的自责和批评；第二是共同人性（Common Humanity），即认识到痛苦、挫折和不完美是人类共有的经历，而非"只有我这么糟糕"的孤立体验；第三是正念觉察（Mindfulness），即以平衡的觉察接纳负面情绪，既不过度沉溺于其中，也不压抑和回避。将自我关怀与自尊进行区分是理解其独特价值的关键：自尊依赖于社会比较和成就评价——我们感到自尊是因为"我比别人好"或"我取得了成功"——这使得高自尊本质上是脆弱和有条件的；自我关怀则不依赖于比较或成就，它是一种"无论发生什么，我仍值得被善待"的内在姿态。大量实证研究已发现，高自我关怀水平与更低的焦虑、抑郁水平、更高的情绪弹性和生活满意度显著相关，且自我关怀的干预训练在减少自我苛责、提升心理健康方面显示出与认知行为疗法相当的效应量。一个简单而有效的自我关怀练习是"自我关怀暂停"：当察觉到自己正在自我批判时，暂停片刻，将一只手放在胸口，用对待一位正在受苦的好朋友的语气对自己说——"这一刻很艰难。感到痛苦是人类共同的经验。愿我对自己温柔以待。"'
  },
  {
    id: 7,
    title: '睡眠心理学：失眠背后的心理机制',
    coverImageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&q=80',
    summary: '为什么越想睡着越清醒？了解睡眠的心理悖论，用心理学方法改善你的睡眠质量。',
    fullContent: '失眠的"努力悖论"是睡眠心理学中最具代表性的现象之一：个体越是主动努力尝试入睡，入睡反而变得越发困难。这一悖论的心理生理机制涉及多个层面。首先，从神经激活的角度来看，"努力入睡"这一意图本身激活了大脑的监控系统和交感神经系统——前额叶皮层在高度警觉地"检查"自己是否已经入睡，而交感神经系统的活跃导致了心率加快、肌肉紧张和皮质醇升高，这三者恰好与睡眠所需的放松状态形成直接对抗。其次，从行为条件的视角，阿瑟·斯皮尔曼提出的失眠"3P模型"将失眠的发生与维持分解为三个关键因素：易感因素（Predisposing，如焦虑型人格特质和高生理警觉性）、诱发因素（Precipitating，如突发的压力事件或生活变动）和维持因素（Perpetuating，如为了"补偿睡眠"而过早上床、在床上玩手机、白天打盹等适应不良行为）。其中维持因素恰恰是认知行为疗法针对失眠（CBT-I）的主要干预靶点。CBT-I的核心技术组成包括：刺激控制疗法——强化"床=睡眠"的神经关联，规定只有在困倦时才上床、如果20分钟内无法入睡便离开卧室、每天固定时间起床；睡眠限制疗法——通过暂时缩短在床时间来提高睡眠效率；以及认知重建——挑战"今晚再睡不着明天就全毁了"等灾难化思维。值得强调的是，CBT-I已经被美国内科医师学会推荐为慢性失眠的一线治疗方式，其长期疗效优于药物治疗且无药物依赖风险。'
  },
  {
    id: 8,
    title: '边界感：在关系中保护自己的艺术',
    coverImageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80',
    summary: '说"不"不是自私，设立边界不是冷漠。学习如何在亲密与独立之间找到平衡。',
    fullContent: '心理边界（Psychological Boundaries）是家庭系统理论和客体关系理论中的核心概念。萨尔瓦多·米纽钦在其结构性家庭治疗框架中，将家庭成员之间的关系模式描述为从"纠缠"到"疏离"的连续谱系：纠缠型的边界过于模糊，家庭成员之间的情感和决策过度融合，个体的自主性被牺牲；疏离型的边界则过于僵化，成员之间缺乏情感联结和支持。健康的关系边界位于这个谱系的中间地带，既保持个体的独立性和自主性，又允许适度的情感亲近和相互支持。心理动力学视角进一步指出，设立边界困难往往根植于童年时期的关系模式：如果一个孩子在成长过程中反复体验到"表达拒绝将导致爱的撤回"，那么成年后设立边界便会被无意识地等同于关系断裂的威胁。这使得许多人在需要说"不"时体验到强烈的内疚和焦虑，进而选择压抑自己的真实需求来维持表面的关系和谐。然而，这种短期策略的长期代价是高昂的——压抑的需求并不会消失，而是转化为隐性的愤怒积累、慢性的情感疲惫和逐渐模糊的自我认同感。建立健康边界的关键在于学会"温柔而坚定"的表达方式：温柔意味着不攻击、不指责、不威胁关系；坚定意味着不摇摆、不过度辩解、不在对方的情绪反应面前放弃自我保护的基本原则。在实践中，"我语"句式是边界表达的核心工具——"当你这样做的时候，我感到……我需要……"——这种表达将焦点放在自身的感受和需求上，而非对他人行为的评判，从而降低了对方的防御反应，为关系的健康调整创造了可能。'
  }
];

var decorativeQuotes = {
  1: '// on anxiety',
  2: '// the heart\'s pattern',
  3: '// present moment',
  4: '// thought & being',
  5: '// the feeling of feelings',
  6: '// tender, inward',
  7: '// the quiet hours',
  8: '// drawn lines'
};

function getDailyArticle() {
  const dateStr = new Date().toDateString();
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % articles.length;
  return articles[index];
}

function renderArticles() {
  var container = document.getElementById('articles-container');
  if (!container) return;

  var daily = getDailyArticle();

  container.innerHTML = '';

  var dailyEl = createArticleCard(daily, true);
  container.appendChild(dailyEl);

  var separator = document.createElement('div');
  separator.className = 'articles-section-separator';
  container.appendChild(separator);

  var moreLabel = document.createElement('div');
  moreLabel.className = 'articles-section-label';
  moreLabel.textContent = '更多文章';

  var moreSub = document.createElement('span');
  moreSub.className = 'articles-section-sub';
  moreSub.textContent = 'more from the island';
  moreLabel.appendChild(moreSub);
  container.appendChild(moreLabel);

  var others = articles.filter(function (a) { return a.id !== daily.id; });
  others.forEach(function (article, index) {
    var card = createArticleCard(article, false);
    container.appendChild(card);

    if (index === 2) {
      var specialSep = document.createElement('div');
      specialSep.className = 'articles-section-separator articles-section-separator--special';
      var sepText = document.createElement('span');
      sepText.className = 'articles-section-separator__text';
      sepText.textContent = '—— 潮汐之间 ——';
      specialSep.appendChild(sepText);
      container.appendChild(specialSep);
    }
  });

  if (typeof XinyuNotes !== 'undefined') {
    var targets = container.querySelectorAll('.article-card__notes-target');
    targets.forEach(function (target) {
      var card = target.closest('.article-card');
      var articleId = card ? parseInt(card.getAttribute('data-article-id'), 10) : null;
      if (articleId) {
        XinyuNotes.initNoteUI(target, articleId);
      }
    });
  }

  var modalCtrl = initModal();
  var allCards = container.querySelectorAll('.article-card');
  allCards.forEach(function (card) {
    var articleId = parseInt(card.getAttribute('data-article-id'), 10);
    var articleData = articles.find(function (a) { return a.id === articleId; });
    if (!articleData) return;

    var titleEl = card.querySelector('.article-card__title');
    if (titleEl) {
      titleEl.addEventListener('click', function () {
        modalCtrl.openModal(articleData);
      });
    }

    var coverEl = card.querySelector('.article-card__cover');
    if (coverEl) {
      coverEl.style.cursor = 'pointer';
      coverEl.addEventListener('click', function () {
        modalCtrl.openModal(articleData);
      });
    }

    var readBtn = card.querySelector('.article-card__read-btn');
    if (readBtn) {
      readBtn.addEventListener('click', function () {
        modalCtrl.openModal(articleData);
      });
    }
  });
}

function createArticleCard(article, isDaily) {
  const card = document.createElement('article');
  card.className = 'article-card' + (isDaily ? ' article-card--daily' : '');
  card.setAttribute('data-article-id', article.id);

  if (isDaily) {
    const badge = document.createElement('span');
    badge.className = 'article-card__daily-badge';
    badge.textContent = '今日回声';
    card.appendChild(badge);
  }

  const coverWrap = document.createElement('div');
  coverWrap.className = 'article-card__cover';
  const img = document.createElement('img');
  img.src = article.coverImageUrl;
  img.alt = article.title;
  img.loading = 'lazy';
  coverWrap.appendChild(img);
  card.appendChild(coverWrap);

  const body = document.createElement('div');
  body.className = 'article-card__body';

  var seqNum = article.id;
  var seqEl = document.createElement('span');
  seqEl.className = 'article-card__sequence';
  seqEl.textContent = (seqNum < 10 ? '0' : '') + seqNum;
  body.appendChild(seqEl);

  const titleEl = document.createElement('h3');
  titleEl.className = 'article-card__title';
  titleEl.textContent = article.title;
  body.appendChild(titleEl);

  var quoteEl = document.createElement('p');
  quoteEl.className = 'article-card__decorative-quote';
  if (article.id % 2 === 0) {
    quoteEl.classList.add('article-card__decorative-quote--italic');
  }
  quoteEl.textContent = decorativeQuotes[article.id] || '';
  body.appendChild(quoteEl);

  const summaryEl = document.createElement('p');
  summaryEl.className = 'article-card__summary';
  summaryEl.textContent = article.summary;
  body.appendChild(summaryEl);

  var readBtn = document.createElement('button');
  readBtn.className = 'article-card__read-btn';
  readBtn.type = 'button';
  readBtn.setAttribute('data-article-id', article.id);

  var btnText = document.createTextNode('Read full story');
  var btnArrow = document.createElement('span');
  btnArrow.className = 'article-card__read-btn__arrow';
  btnArrow.textContent = ' →';
  readBtn.appendChild(btnText);
  readBtn.appendChild(btnArrow);
  body.appendChild(readBtn);

  card.appendChild(body);

  var notesTarget = document.createElement('div');
  notesTarget.className = 'article-card__notes-target';
  body.appendChild(notesTarget);

  return card;
}

document.addEventListener('DOMContentLoaded', renderArticles);

/* ====== 文章阅读模态框 ====== */
function initModal() {
  var overlay = document.getElementById('article-modal');
  var closeBtn = overlay.querySelector('.modal-close');
  var modalCard = overlay.querySelector('.modal-card');
  var coverEl = document.getElementById('modal-cover');
  var titleEl = document.getElementById('modal-title');
  var bodyEl = document.getElementById('modal-body');

  function closeModal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-modal');
  }

  function openModal(article) {
    if (article.coverImageUrl) { coverEl.src = article.coverImageUrl; } else { coverEl.removeAttribute('src'); }
    coverEl.alt = article.title || '';
    titleEl.textContent = article.title || '';
    bodyEl.textContent = article.fullContent || article.summary || '';
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-modal');
    modalCard.scrollTop = 0;
  }

  closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      closeModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeModal();
    }
  });

  return { openModal: openModal, closeModal: closeModal };
}