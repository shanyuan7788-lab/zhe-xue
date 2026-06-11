const app = document.querySelector("#app");
const modal = document.querySelector("#unlock-modal");
const confirmUnlockButton = document.querySelector("#confirm-unlock");

const state = {
  data: null,
  answers: [],
  currentIndex: 0,
  result: null,
};

const dataPaths = {
  questions: "../src/data/questions.json",
  results: "../src/data/results.json",
  variantMap: "../src/data/variantMap.json",
  scoringRules: "../src/data/scoringRules.json",
};

const imageAssets = {
  cover: "./封面1.png",
  resultPages: {
    孔子: "./assets/images/result-kongzi.png",
    孟子: "./assets/images/result-mengzi.png",
    老子: "./assets/images/result-laozi.png",
    庄子: "./assets/images/result-zhuangzi.png",
    王阳明: "./assets/images/result-wangyangming.png",
    慧能: "./assets/images/result-huineng.png",
    苏格拉底: "./assets/images/result-socrates.png",
    柏拉图: "./assets/images/result-plato.png",
    康德: "./assets/images/result-kant.png",
    尼采: "./assets/images/result-nietzsche.png",
    加缪: "./assets/images/result-camus.png",
    叔本华: "./assets/images/result-schopenhauer.png",
    萨特: "./assets/images/result-sartre.png",
    波伏娃: "./assets/images/result-beauvoir.png",
  },
  portraits: {
    孔子: { src: "./assets/images/result-kongzi.png", size: "255%", position: "79% 14%" },
    孟子: { src: "./assets/images/result-mengzi.png", size: "255%", position: "79% 14%" },
    老子: { src: "./assets/images/result-laozi.png", size: "255%", position: "79% 14%" },
    庄子: { src: "./assets/images/result-zhuangzi.png", size: "255%", position: "79% 14%" },
    王阳明: { src: "./assets/images/result-wangyangming.png", size: "255%", position: "79% 14%" },
    慧能: { src: "./assets/images/result-huineng.png", size: "255%", position: "79% 14%" },
    柏拉图: { src: "./assets/images/result-plato.png", size: "255%", position: "79% 14%" },
    康德: { src: "./assets/images/result-kant.png", size: "255%", position: "79% 14%" },
    尼采: { src: "./assets/images/result-nietzsche.png", size: "255%", position: "79% 14%" },
    加缪: { src: "./assets/images/result-camus.png", size: "255%", position: "79% 14%" },
    苏格拉底: { src: "./assets/images/result-socrates.png", size: "255%", position: "79% 14%" },
    叔本华: { src: "./assets/images/result-schopenhauer.png", size: "255%", position: "79% 14%" },
    萨特: { src: "./assets/images/result-sartre.png", size: "255%", position: "79% 14%" },
    波伏娃: { src: "./assets/images/result-beauvoir.png", size: "255%", position: "79% 14%" },
  },
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function paragraphHtml(text) {
  return String(text || "")
    .split("\n")
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}

function keywordHtml(words) {
  return (words || []).map((word) => `<span class="keyword">${escapeHtml(word)}</span>`).join("");
}

function philosopherVisual(philosopher, fallbackPhilosopher = "") {
  const imageName = imageAssets.portraits[philosopher] ? philosopher : fallbackPhilosopher;
  const asset = imageAssets.portraits[imageName];

  if (asset) {
    return `
      <figure
        class="philosopher-portrait philosopher-portrait--image"
        style="--portrait-image: url('${escapeHtml(asset.src)}'); --portrait-size: ${escapeHtml(asset.size)}; --portrait-position: ${escapeHtml(asset.position)}"
      >
        <img src="${escapeHtml(asset.src)}" alt="${escapeHtml(imageName)}结果视觉图" />
        <figcaption>${escapeHtml(imageName)}</figcaption>
      </figure>
    `;
  }

  return `
    <div class="philosopher-portrait philosopher-portrait--placeholder" aria-hidden="true">
      <span>${escapeHtml(philosopher || "哲")}</span>
    </div>
  `;
}

async function loadData() {
  const [questions, results, variantMap, scoringRules] = await Promise.all(
    Object.values(dataPaths).map((path) => fetch(path).then((response) => {
      if (!response.ok) {
        throw new Error(`无法读取 ${path}`);
      }
      return response.json();
    })),
  );

  state.data = { questions, results, variantMap, scoringRules };
  state.answers = Array.from({ length: questions.questions.length }, () => null);
  exposeTestHelpers();
  renderHome();
}

function renderHome() {
  const { questions } = state.data;
  app.innerHTML = `
    <section class="screen home">
      <figure class="home-visual" aria-label="哲学测评封面">
        <img src="${imageAssets.cover}" alt="你的精神底色测评封面" />
      </figure>
      <div class="hero-copy">
        <p class="brand-mark">中西哲学家人格测评</p>
        <h1>《${escapeHtml(questions.title)}》</h1>
        <p class="lead">每个人心里，都有一种更接近自己的精神颜色。它不是标准答案，而是你在关系、选择、痛苦和自由面前反复显现的内在倾向。</p>
        <section class="panel" aria-label="答题说明">
          <div class="meta-row">
            <span class="tag">预计用时：${escapeHtml(questions.estimatedTime || "约3分钟")}</span>
            <span class="tag">${questions.questions.length} 道题</span>
          </div>
          <ul class="intro-list">
            ${questions.intro.text.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </section>
        <div class="home-actions">
          <button class="button button--wide" type="button" data-action="start">开始测出我的精神底色</button>
        </div>
      </div>
    </section>
  `;
}

function renderQuiz() {
  const { questions } = state.data;
  const list = questions.questions;
  const question = list[state.currentIndex];
  const selectedKey = state.answers[state.currentIndex]?.key;
  const progress = ((state.currentIndex + 1) / list.length) * 100;
  const isLast = state.currentIndex === list.length - 1;

  app.innerHTML = `
    <section class="screen quiz">
      <div class="quiz-top">
        <p class="eyebrow">第 ${state.currentIndex + 1} / ${list.length} 题</p>
        <div class="progress-line" style="--progress: ${progress}%"><span></span></div>
      </div>
      <article class="question-card">
        <h2>${escapeHtml(question.title)}</h2>
        <p class="question-text">${escapeHtml(question.question)}</p>
        <div class="options">
          ${question.options.map((option) => `
            <button
              class="option-button ${selectedKey === option.key ? "is-selected" : ""}"
              type="button"
              data-action="select-option"
              data-key="${escapeHtml(option.key)}"
            >
              <span class="option-key">${escapeHtml(option.key)}</span>
              <span class="option-text">${escapeHtml(option.text)}</span>
            </button>
          `).join("")}
        </div>
      </article>
      <div class="quiz-actions">
        <button class="button button--ghost" type="button" data-action="prev-question" ${state.currentIndex === 0 ? "disabled" : ""}>上一题</button>
        <button class="button" type="button" data-action="${isLast ? "finish-quiz" : "next-question"}" ${selectedKey ? "" : "disabled"}>
          ${isLast ? "生成结果" : "下一题"}
        </button>
      </div>
    </section>
  `;
}

function addScores(target, scores) {
  Object.entries(scores || {}).forEach(([name, value]) => {
    target[name] = (target[name] || 0) + Number(value || 0);
  });
}

function highestBy(names, scoreGetter) {
  let max = -Infinity;
  let winners = [];

  names.forEach((name) => {
    const score = Number(scoreGetter(name) || 0);
    if (score > max) {
      max = score;
      winners = [name];
    } else if (score === max) {
      winners.push(name);
    }
  });

  return winners;
}

function perQuestionScores() {
  return state.answers.map((answer) => answer?.scores || {});
}

function resolveByQuestionRange(candidates, questionScores, startQuestion, endQuestion) {
  if (candidates.length <= 1) {
    return candidates;
  }

  return highestBy(candidates, (name) => {
    let total = 0;
    for (let index = startQuestion - 1; index <= endQuestion - 1; index += 1) {
      total += Number(questionScores[index]?.[name] || 0);
    }
    return total;
  });
}

function resolveByLastAppearance(candidates, questionScores) {
  if (candidates.length <= 1) {
    return candidates;
  }

  for (let index = questionScores.length - 1; index >= 0; index -= 1) {
    const scores = questionScores[index] || {};
    const present = candidates.filter((name) => Number(scores[name] || 0) > 0);
    if (present.length > 0) {
      return highestBy(present, (name) => scores[name]);
    }
  }

  return candidates;
}

function firstByOrder(candidates, order) {
  return order.find((name) => candidates.includes(name)) || candidates[0];
}

function calculateResult() {
  const { questions, scoringRules, variantMap } = state.data;
  const totalScores = {};
  const questionScores = perQuestionScores();

  scoringRules.scoringPhilosophers.forEach((name) => {
    totalScores[name] = 0;
  });

  state.answers.forEach((answer) => {
    if (answer) {
      addScores(totalScores, answer.scores);
    }
  });

  let mainCandidates = highestBy(scoringRules.mainResultPhilosophers, (name) => totalScores[name]);
  mainCandidates = resolveByQuestionRange(mainCandidates, questionScores, 13, questions.questions.length);
  mainCandidates = resolveByLastAppearance(mainCandidates, questionScores);
  const main = firstByOrder(mainCandidates, scoringRules.spreadPriority);

  const hiddenOrder = variantMap[main] || [];
  let hiddenCandidates = highestBy(hiddenOrder, (name) => totalScores[name]);
  hiddenCandidates = resolveByQuestionRange(hiddenCandidates, questionScores, 13, questions.questions.length);
  hiddenCandidates = resolveByLastAppearance(hiddenCandidates, questionScores);
  const hidden = firstByOrder(hiddenCandidates, hiddenOrder);

  return {
    main,
    hidden,
    totalScores,
    questionScores,
  };
}

function renderFreeResult() {
  const { results } = state.data.results;
  const result = results[state.result.main];

  if (!result) {
    renderError(`没有找到主结果：${state.result.main}`);
    return;
  }

  const imageSrc = imageAssets.resultPages[state.result.main];
  app.innerHTML = `
    <section class="screen free-image-page" aria-label="${escapeHtml(result.name)}免费结果页">
      <figure class="free-result-figure">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(result.name)}免费结果页" />
        <button
          class="result-image-unlock"
          type="button"
          data-action="open-unlock"
          aria-label="¥3.9 解锁我的完整精神底色报告"
          title="解锁完整精神底色报告"
        ></button>
      </figure>
    </section>
  `;
}

function renderPaidReport() {
  const { results } = state.data.results;
  const result = results[state.result.main];
  const paid = result?.paidVariants?.[state.result.hidden];

  if (!result || !paid) {
    renderError(`没有找到完整报告：${state.result.main} + ${state.result.hidden}`);
    return;
  }

  const sections = paid.sections;
  app.innerHTML = `
    <section class="screen result-page paid-report">
      ${reportHero({
        label: "完整精神底色报告",
        title: "主结果 + 隐藏副倾向",
        emphasis: paid.title,
        subtitle: paid.subtitle,
        keywords: paid.keywords,
        philosopher: state.result.hidden,
        fallbackPhilosopher: result.philosopher || state.result.main,
        metaHtml: `
          <div class="report-meta">
            <p><span>主人格</span>${escapeHtml(result.name)}｜${escapeHtml(result.subtitle)}</p>
            <p><span>隐藏副倾向</span>${escapeHtml(state.result.hidden)}</p>
          </div>
        `,
      })}

      <div class="report-grid">
        ${resultCard("完整精神画像", paragraphHtml(sections.fullPortrait), "卷")}
        ${resultCard("你的隐藏副倾向", paragraphHtml(sections.hiddenTendency), "隐")}
        ${resultCard("你的精神优势", paragraphHtml(sections.strengths), "光")}
        ${resultCard("你的痛苦来源", paragraphHtml(sections.painSource), "痛")}
        ${resultCard("你最容易被误解的地方", paragraphHtml(sections.misunderstood), "误")}
        ${resultCard("你的关系模式", paragraphHtml(sections.relationshipPattern), "系")}
        ${resultCard("你的人生课题", paragraphHtml(sections.lifeLesson), "题")}
        ${resultCard("适合你的表达方式与人生场域", paragraphHtml(sections.careerFields), "场")}
        ${movieCard("你的专属人生电影", sections.movie)}
        ${bookCard("你的精神共鸣书", sections.resonanceBook)}
        ${resultCard("一句送给你的哲学提醒", paragraphHtml(sections.philosophyReminder), "醒")}
        ${resultCard("结尾提醒", paragraphHtml(sections.closingReminder), "记")}
      </div>
    </section>
  `;
}

function reportHero({ label, title, emphasis, subtitle, keywords, philosopher, fallbackPhilosopher = "", metaHtml = "" }) {
  const titleClass = String(emphasis || "").length >= 5 ? " is-long" : "";

  return `
    <header class="report-hero ${metaHtml ? "report-hero--paid" : "report-hero--free"}">
      <div class="report-hero__copy">
        <p class="eyebrow">${escapeHtml(label)}</p>
        <h1 class="report-title${titleClass}">
          <span>${escapeHtml(title)}</span>
          <strong>${escapeHtml(emphasis)}</strong>
        </h1>
        <p class="subtitle">${escapeHtml(subtitle)}</p>
        ${metaHtml}
        <div class="keyword-row">${keywordHtml(keywords)}</div>
      </div>
      ${philosopherVisual(philosopher, fallbackPhilosopher)}
    </header>
  `;
}

function resultCard(title, bodyHtml, icon = "卷") {
  return `
    <section class="result-card">
      <div class="result-card__title">
        <span class="section-seal" aria-hidden="true">${escapeHtml(icon)}</span>
        <h3>${escapeHtml(title)}</h3>
      </div>
      ${bodyHtml || "<p>暂无内容。</p>"}
    </section>
  `;
}

function unlockOfferCard() {
  return `
    <section class="unlock-card" aria-label="完整报告解锁区">
      <div class="unlock-card__inner">
        <div class="unlock-card__top">
          <span class="lock-seal" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M7.5 10V7.8a4.5 4.5 0 0 1 9 0V10" />
              <rect x="5.5" y="10" width="13" height="10" rx="2" />
              <path d="M12 14v2.6" />
            </svg>
          </span>
          <div>
            <p class="eyebrow">完整报告已封存</p>
            <h3>你的隐藏副倾向已生成</h3>
          </div>
        </div>

        <div class="unlock-lead">
          <p>你看到的，是你的主性格。</p>
          <p>但真正解释你复杂性的，是隐藏副倾向。</p>
        </div>

        <div class="unlock-questions">
          <p>为什么你总是这样思考？</p>
          <p>为什么你会在关系里反复拉扯？</p>
          <p>为什么别人常常误解你真正想守住的东西？</p>
        </div>

        <div class="unlock-divider">
          <span>完整报告将继续揭示</span>
        </div>

        <div class="unlock-points">
          <p><strong>隐藏副倾向</strong><span>你是哪一种更深层的组合</span></p>
          <p><strong>误解之处</strong><span>别人看错你的地方</span></p>
          <p><strong>人生课题</strong><span>你真正需要走通的那条路</span></p>
          <p><strong>适合场域</strong><span>更适合你发挥精神力量的方向</span></p>
        </div>

        <button class="unlock-button" type="button" data-action="open-unlock">
          ¥3.9 解锁我的完整精神底色报告
        </button>
        <p class="unlock-note">一份专属于你的精神地图，正在等你打开。</p>
      </div>
    </section>
  `;
}

function rarityCard(rarity) {
  const stars = rarity?.starsText || "★".repeat(Number(rarity?.stars || 0));
  return resultCard(
    "你的精神稀有度",
    `
      <p class="star-line">${escapeHtml(stars)}</p>
      <p class="book-title">${escapeHtml(rarity?.label || "")}</p>
      ${paragraphHtml(rarity?.description)}
    `,
    "星",
  );
}

function keywordImageCard(keywordImage) {
  return resultCard(
    "精神关键词画像",
    `
      <div class="keyword-row">${keywordHtml(keywordImage?.words || [])}</div>
      ${paragraphHtml(keywordImage?.description)}
    `,
    "印",
  );
}

function bookCard(title, book) {
  return resultCard(
    title,
    `
      <p class="book-title">${escapeHtml(book?.title || "")}</p>
      ${paragraphHtml(book?.description)}
    `,
    "书",
  );
}

function movieCard(title, movie, options = {}) {
  const {
    includeReason = true,
    includeDescription = true,
  } = options;

  return resultCard(
    title,
    `
      <p class="movie-title">${escapeHtml(movie?.title || "")}</p>
      ${includeReason ? paragraphHtml(movie?.reason) : ""}
      ${includeDescription ? paragraphHtml(movie?.description) : ""}
    `,
    "影",
  );
}

function renderError(message) {
  app.innerHTML = `
    <section class="screen error-view panel">
      <p class="eyebrow">加载异常</p>
      <h1>页面暂时无法继续</h1>
      <p>${escapeHtml(message)}</p>
      <button class="button" type="button" data-action="restart">重新开始</button>
    </section>
  `;
}

function renderFileModeHelp() {
  app.innerHTML = `
    <section class="screen error-view panel">
      <p class="eyebrow">需要本地服务</p>
      <h1>请不要直接双击打开</h1>
      <p>这个测评页面需要从 JSON 文件读取题目和结果。浏览器直接打开本地文件时会拦截 JSON 读取，所以请用本地服务运行。</p>
      <p>在项目文件夹打开终端，输入 npm.cmd run start，然后打开 http://127.0.0.1:5174。</p>
    </section>
  `;
}

function openModal() {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
}

function restart() {
  state.currentIndex = 0;
  state.answers = Array.from({ length: state.data.questions.questions.length }, () => null);
  state.result = null;
  renderHome();
}

function exposeTestHelpers() {
  window.__testResult = (main, hidden) => {
    const { results } = state.data.results;
    const hiddenOrder = state.data.variantMap[main] || [];
    const chosenHidden = hidden || hiddenOrder[0];

    if (!results[main]) {
      console.warn(`找不到主结果：${main}`);
      return;
    }

    if (!results[main].paidVariants[chosenHidden]) {
      console.warn(`找不到隐藏副倾向：${main} + ${chosenHidden}`);
      return;
    }

    state.result = {
      main,
      hidden: chosenHidden,
      totalScores: {},
      questionScores: [],
    };
    renderFreeResult();
  };
}

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) {
    return;
  }

  const action = target.dataset.action;

  if (action === "start") {
    state.currentIndex = 0;
    renderQuiz();
  }

  if (action === "select-option") {
    const key = target.dataset.key;
    const question = state.data.questions.questions[state.currentIndex];
    const option = question.options.find((item) => item.key === key);
    state.answers[state.currentIndex] = {
      key,
      scores: option.scores,
    };
    renderQuiz();
  }

  if (action === "prev-question" && state.currentIndex > 0) {
    state.currentIndex -= 1;
    renderQuiz();
  }

  if (action === "next-question" && state.answers[state.currentIndex]) {
    state.currentIndex += 1;
    renderQuiz();
  }

  if (action === "finish-quiz" && state.answers[state.currentIndex]) {
    state.result = calculateResult();
    renderFreeResult();
  }

  if (action === "open-unlock") {
    openModal();
  }

  if (action === "restart") {
    restart();
  }
});

modal.addEventListener("click", (event) => {
  if (event.target.closest("[data-modal-close]")) {
    closeModal();
  }
});

confirmUnlockButton.addEventListener("click", () => {
  closeModal();
  renderPaidReport();
});

if (window.location.protocol === "file:") {
  renderFileModeHelp();
} else {
  loadData().catch((error) => {
    renderError(error.message);
  });
}
