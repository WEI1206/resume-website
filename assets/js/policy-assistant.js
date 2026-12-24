(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionFactor = reduceMotion ? 0.12 : 1;

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => {
      const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return map[character];
    });
  const iconMarkup = (name, className = "icon") =>
    `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const normalize = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

  const PLATFORM_URL = "https://jcsqyfwpt.jcgov.gov.cn/zcfw";
  const PROJECT_ASSISTANT_URL = "project-assistant.html#demo";
  const POLICY_PDF_URL =
    "https://jcsqyfwpt.jcgov.gov.cn/uploads/3c8b4d86a547d89f2408e790d54c82c8/%e5%b7%a5%e4%bf%a1%e9%a2%86%e5%9f%9f%e6%83%a0%e4%bc%81%e6%94%bf%e7%ad%96%e6%b1%87%e7%bc%96%ef%bc%88%e6%94%b9%e5%88%a0%ef%bc%89.pdf";
  const DEMO_DATE_LABEL = "2024-09-25";
  const DEFAULT_QUESTION =
    "我们是一家在晋城注册的制造业小微企业，成立 3 年，员工 80 人，想了解设备更新、数字化改造方向有哪些可申报政策？";

  /* -----------------------------------------------------------------------
   * Policy sources — excerpts from the public Jincheng policy compilation
   * 《工信领域惠企政策汇编（改订）》, published by the platform (2024-09).
   * --------------------------------------------------------------------- */
  const POLICIES = {
    tech: {
      title: "山西省技术改造专项资金项目申报",
      fullTitle: "山西省工业和信息化厅关于组织开展山西省技术改造专项资金项目申报工作的通知",
      docNo: "晋工信投资字〔2024〕193号",
      department: "山西省工业和信息化厅",
      publishDate: "2024-09-20",
      deadline: "2024-10-31",
      status: "open",
      statusLabel: "申报中",
      direction: "数字化智能化改造专项 · 智能化升级方向",
      reward: "按设备投资（含软硬件投资）10%／15%／20%分档择优奖励",
      pdfPage: 47,
      pages: "汇编第35–36、39–41、45–47、53–54页",
      excerpts: [
        {
          label: "申报主体 · 第40页",
          text: "1.项目申报企业（单位）须为独立法人企业或其他法人单位，2023年度资产负债率不得超过85%。"
        },
        {
          label: "信用与安全 · 第40页",
          text: "列入“信用中国（山西）”网站失信黑名单或“国家企业信用信息公示系统”严重违法失信企业名单的，2023年度发生较大及以上生产安全事故的，不得申报。"
        },
        {
          label: "项目条件 · 第40–41页",
          text: "项目须为2022年1月1日后完工项目或在建项目，停工项目不得申报。在建项目已完成投资（按照发票金额核定）不得低于70%。……项目没有获得过其他省级财政资金支持。"
        },
        {
          label: "智能化升级方向 · 第45–46页",
          text: "对已完工投产的智能化升级项目择优分档，对设备投资（含软硬件投资）按比例予以奖励。项目至少包含4个及以上智能制造环节，其中核心生产环节不少于3个，每个环节中至少有1个突出的典型场景。"
        },
        {
          label: "智能化升级奖励 · 第35页",
          text: "核心生产环节数量达到3个、5个、7个的，按照设备投资（含软硬件投资）的10%、15%、20%，择优分档予以奖励。其他智能化升级项目最高支持额度3000万元。"
        },
        {
          label: "申报截止时间 · 第41页",
          text: "项目申报截止时间为2024年10月31日。"
        }
      ]
    },
    device: {
      title: "山西省制造业领域设备更新奖励资金（第三批）",
      fullTitle: "山西省工业和信息化厅关于组织开展2024年山西省制造业领域设备更新奖励资金（第三批）申报工作的通知",
      docNo: "晋工信投资函〔2024〕58号",
      department: "山西省工业和信息化厅",
      publishDate: "2024-07-01",
      deadline: "2024-07-20",
      status: "expired",
      statusLabel: "已截止",
      direction: "制造业领域设备更新 · 第三批",
      reward: "设备更新投资额200万元及以上；事后奖励，最高支持500万元",
      pdfPage: 228,
      pages: "汇编第194–197、218–220页",
      excerpts: [
        {
          label: "申报企业 · 第218页",
          text: "1.申报企业须为制造业领域独立法人企业。重点支持省级重点产业链链主、链核企业实施的设备更新。"
        },
        {
          label: "设备更新投资 · 第219页",
          text: "2.截至申报之日2024年度设备更新投资额在200万元及以上，并取得增值税专用发票。设备合同、发票须与设备实物一致。"
        },
        {
          label: "申报时间 · 第219页",
          text: "申报企业按照本通知要求，编制申报材料……于2024年7月20日前按照属地原则报送各市工信局、山西转型综改示范区管委会。"
        }
      ]
    }
  };

  const PROFILE_FIELDS = [
    { label: "地区", value: "晋城市" },
    { label: "行业", value: "制造业" },
    { label: "规模", value: "小微企业" },
    { label: "成立年限", value: "3 年" },
    { label: "员工人数", value: "80 人" },
    { label: "意向方向", value: "设备更新 / 数字化改造" }
  ];

  /* -----------------------------------------------------------------------
   * Follow-up questions
   * --------------------------------------------------------------------- */
  const QUESTION_ORDER = ["equipment", "digital", "basic"];
  const QUESTIONS = {
    equipment: {
      eyebrow: "关键条件 1 / 3",
      prompt: "本次设备更新，2024 年度设备更新投资额是否达到 200 万元及以上，并取得增值税专用发票？",
      hint: "依据：《山西省制造业领域设备更新资金奖励工作细则（试行）》设备投资额门槛。",
      options: [
        { value: "pass", label: "达到 200 万元以上，已取得增值税专用发票" },
        { value: "below", label: "尚未达到 200 万元" },
        { value: "unknown", label: "暂不确定" }
      ]
    },
    digital: {
      eyebrow: "关键条件 2 / 3",
      prompt: "数字化改造项目是否已完工投产（2022 年 1 月 1 日后完工），并覆盖至少 4 个智能制造环节，其中核心生产环节不少于 3 个？",
      hint: "依据：《山西省技术改造专项资金项目申报范围》数字化智能化改造专项 · 智能化升级方向。",
      options: [
        { value: "pass", label: "已完工投产，覆盖 4 个以上环节（核心 ≥3 个）" },
        { value: "building", label: "还在建设中，尚未完工投产" },
        { value: "none", label: "尚未启动数字化改造项目" },
        { value: "unknown", label: "暂不确定" }
      ]
    },
    basic: {
      eyebrow: "关键条件 3 / 3",
      prompt: "基础资格是否全部符合：独立法人企业、2023 年度资产负债率 ≤85%、未列入严重失信名单、2023 年度未发生较大及以上生产安全事故、项目未获得其他省级财政资金支持？",
      hint: "依据：山西省技术改造专项资金项目申报通知的支持对象条件。",
      options: [
        { value: "pass", label: "全部符合" },
        { value: "unknown", label: "有一项还不确定，需要核实" },
        { value: "fail", label: "存在不符合项" }
      ]
    }
  };

  const STEPS = [
    { running: "正在读取政策库快照…", label: "读取政策库快照", detail: "2 份相关文件", ms: 440 },
    { running: "正在校验政策时效…", label: "校验政策时效", detail: "截至 2024-09-25", ms: 430 },
    { running: "正在逐项比对条件…", label: "比对企业画像与申报条件", detail: "3 项关键回答", ms: 500 },
    { running: "正在生成引用与材料清单…", label: "生成引用与材料清单", detail: "1 项推荐 · 1 项已排除", ms: 470 }
  ];

  const state = {
    stage: "idle",
    question: "",
    answers: { equipment: null, digital: null, basic: null },
    runId: 0,
    generating: false,
    saved: false,
    transferred: false,
    lastFocus: null
  };

  /* -----------------------------------------------------------------------
   * Element references
   * --------------------------------------------------------------------- */
  const chat = $("#pa-chat");
  const profileChips = $("#pa-profile-chips");
  const profileHint = $("#pa-profile-hint");
  const assistantStatus = $("#pa-assistant-status");
  const resetBtn = $("#pa-reset-btn");
  const toast = $("#pa-toast");
  const sourceModal = $("#pa-source-modal");
  const sourceDialog = $(".pa-source-dialog", sourceModal);
  const sourceClose = $("#pa-source-close");
  const sourceTitle = $("#pa-source-title");
  const sourceMeta = $("#pa-source-meta");
  const sourceExcerpts = $("#pa-source-excerpts");
  const sourceLink = $("#pa-source-link");

  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  };

  /* -----------------------------------------------------------------------
   * Profile chips
   * --------------------------------------------------------------------- */
  const renderProfile = (filled = false) => {
    if (!profileChips) return;
    profileChips.innerHTML = PROFILE_FIELDS.map(
      (field) => `
        <span class="pa-profile-chip${filled ? " is-filled" : " is-pending"}">
          <small>${escapeHtml(field.label)}</small>
          <strong>${filled ? escapeHtml(field.value) : "待识别"}</strong>
        </span>`
    ).join("");
    if (profileHint) profileHint.textContent = filled ? "已从企业描述中识别" : "等待企业描述…";
  };

  /* -----------------------------------------------------------------------
   * Chat helpers
   * --------------------------------------------------------------------- */
  const scrollChatToBottom = () => {
    if (!chat) return;
    window.requestAnimationFrame(() => {
      chat.scrollTop = chat.scrollHeight;
    });
  };

  const appendMessage = (html) => {
    if (!chat) return null;
    chat.insertAdjacentHTML("beforeend", html);
    return chat.lastElementChild;
  };

  const appendUser = (text) =>
    appendMessage(`<div class="pa-msg pa-msg--user"><div class="pa-bubble">${escapeHtml(text)}</div></div>`);

  const appendAssistant = (html, extraClass = "") =>
    appendMessage(`<div class="pa-msg pa-msg--ai ${extraClass}"><div class="pa-bubble">${html}</div></div>`);

  const renderWelcome = () => {
    if (!chat) return;
    assistantStatus.textContent = "在线 · 已加载政策库快照";
    chat.innerHTML = `
      <div class="pa-msg pa-msg--ai">
        <div class="pa-bubble">
          <p>你好，我是<strong>政策解读助手</strong>。请描述你的企业情况和想了解的政策方向，我会先确认关键条件，再基于政策库原文给出解读。</p>
          <p class="pa-bubble-note">演示知识库：2 份相关文件 · 快照日期 2024-09-25</p>
        </div>
      </div>
      <div class="pa-composer" id="pa-composer">
        <label class="sr-only" for="pa-question">描述企业情况和想了解的政策</label>
        <textarea id="pa-question" rows="3" spellcheck="false">${escapeHtml(DEFAULT_QUESTION)}</textarea>
        <div class="pa-composer-foot">
          <span>可直接发送示例问题，也可改成你的情况</span>
          <button class="pa-send-btn" id="pa-send-btn" type="button">
            ${iconMarkup("sparkles")}开始解读
          </button>
        </div>
      </div>
      <div class="pa-starter-chips" aria-label="示例问题">
        <button class="pa-starter-chip" type="button" data-pa-starter="equipment">设备更新、数字化改造有哪些政策？</button>
        <button class="pa-starter-chip" type="button" data-pa-starter="full">${escapeHtml(DEFAULT_QUESTION)}</button>
      </div>`;
  };

  /* -----------------------------------------------------------------------
   * Conversation flow
   * --------------------------------------------------------------------- */
  const startConversation = () => {
    if (state.stage !== "idle" || !chat) return;
    const input = $("#pa-question", chat);
    const question = input ? input.value.trim() : "";
    if (!question) {
      showToast("请先描述企业情况或想了解的政策方向");
      if (input) input.focus();
      return;
    }
    state.question = question;
    state.stage = "equipment";
    const composer = $("#pa-composer", chat);
    if (composer) composer.remove();
    const starters = $(".pa-starter-chips", chat);
    if (starters) starters.remove();
    appendUser(question);
    renderProfile(true);
    appendAssistant(
      `已识别到企业画像：<strong>晋城市 · 制造业 · 小微企业 · 成立 3 年 · 80 人</strong>，关注方向为设备更新与数字化改造。<br>要判断能否申报，我还需要确认 3 个关键条件。`,
      "pa-msg--intro"
    );
    askQuestion("equipment");
    scrollChatToBottom();
  };

  const askQuestion = (key) => {
    const question = QUESTIONS[key];
    if (!question) return;
    state.stage = key;
    appendMessage(`
      <div class="pa-msg pa-msg--ai">
        <div class="pa-bubble pa-question" data-question="${key}">
          <span class="pa-q-eyebrow">${escapeHtml(question.eyebrow)}</span>
          <p class="pa-q-text">${escapeHtml(question.prompt)}</p>
          <p class="pa-q-hint">${iconMarkup("info")}${escapeHtml(question.hint)}</p>
          <div class="pa-options">
            ${question.options
              .map(
                (option) => `
                  <button class="pa-option" type="button" data-pa-answer="${key}" data-value="${option.value}" data-label="${escapeHtml(option.label)}">
                    <span class="pa-option-radio" aria-hidden="true"></span>
                    <span>${escapeHtml(option.label)}</span>
                  </button>`
              )
              .join("")}
          </div>
        </div>
      </div>`);
    scrollChatToBottom();
  };

  const handleAnswer = (key, value, label) => {
    if (state.generating || state.stage !== key) return;
    state.answers[key] = value;
    $$(`[data-pa-answer="${key}"]`, chat).forEach((button) => {
      button.disabled = true;
      button.classList.toggle("is-selected", button.dataset.value === value);
    });
    appendUser(label);
    const nextIndex = QUESTION_ORDER.indexOf(key) + 1;
    if (nextIndex < QUESTION_ORDER.length) {
      const nextKey = QUESTION_ORDER[nextIndex];
      state.stage = nextKey;
      window.setTimeout(() => {
        if (state.stage !== nextKey || state.generating) return;
        askQuestion(nextKey);
        scrollChatToBottom();
      }, 260);
    } else {
      state.stage = "generating";
      generateResult();
    }
  };

  /* -----------------------------------------------------------------------
   * Assessment
   * --------------------------------------------------------------------- */
  const getVerdict = () => {
    const { digital, basic } = state.answers;
    if (basic === "fail" || digital === "building" || digital === "none") return "fail";
    if (basic === "pass" && digital === "pass") return "partial";
    return "possible";
  };

  const verdictMeta = {
    partial: {
      label: "部分符合",
      title: "建议重点关注这 1 项政策",
      text: "按你提供的信息，企业方向与政策要求基本匹配；仍有项目时间、投资进度等条件需要核实，最终以主管部门审核为准。",
      tone: "partial"
    },
    possible: {
      label: "可能符合",
      title: "1 项政策待补充确认",
      text: "企业情况与政策方向相关，但还有关键条件尚未确认。补齐信息后再判断是否适合申报。",
      tone: "possible"
    },
    fail: {
      label: "暂不符合",
      title: "暂未匹配到当前可申报政策",
      text: "按当前回答，存在未满足的硬性条件。不建议直接申报，可调整情况后再评估，或转人工确认。",
      tone: "fail"
    }
  };

  const buildConditions = () => {
    const { digital, basic } = state.answers;
    const baseState = basic === "pass" ? "pass" : basic === "fail" ? "fail" : "pending";
    const baseNote =
      basic === "pass"
        ? "用户自述符合，需主管部门核验"
        : basic === "fail"
          ? "存在不符合项，属于硬性门槛"
          : "有一项尚不确定，需先核实";
    const digitalState = digital === "pass" ? "pass" : digital === "unknown" ? "pending" : "fail";
    const digitalNote =
      digital === "pass"
        ? "用户自述：已完工投产，覆盖 4 个以上环节，核心环节 3 个以上"
        : digital === "building"
          ? "仍在建设中，不符合“已完工投产”要求"
          : digital === "none"
            ? "尚未启动项目，暂不具备申报条件"
            : "需确认项目是否完工及智能制造环节数量";
    return [
      {
        state: baseState,
        title: "申报主体与基础资格",
        text: "独立法人企业、2023 年度资产负债率 ≤85%、未列入严重失信名单、2023 年度未发生较大及以上生产安全事故、未获得其他省级财政资金支持。",
        note: baseNote
      },
      {
        state: digitalState,
        title: "数字化智能化改造专项 · 智能化升级方向",
        text: "项目已完工投产，至少包含 4 个及以上智能制造环节，其中核心生产环节不少于 3 个，每个环节至少有 1 个突出的典型场景。",
        note: digitalNote
      },
      {
        state: "pending",
        title: "项目时间与投资进度",
        text: "项目须为 2022 年 1 月 1 日后完工项目或在建项目，停工项目不得申报；在建项目已完成投资（按发票金额核定）不得低于 70%。",
        note: "需补充项目备案或核准文件、完工时间及已完成投资凭证"
      }
    ];
  };

  const statusIcon = (stateValue) =>
    stateValue === "pass" ? iconMarkup("check") : stateValue === "fail" ? iconMarkup("close") : iconMarkup("clock");

  const buildRows = (verdict) => {
    const meta = verdictMeta[verdict];
    const conditions = buildConditions();
    const pendingCount = conditions.filter((item) => item.state === "pending").length;
    const failCount = conditions.filter((item) => item.state === "fail").length;
    const eligible = verdict !== "fail";
    const primaryLabel = verdict === "partial" ? "去申报（项目申报助手）" : "去准备材料（项目申报助手）";
    const equipmentAnswer = state.answers.equipment;
    const equipmentNote =
      equipmentAnswer === "pass"
        ? "你自述设备投资额已达到 200 万元门槛并取得专票，但本批次已截止，不进入本次推荐。"
        : equipmentAnswer === "below"
          ? "你自述设备投资额尚未达到 200 万元，且本批次已截止。"
          : "设备投资额尚未确认，且本批次已截止。";
    const materials = [
      "项目资金申请报告（纸质版、电子版各一式两份）",
      "企业营业执照；2022 年、2023 年及 2024 年上半年财务审计报告或财务报表",
      "项目备案（或核准）文件复印件",
      "信用、安全生产及资金筹措等证明材料",
      "项目发票、大额合同及项目投资专项审计报告",
      "智能制造环节建设情况表、项目形象进度照片",
      "省级专项转移支付项目绩效目标表"
    ];

    return `
      <div class="pa-result ${eligible ? "" : "pa-result--ineligible"}">
        <div class="pa-verdict pa-verdict--${meta.tone}">
          <div class="pa-verdict-copy">
            <span class="pa-verdict-label">${escapeHtml(meta.label)}</span>
            <h4>${escapeHtml(meta.title)}</h4>
            <p>${escapeHtml(meta.text)}</p>
          </div>
          <span class="pa-verdict-mark" aria-hidden="true">${eligible ? iconMarkup("check-circle") : iconMarkup("alert")}</span>
        </div>

        <div class="pa-verdict-stats">
          <span><strong>${eligible ? "1" : "0"}</strong> 项推荐</span>
          <span><strong>${pendingCount}</strong> 项待确认</span>
          <span><strong>${failCount}</strong> 项不符合</span>
          <span><strong>1</strong> 项已截止</span>
        </div>

        <article class="pa-match-card">
          <div class="pa-match-head">
            <div>
              <span class="pa-match-flag">${eligible ? "推荐关注 · 申报中" : "最接近的政策 · 暂不符合"}</span>
              <h5>${escapeHtml(POLICIES.tech.title)}</h5>
              <p>${escapeHtml(POLICIES.tech.direction)}</p>
            </div>
            <button class="pa-source-btn" type="button" data-source="tech">
              ${iconMarkup("book")}查看原文依据
            </button>
          </div>

          <div class="pa-match-meta">
            <span>${iconMarkup("file")}${escapeHtml(POLICIES.tech.docNo)}</span>
            <span>${iconMarkup("users")}${escapeHtml(POLICIES.tech.department)}</span>
            <span>${iconMarkup("clock")}申报截止 ${escapeHtml(POLICIES.tech.deadline)}</span>
          </div>

          <div class="pa-deadline-banner">
            ${iconMarkup("clock")}
            <span>按演示日期 ${DEMO_DATE_LABEL} 计算，距申报截止还有 <strong>36 天</strong></span>
          </div>

          <div class="pa-match-facts">
            <div><span>支持方式</span><strong>按设备投资（含软硬件投资）分档择优奖励</strong></div>
            <div><span>奖励参考</span><strong>核心生产环节达到 3 / 5 / 7 个，对应 10% / 15% / 20% 择优奖励</strong></div>
            <div><span>申报渠道</span><strong>按属地原则报送，经市级审核后上报省工信厅</strong></div>
          </div>

          <section class="pa-result-section">
            <div class="pa-result-title"><h6>匹配理由与条件对照</h6><span>AI 基于用户自述与政策原文比对</span></div>
            <ul class="pa-condition-list">
              ${conditions
                .map(
                  (item) => `
                    <li class="pa-condition is-${item.state}">
                      <span class="pa-condition-mark" aria-hidden="true">${statusIcon(item.state)}</span>
                      <div>
                        <strong>${escapeHtml(item.title)}</strong>
                        <p>${escapeHtml(item.text)}</p>
                        <small>${escapeHtml(item.note)}</small>
                      </div>
                    </li>`
                )
                .join("")}
            </ul>
            <div class="pa-inline-note">
              ${iconMarkup("info")}
              <span>以上为基于企业自述的初步匹配。“部分符合”不等于已通过资格审核，需以主管部门审核为准。</span>
            </div>
          </section>

          <section class="pa-result-section">
            <div class="pa-result-title"><h6>申报材料清单</h6><span id="pa-material-progress">已准备 0 / ${materials.length}</span></div>
            <ul class="pa-material-list">
              ${materials
                .map(
                  (material, index) => `
                    <li>
                      <label>
                        <input type="checkbox" data-pa-material="${index + 1}">
                        <span class="pa-check-ui" aria-hidden="true">${iconMarkup("check")}</span>
                        <span>${escapeHtml(material)}</span>
                      </label>
                    </li>`
                )
                .join("")}
            </ul>
            <p class="pa-section-source">材料清单依据汇编第73–75页整理，具体以申报通知及主管部门要求为准。</p>
          </section>

          <section class="pa-result-section">
            <div class="pa-result-title"><h6>不确定项与沟通方式</h6><span>${pendingCount} 项待确认</span></div>
            <ul class="pa-uncertain-list">
              <li>${iconMarkup("info")}<span>项目备案（或核准）时间、是否属于 2022 年后完工或在建、已完成投资是否达到 70%，需查看项目材料。</span></li>
              <li>${iconMarkup("info")}<span>财务、信用、安全生产及其他省级财政资金情况为企业自述，需由主管部门核验。</span></li>
              <li>${iconMarkup("info")}<span>设备更新奖励第三批已截止；后续批次及政策更新未包含在本次快照中，需关注平台最新通知。</span></li>
            </ul>
            <div class="pa-contact-box">
              <div>${iconMarkup("users")}<span><strong>平台政策服务电话</strong>0356-8882654 / 0356-8882653</span></div>
              <div>${iconMarkup("info")}<span>政策疑问可联系平台政策专员；如需政务咨询，也可拨打 12345。</span></div>
            </div>
          </section>

          <div class="pa-result-actions">
            ${
              eligible
                ? `<a class="pa-action-btn pa-action-btn--primary" href="${PROJECT_ASSISTANT_URL}">${iconMarkup("arrow-right")}${primaryLabel}</a>`
                : `<span class="pa-action-disabled">${iconMarkup("alert")}暂不建议直接申报</span>`
            }
            <button class="pa-action-btn" type="button" data-pa-transfer>${iconMarkup("users")}转人工</button>
            <button class="pa-action-btn" type="button" data-pa-save>${iconMarkup("file")}保存材料清单</button>
          </div>
          <p class="pa-action-note">人工转办入口与政府工作人员联系方式始终可见；AI 仅提供政策解读与申报准备参考。</p>
        </article>

        <div class="pa-excluded">
          <div class="pa-excluded-head">
            <div><h6>相关但已截止</h6><span>标记失效 · 不进入推荐结果</span></div>
            <button class="pa-source-link" type="button" data-source="device">查看原文依据 ${iconMarkup("arrow-up-right")}</button>
          </div>
          <div class="pa-excluded-row">
            <div>
              <strong>${escapeHtml(POLICIES.device.title)}</strong>
              <span>${escapeHtml(POLICIES.device.docNo)} · 申报截止 2024-07-20</span>
            </div>
            <span class="pa-expired-badge">已截止</span>
          </div>
          <p>${escapeHtml(equipmentNote)} 该奖励资金属于事后奖励，本次仅作方向参考；如后续批次开放，可再按最新通知核对。</p>
        </div>

        <div class="pa-disclaimer">
          ${iconMarkup("alert")}
          <p><strong>政策解读仅作申报准备参考，不代表官方审核结果，不保证申报成功或补贴到账。</strong>实际申报前请核对政策最新版本、有效期和主管部门要求。</p>
        </div>
      </div>`;
  };

  const generateResult = async () => {
    if (!chat) return;
    state.generating = true;
    const runId = ++state.runId;
    const progress = appendMessage(`
      <div class="pa-msg pa-msg--ai">
        <div class="pa-progress" role="status" aria-live="polite">
          <div class="pa-progress-title">${iconMarkup("sparkles")}正在解读你的政策问题…</div>
          ${STEPS.map(
            (step, index) => `
              <div class="pa-progress-step" data-pa-step="${index}">
                <span class="pa-step-dot" aria-hidden="true"></span>
                <span>${escapeHtml(step.label)}</span>
                <span class="pa-step-detail">等待处理</span>
              </div>`
          ).join("")}
        </div>
      </div>`);
    scrollChatToBottom();

    const progressBox = $(".pa-progress", progress);
    for (let index = 0; index < STEPS.length; index += 1) {
      if (runId !== state.runId) return;
      const step = $(`[data-pa-step="${index}"]`, progressBox);
      step.classList.add("is-active");
      $(".pa-progress-title", progressBox).innerHTML = `${iconMarkup("sparkles")}${escapeHtml(STEPS[index].running)}`;
      await wait(STEPS[index].ms * motionFactor);
      if (runId !== state.runId) return;
      step.classList.remove("is-active");
      step.classList.add("is-done");
      $(".pa-step-dot", step).innerHTML = iconMarkup("check");
      $(".pa-step-detail", step).textContent = STEPS[index].detail;
    }

    await wait(250 * motionFactor);
    if (runId !== state.runId) return;
    state.generating = false;
    const verdict = getVerdict();
    if (progress) progress.remove();
    chat.insertAdjacentHTML("beforeend", `<div class="pa-result-wrap">${buildRows(verdict)}</div>`);
    const techDoc = $('.pa-doc-card[data-source="tech"]');
    if (techDoc) techDoc.classList.add("is-reviewed");
    const deviceDoc = $('.pa-doc-card[data-source="device"]');
    if (deviceDoc) deviceDoc.classList.add("is-reviewed");
    state.stage = "result";
    window.requestAnimationFrame(() => {
      const result = $(".pa-result-wrap", chat);
      if (!result) return;
      const chatRect = chat.getBoundingClientRect();
      const resultRect = result.getBoundingClientRect();
      chat.scrollTop += resultRect.top - chatRect.top - 8;
    });
  };

  /* -----------------------------------------------------------------------
   * Actions after result
   * --------------------------------------------------------------------- */
  const handleTransfer = () => {
    if (state.transferred) return;
    state.transferred = true;
    toast.classList.remove("is-visible");
    const button = $("[data-pa-transfer]", chat);
    if (button) {
      button.disabled = true;
      button.innerHTML = `${iconMarkup("check")}已转人工`;
    }
    appendMessage(`
      <div class="pa-handoff">
        <span class="pa-handoff-icon">${iconMarkup("users")}</span>
        <div>
          <strong>已记录转人工请求</strong>
          <p>平台政策服务电话：<a href="tel:03568882654">0356-8882654</a> / <a href="tel:03568882653">0356-8882653</a>。请向政策专员说明企业情况与本轮问题，由人工进一步确认。</p>
          <small>演示环境不会真实转接；实际服务请通过平台电话联系。</small>
        </div>
      </div>`);
    scrollChatToBottom();
  };

  const handleSave = () => {
    if (state.saved) {
      showToast("材料清单已在本轮演示中保存");
      return;
    }
    state.saved = true;
    const button = $("[data-pa-save]", chat);
    if (button) {
      button.classList.add("is-saved");
      button.innerHTML = `${iconMarkup("check-circle")}已保存材料清单`;
    }
    showToast("材料清单已保存（演示，不会上传服务器）");
  };

  const updateMaterialProgress = () => {
    const boxes = $$("[data-pa-material]", chat);
    const checked = boxes.filter((box) => box.checked).length;
    const progress = $("#pa-material-progress", chat);
    if (progress) progress.textContent = `已准备 ${checked} / ${boxes.length}`;
  };

  /* -----------------------------------------------------------------------
   * Source modal
   * --------------------------------------------------------------------- */
  const openSource = (id, trigger) => {
    const source = POLICIES[id];
    if (!source || !sourceModal) return;
    state.lastFocus = trigger || document.activeElement;
    sourceTitle.textContent = source.fullTitle;
    sourceMeta.textContent = `${source.docNo} · ${source.department} · 发布 ${source.publishDate} · 申报截止 ${source.deadline} · ${source.pages}`;
    sourceExcerpts.innerHTML = source.excerpts
      .map(
        (excerpt) => `
          <div class="pa-excerpt">
            <span>${escapeHtml(excerpt.label)}</span>
            <blockquote>${escapeHtml(excerpt.text)}</blockquote>
          </div>`
      )
      .join("");
    sourceLink.href = `${POLICY_PDF_URL}#page=${source.pdfPage}`;
    sourceModal.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => sourceClose.focus());
  };

  const closeSource = () => {
    if (!sourceModal || sourceModal.hidden) return;
    sourceModal.hidden = true;
    document.body.style.overflow = "";
    if (state.lastFocus && typeof state.lastFocus.focus === "function") state.lastFocus.focus();
  };

  /* -----------------------------------------------------------------------
   * Reset
   * --------------------------------------------------------------------- */
  const resetDemo = () => {
    state.runId += 1;
    state.stage = "idle";
    state.question = "";
    state.answers = { equipment: null, digital: null, basic: null };
    state.generating = false;
    state.saved = false;
    state.transferred = false;
    state.lastFocus = null;
    toast.classList.remove("is-visible");
    closeSource();
    document.body.style.overflow = "";
    $$(".pa-doc-card").forEach((card) => card.classList.remove("is-reviewed"));
    renderProfile(false);
    renderWelcome();
  };

  /* -----------------------------------------------------------------------
   * Event delegation
   * --------------------------------------------------------------------- */
  document.addEventListener("click", (event) => {
    const starter = event.target.closest("[data-pa-starter]");
    if (starter) {
      const input = $("#pa-question", chat);
      if (input) {
        input.value = DEFAULT_QUESTION;
        input.focus();
      }
      return;
    }

    if (event.target.closest("#pa-send-btn")) {
      startConversation();
      return;
    }

    const answer = event.target.closest("[data-pa-answer]");
    if (answer) {
      handleAnswer(answer.dataset.paAnswer, answer.dataset.value, answer.dataset.label);
      return;
    }

    const sourceTrigger = event.target.closest("[data-source]");
    if (sourceTrigger) {
      openSource(sourceTrigger.dataset.source, sourceTrigger);
      return;
    }

    if (event.target.closest("[data-pa-transfer]")) {
      handleTransfer();
      return;
    }

    if (event.target.closest("[data-pa-save]")) {
      handleSave();
      return;
    }

    if (event.target.closest("[data-close-source]") || event.target.closest("#pa-source-close")) {
      closeSource();
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches && event.target.matches("[data-pa-material]")) updateMaterialProgress();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sourceModal && !sourceModal.hidden) {
      closeSource();
      return;
    }
    const input = event.target;
    if (input && input.id === "pa-question" && (event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      startConversation();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDemo();
      showToast("演示已重置，可重新体验政策解读");
    });
  }

  /* -----------------------------------------------------------------------
   * Initial state
   * --------------------------------------------------------------------- */
  renderProfile(false);
  resetDemo();
})();
