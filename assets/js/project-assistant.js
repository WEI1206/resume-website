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

  const PLATFORM_URL = "https://jcsqyfwpt.jcgov.gov.cn/";
  const EVIDENCE_AMOUNT = 488.6;
  const FORM_AMOUNT = 520;

  const PROFILE_FIELDS = [
    { key: "companyName", label: "项目单位", value: "晋城市示例精密制造有限公司", wide: true, tag: "平台画像" },
    { key: "creditCode", label: "统一社会信用代码", value: "91140500MA0****01X", tag: "平台画像" },
    { key: "region", label: "注册地区", value: "晋城市", tag: "平台画像" },
    { key: "industry", label: "所属行业", value: "制造业 · 通用设备制造", tag: "平台画像" },
    { key: "size", label: "企业规模", value: "小微企业 · 成立 3 年 · 80 人", tag: "平台画像" },
    { key: "debt", label: "2023 年度资产负债率", value: "62%", tag: "平台画像" },
    { key: "contact", label: "联系人", value: "王工（示例）", tag: "平台画像" },
    { key: "phone", label: "联系电话", value: "138****8206", tag: "平台画像" },
    { key: "otherFunding", label: "是否已获其他省级财政支持", value: "否", tag: "平台画像" }
  ];

  const PROJECT_FIELDS = [
    { key: "special", label: "申报专项", value: "数字化智能化改造专项", tag: "申报指南" },
    { key: "direction", label: "申报方向", value: "智能化升级", tag: "申报指南" },
    { key: "projectName", label: "项目名称", value: "精密铸件智能生产线升级改造项目", wide: true, tag: "本次申报信息" },
    { key: "period", label: "建设起止时间", value: "2023-03 至 2024-08", tag: "本次申报信息" },
    { key: "projectStatus", label: "项目状态", value: "已完工投产", tag: "本次申报信息" },
    { key: "totalInvestment", label: "项目总投资（万元）", value: "680.00", tag: "本次申报信息" },
    { key: "equipmentInvestment", label: "设备投资（含软硬件投资，万元）", value: "520.00", tag: "本次申报信息", conflictField: true },
    { key: "links", label: "智能制造环节覆盖", value: "4 个环节；其中核心生产环节 3 个", wide: true, tag: "本次申报信息" },
    { key: "content", label: "项目建设内容", value: "对现有精密铸件生产线进行智能化改造，部署工业机器人、智能检测装备与制造执行系统，覆盖生产作业、仓储物流、设备管理、质量管控等环节。", type: "textarea", wide: true, tag: "本次申报信息" },
    { key: "outcome", label: "预期成效", value: "生产效率提升 20%，质量损失率下降 15%", wide: true, tag: "本次申报信息" }
  ];

  const FORM_SECTIONS = [
    { id: "profile", title: "企业信息", note: "平台内已有信息直接反显，可调整", fields: PROFILE_FIELDS },
    { id: "project", title: "项目申报信息", note: "从本次申报登记带入，等待企业确认", fields: PROJECT_FIELDS }
  ];

  const MATERIAL_SEED = [
    { id: "license", name: "营业执照", requirement: "企业法人营业执照或副本复印件", uploaded: true, detail: "已上传 · 平台画像可核对", basis: "申报材料（一）" },
    { id: "financial", name: "2022、2023 年度财务审计报告", requirement: "含资产负债表、利润表、现金流量表", uploaded: true, detail: "已上传，共 2 份", basis: "申报材料（一）" },
    { id: "financialH1", name: "2024 年上半年财务报表", requirement: "指南要求：2022 年全年、2023 年全年、2024 年上半年财务审计报告或财务报表", uploaded: false, basis: "申报材料（一）" },
    { id: "filing", name: "项目备案（或核准）文件", requirement: "项目备案或核准文件复印件，用于核对项目建设时间", uploaded: false, basis: "申报材料（二）" },
    { id: "credit", name: "信用、安全生产及资金筹措证明", requirement: "不在失信名单的印证材料，以及资金筹措证明", uploaded: true, detail: "已上传，共 3 份", basis: "申报材料（三）（四）" },
    { id: "invoice", name: "设备采购合同及发票清单", requirement: "合同、发票与设备实物一致，逐页扫描", uploaded: true, detail: "AI 提取：发票清单合计 488.60 万元", basis: "申报材料（五）" },
    { id: "audit", name: "项目投资专项审计报告", requirement: "有资质机构出具、经监管平台备案赋码的项目投资专项审计报告", uploaded: false, basis: "申报材料（八）3" },
    { id: "smart", name: "智能制造环节建设情况表", requirement: "填报智能制造环节，含核心生产环节；每个环节至少 1 个典型场景", uploaded: true, detail: "已上传 · 填报 4 个环节（核心 3 个）", basis: "申报材料（八）3" }
  ];

  const QUALIFICATION_CHECKS = [
    "晋城市注册的独立法人制造业企业，2023 年度资产负债率 62%（≤85%）",
    "项目 2023 年 3 月开工、2024 年 8 月完工，属于 2022 年 1 月 1 日后完工项目",
    "已完工投产，覆盖 4 个智能制造环节，其中核心生产环节 3 个",
    "未获得其他省级财政资金支持（企业填写：否）"
  ];

  const STEPS_PREFILL = [
    { running: "正在读取申报指南与表样…", label: "读取申报指南与表样", detail: "字段 19 项 · 材料 8 项", ms: 430 },
    { running: "正在带入企业画像与本次申报信息…", label: "带入企业画像与本次申报信息", detail: "可预填 19 个字段", ms: 520 }
  ];

  const STEPS_REVIEW = [
    { running: "正在逐项对照申报条件…", label: "资格自查", detail: "4 项条件", ms: 450 },
    { running: "正在核对材料完整性与格式…", label: "材料完整性检查", detail: "8 项材料", ms: 480 },
    { running: "正在核对金额与时间线…", label: "数据一致性检查", detail: "合同 · 发票 · 申报表", ms: 480 }
  ];

  /* -----------------------------------------------------------------------
   * State
   * --------------------------------------------------------------------- */
  const initialFields = () => {
    const values = {};
    [...PROFILE_FIELDS, ...PROJECT_FIELDS].forEach((field) => {
      values[field.key] = field.value;
    });
    return values;
  };

  const state = {
    prefilled: false,
    reviewed: false,
    pass: false,
    dirty: false,
    conflictMode: null,
    generating: false,
    round: 0,
    transferred: false,
    activeTab: "form",
    fields: initialFields(),
    materials: MATERIAL_SEED.map((item) => ({ ...item })),
    runId: 0
  };

  /* -----------------------------------------------------------------------
   * Elements
   * --------------------------------------------------------------------- */
  const chat = $("#pr-chat");
  const assistantStatus = $("#pr-assistant-status");
  const formSections = $("#pr-form-sections");
  const formHint = $("#pr-form-hint");
  const conflictBox = $("#pr-conflict");
  const materialList = $("#pr-material-list");
  const materialBadge = $("#pr-material-badge");
  const overallStatus = $("#pr-overall-status");
  const statusText = $("#pr-status-text");
  const resetBtn = $("#pr-reset-btn");
  const toast = $("#pr-toast");
  const tabs = $$(".pr-tab");
  const panels = { form: $("#pr-panel-form"), materials: $("#pr-panel-materials") };

  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  };

  /* -----------------------------------------------------------------------
   * Form helpers and conflict state
   * --------------------------------------------------------------------- */
  const parseAmount = (value) => parseFloat(String(value ?? "").replace(/[^\d.-]/g, ""));

  const getConflictState = () => {
    const amount = parseAmount(state.fields.equipmentInvestment);
    if (state.conflictMode === "form") {
      return { resolved: true, mode: "form", amount: Number.isFinite(amount) ? amount : FORM_AMOUNT, diff: Math.abs(FORM_AMOUNT - EVIDENCE_AMOUNT) };
    }
    const matchesEvidence = Number.isFinite(amount) && Math.abs(amount - EVIDENCE_AMOUNT) < 0.01;
    return {
      resolved: matchesEvidence,
      mode: matchesEvidence ? "evidence" : "none",
      amount: Number.isFinite(amount) ? amount : null,
      diff: Number.isFinite(amount) ? Math.abs(amount - EVIDENCE_AMOUNT) : null
    };
  };

  const missingMaterials = () => state.materials.filter((item) => !item.uploaded);

  const buildFieldTemplate = (field, disabled) => {
    const value = disabled ? "" : state.fields[field.key] || "";
    const conflict = field.conflictField && state.reviewed && !getConflictState().resolved;
    const hasConflict = field.conflictField && state.reviewed;
    const control = field.type === "textarea"
      ? `<textarea class="pr-input pr-textarea" data-pr-field="${field.key}" rows="3" spellcheck="false" aria-label="${escapeHtml(field.label)}"${disabled ? " disabled" : ""} placeholder="${disabled ? "等待预填…" : "请填写"}">${escapeHtml(value)}</textarea>`
      : `<input class="pr-input" type="text" data-pr-field="${field.key}" value="${escapeHtml(value)}" aria-label="${escapeHtml(field.label)}"${disabled ? " disabled" : ""} placeholder="${disabled ? "等待预填…" : "请填写"}"${conflict ? ' aria-invalid="true"' : ""}>`;
    return `
      <div class="pr-field${field.wide ? " pr-field--wide" : ""}${hasConflict ? " pr-field--amount" : ""}${conflict ? " is-conflict" : ""}${state.prefilled && !state.reviewed ? " is-prefilled" : ""}" data-pr-field-wrap="${field.key}">
        <label>
          <span class="pr-field-label">${escapeHtml(field.label)}${field.key === "companyName" || field.key === "projectName" ? ' <span class="pr-required" aria-hidden="true">*</span>' : ""}</span>
          <span class="pr-field-source">${escapeHtml(field.tag)}</span>
        </label>
        ${control}
        ${field.conflictField ? '<span class="pr-field-error">与上传发票清单金额不一致，见右侧预审提示</span>' : ""}
      </div>`;
  };

  const renderForm = () => {
    if (!formSections) return;
    formSections.innerHTML = FORM_SECTIONS.map((section) => {
      const disabled = section.id === "project" && !state.prefilled;
      return `
        <section class="pr-form-section" aria-label="${escapeHtml(section.title)}">
          <div class="pr-section-head">
            <div><h4>${escapeHtml(section.title)}</h4><p>${escapeHtml(section.note)}</p></div>
            <span class="pr-section-pill">${disabled ? "等待预填" : "已带入"}</span>
          </div>
          <div class="pr-form-grid">${section.fields.map((field) => buildFieldTemplate(field, disabled)).join("")}</div>
        </section>`;
    }).join("");
    renderConflictBox();
    if (formHint) {
      formHint.textContent = state.prefilled
        ? state.reviewed
          ? "预审已生成，修改字段后请重新预审。"
          : "已预填 19 个字段，核对后开始材料预审。"
        : "平台画像已带入，项目信息等待预填。";
    }
  };

  const renderConflictBox = () => {
    if (!conflictBox) return;
    if (!state.reviewed) {
      conflictBox.hidden = true;
      conflictBox.innerHTML = "";
      return;
    }
    const conflict = getConflictState();
    conflictBox.hidden = false;
    conflictBox.className = `pr-conflict${conflict.resolved ? " is-resolved" : ""}`;
    if (conflict.resolved) {
      conflictBox.innerHTML = `
        <span class="pr-conflict-icon">${iconMarkup("check-circle")}</span>
        <div>
          <strong>金额差异已确认</strong>
          <p>${conflict.mode === "form" ? "企业选择保留申报表 520.00 万元，请在提交前另附差异说明。" : "已采用发票清单 488.60 万元，申报表中的设备投资额已同步更新。"}</p>
        </div>`;
      return;
    }
    conflictBox.innerHTML = `
      <span class="pr-conflict-icon">${iconMarkup("alert")}</span>
      <div class="pr-conflict-copy">
        <strong>设备投资额与上传凭证不一致</strong>
        <p>申报表填写 <b>${conflict.amount === null ? "—" : conflict.amount.toFixed(2)} 万元</b>，上传的发票清单合计 <b>488.60 万元</b>${conflict.diff === null ? "" : `，相差 <b>${conflict.diff.toFixed(2)} 万元</b>`}。请确认以哪份为准。</p>
      </div>
      <div class="pr-conflict-actions">
        <button class="pr-mini-btn pr-mini-btn--primary" type="button" data-pr-conflict="evidence">采用发票清单 488.60 万元并更新申报表</button>
        <button class="pr-mini-btn" type="button" data-pr-conflict="form">保留 520.00 万元，附差异说明</button>
      </div>`;
  };

  /* -----------------------------------------------------------------------
   * Materials
   * --------------------------------------------------------------------- */
  const renderMaterials = () => {
    if (!materialList) return;
    materialList.innerHTML = state.materials.map((item) => `
      <li class="pr-material${item.uploaded ? " is-uploaded" : " is-missing"}" data-pr-material-row="${item.id}">
        <span class="pr-material-icon">${iconMarkup(item.uploaded ? "check" : "alert")}</span>
        <div class="pr-material-copy">
          <strong>${escapeHtml(item.name)}</strong>
          <p>${escapeHtml(item.requirement)}</p>
          ${item.detail ? `<small>${escapeHtml(item.detail)}</small>` : `<small>依据：${escapeHtml(item.basis)}</small>`}
        </div>
        <div class="pr-material-side">
          <span class="pr-material-status">${item.uploaded ? "已上传" : "待补充"}</span>
          ${item.uploaded ? "" : `<button class="pr-upload-btn" type="button" data-pr-upload="${item.id}">${iconMarkup("upload")}模拟上传</button>`}
        </div>
      </li>`).join("");
    if (materialBadge) materialBadge.textContent = `${state.materials.filter((item) => item.uploaded).length} / ${state.materials.length}`;
  };

  /* -----------------------------------------------------------------------
   * Overall status and tabs
   * --------------------------------------------------------------------- */
  const updateOverallStatus = () => {
    if (!overallStatus || !statusText) return;
    let text = "待预填";
    let tone = "idle";
    if (state.generating) {
      text = "处理中…";
      tone = "busy";
    } else if (state.reviewed) {
      if (state.pass && !state.dirty) {
        text = "可以准备申报";
        tone = "ok";
      } else if (state.pass && state.dirty) {
        text = "内容有变更 · 建议重新预审";
        tone = "dirty";
      } else if (state.dirty) {
        text = "已补正 · 待重新预审";
        tone = "dirty";
      } else {
        text = "需补正";
        tone = "warn";
      }
    } else if (state.prefilled) {
      text = "已预填 · 待预审";
      tone = "ready";
    }
    statusText.textContent = text;
    overallStatus.className = `pr-overall-status is-${tone}`;
  };

  const setActiveTab = (tabName) => {
    if (!panels[tabName]) return;
    state.activeTab = tabName;
    tabs.forEach((tab) => {
      const active = tab.dataset.prTab === tabName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, panel]) => {
      panel.hidden = key !== tabName;
    });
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

  const progressTemplate = (steps, title) => `
    <div class="pr-msg pr-msg--ai">
      <div class="pr-progress" role="status" aria-live="polite">
        <div class="pr-progress-title">${iconMarkup("sparkles")}${escapeHtml(title)}</div>
        ${steps.map((step, index) => `
          <div class="pr-progress-step" data-pr-step="${index}">
            <span class="pr-step-dot" aria-hidden="true"></span>
            <span>${escapeHtml(step.label)}</span>
            <span class="pr-step-detail">等待处理</span>
          </div>`).join("")}
      </div>
    </div>`;

  const runProgress = async (steps, title, runId) => {
    const wrapper = appendMessage(progressTemplate(steps, title));
    const box = $(".pr-progress", wrapper);
    scrollChatToBottom();
    for (let index = 0; index < steps.length; index += 1) {
      if (runId !== state.runId) return { interrupted: true, wrapper };
      const step = $(`[data-pr-step="${index}"]`, box);
      step.classList.add("is-active");
      $(".pr-progress-title", box).innerHTML = `${iconMarkup("sparkles")}${escapeHtml(steps[index].running)}`;
      await wait(steps[index].ms * motionFactor);
      if (runId !== state.runId) return { interrupted: true, wrapper };
      step.classList.remove("is-active");
      step.classList.add("is-done");
      $(".pr-step-dot", step).innerHTML = iconMarkup("check");
      $(".pr-step-detail", step).textContent = steps[index].detail;
    }
    await wait(220 * motionFactor);
    return { interrupted: runId !== state.runId, wrapper };
  };

  const renderWelcome = () => {
    if (!chat) return;
    assistantStatus.textContent = "在线 · 已读取申报指南";
    chat.innerHTML = `
      <div class="pr-msg pr-msg--ai">
        <div class="pr-bubble">
          <p>已接入<strong>山西省技术改造专项资金项目</strong>（数字化智能化改造专项 · 智能化升级）。</p>
          <p>平台内的企业画像已带入左侧，项目申报信息等待预填。指南材料要求 8 项，当前已上传 5 项。</p>
        </div>
      </div>
      <div class="pr-context-chips">
        <span class="pr-context-chip">${iconMarkup("clock")}申报截止 2024-10-31</span>
        <span class="pr-context-chip">${iconMarkup("file")}材料 8 项</span>
        <span class="pr-context-chip">${iconMarkup("clipboard")}项目画像已带入</span>
      </div>
      <div class="pr-chat-actions">
        <button class="pr-btn pr-btn--primary" type="button" data-pr-action="prefill">${iconMarkup("sparkles")}开始预填申报表</button>
      </div>
      <p class="pr-step-note">预填不会写入官方系统，所有字段仍需企业确认。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Prefill
   * --------------------------------------------------------------------- */
  const prefillForm = async () => {
    if (state.generating || state.prefilled) return;
    state.generating = true;
    updateOverallStatus();
    const runId = ++state.runId;
    const actions = $$("[data-pr-action]", chat);
    actions.forEach((button) => { button.disabled = true; });
    const result = await runProgress(STEPS_PREFILL, "正在预填申报表…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.prefilled = true;
    state.generating = false;
    state.dirty = false;
    renderForm();
    updateOverallStatus();
    appendMessage(`
      <div class="pr-msg pr-msg--ai">
        <div class="pr-bubble">
          <p>已完成预填：<strong>企业信息</strong>来自平台画像，<strong>项目申报信息</strong>来自本次申报登记，共带入 19 个字段。</p>
          <p>当前上传材料 <strong>5 / 8</strong>，其中设备投资额填了 520.00 万元。下一步做资格自查和材料预审。</p>
        </div>
      </div>
      <div class="pr-chat-actions">
        <button class="pr-btn pr-btn--primary" type="button" data-pr-action="review">${iconMarkup("search")}开始材料预审</button>
      </div>`);
    scrollChatToBottom();
  };

  /* -----------------------------------------------------------------------
   * Review result
   * --------------------------------------------------------------------- */
  const issueTemplate = (material) => `
    <li class="pr-issue pr-issue--missing" data-pr-issue="missing-${material.id}">
      <span class="pr-issue-icon">${iconMarkup("alert")}</span>
      <div>
        <strong>缺少必需材料：${escapeHtml(material.name)}</strong>
        <p>${escapeHtml(material.requirement)}</p>
        <small>依据：${escapeHtml(material.basis)}</small>
        <div class="pr-issue-actions">
          <button class="pr-mini-btn pr-mini-btn--primary" type="button" data-pr-upload="${material.id}">${iconMarkup("upload")}模拟上传</button>
        </div>
      </div>
    </li>`;

  const conflictIssueTemplate = (conflict) => `
    <li class="pr-issue pr-issue--conflict" data-pr-issue="conflict">
      <span class="pr-issue-icon">${iconMarkup("alert")}</span>
      <div>
        <strong>数据不一致：设备投资额 ${conflict.amount === null ? "—" : conflict.amount.toFixed(2)} 万元，与发票清单 488.60 万元不符</strong>
        <p>申报表填写 ${conflict.amount === null ? "—" : conflict.amount.toFixed(2)} 万元，上传的设备采购合同及发票清单合计 488.60 万元${conflict.diff === null ? "" : `，相差 ${conflict.diff.toFixed(2)} 万元`}。请确认以哪份为准。</p>
        <small>依据：智能化升级方向按设备投资（含软硬件投资）核定，设备合同、发票与实物应保持一致。</small>
        <div class="pr-issue-actions">
          <button class="pr-mini-btn pr-mini-btn--primary" type="button" data-pr-conflict="evidence">采用发票清单 488.60 万元并更新申报表</button>
          <button class="pr-mini-btn" type="button" data-pr-conflict="form">保留 520.00 万元，附差异说明</button>
        </div>
        <p class="pr-issue-resolution" hidden></p>
      </div>
    </li>`;

  const buildReview = (round) => {
    const missing = missingMaterials();
    const conflict = getConflictState();
    const pass = missing.length === 0 && conflict.resolved;
    const label = pass ? "可以准备申报" : missing.length > 0 ? "需补充材料" : "需确认金额口径";
    const intro = pass
      ? conflict.mode === "form"
        ? "材料已齐全，金额差异已按企业确认保留申报表金额。提交前请在申报材料中另附差异说明。"
        : "材料已齐全，设备投资额与发票清单已核对一致，资格自查通过。可以进入官方申报入口，由企业确认后提交。"
      : missing.length > 0
        ? `还有 ${missing.length} 项材料缺失${conflict.resolved ? "" : "，1 处金额不一致待确认"}。补齐并确认后重新预审。`
        : "材料已上传齐全，但设备投资额与发票清单仍不一致，需先确认金额口径。";
    const tone = pass ? "pass" : "warn";
    const counts = `
      <span><strong>${missing.length}</strong> 项缺件</span>
      <span><strong>${conflict.resolved ? 0 : 1}</strong> 处金额不一致</span>
      <span><strong>0</strong> 项资格不符</span>`;
    const issues = [
      ...missing.map(issueTemplate),
      conflict.resolved ? "" : conflictIssueTemplate(conflict)
    ].join("");
    const reminder =
      pass && conflict.mode === "form"
        ? `<div class="pr-warning-note">${iconMarkup("info")}已按企业确认保留申报表金额 520.00 万元，请另附与发票清单的差异说明。</div>`
        : "";
    const actions = pass
      ? `<a class="pr-btn pr-btn--primary" href="${PLATFORM_URL}" target="_blank" rel="noopener noreferrer">${iconMarkup("arrow-up-right")}去官方申报</a>
         <button class="pr-btn" type="button" data-pr-action="review">${iconMarkup("refresh")}再次预审</button>
         <button class="pr-btn" type="button" data-pr-action="transfer">${iconMarkup("users")}转项目专员</button>`
      : `<button class="pr-btn pr-btn--primary" type="button" data-pr-action="review">${iconMarkup("refresh")}重新预审</button>
         <button class="pr-btn" type="button" data-pr-action="transfer">${iconMarkup("users")}转项目专员</button>`;

    return `
      <div class="pr-review-wrap">
        <div class="pr-review pr-review--${tone}" data-pr-round="${round}">
          <div class="pr-review-head">
            <div>
              <span class="pr-review-label">预审结论 · 第 ${round} 轮</span>
              <h4>${escapeHtml(label)}</h4>
              <p>${escapeHtml(intro)}</p>
            </div>
            <span class="pr-review-mark" aria-hidden="true">${iconMarkup(pass ? "check-circle" : "alert")}</span>
          </div>
          <div class="pr-review-counts">${counts}</div>

          <section class="pr-review-section">
            <div class="pr-review-title"><h6>资格自查</h6><span>4 项通过</span></div>
            <ul class="pr-qual-list">
              ${QUALIFICATION_CHECKS.map((text) => `<li><span>${iconMarkup("check")}</span><p>${escapeHtml(text)}</p></li>`).join("")}
            </ul>
          </section>

          <section class="pr-review-section">
            <div class="pr-review-title"><h6>${pass ? "预审结果" : "待处理问题"}</h6><span>${pass ? "0 项阻塞" : `${missing.length + (conflict.resolved ? 0 : 1)} 项待处理`}</span></div>
            ${issues ? `<ul class="pr-issue-list">${issues}</ul>` : `<div class="pr-clear">${iconMarkup("check-circle")}材料清单 8 / 8 已齐全，未发现缺件或数据冲突。</div>`}
            ${reminder}
          </section>

          <div class="pr-review-actions">${actions}</div>
          <p class="pr-review-footnote">${iconMarkup("info")}以上为演示预审意见，不代表官方受理或审核通过；提交前请企业逐项核对。</p>
        </div>
      </div>`;
  };

  const runReview = async () => {
    if (!state.prefilled || state.generating) return;
    state.generating = true;
    updateOverallStatus();
    const runId = ++state.runId;
    $$("[data-pr-action]", chat).forEach((button) => { button.disabled = true; });
    const result = await runProgress(STEPS_REVIEW, "正在预审申报材料…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.reviewed = true;
    state.dirty = false;
    state.round += 1;
    const conflict = getConflictState();
    state.pass = missingMaterials().length === 0 && conflict.resolved;
    state.generating = false;
    renderForm();
    updateOverallStatus();
    appendMessage(buildReview(state.round));
    syncResolutionUI();
    scrollChatToBottom();
  };

  /* -----------------------------------------------------------------------
   * Corrections
   * --------------------------------------------------------------------- */
  const markDirty = () => {
    if (state.reviewed) {
      state.dirty = true;
      updateOverallStatus();
    }
  };

  const uploadMaterial = (id) => {
    const material = state.materials.find((item) => item.id === id);
    if (!material || material.uploaded) return;
    material.uploaded = true;
    renderMaterials();
    markDirty();
    syncResolutionUI();
    showToast(`已模拟上传：${material.name}`);
  };

  const resolveConflict = (mode) => {
    if (!["evidence", "form"].includes(mode)) return;
    if (mode === "evidence") {
      state.fields.equipmentInvestment = EVIDENCE_AMOUNT.toFixed(2);
      state.conflictMode = null;
      showToast("已采用发票清单 488.60 万元，申报表已同步更新");
    } else {
      state.conflictMode = "form";
      showToast("已确认保留申报表金额 520.00 万元，请另附差异说明");
    }
    renderForm();
    markDirty();
    syncResolutionUI();
  };

  const syncResolutionUI = () => {
    $$("[data-pr-upload]", chat).forEach((button) => {
      const material = state.materials.find((item) => item.id === button.dataset.prUpload);
      if (material && material.uploaded) {
        button.disabled = true;
        button.innerHTML = `${iconMarkup("check")}已上传`;
        const issue = button.closest(".pr-issue");
        if (issue) issue.classList.add("is-resolved");
      }
    });
    const conflict = getConflictState();
    $$("[data-pr-conflict]", chat).forEach((button) => {
      if (conflict.resolved) {
        button.disabled = true;
        button.classList.toggle("is-selected", conflict.mode === button.dataset.prConflict);
        const issue = button.closest(".pr-issue");
        if (issue) issue.classList.add("is-resolved");
        const note = button.closest(".pr-issue")?.querySelector(".pr-issue-resolution");
        if (note) {
          note.hidden = false;
          note.textContent =
            conflict.mode === "form"
              ? "已确认：保留申报表 520.00 万元，需另附差异说明。"
              : "已确认：采用发票清单 488.60 万元，申报表已同步更新。";
        }
      }
    });
  };

  const transferToSpecialist = () => {
    if (state.transferred) return;
    state.transferred = true;
    toast.classList.remove("is-visible");
    $$('[data-pr-action="transfer"]', chat).forEach((button) => {
      button.disabled = true;
      button.innerHTML = `${iconMarkup("check")}已转项目专员`;
    });
    appendMessage(`
      <div class="pr-handoff">
        <span class="pr-handoff-icon">${iconMarkup("users")}</span>
        <div>
          <strong>已记录转项目专员</strong>
          <p>平台项目服务电话：<a href="tel:03568882654">0356-8882654</a> / <a href="tel:03568882653">0356-8882653</a>。请说明企业情况、申报项目与本轮预审问题，由项目专员进一步确认。</p>
          <small>演示环境不会真实转接；实际服务请通过平台电话联系。</small>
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
    state.conflictMode = null;
    state.generating = false;
    state.round = 0;
    state.transferred = false;
    state.fields = initialFields();
    state.materials = MATERIAL_SEED.map((item) => ({ ...item }));
    toast.classList.remove("is-visible");
    renderForm();
    renderMaterials();
    setActiveTab("form");
    updateOverallStatus();
    renderWelcome();
  };

  if (formSections) {
    formSections.addEventListener("input", (event) => {
      const target = event.target;
      if (!target.matches || !target.matches("[data-pr-field]")) return;
      const key = target.dataset.prField;
      state.fields[key] = target.value;
      if (key === "equipmentInvestment") state.conflictMode = null;
      markDirty();
      renderConflictBox();
      const fieldWrap = target.closest(".pr-field");
      if (fieldWrap) fieldWrap.classList.toggle("is-conflict", Boolean(key === "equipmentInvestment" && state.reviewed && !getConflictState().resolved));
      syncResolutionUI();
    });
  }

  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-pr-tab]");
    if (tab) {
      setActiveTab(tab.dataset.prTab);
      return;
    }
    const action = event.target.closest("[data-pr-action]");
    if (action) {
      if (action.dataset.prAction === "prefill") prefillForm();
      else if (action.dataset.prAction === "review") runReview();
      else if (action.dataset.prAction === "transfer") transferToSpecialist();
      return;
    }
    const upload = event.target.closest("[data-pr-upload]");
    if (upload) {
      uploadMaterial(upload.dataset.prUpload);
      return;
    }
    const conflict = event.target.closest("[data-pr-conflict]");
    if (conflict) resolveConflict(conflict.dataset.prConflict);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDemo();
      showToast("演示已重置，可重新体验项目申报预审");
    });
  }

  resetDemo();
})();
