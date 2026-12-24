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
  const parseAmount = (value) => parseFloat(String(value ?? "").replace(/[^\d.-]/g, ""));
  const fixed = (value) => (Number.isFinite(value) ? value.toFixed(2) : "—");
  const whole = (value) => (Number.isFinite(value) ? value.toFixed(0) : "—");

  /* -----------------------------------------------------------------------
   * Demo data — all numbers are illustrative, not official reporting data.
   * --------------------------------------------------------------------- */
  const PREV = {
    monthLabel: "上月（8 月）",
    revenueMonth: 620,
    revenueYtd: 1960,
    electricityYtd: 94.4
  };

  const EVIDENCE = {
    revenueMonth: 420,
    profitMonth: 36.5,
    taxMonth: 18.6,
    employees: 82,
    wageMonth: 56.4,
    electricityMonth: 18.2
  };

  const PREFILL_VALUES = {
    revenueMonth: "486.00",
    revenueYtd: "2446.00",
    operatingCostMonth: "352.00",
    operatingCostYtd: "1718.00",
    profitMonth: "36.50",
    profitYtd: "208.30",
    rdMonth: "28.00",
    rdYtd: "112.00",
    taxMonth: "18.60",
    taxYtd: "96.20",
    employees: "82",
    newHires: "3",
    rdStaff: "12",
    wageMonth: "56.40",
    electricityMonth: "18.20",
    electricityYtd: "115.60",
    waterMonth: "1260.00",
    energyMonth: "42.60",
    basicEmployees: "80",
    legalRep: "张明（示例）",
    regAddress: "晋城市城区示例路 88 号",
    mainProducts: "精密铸件及机械零部件",
    businessStatus: "正常经营",
    contact: "王工（示例）",
    phone: "138****8206"
  };

  const TABLES = [
    {
      id: "operation",
      code: "表 1",
      title: "经营情况表",
      note: "金额单位：万元",
      kind: "matrix",
      rows: [
        { label: "营业收入", month: "revenueMonth", ytd: "revenueYtd" },
        { label: "营业成本", month: "operatingCostMonth", ytd: "operatingCostYtd" },
        { label: "利润总额", month: "profitMonth", ytd: "profitYtd" },
        { label: "研发费用", month: "rdMonth", ytd: "rdYtd" },
        { label: "纳税总额", month: "taxMonth", ytd: "taxYtd" }
      ]
    },
    {
      id: "employment",
      code: "表 2",
      title: "用工与能耗表",
      note: "人数：人；电量：万千瓦时；用水：吨；综合能耗：吨标准煤",
      kind: "list",
      rows: [
        { label: "期末用工人数", key: "employees", unit: "人" },
        { label: "本月新增就业人数", key: "newHires", unit: "人" },
        { label: "研发人员数", key: "rdStaff", unit: "人" },
        { label: "本月工资总额", key: "wageMonth", unit: "万元" },
        { label: "本月用电量", key: "electricityMonth", unit: "万千瓦时" },
        { label: "本年累计用电量", key: "electricityYtd", unit: "万千瓦时" },
        { label: "本月用水量", key: "waterMonth", unit: "吨" },
        { label: "本月综合能耗", key: "energyMonth", unit: "吨标准煤" }
      ]
    },
    {
      id: "basic",
      code: "表 3",
      title: "企业基本情况表",
      note: "月度基础信息",
      kind: "list",
      rows: [
        { label: "期末用工人数", key: "basicEmployees", unit: "人" },
        { label: "法定代表人", key: "legalRep", unit: "" },
        { label: "注册地址", key: "regAddress", unit: "" },
        { label: "主营产品", key: "mainProducts", unit: "" },
        { label: "经营状态", key: "businessStatus", unit: "" },
        { label: "联系人", key: "contact", unit: "" },
        { label: "联系电话", key: "phone", unit: "" }
      ]
    }
  ];

  const FIELD_LABELS = {};
  TABLES.forEach((table) => {
    table.rows.forEach((row) => {
      if (row.month) {
        FIELD_LABELS[row.month] = `${row.label}（本月数）`;
        FIELD_LABELS[row.ytd] = `${row.label}（本年累计）`;
      } else {
        FIELD_LABELS[row.key] = row.label;
      }
    });
  });
  const TEXT_FIELDS = new Set(["legalRep", "regAddress", "mainProducts", "businessStatus", "contact", "phone"]);
  const NUMERIC_FIELDS = Object.keys(FIELD_LABELS).filter((key) => !TEXT_FIELDS.has(key));

  const UPLOADS = [
    { id: "profitSheet", name: "2024年9月利润表.png", type: "图片", icon: "image", extracted: "营业收入 420.00 · 营业成本 352.00 · 利润总额 36.50 · 研发费用 28.00（万元）" },
    { id: "payroll", name: "2024年9月工资表.xlsx", type: "表格", icon: "table", extracted: "期末用工 82 人 · 新增就业 3 人 · 研发人员 12 人 · 工资 56.40 万元" },
    { id: "taxReturn", name: "2024年9月纳税申报表.pdf", type: "PDF", icon: "file", extracted: "本月纳税 18.60 万元" },
    { id: "powerBill", name: "2024年9月电费发票.jpg", type: "图片", icon: "image", extracted: "本月用电 18.20 万千瓦时" },
    { id: "utilityLedger", name: "2024年9月用水与能耗台账.xlsx", type: "表格", icon: "table", extracted: "本月用水 1,260 吨 · 综合能耗 42.60 吨标准煤" }
  ];

  const PREVIOUS_MONTHS = ["4 月", "5 月", "6 月", "7 月", "8 月", "9 月", "10 月"];
  const EXAMPLE_REASON = "8 月集中交付确认收入较多，9 月部分订单验收延后至 10 月，导致本月营业收入环比下降。";

  const STEPS_PREFILL = [
    { running: "正在读取本月表样与上月已审定数据…", label: "读取本月表样与上月数据", detail: "3 张表 · 25 个字段", ms: 430 },
    { running: "正在识别上传的图片与表格资料…", label: "识别图片与表格资料", detail: "5 份资料 · 提取 12 项指标", ms: 520 }
  ];

  const STEPS_REVIEW = [
    { running: "正在检查表间勾稽与必填项…", label: "表间一致性检查", detail: "3 张表 · 25 项指标", ms: 450 },
    { running: "正在核对跨月累计与环比波动…", label: "跨月累计与环比检查", detail: "对比上月已审定数据", ms: 480 },
    { running: "正在比对填报值与上传凭证…", label: "凭证一致性检查", detail: "5 份上传资料", ms: 450 }
  ];

  /* -----------------------------------------------------------------------
   * State
   * --------------------------------------------------------------------- */
  const initialFields = () => {
    const fields = {};
    Object.keys(FIELD_LABELS).forEach((key) => { fields[key] = ""; });
    return fields;
  };

  const state = {
    prefilled: false,
    reviewed: false,
    pass: false,
    dirty: false,
    generating: false,
    round: 0,
    voucherMode: null,
    explanation: "",
    submitted: false,
    approved: false,
    activeTab: "tables",
    fields: initialFields(),
    runId: 0
  };

  const chat = $("#dr-chat");
  const assistantStatus = $("#dr-assistant-status");
  const tableSections = $("#dr-table-sections");
  const tableHint = $("#dr-table-hint");
  const uploadList = $("#dr-upload-list");
  const overallStatus = $("#dr-overall-status");
  const statusText = $("#dr-status-text");
  const streakCount = $("#dr-streak-count");
  const streakDots = $("#dr-streak-dots");
  const streakNote = $("#dr-streak-note");
  const toast = $("#dr-toast");
  const resetBtn = $("#dr-reset-btn");
  const tabs = $$("[data-dr-tab]");
  const panels = { tables: $("#dr-panel-tables"), uploads: $("#dr-panel-uploads") };

  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  };

  /* -----------------------------------------------------------------------
   * Checks
   * --------------------------------------------------------------------- */
  const getCrossTableState = () => {
    const a = parseAmount(state.fields.employees);
    const b = parseAmount(state.fields.basicEmployees);
    return { resolved: Number.isFinite(a) && Number.isFinite(b) && a === b, a, b };
  };

  const getCumulativeState = (kind) => {
    if (kind === "electricity") {
      const month = parseAmount(state.fields.electricityMonth);
      const ytd = parseAmount(state.fields.electricityYtd);
      const expected = PREV.electricityYtd + month;
      return { resolved: Number.isFinite(month) && Number.isFinite(ytd) && Math.abs(ytd - expected) < 0.01, month, ytd, expected, prev: PREV.electricityYtd };
    }
    const month = parseAmount(state.fields.revenueMonth);
    const ytd = parseAmount(state.fields.revenueYtd);
    const expected = PREV.revenueYtd + month;
    return { resolved: Number.isFinite(month) && Number.isFinite(ytd) && Math.abs(ytd - expected) < 0.01, month, ytd, expected, prev: PREV.revenueYtd };
  };

  const getVoucherState = () => {
    const amount = parseAmount(state.fields.revenueMonth);
    if (state.voucherMode === "form") {
      return { resolved: true, mode: "form", amount: Number.isFinite(amount) ? amount : PREFILL_VALUES.revenueMonth, diff: Math.abs(486 - EVIDENCE.revenueMonth) };
    }
    const resolved = Number.isFinite(amount) && Math.abs(amount - EVIDENCE.revenueMonth) < 0.01;
    return { resolved, mode: resolved ? "evidence" : "none", amount, diff: Number.isFinite(amount) ? Math.abs(amount - EVIDENCE.revenueMonth) : null };
  };

  const getAnomalyState = () => {
    const current = parseAmount(state.fields.revenueMonth);
    if (!Number.isFinite(current)) return { flagged: false, resolved: true, change: null, current };
    const change = ((current - PREV.revenueMonth) / PREV.revenueMonth) * 100;
    const flagged = Math.abs(change) >= 20;
    return { flagged, resolved: !flagged || Boolean(state.explanation.trim()), change, current };
  };

  const getIssues = () => {
    const issues = [];
    const invalid = NUMERIC_FIELDS.filter((key) => !Number.isFinite(parseAmount(state.fields[key])));
    if (invalid.length) {
      issues.push({ id: "format", type: "format", invalid });
    }
    if (invalid.length === 0) {
      const cross = getCrossTableState();
      if (!cross.resolved) issues.push({ id: "crossTable", type: "crossTable", cross });
      const cumRevenue = getCumulativeState("revenue");
      if (!cumRevenue.resolved) issues.push({ id: "cumRevenue", type: "cumulative", kind: "revenue", data: cumRevenue });
      const cumElec = getCumulativeState("electricity");
      if (!cumElec.resolved) issues.push({ id: "cumElectricity", type: "cumulative", kind: "electricity", data: cumElec });
      const voucher = getVoucherState();
      if (!voucher.resolved) issues.push({ id: "voucher", type: "voucher", data: voucher });
      const anomaly = getAnomalyState();
      if (anomaly.flagged && !anomaly.resolved) issues.push({ id: "anomaly", type: "anomaly", data: anomaly });
    }
    return issues;
  };

  const getFlaggedFields = () => {
    if (!state.reviewed) return new Set();
    const flagged = new Set();
    NUMERIC_FIELDS.forEach((key) => {
      if (!Number.isFinite(parseAmount(state.fields[key]))) flagged.add(key);
    });
    const cross = getCrossTableState();
    if (!cross.resolved) {
      flagged.add("employees");
      flagged.add("basicEmployees");
    }
    if (!getCumulativeState("revenue").resolved) flagged.add("revenueYtd");
    if (!getCumulativeState("electricity").resolved) flagged.add("electricityYtd");
    if (!getVoucherState().resolved) flagged.add("revenueMonth");
    const anomaly = getAnomalyState();
    if (anomaly.flagged && !anomaly.resolved) flagged.add("revenueMonth");
    return flagged;
  };

  /* -----------------------------------------------------------------------
   * Rendering: tabs, tables, uploads, streak
   * --------------------------------------------------------------------- */
  const setActiveTab = (name) => {
    if (!panels[name]) return;
    state.activeTab = name;
    tabs.forEach((tab) => {
      const active = tab.dataset.drTab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, panel]) => { panel.hidden = key !== name; });
  };

  const renderTables = () => {
    if (!tableSections) return;
    const disabled = !state.prefilled || state.submitted;
    const flagged = getFlaggedFields();
    const input = (key, label) => {
      const isFlagged = flagged.has(key);
      const value = state.prefilled ? state.fields[key] : "";
      const placeholder = state.prefilled ? "请填写" : "等待预填";
      return `<input class="dr-cell-input${isFlagged ? " is-flagged" : ""}" type="text" data-dr-field="${key}" value="${escapeHtml(value)}" aria-label="${escapeHtml(label)}" placeholder="${placeholder}"${disabled ? " disabled" : ""}${isFlagged ? ' aria-invalid="true"' : ""}>`;
    };
    tableSections.innerHTML = TABLES.map((table) => {
      if (table.kind === "matrix") {
        return `
          <section class="dr-table-card" aria-label="${escapeHtml(table.title)}">
            <div class="dr-table-head">
              <div><span class="dr-table-code">${escapeHtml(table.code)}</span><h4>${escapeHtml(table.title)}</h4><p>${escapeHtml(table.note)}</p></div>
            </div>
            <div class="dr-data-head" aria-hidden="true"><span>指标</span><span>本月数</span><span>本年累计</span></div>
            <div class="dr-data-rows">
              ${table.rows.map((row) => {
                const rowFlag = flagged.has(row.month) || flagged.has(row.ytd);
                return `
                  <div class="dr-data-row dr-data-row--matrix${rowFlag ? " is-flagged" : ""}">
                    <span class="dr-cell-label">${escapeHtml(row.label)}</span>
                    <span class="dr-cell">${input(row.month, FIELD_LABELS[row.month])}</span>
                    <span class="dr-cell">${input(row.ytd, FIELD_LABELS[row.ytd])}</span>
                  </div>`;
              }).join("")}
            </div>
          </section>`;
      }
      return `
        <section class="dr-table-card" aria-label="${escapeHtml(table.title)}">
          <div class="dr-table-head">
            <div><span class="dr-table-code">${escapeHtml(table.code)}</span><h4>${escapeHtml(table.title)}</h4><p>${escapeHtml(table.note)}</p></div>
          </div>
          <div class="dr-data-rows">
            ${table.rows.map((row) => {
              const rowFlag = flagged.has(row.key);
              return `
                <div class="dr-data-row dr-data-row--list${rowFlag ? " is-flagged" : ""}">
                  <span class="dr-cell-label">${escapeHtml(row.label)}</span>
                  <span class="dr-cell dr-cell--single">${input(row.key, FIELD_LABELS[row.key])}${row.unit ? `<em>${escapeHtml(row.unit)}</em>` : ""}</span>
                </div>`;
            }).join("")}
          </div>
        </section>`;
    }).join("");

    if (tableHint) {
      tableHint.textContent = !state.prefilled
        ? "等待预填：可先查看上传资料，或点击右侧「开始预填」。"
        : state.reviewed
          ? "已生成校验结果，修改字段后请重新校验。"
          : "资料中的指标已反显，核对后可开始数据校验。";
    }
  };

  const refreshFlagStyles = () => {
    if (!tableSections) return;
    const flagged = getFlaggedFields();
    $$("[data-dr-field]", tableSections).forEach((field) => {
      const isFlagged = flagged.has(field.dataset.drField);
      field.classList.toggle("is-flagged", isFlagged);
      if (isFlagged) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    });
    $$(".dr-data-row", tableSections).forEach((row) => {
      const isFlagged = $$("[data-dr-field]", row).some((field) => flagged.has(field.dataset.drField));
      row.classList.toggle("is-flagged", isFlagged);
    });
  };

  const renderUploads = () => {
    if (!uploadList) return;
    uploadList.innerHTML = UPLOADS.map((file) => `
      <li class="dr-upload-item">
        <span class="dr-upload-icon dr-upload-icon--${escapeHtml(file.type === "表格" ? "table" : file.type === "PDF" ? "pdf" : "image")}">${iconMarkup(file.icon)}</span>
        <div class="dr-upload-copy">
          <div class="dr-upload-name"><strong>${escapeHtml(file.name)}</strong><span class="dr-upload-type">${escapeHtml(file.type)}</span></div>
          <p><span>AI 识别</span>${escapeHtml(file.extracted)}</p>
        </div>
        <span class="dr-upload-status">${iconMarkup("check")}已识别</span>
      </li>`).join("");
  };

  const updateStreak = () => {
    const passed = state.approved ? 6 : 5;
    if (streakCount) streakCount.textContent = String(passed);
    if (!streakDots) return;
    streakDots.innerHTML = PREVIOUS_MONTHS.map((month, index) => {
      let cls = "";
      let mark = "";
      if (index < passed) {
        cls = "is-done";
        mark = iconMarkup("check");
      } else if (index === passed && !state.approved) {
        cls = "is-current";
        mark = "6";
      } else {
        cls = "is-next";
        mark = String(index + 1);
      }
      return `<li class="dr-streak-dot ${cls}" aria-label="${month} ${index < passed ? "已通过" : index === passed && !state.approved ? "待提交" : "待开始"}"><span class="dr-dot-mark">${mark}</span><small>${month}</small></li>`;
    }).join("");
    if (streakNote) {
      if (state.approved) {
        streakNote.textContent = "已连续通过 6 / 7 个月；10 月为第 7 个月，审核通过后可达成连续 7 个月。";
      } else if (state.submitted) {
        streakNote.textContent = "本月数据已提交，等待平台审核；通过后连续通过进度将更新为 6 / 7。";
      } else {
        streakNote.textContent = "本月为第 6 个月；审核通过后为 6 / 7，距离连续 7 个月还差 1 个月。";
      }
    }
  };

  const updateOverallStatus = () => {
    if (!overallStatus || !statusText) return;
    let text = "待预填";
    let tone = "idle";
    if (state.approved) {
      text = "审核通过（演示）";
      tone = "ok";
    } else if (state.submitted) {
      text = "待平台审核（演示）";
      tone = "pending";
    } else if (state.generating) {
      text = "处理中…";
      tone = "busy";
    } else if (state.reviewed) {
      if (state.pass && !state.dirty) {
        text = "可以提交";
        tone = "ok";
      } else if (state.dirty) {
        text = "已补正 · 待重新校验";
        tone = "dirty";
      } else {
        text = "有异常待确认";
        tone = "warn";
      }
    } else if (state.prefilled) {
      text = "已预填 · 待校验";
      tone = "ready";
    }
    statusText.textContent = text;
    overallStatus.className = `dr-overall-status is-${tone}`;
  };

  /* -----------------------------------------------------------------------
   * Chat helpers
   * --------------------------------------------------------------------- */
  const scrollChatToBottom = () => {
    if (!chat) return;
    window.requestAnimationFrame(() => { chat.scrollTop = chat.scrollHeight; });
  };

  const appendMessage = (html) => {
    if (!chat) return null;
    chat.insertAdjacentHTML("beforeend", html);
    return chat.lastElementChild;
  };

  const scrollChatToElement = (element) => {
    if (!chat || !element) return;
    window.requestAnimationFrame(() => {
      const chatRect = chat.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const target = chat.scrollTop + elementRect.top - chatRect.top - 6;
      chat.scrollTo({ top: target, behavior: "instant" });
    });
  };

  const progressTemplate = (steps, title) => `
    <div class="dr-msg dr-msg--ai">
      <div class="dr-progress" role="status" aria-live="polite">
        <div class="dr-progress-title">${iconMarkup("sparkles")}${escapeHtml(title)}</div>
        ${steps.map((step, index) => `
          <div class="dr-progress-step" data-dr-step="${index}">
            <span class="dr-step-dot" aria-hidden="true"></span>
            <span>${escapeHtml(step.label)}</span>
            <span class="dr-step-detail">等待处理</span>
          </div>`).join("")}
      </div>
    </div>`;

  const runProgress = async (steps, title, runId) => {
    const wrapper = appendMessage(progressTemplate(steps, title));
    const box = $(".dr-progress", wrapper);
    scrollChatToBottom();
    for (let index = 0; index < steps.length; index += 1) {
      if (runId !== state.runId) return { interrupted: true, wrapper };
      const step = $(`[data-dr-step="${index}"]`, box);
      step.classList.add("is-active");
      $(".dr-progress-title", box).innerHTML = `${iconMarkup("sparkles")}${escapeHtml(steps[index].running)}`;
      await wait(steps[index].ms * motionFactor);
      if (runId !== state.runId) return { interrupted: true, wrapper };
      step.classList.remove("is-active");
      step.classList.add("is-done");
      $(".dr-step-dot", step).innerHTML = iconMarkup("check");
      $(".dr-step-detail", step).textContent = steps[index].detail;
    }
    await wait(220 * motionFactor);
    return { interrupted: runId !== state.runId, wrapper };
  };

  const renderWelcome = () => {
    if (!chat) return;
    assistantStatus.textContent = "在线 · 已读取上月数据";
    chat.innerHTML = `
      <div class="dr-msg dr-msg--ai">
        <div class="dr-bubble">
          <p>已进入 <strong>2024 年 9 月</strong>数据报送，本月是连续第 <strong>6 个月</strong>填报。</p>
          <p>平台已有企业画像和上月已审定数据，并检测到 <strong>5 份上传资料</strong>（图片 2、表格 2、PDF 1）。可以开始预填，把可复用数据带入三张月报表。</p>
        </div>
      </div>
      <div class="dr-context-chips">
        <span class="dr-context-chip">${iconMarkup("clock")}填报月份 2024-09</span>
        <span class="dr-context-chip">${iconMarkup("target")}连续通过 5 / 7</span>
        <span class="dr-context-chip">${iconMarkup("table")}3 张表 · 25 个字段</span>
        <span class="dr-context-chip">${iconMarkup("image")}5 份资料待识别</span>
      </div>
      <div class="dr-chat-actions">
        <button class="dr-btn dr-btn--primary" type="button" data-dr-action="prefill">${iconMarkup("sparkles")}开始预填本月数据</button>
      </div>
      <p class="dr-step-note">预填不会写入官方系统，也不会改动历史已审定数据。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Prefill
   * --------------------------------------------------------------------- */
  const prefillData = async () => {
    if (state.generating || state.prefilled) return;
    state.generating = true;
    updateOverallStatus();
    const runId = ++state.runId;
    $$("[data-dr-action]", chat).forEach((button) => { button.disabled = true; });
    const result = await runProgress(STEPS_PREFILL, "正在预填本月数据表…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.fields = { ...PREFILL_VALUES };
    state.prefilled = true;
    state.generating = false;
    state.dirty = false;
    renderTables();
    updateOverallStatus();
    appendMessage(`
      <div class="dr-msg dr-msg--ai">
        <div class="dr-bubble">
          <p>已完成预填：从企业画像、上月已审定数据和 5 份上传资料中反显 <strong>25 个字段</strong>。</p>
          <p>识别到 12 项资料指标，营业成本 352.00、研发费用 28.00、新增就业 3 人、研发人员 12 人、用水 1,260 吨、综合能耗 42.60 吨标准煤等已直接反显。营业收入识别值 420.00 与平台暂存值 486.00 不一致，暂保留原值，下一步请你确认。</p>
          <p>还有 4 项校验提示，点击开始数据校验查看完整结果。</p>
        </div>
      </div>
      <div class="dr-chat-actions">
        <button class="dr-btn dr-btn--primary" type="button" data-dr-action="review">${iconMarkup("search")}开始数据校验</button>
      </div>`);
    scrollChatToBottom();
  };

  /* -----------------------------------------------------------------------
   * Review
   * --------------------------------------------------------------------- */
  const issueActionButton = (label, fix, value, primary = false) =>
    `<button class="dr-mini-btn${primary ? " dr-mini-btn--primary" : ""}" type="button" data-dr-fix="${fix}"${value === undefined ? "" : ` data-value="${escapeHtml(value)}"`}>${escapeHtml(label)}</button>`;

  const issueTemplate = (issue, index) => {
    if (issue.id === "format") {
      const labels = issue.invalid.map((key) => FIELD_LABELS[key]).join("、");
      return `
        <li class="dr-issue" data-dr-issue="format">
          <span class="dr-issue-icon">${iconMarkup("alert")}</span>
          <div><strong>有 ${issue.invalid.length} 项数值未填写或格式不正确</strong><p>${escapeHtml(labels)}</p><small>校验规则：数值字段须填写有效数字；请在左侧对应表格中修正后再重新校验。</small><p class="dr-issue-resolution" hidden></p></div>
        </li>`;
    }
    if (issue.type === "crossTable") {
      return `
        <li class="dr-issue" data-dr-issue="crossTable">
          <span class="dr-issue-icon">${iconMarkup("alert")}</span>
          <div>
            <strong>跨表不一致：期末用工人数</strong>
            <p>企业基本情况表填 <b>${whole(issue.cross.b)} 人</b>，用工与能耗表填 <b>${whole(issue.cross.a)} 人</b>；上传的工资表识别结果为 <b>82 人</b>。请确认以哪份为准。</p>
            <small>校验规则：同一指标在不同表之间应保持一致。</small>
            <div class="dr-issue-actions">${issueActionButton("采用 82 人并同步基本情况表", "crossTable", "82", true)}${issueActionButton("保留 80 人并同步用工表", "crossTable", "80")}</div>
            <p class="dr-issue-resolution" hidden></p>
          </div>
        </li>`;
    }
    if (issue.type === "cumulative") {
      const d = issue.data;
      const isElec = issue.kind === "electricity";
      const name = isElec ? "本年累计用电量" : "本年累计营业收入";
      const unit = isElec ? "万千瓦时" : "万元";
      return `
        <li class="dr-issue" data-dr-issue="${escapeHtml(issue.id)}">
          <span class="dr-issue-icon">${iconMarkup("alert")}</span>
          <div>
            <strong>跨月累计不一致：${name}</strong>
            <p>上月累计 <b>${fixed(d.prev)}</b> + 本月 <b>${fixed(d.month)}</b> = <b>${fixed(d.expected)}</b> ${unit}，表内填 <b>${fixed(d.ytd)}</b>，相差 <b>${fixed(Math.abs(d.ytd - d.expected))}</b> ${unit}。</p>
            <small>校验规则：上月累计 + 本月数 = 本年累计；只更新本期累计，不修改历史已审定数。</small>
            <div class="dr-issue-actions">${issueActionButton(`按 ${fixed(d.prev)} + ${fixed(d.month)} 更新为 ${fixed(d.expected)}`, issue.id)}</div>
            <p class="dr-issue-resolution" hidden></p>
          </div>
        </li>`;
    }
    if (issue.type === "voucher") {
      return `
        <li class="dr-issue dr-issue--conflict" data-dr-issue="voucher">
          <span class="dr-issue-icon">${iconMarkup("alert")}</span>
          <div>
            <strong>凭证不一致：本月营业收入</strong>
            <p>经营情况表填 <b>${fixed(issue.data.amount)} 万元</b>，上传的利润表图片识别为 <b>420.00 万元</b>，相差 <b>${fixed(issue.data.diff)} 万元</b>。请确认以哪份为准。</p>
            <small>校验规则：填报数据应与上传凭证一致；采用利润表金额会同步更新本月营业收入和本年累计（上月累计 1,960.00 + 本月 420.00）。</small>
            <div class="dr-issue-actions">${issueActionButton("采用利润表 420.00 万元并同步累计", "voucher", "evidence", true)}${issueActionButton("保留申报表 486.00 万元，附差异说明", "voucher", "form")}</div>
            <p class="dr-issue-resolution" hidden></p>
          </div>
        </li>`;
    }
    if (issue.type === "anomaly") {
      const change = Math.abs(issue.data.change).toFixed(2);
      const direction = issue.data.change < 0 ? "下降" : "增长";
      return `
        <li class="dr-issue dr-issue--anomaly" data-dr-issue="anomaly">
          <span class="dr-issue-icon">${iconMarkup("chart")}</span>
          <div>
            <strong>环比波动较大：本月营业收入</strong>
            <p>上月 <b>620.00 万元</b>，本月 <b>${fixed(issue.data.current)} 万元</b>，环比${direction} <b>${change}%</b>，超过演示阈值 20%。请填写变动原因。</p>
            <small>校验规则：波动仅作提示，不直接判错；填写合理说明后可继续提交。</small>
            <div class="dr-reason-box">
              <label for="dr-reason">变动原因说明</label>
              <textarea id="dr-reason" class="dr-reason-input" data-dr-reason rows="3" placeholder="请填写本月营业收入变化的主要原因，例如订单交付节奏、客户验收安排等。">${escapeHtml(state.explanation)}</textarea>
              <div class="dr-issue-actions">${issueActionButton("填入示例原因", "anomalyExample")}</div>
            </div>
            <p class="dr-issue-resolution" hidden></p>
          </div>
        </li>`;
    }
    return "";
  };

  const buildReview = (round) => {
    const issues = getIssues();
    const pass = issues.length === 0;
    const crossCount = issues.filter((item) => item.type === "crossTable").length;
    const cumulativeCount = issues.filter((item) => item.type === "cumulative").length;
    const voucherCount = issues.filter((item) => item.type === "voucher").length;
    const anomaly = getAnomalyState();
    const direction = anomaly.change !== null && anomaly.change < 0 ? "下降" : "增长";
    const heading = pass ? "可以提交" : "有异常待确认";
    const intro = pass
      ? `本月 25 项指标已完成表间、跨月、环比与凭证校验。${anomaly.flagged ? "环比波动已补充说明，将随本月数据一并提交审核。" : ""}`
      : `发现 ${issues.length} 项需要企业确认：${[
          crossCount ? `${crossCount} 处跨表不一致` : "",
          cumulativeCount ? `${cumulativeCount} 处跨月累计差异` : "",
          voucherCount ? `${voucherCount} 处凭证不一致` : "",
          anomaly.flagged && !anomaly.resolved ? "1 项环比波动待说明" : "",
          issues.some((item) => item.type === "format") ? "部分数值格式待修正" : ""
        ].filter(Boolean).join("、")}。`;
    const counts = pass
      ? `<span><strong>25</strong> 项已完成校验</span><span><strong>0</strong> 项异常待确认</span><span><strong>${anomaly.flagged ? 1 : 0}</strong> 项已补充说明</span>`
      : `<span><strong>${issues.length}</strong> 项待确认</span>${crossCount ? `<span><strong>${crossCount}</strong> 项跨表不一致</span>` : ""}${cumulativeCount ? `<span><strong>${cumulativeCount}</strong> 项跨月差异</span>` : ""}${voucherCount ? `<span><strong>${voucherCount}</strong> 项凭证差异</span>` : ""}${anomaly.flagged && !anomaly.resolved ? "<span><strong>1</strong> 项波动待说明</span>" : ""}`;
    const explanationDraft =
      pass && anomaly.flagged && state.explanation.trim()
        ? `<div class="dr-explanation-draft">
             <div class="dr-explanation-head">${iconMarkup("edit")}情况说明草稿 <span>请企业确认</span></div>
             <p>2024 年 9 月营业收入 ${fixed(anomaly.current)} 万元，较上月 ${fixed(PREV.revenueMonth)} 万元${direction} ${Math.abs(anomaly.change).toFixed(2)}%，主要原因为：${escapeHtml(state.explanation.trim())}</p>
           </div>`
        : "";
    const voucherReminder =
      pass && getVoucherState().mode === "form"
        ? `<div class="dr-warning-note">${iconMarkup("info")}已按企业确认保留申报表营业收入 486.00 万元，请另附与利润表识别值 420.00 万元的差异说明。</div>`
        : "";
    const actions = pass
      ? `<button class="dr-btn dr-btn--primary" type="button" data-dr-action="submit">${iconMarkup("send")}提交本月数据（演示）</button>
         <button class="dr-btn" type="button" data-dr-action="review">${iconMarkup("refresh")}重新校验</button>
         <button class="dr-btn" type="button" data-dr-action="transfer">${iconMarkup("users")}转审核人员</button>`
      : `<button class="dr-btn dr-btn--primary" type="button" data-dr-action="review">${iconMarkup("refresh")}重新校验</button>
         <button class="dr-btn" type="button" data-dr-action="transfer">${iconMarkup("users")}转审核人员</button>`;

    return `
      <div class="dr-review-wrap">
        <div class="dr-review dr-review--${pass ? "pass" : "warn"}" data-dr-round="${round}">
          <div class="dr-review-head">
            <div>
              <span class="dr-review-label">校验结论 · 第 ${round} 轮</span>
              <h4>${escapeHtml(heading)}</h4>
              <p>${escapeHtml(intro)}</p>
            </div>
            <span class="dr-review-mark" aria-hidden="true">${iconMarkup(pass ? "check-circle" : "alert")}</span>
          </div>
          <div class="dr-review-counts">${counts}</div>
          <section class="dr-review-section">
            <div class="dr-review-title"><h6>${pass ? "校验通过" : "校验结果"}</h6><span>${pass ? "25 项指标" : `${issues.length} 项待处理`}</span></div>
            ${issues.length ? `<ul class="dr-issue-list">${issues.map(issueTemplate).join("")}</ul>` : `<div class="dr-clear">${iconMarkup("check-circle")}填报数据已通过演示校验，未发现未处理的差异项。</div>`}
            ${voucherReminder}
            ${explanationDraft}
          </section>
          <div class="dr-review-actions">${actions}</div>
          <p class="dr-review-footnote">${iconMarkup("info")}以上为演示预检结果，不代表官方审核通过；正式审核与补助资格以主管部门口径为准。</p>
        </div>
      </div>`;
  };

  const runReview = async () => {
    if (!state.prefilled || state.generating || state.submitted || state.approved) return;
    state.generating = true;
    updateOverallStatus();
    const runId = ++state.runId;
    $$("[data-dr-action]", chat).forEach((button) => { button.disabled = true; });
    const result = await runProgress(STEPS_REVIEW, "正在校验本月数据…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.reviewed = true;
    state.dirty = false;
    state.round += 1;
    state.pass = getIssues().length === 0;
    state.generating = false;
    renderTables();
    updateOverallStatus();
    const reviewEl = appendMessage(buildReview(state.round));
    syncResolutionUI();
    scrollChatToElement(reviewEl);
  };

  /* -----------------------------------------------------------------------
   * Corrections
   * --------------------------------------------------------------------- */
  const markDirty = () => {
    if (state.reviewed && !state.submitted && !state.approved) {
      state.dirty = true;
      updateOverallStatus();
    }
  };

  const applyFix = (fix, value) => {
    if (state.submitted || state.approved) return;
    if (fix === "crossTable") {
      if (value === "82") {
        state.fields.basicEmployees = "82";
        showToast("已统一为 82 人，并同步企业基本情况表");
      } else {
        state.fields.employees = "80";
        showToast("已统一为 80 人，并同步用工与能耗表");
      }
    } else if (fix === "voucher") {
      if (value === "evidence") {
        state.fields.revenueMonth = EVIDENCE.revenueMonth.toFixed(2);
        state.fields.revenueYtd = (PREV.revenueYtd + EVIDENCE.revenueMonth).toFixed(2);
        state.voucherMode = null;
        showToast("已采用利润表 420.00 万元，并同步更新营业收入及累计数");
      } else {
        state.voucherMode = "form";
        showToast("已确认保留申报表金额，请另附与利润表的差异说明");
      }
    } else if (fix === "cumElectricity") {
      const d = getCumulativeState("electricity");
      if (Number.isFinite(d.expected)) {
        state.fields.electricityYtd = d.expected.toFixed(2);
        showToast("已按上月累计 + 本月数更新本年累计用电量");
      }
    } else if (fix === "cumRevenue") {
      const d = getCumulativeState("revenue");
      if (Number.isFinite(d.expected)) {
        state.fields.revenueYtd = d.expected.toFixed(2);
        showToast("已按上月累计 + 本月数更新本年累计营业收入");
      }
    } else if (fix === "anomalyExample") {
      state.explanation = EXAMPLE_REASON;
      $$("[data-dr-reason]").forEach((textarea) => { textarea.value = EXAMPLE_REASON; });
      showToast("已填入示例原因，可按实际情况修改");
    }
    renderTables();
    markDirty();
    syncResolutionUI();
  };

  const syncResolutionUI = () => {
    const cross = getCrossTableState();
    $$("[data-dr-fix='crossTable']", chat).forEach((button) => {
      const selected = String(parseAmount(state.fields.employees)) === button.dataset.value;
      button.disabled = cross.resolved;
      button.classList.toggle("is-selected", cross.resolved && selected);
      const issue = button.closest(".dr-issue");
      if (issue && cross.resolved) {
        issue.classList.add("is-resolved");
        const note = $(".dr-issue-resolution", issue);
        if (note) { note.hidden = false; note.textContent = `已统一为 ${whole(cross.a)} 人，两张表保持一致。`; }
      }
    });

    const voucher = getVoucherState();
    $$("[data-dr-fix='voucher']", chat).forEach((button) => {
      const selected =
        (button.dataset.value === "evidence" && voucher.resolved && voucher.mode === "evidence") ||
        (button.dataset.value === "form" && voucher.resolved && voucher.mode === "form");
      button.disabled = voucher.resolved;
      button.classList.toggle("is-selected", selected);
      const issue = button.closest(".dr-issue");
      if (issue && voucher.resolved) {
        issue.classList.add("is-resolved");
        const note = $(".dr-issue-resolution", issue);
        if (note) {
          note.hidden = false;
          note.textContent = voucher.mode === "form"
            ? "已确认：保留申报表 486.00 万元，请另附与利润表的差异说明。"
            : "已确认：采用利润表 420.00 万元，并同步本年累计为 2,380.00 万元。";
        }
      }
    });

    ["electricity", "revenue"].forEach((kind) => {
      const fixId = kind === "electricity" ? "cumElectricity" : "cumRevenue";
      const issueId = kind === "electricity" ? "cumElectricity" : "cumRevenue";
      const cum = getCumulativeState(kind);
      $$(`[data-dr-issue="${issueId}"]`, chat).forEach((issue) => {
        const button = $("[data-dr-fix]", issue);
        if (cum.resolved) {
          issue.classList.add("is-resolved");
          if (button) { button.disabled = true; button.classList.add("is-selected"); button.textContent = "已按勾稽关系更新"; }
          const note = $(".dr-issue-resolution", issue);
          if (note) { note.hidden = false; note.textContent = `已更新为 ${fixed(cum.expected)}。`; }
        }
      });
    });

    const anomaly = getAnomalyState();
    $$("[data-dr-issue='anomaly']", chat).forEach((issue) => {
      if (anomaly.resolved) {
        issue.classList.add("is-resolved");
        const note = $(".dr-issue-resolution", issue);
        if (note) { note.hidden = false; note.textContent = anomaly.flagged ? "已填写变动原因，重新校验后将生成情况说明草稿。" : "本月营业收入已不在波动提示范围内。"; }
      } else {
        issue.classList.remove("is-resolved");
      }
    });
  };

  /* -----------------------------------------------------------------------
   * Submit, simulated review, transfer
   * --------------------------------------------------------------------- */
  const submitReport = () => {
    if (!state.pass || state.submitted || state.generating) return;
    state.submitted = true;
    toast.classList.remove("is-visible");
    $$('[data-dr-action="submit"], [data-dr-action="review"]', chat).forEach((button) => { button.disabled = true; });
    renderTables();
    updateOverallStatus();
    updateStreak();
    appendMessage(`
      <div class="dr-submit-card">
        <span class="dr-submit-icon">${iconMarkup("send")}</span>
        <div>
          <strong>本月数据已提交平台审核（演示）</strong>
          <p>企业确认版已提交到平台，等待审核人员审核。审核通过后，连续通过进度才会由 5 / 7 更新为 6 / 7。</p>
          <div class="dr-chat-actions">
            <button class="dr-btn dr-btn--primary" type="button" data-dr-action="approve">${iconMarkup("check-circle")}模拟审核通过（演示）</button>
          </div>
          <small>演示操作不会发送到真实平台，也不代表官方审核结论。</small>
        </div>
      </div>`);
    scrollChatToBottom();
  };

  const approveReport = () => {
    if (!state.submitted || state.approved) return;
    state.approved = true;
    $$('[data-dr-action="approve"]', chat).forEach((button) => {
      button.disabled = true;
      button.innerHTML = `${iconMarkup("check")}演示审核已通过`;
    });
    updateOverallStatus();
    updateStreak();
    appendMessage(`
      <div class="dr-approved-card">
        <span class="dr-approved-icon">${iconMarkup("check-circle")}</span>
        <div>
          <span class="dr-approved-label">DEMO · 审核结果模拟</span>
          <h4>审核通过（演示）</h4>
          <p>2024 年 9 月数据已模拟审核通过，连续审核通过进度更新为 <strong>6 / 7 个月</strong>。</p>
          <p>10 月为第 7 个月；若下月继续审核通过，可达成连续 7 个月。请以主管部门正式审核结果和补助政策为准。</p>
        </div>
      </div>`);
    scrollChatToBottom();
  };

  const transferToReviewer = () => {
    toast.classList.remove("is-visible");
    $$('[data-dr-action="transfer"]', chat).forEach((button) => {
      if (!button.disabled) {
        button.disabled = true;
        button.innerHTML = `${iconMarkup("check")}已转审核人员`;
      }
    });
    appendMessage(`
      <div class="dr-handoff">
        <span class="dr-handoff-icon">${iconMarkup("users")}</span>
        <div>
          <strong>已记录转审核人员</strong>
          <p>请准备本月数据表、上传资料及异常波动说明，由平台审核人员进一步确认口径。平台服务电话：<a href="tel:03568882654">0356-8882654</a> / <a href="tel:03568882653">0356-8882653</a>。</p>
          <small>演示环境不会真实转接；实际服务请通过平台正式渠道联系。</small>
        </div>
      </div>`);
    scrollChatToBottom();
  };

  /* -----------------------------------------------------------------------
   * Reset and bindings
   * --------------------------------------------------------------------- */
  const resetDemo = () => {
    state.runId += 1;
    state.prefilled = false;
    state.reviewed = false;
    state.pass = false;
    state.dirty = false;
    state.generating = false;
    state.round = 0;
    state.voucherMode = null;
    state.explanation = "";
    state.submitted = false;
    state.approved = false;
    state.fields = initialFields();
    toast.classList.remove("is-visible");
    renderTables();
    renderUploads();
    updateStreak();
    updateOverallStatus();
    setActiveTab("tables");
    renderWelcome();
  };

  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-dr-tab]");
    if (tab) { setActiveTab(tab.dataset.drTab); return; }
    const action = event.target.closest("[data-dr-action]");
    if (action) {
      const name = action.dataset.drAction;
      if (name === "prefill") prefillData();
      else if (name === "review") runReview();
      else if (name === "submit") submitReport();
      else if (name === "approve") approveReport();
      else if (name === "transfer") transferToReviewer();
      return;
    }
    const fix = event.target.closest("[data-dr-fix]");
    if (fix) applyFix(fix.dataset.drFix, fix.dataset.value);
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (target.matches && target.matches("[data-dr-field]")) {
      const key = target.dataset.drField;
      state.fields[key] = target.value;
      if (key === "revenueMonth") state.voucherMode = null;
      markDirty();
      refreshFlagStyles();
      syncResolutionUI();
    } else if (target.matches && target.matches("[data-dr-reason]")) {
      state.explanation = target.value;
      markDirty();
      syncResolutionUI();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDemo();
      showToast("演示已重置，可重新体验数据报送预检");
    });
  }

  resetDemo();
})();
