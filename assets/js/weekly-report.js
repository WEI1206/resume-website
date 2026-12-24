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

  const normalize = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
  const iconMarkup = (name, className = "icon") =>
    `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  /* -----------------------------------------------------------------------
   * Demo data — project names match the project cases on the main site.
   * --------------------------------------------------------------------- */
  const DEMO = {
    weekLabel: "2026.12.14 — 2026.12.20",
    dailyReports: [
      { date: "12-14", project: "山西省民营经济一站式综合服务平台", status: "进行中", text: "与业务部门确认政策检索模块优化范围，整理需求清单初稿。" },
      { date: "12-14", project: "长治市城管非居民用水定额管理平台", status: "已完成", text: "完成用水户管理模块原型走查，收集研发反馈。" },
      { date: "12-15", project: "山西省民营经济一站式综合服务平台", status: "已完成", text: "输出政策检索模块优化需求清单评审版并发起评审。" },
      { date: "12-15", project: "晋城市企业服务平台", status: "进行中", text: "与运营方沟通企业大数据服务平台需求，梳理待确认问题。" },
      { date: "12-16", project: "长治市城管非居民用水定额管理平台", status: "进行中", text: "完成数据大屏指标口径初稿，待业务方确认。" },
      { date: "12-16", project: "晋城市企业服务平台", status: "已完成", text: "更新平台迭代需求文档，补充政策匹配模块业务流程。" },
      { date: "12-17", project: "壶关县企业服务平台", status: "已完成", text: "整理服务超市模块优化建议并反馈项目组。" },
      { date: "12-17", project: "长治市城管非居民用水定额管理平台", status: "进行中", text: "跟进数据大屏指标口径确认，业务方尚未回复。" },
      { date: "12-18", project: "山西省民营经济一站式综合服务平台", status: "已完成", text: "跟进政策检索模块优化研发排期，确认下周进入开发。" },
      { date: "12-18", project: "晋城市企业服务平台", status: "未完成", text: "企业大数据服务平台数据来源清单尚未补齐。" }
    ],
    historyReports: [
      {
        period: "2026.12.07 — 2026.12.13",
        plan: [
          "完成数据大屏指标口径确认，与业务方对齐统计口径与展示字段。",
          "推进企业大数据服务平台需求梳理。"
        ]
      },
      {
        period: "2026.11.30 — 2026.12.06",
        plan: [
          "与业务方确认数据大屏指标口径。",
          "整理政策检索模块优化需求。"
        ]
      }
    ],
    steps: [
      { running: "正在读取本周日报…", label: "读取本周日报", doneDetail: "5 天 · 10 条", ms: 520 },
      { running: "正在关联项目信息…", label: "匹配项目信息", doneDetail: "4 个项目", ms: 440 },
      { running: "发现未完成事项，正在回看历史周报…", label: "回看上周、上上周周报", doneDetail: "2 份周报 · 1 项跨周", ms: 560 },
      { running: "正在整理周报建议稿…", label: "整理周报建议稿", doneDetail: "4 个模块", ms: 540 }
    ],
    output: {
      done: [
        { project: "山西省民营经济一站式综合服务平台", text: "完成“政策检索”模块优化需求清单及评审版，并确认下周进入研发排期。", completedAt: "2026-12-18", pending: "无" },
        { project: "晋城市企业服务平台", text: "更新平台迭代需求文档，补充政策匹配模块业务流程。", completedAt: "2026-12-16", pending: "无" },
        { project: "长治市城管非居民用水定额管理平台", text: "完成用水户管理模块原型走查，并收集研发反馈。", completedAt: "2026-12-14", pending: "无" },
        { project: "壶关县企业服务平台", text: "整理服务超市模块优化建议并反馈项目组。", completedAt: "2026-12-17", pending: "无" }
      ],
      ongoing: [
        { project: "晋城市企业服务平台", meta: "企业大数据服务平台 · 本周未完成", text: "补齐数据来源清单，继续推进需求梳理。", plannedAt: "2026-12-23", pending: "与运营方确认数据来源", note: "本周未完成，顺延；列为下周重点补齐事项。" },
        { project: "长治市城管非居民用水定额管理平台", meta: "数据大屏 · 进行中", text: "跟进业务方反馈，完成指标口径确认。", plannedAt: "2026-12-22", pending: "与业务方确认统计口径及反馈时间", note: "指标口径已连续两周未完成，建议优先协调业务方明确口径。" }
      ],
      reminders: [
        { project: "长治市城管非居民用水定额管理平台", meta: "跨周提醒 · 连续两周未闭环", text: "数据大屏指标口径确认已连续两周出现在下周计划中仍未完成，建议下周优先跟进业务方反馈。" },
        { project: "晋城市企业服务平台", meta: "本周未完成 · 顺延", text: "企业大数据服务平台数据来源清单本周未完成，建议下周优先补齐后再推进需求梳理。" }
      ],
      coordination: [
        { project: "长治市城管非居民用水定额管理平台", meta: "需协调业务方", text: "数据大屏指标口径连续两周未确认，建议协调业务方明确统计口径与反馈时间。" }
      ]
    }
  };

  const dailyCount = DEMO.dailyReports.length;
  const dayCount = new Set(DEMO.dailyReports.map((item) => item.date)).size;
  const projectCount = new Set(DEMO.dailyReports.map((item) => item.project)).size;

  const state = {
    scenario: "normal",
    generating: false,
    generated: false,
    synced: false,
    submitted: false,
    runId: 0,
    supplement: "",
    output: null
  };

  /* -----------------------------------------------------------------------
   * Element references
   * --------------------------------------------------------------------- */
  const scenarioButtons = $$(".ap-mode-btn");
  const resetBtn = $("#oa-reset-btn");
  const newBtn = $("#oa-new-btn");
  const backBtn = $("#oa-back-btn");
  const listView = $("#oa-list-view");
  const editorView = $("#oa-editor-view");
  const chat = $("#oa-chat");
  const assistantStatus = $("#oa-assistant-status");
  const thisWeekRows = $("#oa-this-week-rows");
  const nextWeekRows = $("#oa-next-week-rows");
  const addThisWeekBtn = $("#oa-add-this-week");
  const addNextWeekBtn = $("#oa-add-next-week");
  const thisWeekCount = $("#oa-this-week-count");
  const nextWeekCount = $("#oa-next-week-count");
  const submitBtn = $("#oa-submit-btn");
  const submitHint = $("#oa-submit-hint");
  const draftStatus = $("#oa-draft-status");
  const success = $("#oa-success");
  const againBtn = $("#oa-again-btn");
  const toast = $("#oa-toast");

  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  };

  /* -----------------------------------------------------------------------
   * Welcome / composer
   * --------------------------------------------------------------------- */
  const renderWelcome = () => {
    if (!chat) return;
    const normal = state.scenario === "normal";
    assistantStatus.textContent = normal ? "在线 · 已读取本周日报" : "在线 · 本周暂无日报";

    if (!normal) {
      chat.innerHTML = `
        <div class="oa-msg oa-msg--ai">
          <div class="oa-bubble">未查询到本周日报，暂时无法生成周报建议稿。<br>请手动填写左侧内容，或先到日报模块完成本周日报。</div>
        </div>
        <div class="oa-empty-warning">
          ${iconMarkup("alert")}
          <span>已自动检查 <strong>${DEMO.weekLabel}</strong>：当前员工本周日报为 0 条。AI 不会编造工作内容。</span>
        </div>`;
      return;
    }

    chat.innerHTML = `
      <div class="oa-msg oa-msg--ai">
        <div class="oa-bubble">已自动读取你本周的 <strong>${dailyCount} 条日报</strong>，覆盖 <strong>${dayCount} 天</strong>、<strong>${projectCount} 个项目</strong>。<br>可以立即生成周报，也可以先补充其他待沟通项、需协调项，再让我生成。</div>
      </div>
      <div class="oa-context-chips" aria-label="周报助手读取到的上下文">
        <span class="oa-context-chip">${iconMarkup("calendar")}本周日报 ${dailyCount} 条</span>
        <span class="oa-context-chip">${iconMarkup("file")}项目信息 ${projectCount} 个</span>
        <span class="oa-context-chip oa-context-chip--history">${iconMarkup("clock")}历史周报 2 份待命</span>
      </div>
      <div class="oa-composer">
        <label class="sr-only" for="oa-supplement">补充其他待沟通项或需协调项</label>
        <textarea id="oa-supplement" placeholder="补充其他待沟通项、需协调项（选填）"></textarea>
        <div class="oa-composer-actions">
          <button class="oa-btn oa-btn--primary" id="oa-immediate-btn" type="button">${iconMarkup("sparkles")}立即生成周报</button>
          <button class="oa-btn oa-btn--soft" id="oa-supplement-btn" type="button" disabled>补充后生成</button>
        </div>
      </div>`;

    const input = $("#oa-supplement", chat);
    const immediateBtn = $("#oa-immediate-btn", chat);
    const supplementBtn = $("#oa-supplement-btn", chat);

    const syncSupplementBtn = () => {
      supplementBtn.disabled = !normalize(input.value);
    };

    input.addEventListener("input", syncSupplementBtn);
    immediateBtn.addEventListener("click", () => generateReport(false));
    supplementBtn.addEventListener("click", () => generateReport(true));
    syncSupplementBtn();
  };

  /* -----------------------------------------------------------------------
   * Generation
   * --------------------------------------------------------------------- */
  const progressTemplate = (supplementText) => `
    <div class="oa-msg oa-msg--ai">
      <div class="oa-bubble">好的，我会先读取并整理本周日报，再生成一份可供确认的周报建议稿。</div>
    </div>
    ${supplementText ? `<div class="oa-msg oa-msg--user"><div class="oa-bubble">${escapeHtml(supplementText)}</div></div>` : ""}
    <div class="oa-progress" id="oa-progress" role="status" aria-live="polite">
      <div class="oa-progress-title"><span class="oa-spinner" aria-hidden="true"></span><span data-progress-title>正在读取本周日报…</span></div>
      ${DEMO.steps
        .map(
          (step, index) => `
            <div class="oa-progress-step" data-progress-step="${index}">
              <span class="oa-step-dot" aria-hidden="true"></span>
              <span>${escapeHtml(step.label)}</span>
              <span class="oa-step-detail" data-step-detail>等待处理</span>
            </div>`
        )
        .join("")}
    </div>`;

  const buildOutput = (supplementText) => {
    const coordination = DEMO.output.coordination.map((item) => ({ ...item }));
    if (supplementText) {
      coordination.push({
        project: "其他待沟通项／需协调项",
        meta: "员工补充",
        text: normalize(supplementText),
        supplement: true
      });
    }
    return {
      done: DEMO.output.done,
      ongoing: DEMO.output.ongoing,
      reminders: DEMO.output.reminders,
      coordination
    };
  };

  const generateReport = async (withSupplement) => {
    if (state.generating || state.generated || state.submitted) return;

    let supplementText = "";
    if (withSupplement) {
      const input = $("#oa-supplement", chat);
      supplementText = input ? input.value.trim() : "";
      if (!normalize(supplementText)) {
        showToast("请先填写补充信息，再点击「补充后生成」");
        if (input) input.focus();
        return;
      }
    }

    state.generating = true;
    state.supplement = normalize(supplementText);
    const runId = ++state.runId;
    chat.innerHTML = progressTemplate(supplementText.trim());
    chat.scrollTop = 0;

    for (let index = 0; index < DEMO.steps.length; index += 1) {
      if (runId !== state.runId) return;
      const step = $(`[data-progress-step="${index}"]`, chat);
      const title = $("[data-progress-title]", chat);
      step.classList.add("is-active");
      title.textContent = DEMO.steps[index].running;
      chat.scrollTop = chat.scrollHeight;
      await wait(DEMO.steps[index].ms * motionFactor);
      if (runId !== state.runId) return;
      step.classList.remove("is-active");
      step.classList.add("is-done");
      $(".oa-step-dot", step).innerHTML = iconMarkup("check");
      $("[data-step-detail]", step).textContent = DEMO.steps[index].doneDetail;
    }

    await wait(280 * motionFactor);
    if (runId !== state.runId) return;

    state.generating = false;
    state.generated = true;
    state.output = buildOutput(state.supplement);
    renderResult();
  };

 /* -----------------------------------------------------------------------
   * Result
   * --------------------------------------------------------------------- */
  const resultItemTemplate = (item) => `
    <li>
      <span class="oa-item-project">${escapeHtml(item.project)}${item.meta ? ` · ${escapeHtml(item.meta)}` : ""}</span>
      <span>${escapeHtml(item.text)}</span>
    </li>`;

  const resultTemplate = (output) => {
    const coordinateCount = output.coordination.length;
    return `
      <div class="oa-msg oa-msg--ai">
        <div class="oa-bubble">已根据本周日报生成周报建议稿，并回看前两周周报，识别出 <strong>1 项</strong>长时间未完成事项。请确认归类后同步到左侧填写框。</div>
      </div>
      <div class="oa-result">
        <div class="oa-result-head">
          <div><small>AI 建议稿</small><h4>周报建议稿</h4></div>
          <span class="oa-result-badge">待员工确认</span>
        </div>
        <div class="oa-result-meta">
          <span>${iconMarkup("calendar")}本周日报 ${dailyCount} 条 · ${dayCount} 天</span>
          <span>${iconMarkup("file")}项目 ${projectCount} 个</span>
          <span>${iconMarkup("clock")}回看前两周周报</span>
        </div>

        <section class="oa-result-section oa-result-section--done">
          <h5>${iconMarkup("check-circle")}本周完成事项<span class="oa-count">${output.done.length} 项</span></h5>
          <ul class="oa-result-list">${output.done.map(resultItemTemplate).join("")}</ul>
        </section>

        <section class="oa-result-section oa-result-section--next">
          <h5>${iconMarkup("arrow-right")}未完成／进行中<span class="oa-count">${output.ongoing.length} 项 · 归入下周工作计划</span></h5>
          <ul class="oa-result-list">${output.ongoing.map(resultItemTemplate).join("")}</ul>
        </section>

        <section class="oa-result-section oa-result-section--remind">
          <h5>${iconMarkup("alert")}下周重点提醒<span class="oa-count">${output.reminders.length} 项</span></h5>
          <ul class="oa-result-list">${output.reminders.map(resultItemTemplate).join("")}</ul>
          <div class="oa-result-link">${iconMarkup("info")}跨周依据：该事项连续出现在上周、上上周周报的下周计划中，目前仍未闭环。</div>
        </section>

        <section class="oa-result-section oa-result-section--coordinate">
          <h5>${iconMarkup("users")}需协调事项<span class="oa-count">${coordinateCount} 项</span></h5>
          <ul class="oa-result-list">${output.coordination.map(resultItemTemplate).join("")}</ul>
          <div class="oa-result-link">${iconMarkup("info")}长时间未完成的事项，从下周计划升级为需协调事项，提醒员工及时沟通。</div>
        </section>

        <div class="oa-result-sync">
          <p>AI 输出为建议稿。请确认归类后同步到左侧周报填写框，再由你微调并提交。</p>
          <button class="oa-btn oa-btn--primary oa-btn--block oa-btn--sync" id="oa-sync-btn" type="button">
            ${iconMarkup("arrow-right")}确认归类并同步到周报填写框
          </button>
        </div>
      </div>`;
  };

  const renderResult = () => {
    const supplement = state.supplement;
    chat.innerHTML = `
      ${supplement ? `<div class="oa-msg oa-msg--user"><div class="oa-bubble">${escapeHtml(supplement)}</div></div>` : ""}
      ${resultTemplate(state.output)}`;
    const syncBtn = $("#oa-sync-btn", chat);
    if (syncBtn) syncBtn.addEventListener("click", syncResultToForm);
    window.requestAnimationFrame(() => {
      chat.scrollTop = 0;
    });
  };

  /* -----------------------------------------------------------------------
   * Sync to OA form & submit — table-based weekly report
   * --------------------------------------------------------------------- */
  const projectNames = [...new Set([...DEMO.output.done, ...DEMO.output.ongoing].map((item) => item.project))];
  const SHEETS = {
    this: {
      rows: thisWeekRows,
      addBtn: addThisWeekBtn,
      label: "本周工作内容",
      fields: ["project", "content", "status", "completedAt", "pending"],
      labels: { project: "项目名称", content: "工作内容", status: "完成情况", completedAt: "完成时间", pending: "待沟通项" },
      required: ["project", "content", "status", "completedAt"]
    },
    next: {
      rows: nextWeekRows,
      addBtn: addNextWeekBtn,
      label: "下周工作计划",
      fields: ["project", "content", "plannedAt", "pending", "note"],
      labels: { project: "项目名称", content: "工作内容", plannedAt: "计划完成时间", pending: "待沟通项", note: "备注" },
      required: ["project", "content", "plannedAt"]
    }
  };

  const optionList = (items, selected = "", placeholder = "请选择") =>
    `<option value="">${placeholder}</option>${items
      .map((item) => `<option value="${escapeHtml(item)}"${item === selected ? " selected" : ""}>${escapeHtml(item)}</option>`)
      .join("")}`;

  const fieldAriaLabel = (config, index, field) => `${config.label}第${index + 1}行 ${config.labels[field]}`;

  const thisRowTemplate = (row = {}, index = 0) => `
    <div class="oa-sheet-row" role="row" data-sheet-row="this">
      <div class="oa-sheet-cell" role="cell" data-label="项目名称">
        <select class="oa-cell-control" data-field="project" title="${escapeHtml(row.project || "请选择项目")}" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.this, index, "project"))}">
          ${optionList(projectNames, row.project || "", "请选择项目")}
        </select>
      </div>
      <div class="oa-sheet-cell oa-cell-work" role="cell" data-label="工作内容">
        <textarea class="oa-cell-control oa-cell-area" data-field="content" rows="2" spellcheck="false" placeholder="填写工作内容与成果" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.this, index, "content"))}">${escapeHtml(row.content || "")}</textarea>
      </div>
      <div class="oa-sheet-cell" role="cell" data-label="完成情况">
        <select class="oa-cell-control" data-field="status" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.this, index, "status"))}">
          ${optionList(["已完成", "进行中", "未完成"], row.status || "")}
        </select>
      </div>
      <div class="oa-sheet-cell" role="cell" data-label="完成时间">
        <input class="oa-cell-control" type="date" data-field="completedAt" value="${escapeHtml(row.completedAt || "")}" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.this, index, "completedAt"))}">
      </div>
      <div class="oa-sheet-cell" role="cell" data-label="待沟通项">
        <textarea class="oa-cell-control oa-cell-area oa-cell-area--compact" data-field="pending" rows="1" spellcheck="false" placeholder="无" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.this, index, "pending"))}">${escapeHtml(row.pending || "")}</textarea>
      </div>
    </div>`;

  const nextRowTemplate = (row = {}, index = 0) => `
    <div class="oa-sheet-row" role="row" data-sheet-row="next">
      <div class="oa-sheet-cell" role="cell" data-label="项目名称">
        <select class="oa-cell-control" data-field="project" title="${escapeHtml(row.project || "请选择项目")}" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.next, index, "project"))}">
          ${optionList(projectNames, row.project || "", "请选择项目")}
        </select>
      </div>
      <div class="oa-sheet-cell oa-cell-work" role="cell" data-label="工作内容">
        <textarea class="oa-cell-control oa-cell-area" data-field="content" rows="2" spellcheck="false" placeholder="填写计划完成的工作" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.next, index, "content"))}">${escapeHtml(row.content || "")}</textarea>
      </div>
      <div class="oa-sheet-cell" role="cell" data-label="计划完成时间">
        <input class="oa-cell-control" type="date" data-field="plannedAt" value="${escapeHtml(row.plannedAt || "")}" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.next, index, "plannedAt"))}">
      </div>
      <div class="oa-sheet-cell" role="cell" data-label="待沟通项">
        <textarea class="oa-cell-control oa-cell-area oa-cell-area--compact" data-field="pending" rows="1" spellcheck="false" placeholder="如有，请填写" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.next, index, "pending"))}">${escapeHtml(row.pending || "")}</textarea>
      </div>
      <div class="oa-sheet-cell" role="cell" data-label="备注">
        <textarea class="oa-cell-control oa-cell-area oa-cell-area--compact" data-field="note" rows="1" spellcheck="false" placeholder="补充说明" aria-label="${escapeHtml(fieldAriaLabel(SHEETS.next, index, "note"))}">${escapeHtml(row.note || "")}</textarea>
      </div>
    </div>`;

  const autoGrowArea = (area) => {
    if (!area) return;
    const minHeight = area.classList.contains("oa-cell-area--compact") ? 34 : 46;
    area.style.height = "auto";
    area.style.height = `${Math.max(minHeight, area.scrollHeight + 2)}px`;
  };

  const growAreasIn = (container) => {
    if (!container) return;
    $$(".oa-cell-area", container).forEach(autoGrowArea);
  };

  const renderRows = (kind, rows) => {
    const config = SHEETS[kind];
    config.rows.innerHTML = rows
      .map((row, index) => (kind === "this" ? thisRowTemplate(row, index) : nextRowTemplate(row, index)))
      .join("");
    window.requestAnimationFrame(() => growAreasIn(config.rows));
  };

  const readRows = (kind) => {
    const config = SHEETS[kind];
    return [...config.rows.children].map((row) => {
      const result = {};
      config.fields.forEach((field) => {
        const control = $(`[data-field="${field}"]`, row);
        result[field] = control ? control.value.trim() : "";
      });
      return result;
    });
  };

  const isBlankRow = (kind, row) => SHEETS[kind].fields.every((field) => !row[field]);

  const checkSheet = (kind) => {
    const config = SHEETS[kind];
    const rows = readRows(kind);
    let validCount = 0;
    let started = false;
    let error = null;
    rows.forEach((row, index) => {
      if (isBlankRow(kind, row)) return;
      started = true;
      const missing = config.required.find((field) => !row[field]);
      if (missing) {
        if (!error) {
          error = {
            message: `请补全「${config.label}」第 ${index + 1} 行的「${config.labels[missing]}」`,
            rowIndex: index,
            field: missing
          };
        }
        return;
      }
      validCount += 1;
    });
    return { rows, validCount, started, error };
  };

  const focusSheetField = (kind, field, rowIndex) => {
    const config = SHEETS[kind];
    const row = config.rows.children[rowIndex] || config.rows.children[0];
    if (!row) return;
    const control = $(`[data-field="${field}"]`, row) || $(".oa-cell-control", row);
    if (!control) return;
    control.focus();
    control.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
  };

  const setSheetDisabled = (kind, disabled) => {
    const config = SHEETS[kind];
    $$(".oa-cell-control, .oa-add-row", config.rows.parentElement.parentElement).forEach((control) => {
      control.disabled = disabled;
    });
    if (config.addBtn) config.addBtn.disabled = disabled;
  };

  const updateSheetCounts = () => {
    thisWeekCount.textContent = `${checkSheet("this").rows.filter((row) => !isBlankRow("this", row)).length} 条`;
    nextWeekCount.textContent = `${checkSheet("next").rows.filter((row) => !isBlankRow("next", row)).length} 条`;
  };

  const updateSubmitState = () => {
    const thisCheck = checkSheet("this");
    const nextCheck = checkSheet("next");
    const hasBoth = thisCheck.validCount > 0 && nextCheck.validCount > 0;
    submitBtn.disabled = state.submitted || !hasBoth;
    if (state.submitted) return;
    if (state.synced) {
      submitHint.textContent = "建议稿已按表格同步，请核对并微调后点击「提交周报」。";
      return;
    }
    if (hasBoth) {
      submitHint.textContent = "表格内容已填写，可继续微调；确认无误后由本人提交。";
      return;
    }
    const issue =
      (thisCheck.error && thisCheck.started ? thisCheck.error.message : "") ||
      (nextCheck.error && nextCheck.started ? nextCheck.error.message : "");
    if (issue) {
      submitHint.textContent = `${issue}。`;
    } else if (thisCheck.started || nextCheck.started) {
      submitHint.textContent = "请补全两张表格中带 * 的必填项，各至少形成 1 条完整记录。";
    } else {
      submitHint.textContent = "可直接手动填写表格，或使用右侧周报助手生成建议稿。";
    }
  };

  const addSheetRow = (kind) => {
    if (state.submitted || state.generating) return;
    const config = SHEETS[kind];
    const index = config.rows.children.length;
    config.rows.insertAdjacentHTML("beforeend", kind === "this" ? thisRowTemplate({}, index) : nextRowTemplate({}, index));
    updateSheetCounts();
    updateSubmitState();
    const newRow = config.rows.lastElementChild;
    const firstControl = newRow ? $(".oa-cell-control", newRow) : null;
    if (firstControl) firstControl.focus();
  };

  const syncResultToForm = () => {
    if (!state.generated || state.synced || state.submitted || !state.output) return;
    const thisRows = state.output.done.map((item) => ({
      project: item.project,
      content: item.text,
      status: "已完成",
      completedAt: item.completedAt || "",
      pending: item.pending || "无"
    }));
    const nextRows = state.output.ongoing.map((item) => ({
      project: item.project,
      content: item.text,
      plannedAt: item.plannedAt || "",
      pending: item.pending || "",
      note: item.note || ""
    }));
    if (state.supplement && nextRows.length) {
      const lastRow = nextRows[nextRows.length - 1];
      lastRow.note = `${lastRow.note} 补充待沟通／需协调：${state.supplement}`;
    }
    renderRows("this", thisRows);
    renderRows("next", nextRows);
    state.synced = true;
    updateSheetCounts();
    updateSubmitState();

    const btn = $("#oa-sync-btn", chat);
    if (btn) {
      btn.disabled = true;
      btn.classList.add("oa-btn--synced");
      btn.innerHTML = `${iconMarkup("check-circle")}已同步到周报填写框`;
    }
    const resultNote = $(".oa-result-sync p", chat);
    if (resultNote) resultNote.textContent = "已按表格同步到左侧对应字段，可继续微调；修改等信息不留痕。";
    showToast("已同步到周报填写表格，请核对并微调");
  };

  const submitReport = () => {
    if (state.submitted || state.generating) return;
    const thisCheck = checkSheet("this");
    const nextCheck = checkSheet("next");
    if (thisCheck.error) {
      showToast(thisCheck.error.message);
      focusSheetField("this", thisCheck.error.field, thisCheck.error.rowIndex);
      return;
    }
    if (nextCheck.error) {
      showToast(nextCheck.error.message);
      focusSheetField("next", nextCheck.error.field, nextCheck.error.rowIndex);
      return;
    }
    if (!thisCheck.validCount || !nextCheck.validCount) {
      const kind = !thisCheck.validCount ? "this" : "next";
      showToast(kind === "this" ? "请至少填写一条「本周工作内容」" : "请至少填写一条「下周工作计划」");
      focusSheetField(kind, "project", 0);
      return;
    }
    state.submitted = true;
    toast.classList.remove("is-visible");
    setSheetDisabled("this", true);
    setSheetDisabled("next", true);
    submitBtn.disabled = true;
    submitHint.textContent = "周报已提交（演示）。本次操作不会保存到真实 OA。";
    draftStatus.classList.add("is-submitted");
    draftStatus.innerHTML = "<i></i>已提交";
    if (window.innerWidth <= 980) document.body.style.overflow = "hidden";
    success.hidden = false;
    if (againBtn) againBtn.focus({ preventScroll: true });
  };

  /* -----------------------------------------------------------------------
   * Reset / scenario switching
   * --------------------------------------------------------------------- */
  const resetDemo = () => {
    state.runId += 1;
    state.generating = false;
    state.generated = false;
    state.synced = false;
    state.submitted = false;
    state.supplement = "";
    state.output = null;
    toast.classList.remove("is-visible");
    document.body.style.overflow = "";

    renderRows("this", [{}]);
    renderRows("next", [{}]);
    setSheetDisabled("this", false);
    setSheetDisabled("next", false);
    updateSheetCounts();
    submitBtn.disabled = true;
    submitHint.textContent = "可直接手动填写表格，或使用右侧周报助手生成建议稿。";
    draftStatus.classList.remove("is-submitted");
    draftStatus.innerHTML = "<i></i>草稿";
    success.hidden = true;
    editorView.hidden = true;
    listView.hidden = false;
    chat.innerHTML = "";
    updateSubmitState();
  };

  const openEditor = () => {
    if (state.submitted || state.generating) return;
    listView.hidden = true;
    editorView.hidden = false;
    renderWelcome();
    window.requestAnimationFrame(() => {
      growAreasIn(thisWeekRows);
      growAreasIn(nextWeekRows);
    });
    updateSheetCounts();
    updateSubmitState();
  };

  const setScenario = (scenario) => {
    if (!["normal", "empty"].includes(scenario)) return;
    state.scenario = scenario;
    scenarioButtons.forEach((button) => {
      const active = button.dataset.scenario === scenario;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    resetDemo();
  };

  scenarioButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const changed = state.scenario !== button.dataset.scenario;
      setScenario(button.dataset.scenario);
      showToast(changed ? (state.scenario === "normal" ? "已切换场景：本周有日报" : "已切换场景：本周无日报") : "演示已重置，可点击「新增周报」重新体验");
    });
  });

  if (newBtn) newBtn.addEventListener("click", openEditor);
  if (backBtn) backBtn.addEventListener("click", resetDemo);
  if (resetBtn) resetBtn.addEventListener("click", () => {
    resetDemo();
    showToast("演示已重置，可点击「新增周报」重新体验");
  });
  if (againBtn) againBtn.addEventListener("click", () => {
    resetDemo();
    showToast("已重置，可点击「新增周报」再次体验");
  });

  const handleSheetEvent = (event) => {
    const target = event.target;
    if (!target || !target.matches || !target.matches(".oa-cell-control")) return;
    if (target.matches(".oa-cell-area")) autoGrowArea(target);
    if (target.matches('select[data-field="project"]')) target.title = target.value || "请选择项目";
    updateSheetCounts();
    updateSubmitState();
  };
  [thisWeekRows, nextWeekRows].forEach((container) => {
    container.addEventListener("input", handleSheetEvent);
    container.addEventListener("change", handleSheetEvent);
  });
  if (addThisWeekBtn) addThisWeekBtn.addEventListener("click", () => addSheetRow("this"));
  if (addNextWeekBtn) addNextWeekBtn.addEventListener("click", () => addSheetRow("next"));
  window.addEventListener("resize", () => {
    growAreasIn(thisWeekRows);
    growAreasIn(nextWeekRows);
  });
  submitBtn.addEventListener("click", submitReport);

  /* -----------------------------------------------------------------------
   * Initial state
   * --------------------------------------------------------------------- */
  resetDemo();
})();
