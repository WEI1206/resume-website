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
  const parseNumber = (value) => parseFloat(String(value ?? "").replace(/[^\d.-]/g, ""));
  const fixed = (value) => (Number.isFinite(value) ? value.toFixed(2) : "—");
  const thousands = (value, decimals = 2) =>
    Number.isFinite(value)
      ? Number(value).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : "—";
  const roundHundred = (value) => Math.round(value / 100) * 100;

  /* -----------------------------------------------------------------------
   * Demo data — water history, enterprise scale, rules and results are mock.
   * --------------------------------------------------------------------- */
  const PROFILE = {
    name: "长治市示例酒店有限公司",
    account: "CZ-WY-2025-0086",
    creditCode: "91140400MA0****86X",
    address: "长治市潞州区示例大道 18 号",
    industry: "住宿业",
    type: "酒店",
    contact: "李经理（示例）",
    phone: "139****5628"
  };

  const SCALE_SEED = { rooms: "128", beds: "220", seats: "360", staff: "86", area: "12600" };
  const APPLICATION_SEED = {
    type: "延续核定",
    period: "2025-07-01 至 2025-12-31",
    amount: "16000",
    newMonthly: "",
    reason: "2025年7月起新增2个宴会厅和自助洗衣房，预计下半年入住率较上年同期提升约5%，申请调增2025年下半年用水量。"
  };

  const HISTORY = [
    ["2023-07", 2300], ["2023-08", 2410], ["2023-09", 2100], ["2023-10", 1920],
    ["2023-11", 1780], ["2023-12", 1860], ["2024-01", 1950], ["2024-02", 2010],
    ["2024-03", 1880], ["2024-04", 1920], ["2024-05", 2080], ["2024-06", 2260],
    ["2024-07", 2590], ["2024-08", 2740], ["2024-09", 2350], ["2024-10", 2200],
    ["2024-11", 2020], ["2024-12", 2180], ["2025-01", 2260], ["2025-02", 2140],
    ["2025-03", 2100], ["2025-04", 2150], ["2025-05", 2320], ["2025-06", 2510]
  ].map(([month, value]) => ({ month, value }));

  const QUOTA_HISTORY = [
    { period: "2025 年上半年", approved: 13500, actual: 13480 },
    { period: "2024 年下半年", approved: 14500, actual: 14080 }
  ];
  const INDUSTRY_REF_MONTHLY = 2350;

  const MATERIAL_SEED = [
    { id: "license", name: "营业执照", requirement: "企业法人营业执照或副本复印件", uploaded: true, detail: "已上传 · 平台证照库可核验" },
    { id: "profile", name: "用水户基础信息表", requirement: "用水户号、用水地址、行业、联系人等", uploaded: true, detail: "已上传 · 平台信息已带入" },
    { id: "scale", name: "经营规模说明", requirement: "客房数、床位数、餐位数、员工人数、营业面积", uploaded: true, detail: "已上传 · 平台信息已带入" },
    { id: "newProject", name: "新增宴会厅及洗衣房项目说明", requirement: "新增用水项目内容、启用时间及用水需求", uploaded: false, basis: "申请材料（四）" },
    { id: "waterSaving", name: "节水设施情况说明", requirement: "节水器具、循环用水设施或无水环节说明", uploaded: false, basis: "申请材料（五）" }
  ];

  const SUPPLEMENT_MATERIAL = {
    id: "supplement", name: "新增用水分项测算及计量说明.pdf", requirement: "企业补正材料：宴会厅及洗衣房月用水量分项测算", uploaded: true, detail: "企业补充上传 · 已识别"
  };

  const STEPS_USER_CHECK = [
    { running: "正在读取供水局历史用水与申请信息…", label: "读取历史与申请", detail: "近 24 个月 · 5 类材料", ms: 420 },
    { running: "正在核对申请量与历史、同期和经营变化…", label: "核对申请量与材料", detail: "月均 · 同期 · 新增用水", ms: 500 }
  ];

  const STEPS_ADMIN_CALC = [
    { running: "正在读取申请材料与历史用水…", label: "读取申请与历史", detail: "近 24 个月 · 5 份材料", ms: 410 },
    { running: "正在比较申请量、历史基期与同期…", label: "计算历史参考", detail: "近 12 个月 · 上年同期", ms: 470 },
    { running: "正在计算新增用水与建议区间…", label: "测算建议区间", detail: "演示测算口径", ms: 480 },
    { running: "正在生成核定意见草稿…", label: "生成核定建议", detail: "意见草稿 · 用户说明", ms: 390 }
  ];

  /* -----------------------------------------------------------------------
   * State
   * --------------------------------------------------------------------- */
  const state = {
    mode: "user",
    stage: "draft",
    userTab: "form",
    adminTab: "history",
    application: { ...APPLICATION_SEED },
    scale: { ...SCALE_SEED },
    materials: MATERIAL_SEED.map((item) => ({ ...item })),
    supplemented: false,
    userChecked: false,
    userPass: false,
    everChecked: false,
    generating: false,
    calcDone: false,
    calcRound: 0,
    calcNewMonthly: null,
    finalAmount: null,
    returnDraftOpen: false,
    returned: false,
    runId: 0
  };

  const chat = $("#wu-chat");
  const assistantStatus = $("#wu-assistant-status");
  const assistantChip = $("#wu-assistant-chip");
  const mainContent = $("#wu-main-content");
  const subtabBar = $("#wu-subtabs");
  const overallStatus = $("#wu-overall-status");
  const statusText = $("#wu-status-text");
  const modeBar = $("#wu-mode-bar");
  const toast = $("#wu-toast");
  const resetBtn = $("#wu-reset-btn");
  const userModeButtons = $$("[data-wu-mode]");

  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  };

  /* -----------------------------------------------------------------------
   * Calculations
   * --------------------------------------------------------------------- */
  const sumRange = (start, end) => HISTORY.filter((item) => item.month >= start && item.month <= end).reduce((total, item) => total + item.value, 0);

  const getHistoryStats = () => {
    const last12 = HISTORY.slice(-12);
    const recentTotal = last12.reduce((total, item) => total + item.value, 0);
    const recentAvg = recentTotal / last12.length;
    const peak = last12.reduce((best, item) => (item.value > best.value ? item : best), last12[0]);
    const lastYearH2 = sumRange("2024-07", "2024-12");
    const prevYearH2 = sumRange("2023-07", "2023-12");
    const h1_2025 = sumRange("2025-01", "2025-06");
    const h1_2024 = sumRange("2024-01", "2024-06");
    return {
      last12,
      recentTotal,
      recentAvg,
      peak,
      lastYearH2,
      prevYearH2,
      h1_2025,
      h1_2024,
      yoyH1: ((h1_2025 - h1_2024) / h1_2024) * 100,
      yoyH2: ((lastYearH2 - prevYearH2) / prevYearH2) * 100
    };
  };

  const getCalc = (newMonthlyInput) => {
    const stats = getHistoryStats();
    const newMonthly = Number.isFinite(Number(newMonthlyInput)) ? Math.max(0, Number(newMonthlyInput)) : 0;
    const baseLow = stats.recentAvg * 6;
    const baseHigh = stats.lastYearH2;
    const extra = newMonthly * 6;
    const low = baseLow + extra;
    const high = baseHigh + extra;
    const midpoint = (low + high) / 2;
    const suggested = roundHundred(midpoint);
    const applicationAmount = parseNumber(state.application.amount);
    return {
      ...stats,
      newMonthly,
      extra,
      baseLow,
      baseHigh,
      low,
      high,
      midpoint,
      suggested,
      applicationAmount,
      appMonthly: applicationAmount / 6,
      gap: applicationAmount - suggested,
      vsLastYear: ((applicationAmount - stats.lastYearH2) / stats.lastYearH2) * 100,
      vsRecentAvg: (((applicationAmount / 6) - stats.recentAvg) / stats.recentAvg) * 100,
      vsIndustry: (((applicationAmount / 6) - INDUSTRY_REF_MONTHLY) / INDUSTRY_REF_MONTHLY) * 100
    };
  };

  const currentFinalAmount = () => {
    const value = parseNumber(state.finalAmount);
    if (Number.isFinite(value) && value > 0) return value;
    return getCalc(state.calcNewMonthly).suggested;
  };

  const resultCopy = () => {
    const calc = getCalc(state.calcNewMonthly);
    const amount = currentFinalAmount();
    const diff = calc.applicationAmount - amount;
    const relation = Math.abs(diff) < 0.01
      ? "与申请量一致"
      : diff > 0
        ? `比申请量少 ${thousands(diff)} 立方米`
        : `比申请量多 ${thousands(Math.abs(diff))} 立方米`;
    const override = Math.abs(amount - calc.suggested) >= 0.01
      ? `审核人员将建议核定 ${thousands(calc.suggested)} 立方米调整为 ${thousands(amount)} 立方米。`
      : "审核人员确认按建议核定。";
    const internal = `经审核，${PROFILE.name}2025年下半年（2025-07-01 至 2025-12-31）非居民用水定额核定为 ${thousands(amount)} 立方米。参考近12个月月均 ${fixed(calc.recentAvg)} 立方米、2024年下半年同期实际 ${fixed(calc.lastYearH2)} 立方米，叠加新增月用水量 ${fixed(calc.newMonthly)} 立方米测算，建议区间为 ${fixed(calc.low)}–${fixed(calc.high)} 立方米，建议值 ${fixed(calc.suggested)} 立方米。${override}本结果仅作演示。`;
    const user = `贵单位申请 2025 年下半年用水 ${thousands(calc.applicationAmount)} 立方米。我们参考了近12个月用水、2024年下半年同期用水、经营规模以及新增宴会厅和洗衣房用水说明，按演示测算口径，核定 2025 年下半年用水 ${thousands(amount)} 立方米，${relation}。核定周期为 2025 年 7 月 1 日至 12 月 31 日。如对结果有疑问，可联系长治市城管局或按流程申请复核。`;
    return { calc, amount, diff, relation, override, internal, user };
  };

  /* -----------------------------------------------------------------------
   * User-side issues
   * --------------------------------------------------------------------- */
  const getUserIssues = () => {
    const issues = [];
    state.materials.filter((item) => !item.uploaded).forEach((item) => {
      issues.push({
        id: `material-${item.id}`,
        type: "material",
        materialId: item.id,
        title: `缺少材料：${item.name}`,
        description: item.requirement,
        basis: item.basis || "申请材料清单"
      });
    });
    const amount = parseNumber(state.application.amount);
    const newMonthly = parseNumber(state.application.newMonthly);
    const stats = getHistoryStats();
    if (!Number.isFinite(amount) || amount <= 0) {
      issues.push({ id: "amount", type: "format", title: "申请水量未填写或格式不正确", description: "请在左侧「本次申请」中填写有效的申请水量。" });
    } else if (amount > stats.lastYearH2 * 1.1 && (!Number.isFinite(newMonthly) || newMonthly <= 0)) {
      issues.push({
        id: "newMonthly",
        type: "increment",
        title: "申请水量高于上年同期，缺少新增用水说明",
        description: `申请 ${thousands(amount)} m³，高于 2024 年下半年实际 ${thousands(stats.lastYearH2)} m³ 约 ${Math.abs(((amount - stats.lastYearH2) / stats.lastYearH2) * 100).toFixed(2)}%。请填写预计月新增用水量并说明用途。`,
        basis: "申请量高于上年同期 10% 以上时，需补充新增用水说明"
      });
    }
    return issues;
  };

  /* -----------------------------------------------------------------------
   * Overall state, mode bar, subtabs
   * --------------------------------------------------------------------- */
  const renderModeBar = () => {
    userModeButtons.forEach((button) => {
      const target = button.dataset.wuMode;
      const active = target === state.mode;
      const locked = target === "admin" && state.stage === "draft";
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.disabled = locked;
      button.setAttribute("aria-disabled", String(locked));
    });
    const lock = $("#wu-mode-lock");
    if (!lock) return;
    if (state.stage === "draft") lock.textContent = "待用户提交后开放核定";
    else if (state.stage === "approved") lock.textContent = "核定已完成 · 可切换两端查看";
    else if (state.stage === "returned") lock.textContent = "已退回 · 待企业补充材料后重提";
    else if (state.calcDone) lock.textContent = "已生成测算建议 · 待核定";
    else lock.textContent = "待核定 · 历史用水与申请已加载";
  };

  const renderOverallStatus = () => {
    if (!overallStatus || !statusText) return;
    let text = "申请草稿待检查";
    let tone = "is-idle";
    if (state.stage === "approved") {
      text = `已核定 · ${thousands(currentFinalAmount())} m³`;
      tone = "is-ok";
    } else if (state.stage === "returned") {
      text = "待补正 · 已退回企业";
      tone = "is-warn";
    } else if (state.stage === "submitted") {
      text = state.calcDone ? "待核定 · 已生成测算建议" : "待核定 · 已受理申请";
      tone = "is-pending";
    } else if (state.userChecked && state.userPass) {
      text = "申请可提交";
      tone = "is-ready";
    } else if (state.userChecked) {
      text = `待补正 · ${getUserIssues().length} 项`;
      tone = "is-warn";
    } else if (state.everChecked) {
      text = "申请已修改 · 待重新检查";
      tone = "is-dirty";
    }
    statusText.textContent = text;
    overallStatus.className = `dr-overall-status wu-overall-status ${tone}`;
  };

  const updateAssistantChrome = () => {
    if (!assistantStatus || !assistantChip) return;
    if (state.mode === "user") {
      assistantChip.textContent = "申请辅助";
      if (state.stage === "approved") assistantStatus.textContent = "在线 · 可查看核定结果";
      else if (state.stage === "submitted") assistantStatus.textContent = "在线 · 申请已提交";
      else if (state.stage === "returned") assistantStatus.textContent = "在线 · 待查看补正通知";
      else assistantStatus.textContent = "在线 · 已读取供水局历史用水";
    } else {
      assistantChip.textContent = "核定辅助";
      if (state.stage === "approved") assistantStatus.textContent = "在线 · 已生成核定结果";
      else if (state.stage === "returned") assistantStatus.textContent = "在线 · 已发送补正通知";
      else if (state.calcDone) assistantStatus.textContent = "在线 · 已生成测算建议";
      else assistantStatus.textContent = "在线 · 已读取申请与历史数据";
    }
  };

  const userTabs = () => {
    const uploaded = state.materials.filter((item) => item.uploaded).length;
    return [
      { id: "form", label: "申请填报", count: "" },
      { id: "history", label: "历史用水", count: "24 个月" },
      { id: "materials", label: "材料清单", count: `${uploaded} / ${state.materials.length}` }
    ];
  };

  const adminTabs = () => {
    const materialsCount = state.materials.length + (state.supplemented ? 1 : 0);
    return [
      { id: "history", label: "历史用水", count: "24 个月" },
      { id: "calc", label: "核定测算", count: state.calcDone ? "已测算" : "待测算" },
      { id: "materials", label: "申请材料", count: `${materialsCount} 份` }
    ];
  };

  const renderSubtabs = () => {
    if (!subtabBar) return;
    if (state.stage === "approved") {
      subtabBar.innerHTML = `<span class="wu-subtab-caption">${state.mode === "admin" ? "核定结果与意见" : "核定结果与说明"}</span>`;
      return;
    }
    const tabs = state.mode === "user" ? userTabs() : adminTabs();
    const activeId = state.mode === "user" ? state.userTab : state.adminTab;
    subtabBar.innerHTML = tabs.map((tab) => `
      <button class="wu-subtab${tab.id === activeId ? " is-active" : ""}" type="button" role="tab" aria-selected="${tab.id === activeId}" data-wu-tab="${tab.id}">
        ${escapeHtml(tab.label)}${tab.count ? `<span class="wu-subtab-count">${escapeHtml(tab.count)}</span>` : ""}
      </button>`).join("");
  };

  const switchMode = (mode) => {
    if (mode === "admin" && state.stage === "draft") {
      showToast("请先在用户端提交申请，再进入管理端核定");
      return;
    }
    if (mode === state.mode) return;
    state.mode = mode;
    renderAll();
  };

  /* -----------------------------------------------------------------------
   * History chart
   * --------------------------------------------------------------------- */
  const renderHistoryChart = () => {
    const stats = getHistoryStats();
    const maxValue = 3000;
    const maxHeight = 178;
    const labels = new Set(["2023-07", "2024-01", "2024-07", "2025-01", "2025-06"]);
    const bars = HISTORY.map((item) => {
      const base = item.month >= "2024-07" && item.month <= "2025-06";
      const same = item.month >= "2024-07" && item.month <= "2024-12";
      const height = Math.max(10, Math.round((item.value / maxValue) * maxHeight));
      return `
        <div class="wu-bar-col${base ? " is-base" : " is-old"}${same ? " is-same" : ""}" title="${item.month}：${item.value.toLocaleString("en-US")} m³">
          <span class="wu-bar" style="height:${height}px"></span>
          ${labels.has(item.month) ? `<small class="wu-bar-label">${item.month.slice(2).replace("-", ".")}</small>` : ""}
        </div>`;
    }).join("");
    return `
      <div class="wu-chart-card">
        <div class="wu-chart-head">
          <div><span class="wu-overline">WATER USE HISTORY</span><h4>近 24 个月用水趋势</h4></div>
          <div class="wu-chart-legend"><span><i class="is-same"></i>上年同期（2024 H2）</span><span><i class="is-base"></i>近 12 个月基期</span><span><i class="is-old"></i>更早月份</span></div>
        </div>
        <div class="wu-chart-plot" role="img" aria-label="近24个月用水量柱状图，月均2296.67立方米，最高2740立方米">
          <span class="wu-chart-unit">单位：m³</span>
          <div class="wu-chart-bars">${bars}</div>
        </div>
        <div class="wu-chart-foot">
          <span>${iconMarkup("shield")}数据来源：长治市供水局提供（演示）</span>
          <span>近 12 个月区间：2024-07 至 2025-06</span>
        </div>
      </div>`;
  };

  const renderHistoryStats = (admin = false) => {
    const stats = getHistoryStats();
    return `
      <div class="wu-kpi-grid">
        <div class="wu-kpi-card"><small>近 12 个月合计</small><strong>${thousands(stats.recentTotal)}</strong><span>m³</span></div>
        <div class="wu-kpi-card"><small>近 12 个月月均</small><strong>${thousands(stats.recentAvg)}</strong><span>m³ / 月</span></div>
        <div class="wu-kpi-card"><small>近 12 个月峰值</small><strong>${thousands(stats.peak.value)}</strong><span>m³ · ${stats.peak.month}</span></div>
        <div class="wu-kpi-card is-accent"><small>上年同期（2024 H2）</small><strong>${thousands(stats.lastYearH2)}</strong><span>m³</span></div>
      </div>
      <div class="wu-trend-grid">
        <div class="wu-trend-item"><span>2025 上半年实际</span><strong>${thousands(stats.h1_2025)} m³</strong><small>同比 ${stats.yoyH1 >= 0 ? "+" : ""}${stats.yoyH1.toFixed(2)}%</small></div>
        <div class="wu-trend-item"><span>2024 下半年实际</span><strong>${thousands(stats.lastYearH2)} m³</strong><small>同比 ${stats.yoyH2 >= 0 ? "+" : ""}${stats.yoyH2.toFixed(2)}%</small></div>
        <div class="wu-trend-item"><span>上期定额执行率</span><strong>${(QUOTA_HISTORY[0].actual / QUOTA_HISTORY[0].approved * 100).toFixed(2)}%</strong><small>2025 H1 · 核定 ${thousands(QUOTA_HISTORY[0].approved)} m³</small></div>
      </div>
      <div class="wu-quota-history">
        <div class="wu-quota-history-head"><span class="wu-overline">APPROVED QUOTA HISTORY</span><h4>历史定额与执行</h4></div>
        ${QUOTA_HISTORY.map((item) => {
          const rate = (item.actual / item.approved) * 100;
          return `<div class="wu-quota-row"><span>${escapeHtml(item.period)}</span><small>核定 ${thousands(item.approved)} m³ · 实际 ${thousands(item.actual)} m³</small><b>${rate.toFixed(2)}%</b><em class="${item.actual <= item.approved ? "is-ok" : "is-over"}">${item.actual <= item.approved ? "未超定额" : "超定额"}</em></div>`;
        }).join("")}
      </div>
      ${renderHistoryChart()}
      ${admin ? `<p class="wu-history-note">${iconMarkup("info")}本次测算以近 12 个月（2024-07 至 2025-06）作为历史基期，以 2024 年下半年实际用水作为同期参考；行业参考月均 ${thousands(INDUSTRY_REF_MONTHLY)} m³ 仅用于偏离提示（演示值）。</p>` : `<p class="wu-history-note">${iconMarkup("info")}历史用水由供水局提供；同比、环比与上期执行率由系统按演示数据计算，仅用于申请预检参考。</p>`}`;
  };

  const buildHistoryPanel = (admin = false) => `
    <div class="wu-panel-head">
      <div><span class="wu-overline">${admin ? "HISTORY REVIEW" : "HISTORY SNAPSHOT"}</span><h3>${admin ? "历史用水核对" : "历史用水"}</h3></div>
      <p>供水局提供近 24 个月逐月水量，覆盖 2023 年 7 月至 2025 年 6 月。${admin ? "可据此核对申请量是否明显偏离历史。" : "申请水量是否合理，可以先看历史趋势。"}</p>
    </div>
    ${renderHistoryStats(admin)}`;

  /* -----------------------------------------------------------------------
   * Material list
   * --------------------------------------------------------------------- */
  const buildMaterialsPanel = (admin = false) => {
    const items = [...state.materials];
    if (admin && state.supplemented) items.push({ ...SUPPLEMENT_MATERIAL });
    const uploaded = state.materials.filter((item) => item.uploaded).length;
    return `
      <div class="wu-panel-head">
        <div><span class="wu-overline">${admin ? "APPLICATION MATERIALS" : "MATERIAL CHECKLIST"}</span><h3>${admin ? "申请材料" : "材料清单"}</h3></div>
        <p>${admin ? "核定人员只能查看企业原始材料；发现缺项可退回企业补正。" : `当前已上传 ${uploaded} / ${state.materials.length} 份；缺失材料可点击「模拟上传」。`}</p>
      </div>
      <ul class="dr-material-list wu-material-list">
        ${items.map((item) => `
          <li class="dr-material${item.uploaded ? " is-uploaded" : " is-missing"}">
            <span class="dr-material-icon">${iconMarkup(item.uploaded ? "check" : "alert")}</span>
            <div class="dr-material-copy">
              <strong>${escapeHtml(item.name)}</strong>
              <p>${escapeHtml(item.requirement)}</p>
              <small>${escapeHtml(item.detail || `依据：${item.basis || "申请材料清单"}`)}</small>
            </div>
            <div class="dr-material-side">
              <span class="dr-material-status">${item.uploaded ? (item.id === "supplement" ? "已补充" : "已上传") : "待补充"}</span>
              ${!item.uploaded && state.stage === "draft" && !admin ? `<button class="dr-upload-btn" type="button" data-wu-action="upload" data-wu-material="${item.id}">${iconMarkup("upload")}模拟上传</button>` : ""}
            </div>
          </li>`).join("")}
      </ul>
      <p class="wu-material-note">${iconMarkup("info")}${admin ? "企业提交后材料只读；补充材料会保留版本。" : "演示上传不会读取本地文件；请以实际申请材料为准。"}</p>`;
  };

  /* -----------------------------------------------------------------------
   * User-side application form & result
   * --------------------------------------------------------------------- */
  const statusBanner = () => {
    if (state.stage === "submitted") {
      return `<div class="wu-status-banner is-pending">${iconMarkup("clock")}<div><strong>申请已提交（演示）</strong><p>提交时间 2025-06-20 09:42 · 当前等待城管局核定，核定期间无法修改申请信息。</p></div></div>`;
    }
    if (state.stage === "returned") {
      return `<div class="wu-status-banner is-returned">${iconMarkup("alert")}<div><strong>申请待补正</strong><p>请查看管理端补正通知，补充新增用水测算依据后重新提交。</p></div></div>`;
    }
    return "";
  };

  const inputValue = (value) => escapeHtml(value ?? "");

  const userFormBadge = () => {
    if (state.stage === "approved") return { label: "已核定", cls: "approved" };
    if (state.stage === "returned") return { label: "待补正", cls: "rejected" };
    if (state.stage === "submitted") return { label: "待核定", cls: "pending" };
    if (state.userChecked && state.userPass) return { label: "可提交", cls: "approved" };
    if (state.userChecked) return { label: "待补正", cls: "city" };
    if (state.everChecked) return { label: "待检查", cls: "city" };
    return { label: "草稿", cls: "city" };
  };

  const buildUserForm = () => {
    const locked = state.stage !== "draft";
    const dis = locked ? " disabled" : "";
    const issues = getUserIssues();
    const issueIds = new Set(issues.map((item) => item.id));
    const fieldClass = (id) => `wu-input${state.userChecked && issueIds.has(id) ? " is-invalid" : ""}`;
    const badge = userFormBadge();
    return `
      ${statusBanner()}
      <div class="wu-form-card">
        <div class="wu-form-heading">
          <div><span class="wu-overline">APPLICATION · 2025 H2</span><h3>2025 年下半年非居民用水定额申请</h3><p>申请编号 ${escapeHtml(PROFILE.account)} · 按住宿业（酒店）配置示例字段，实际字段随单位性质变化。</p></div>
          <div class="wu-form-side"><span class="wu-status-pill is-${badge.cls}">${badge.label}</span><span class="wu-form-type">延续核定 · 半年期</span></div>
        </div>

        <section class="wu-form-section">
          <div class="wu-form-section-head"><h4>用水户信息</h4><span>平台已有信息带入</span></div>
          <div class="wu-info-grid">
            <div class="wu-info-item"><small>用水户名称</small><strong>${escapeHtml(PROFILE.name)}</strong></div>
            <div class="wu-info-item"><small>用水户号</small><strong>${escapeHtml(PROFILE.account)}</strong></div>
            <div class="wu-info-item"><small>统一社会信用代码</small><strong>${escapeHtml(PROFILE.creditCode)}</strong></div>
            <div class="wu-info-item"><small>所属行业</small><strong>${escapeHtml(PROFILE.industry)} · ${escapeHtml(PROFILE.type)}</strong></div>
            <div class="wu-info-item"><small>用水地址</small><strong>${escapeHtml(PROFILE.address)}</strong></div>
            <div class="wu-info-item"><small>联系人 / 电话</small><strong>${escapeHtml(PROFILE.contact)} · ${escapeHtml(PROFILE.phone)}</strong></div>
          </div>
        </section>

        <section class="wu-form-section">
          <div class="wu-form-section-head"><h4>经营规模</h4><span>按住宿业填写</span></div>
          <div class="wu-form-grid">
            <label class="wu-field"><span>客房数（间）</span><input class="${fieldClass("scale")}" type="text" inputmode="numeric" data-wu-scale="rooms" value="${inputValue(state.scale.rooms)}"${dis}></label>
            <label class="wu-field"><span>床位数（张）</span><input class="${fieldClass("scale")}" type="text" inputmode="numeric" data-wu-scale="beds" value="${inputValue(state.scale.beds)}"${dis}></label>
            <label class="wu-field"><span>餐位数（个）</span><input class="${fieldClass("scale")}" type="text" inputmode="numeric" data-wu-scale="seats" value="${inputValue(state.scale.seats)}"${dis}></label>
            <label class="wu-field"><span>员工人数（人）</span><input class="${fieldClass("scale")}" type="text" inputmode="numeric" data-wu-scale="staff" value="${inputValue(state.scale.staff)}"${dis}></label>
            <label class="wu-field"><span>营业面积（㎡）</span><input class="${fieldClass("scale")}" type="text" inputmode="numeric" data-wu-scale="area" value="${inputValue(state.scale.area)}"${dis}></label>
          </div>
        </section>

        <section class="wu-form-section">
          <div class="wu-form-section-head"><h4>本次申请</h4><span>带 * 为申请必填项</span></div>
          <div class="wu-form-grid">
            <div class="wu-field"><span>申请类型</span><div class="wu-static-field">${escapeHtml(state.application.type)}</div></div>
            <div class="wu-field"><span>申请周期</span><div class="wu-static-field">${escapeHtml(state.application.period)}</div></div>
            <label class="wu-field"><span>申请水量（m³，半年）<b>*</b></span><input class="${fieldClass("amount")}" type="text" inputmode="decimal" data-wu-field="amount" value="${inputValue(state.application.amount)}"${dis}></label>
            <label class="wu-field"><span>预计月新增用水量（m³ / 月）</span><input class="${fieldClass("newMonthly")}" type="text" inputmode="decimal" data-wu-field="newMonthly" value="${inputValue(state.application.newMonthly)}" placeholder="如无新增可填 0"${dis}></label>
            <label class="wu-field wu-field--wide"><span>申请理由 <b>*</b></span><textarea class="wu-input wu-textarea" data-wu-field="reason" rows="3"${dis}>${escapeHtml(state.application.reason)}</textarea></label>
          </div>
          <p class="wu-form-hint">${iconMarkup("info")}如申请量高于上年同期 10% 以上，请填写预计月新增用水量并上传相应测算说明。最终核定水量由城管局确定，可能低于申请量。</p>
        </section>
      </div>`;
  };

  const buildUserResultView = () => {
    const copy = resultCopy();
    return `
      <div class="wu-result-hero is-user">
        <div class="wu-result-headline">
          <span class="wu-overline">QUOTA RESULT · 2025 H2</span>
          <h3>2025 年下半年用水定额核定结果</h3>
          <p>${escapeHtml(PROFILE.name)} · ${escapeHtml(PROFILE.account)} · 周期 ${escapeHtml(state.application.period)}</p>
        </div>
        <div class="wu-result-amount">
          <small>核定水量（演示）</small>
          <strong>${thousands(copy.amount)}<span>m³</span></strong>
          <em>申请 ${thousands(copy.calc.applicationAmount)} m³ · ${escapeHtml(copy.relation)}</em>
        </div>
        <div class="wu-result-tags"><span>${iconMarkup("check-circle")}已核定（演示）</span><span>${iconMarkup("clock")}2025-07-01 至 2025-12-31</span></div>
      </div>
      <div class="wu-result-body">
        <section class="wu-draft-block">
          <div class="wu-draft-head">${iconMarkup("info")}<h4>给您的情况说明</h4></div>
          <p>${escapeHtml(copy.user)}</p>
        </section>
        <section class="wu-draft-block">
          <div class="wu-draft-head">${iconMarkup("layers")}<h4>本次核定参考了哪些信息</h4></div>
          <ul class="wu-basis-list">
            <li><span>历史用水</span><p>近 12 个月（2024-07 至 2025-06）月均 ${fixed(copy.calc.recentAvg)} m³；2024 年下半年同期实际 ${fixed(copy.calc.lastYearH2)} m³。</p></li>
            <li><span>经营与变化</span><p>客房 128 间、床位 220 张、餐位 360 个；新增宴会厅和自助洗衣房，说明月新增用水 ${fixed(copy.calc.newMonthly)} m³。</p></li>
            <li><span>测算参考</span><p>建议区间 ${fixed(copy.calc.low)}–${fixed(copy.calc.high)} m³；审核人员最终确认 ${fixed(copy.amount)} m³。</p></li>
          </ul>
        </section>
        <p class="wu-result-foot">${iconMarkup("shield")}以上为演示核定结果，不代表正式行政核定或实际执收依据。如对结果有疑问，可联系长治市城管局或按流程申请复核。</p>
      </div>`;
  };

  const renderUserMain = () => {
    if (state.stage === "approved") {
      subtabBar.innerHTML = "";
      mainContent.innerHTML = buildUserResultView();
      return;
    }
    renderSubtabs();
    if (state.userTab === "history") mainContent.innerHTML = buildHistoryPanel(false);
    else if (state.userTab === "materials") mainContent.innerHTML = buildMaterialsPanel(false);
    else mainContent.innerHTML = buildUserForm();
  };

  /* -----------------------------------------------------------------------
   * Admin-side panels
   * --------------------------------------------------------------------- */
  const adminStatus = () => {
    if (state.stage === "returned") return "待补正";
    if (state.stage === "approved") return "已核定";
    return "待核定";
  };

  const adminStatusClass = () => {
    if (state.stage === "returned") return "rejected";
    if (state.stage === "approved") return "approved";
    return "pending";
  };

  const buildCaseHeader = () => {
    const calc = getCalc(state.calcNewMonthly);
    return `
      <div class="wu-case-head">
        <div class="wu-case-title">
          <span class="wu-overline">APPLICATION FOR REVIEW · ${escapeHtml(PROFILE.account)}</span>
          <h3>${escapeHtml(PROFILE.name)}</h3>
          <p>2025 年下半年 · ${escapeHtml(state.application.type)} · ${escapeHtml(PROFILE.industry)}（${escapeHtml(PROFILE.type)}） · 提交时间 2025-06-20 09:42</p>
          <div class="wu-version-line"><span class="wu-version-chip">V1 企业提交${state.supplemented ? " · 已补充材料" : ""}</span><span>${state.supplemented ? "补正时间 2025-06-21 10:15" : "申请编号 " + escapeHtml(PROFILE.account)}</span></div>
        </div>
        <div class="wu-case-side">
          <span class="wu-status-pill is-${adminStatusClass()}">${adminStatus()}</span>
          <span class="wu-case-amount"><small>申请水量</small><strong>${thousands(calc.applicationAmount)}</strong><span>m³ / 半年</span></span>
        </div>
      </div>`;
  };

  const buildAdminCalcPanel = () => {
    const calc = getCalc(state.calcNewMonthly);
    if (!state.calcDone) {
      return `
        ${buildCaseHeader()}
        <div class="wu-placeholder">
          <span class="wu-placeholder-icon">${iconMarkup("gauge")}</span>
          <h4>还没有开始核定测算</h4>
          <p>可以先查看左侧「历史用水」了解近 24 个月趋势，再点击右侧「开始核定测算」，助手会给出测算过程、建议区间和核定意见草稿。</p>
        </div>`;
    }
    const suggested = calc.suggested;
    const finalValue = Number.isFinite(parseNumber(state.finalAmount)) && parseNumber(state.finalAmount) > 0 ? parseNumber(state.finalAmount) : suggested;
    return `
      ${buildCaseHeader()}
      <div class="wu-kpi-grid">
        <div class="wu-kpi-card"><small>近 12 个月月均</small><strong>${thousands(calc.recentAvg)}</strong><span>m³ / 月</span></div>
        <div class="wu-kpi-card"><small>2024 下半年同期</small><strong>${thousands(calc.lastYearH2)}</strong><span>m³</span></div>
        <div class="wu-kpi-card"><small>申请月均</small><strong>${thousands(calc.appMonthly)}</strong><span>m³ / 月 · 高于同期 ${Math.abs(calc.vsLastYear).toFixed(2)}%</span></div>
        <div class="wu-kpi-card is-accent"><small>新增月用水量</small><strong>${fixed(calc.newMonthly)}</strong><span>m³ / 月 · 企业说明</span></div>
      </div>

      <div class="wu-compare-grid">
        <div class="wu-compare-row">
          <div><small>申请月均</small><strong>${thousands(calc.appMonthly)}</strong></div>
          <span class="wu-compare-vs">对比</span>
          <div><small>近 12 个月月均</small><strong>${thousands(calc.recentAvg)}</strong></div>
          <em class="is-up">${calc.vsRecentAvg >= 0 ? "+" : ""}${calc.vsRecentAvg.toFixed(2)}%</em>
        </div>
        <div class="wu-compare-row">
          <div><small>申请月均</small><strong>${thousands(calc.appMonthly)}</strong></div>
          <span class="wu-compare-vs">对比</span>
          <div><small>上年同期月均</small><strong>${thousands(calc.lastYearH2 / 6)}</strong></div>
          <em class="is-up">${calc.vsLastYear >= 0 ? "+" : ""}${calc.vsLastYear.toFixed(2)}%</em>
        </div>
        <div class="wu-compare-row">
          <div><small>申请月均</small><strong>${thousands(calc.appMonthly)}</strong></div>
          <span class="wu-compare-vs">对比</span>
          <div><small>行业参考月均（演示）</small><strong>${thousands(INDUSTRY_REF_MONTHLY)}</strong></div>
          <em class="is-up">${calc.vsIndustry >= 0 ? "+" : ""}${calc.vsIndustry.toFixed(2)}%</em>
        </div>
      </div>

      <div class="wu-calc-card">
        <div class="wu-calc-head">
          <div><span class="wu-overline">QUOTA CALCULATION</span><h4>定额测算过程</h4></div>
          <span class="wu-calc-badge">演示测算口径</span>
        </div>
        <div class="wu-calc-steps">
          <div class="wu-calc-step"><span>01</span><div><strong>历史基期</strong><p>近 12 个月（2024-07 至 2025-06）月均 ${fixed(calc.recentAvg)} × 6 = <b>${fixed(calc.baseLow)} m³</b></p></div></div>
          <div class="wu-calc-step"><span>02</span><div><strong>同期参考</strong><p>2024 年下半年实际用水 <b>${fixed(calc.baseHigh)} m³</b></p></div></div>
          <div class="wu-calc-step"><span>03</span><div><strong>新增用水</strong><p>企业说明月新增 ${fixed(calc.newMonthly)} × 6 = <b>+${fixed(calc.extra)} m³</b><small>来自申请说明与新增项目材料，建议结合项目资料核实</small></p></div></div>
          <div class="wu-calc-step"><span>04</span><div><strong>建议区间</strong><p>${fixed(calc.baseLow)} + ${fixed(calc.extra)} 至 ${fixed(calc.baseHigh)} + ${fixed(calc.extra)} = <b>${fixed(calc.low)}–${fixed(calc.high)} m³</b></p></div></div>
          <div class="wu-calc-step is-result"><span>05</span><div><strong>建议核定</strong><p>取区间中值 ${fixed(calc.midpoint)} 并取整至百位 = <b>${fixed(calc.suggested)} m³</b></p></div></div>
        </div>
        <div class="wu-calc-result">
          <div><small>建议核定水量</small><strong>${thousands(suggested)}<span>m³</span></strong><p>较申请量 ${thousands(calc.applicationAmount)} m³ ${calc.gap > 0 ? `核减 ${thousands(Math.abs(calc.gap))} m³` : calc.gap < 0 ? `增加 ${thousands(Math.abs(calc.gap))} m³` : "一致"}</p></div>
          <div class="wu-calc-warning"><span>${iconMarkup("info")}</span><p>新增月用水量 ${fixed(calc.newMonthly)} m³ 为企业说明及项目材料估算值，并非独立计量数据；建议核定人员结合项目资料确认。</p></div>
        </div>
        <div class="wu-decision-field">
          <label for="wu-final-amount">最终核定水量（可调整）</label>
          <div class="wu-decision-input"><input id="wu-final-amount" class="wu-input" type="text" inputmode="decimal" value="${inputValue(finalValue)}" data-wu-final><span>m³</span></div>
          <p>默认按建议值预填。调整后确认核定，结果将按最终核定水量生成意见和说明。</p>
        </div>
      </div>`;
  };

  const buildAdminResultView = () => {
    const copy = resultCopy();
    return `
      <div class="wu-result-hero is-admin">
        <div class="wu-result-headline">
          <span class="wu-overline">QUOTA DECISION · 2025 H2</span>
          <h3>非居民用水定额核定结果</h3>
          <p>${escapeHtml(PROFILE.name)} · ${escapeHtml(state.application.period)} · 审核人员 张审核（示例）</p>
        </div>
        <div class="wu-result-amount">
          <small>最终核定水量（演示）</small>
          <strong>${thousands(copy.amount)}<span>m³</span></strong>
          <em>申请 ${thousands(copy.calc.applicationAmount)} m³ · ${escapeHtml(copy.relation)}</em>
        </div>
        <div class="wu-result-tags"><span>${iconMarkup("check-circle")}已核定（演示）</span><span>${iconMarkup("clock")}2025-09-25 11:20</span></div>
      </div>
      <div class="wu-result-body">
        <section class="wu-draft-block">
          <div class="wu-draft-head">${iconMarkup("edit")}<h4>核定意见草稿 <span>演示</span></h4></div>
          <p>${escapeHtml(copy.internal)}</p>
        </section>
        <section class="wu-draft-block">
          <div class="wu-draft-head">${iconMarkup("users")}<h4>给用户的说明稿</h4></div>
          <p>${escapeHtml(copy.user)}</p>
        </section>
        <div class="wu-result-actions"><button class="dr-btn dr-btn--primary" type="button" data-wu-action="view-user-result">${iconMarkup("arrow-right")}查看用户端结果</button></div>
        <p class="wu-result-foot">${iconMarkup("shield")}以上为演示核定结果与草稿，不代表正式行政决定；请以主管部门正式核定文书为准。</p>
      </div>`;
  };

  const renderAdminMain = () => {
    if (state.stage === "approved") {
      subtabBar.innerHTML = "";
      mainContent.innerHTML = buildAdminResultView();
      return;
    }
    if (state.stage === "returned") {
      subtabBar.innerHTML = "";
      mainContent.innerHTML = `
        ${buildCaseHeader()}
        <div class="wu-placeholder">
          <span class="wu-placeholder-icon">${iconMarkup("alert")}</span>
          <h4>申请已退回企业补充材料</h4>
          <p>补正通知已发送。可等待企业补充后重提，或在提示中模拟补充材料后重新测算。</p>
        </div>`;
      return;
    }
    renderSubtabs();
    if (state.adminTab === "history") mainContent.innerHTML = `${buildCaseHeader()}${buildHistoryPanel(true)}`;
    else if (state.adminTab === "materials") mainContent.innerHTML = `${buildCaseHeader()}${buildMaterialsPanel(true)}`;
    else mainContent.innerHTML = buildAdminCalcPanel();
  };

  const renderMain = () => {
    if (!mainContent || !subtabBar) return;
    if (state.mode === "user") renderUserMain();
    else renderAdminMain();
  };

  const renderAll = () => {
    renderModeBar();
    renderOverallStatus();
    updateAssistantChrome();
    renderMain();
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
    const jump = () => {
      if (!element.isConnected) return;
      const chatRect = chat.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const target = chat.scrollTop + elementRect.top - chatRect.top - 6;
      const previousBehavior = chat.style.scrollBehavior;
      chat.style.scrollBehavior = "auto";
      chat.scrollTop = Math.max(0, target);
      chat.style.scrollBehavior = previousBehavior;
    };
    if (document.activeElement && chat.contains(document.activeElement)) document.activeElement.blur();
    window.requestAnimationFrame(jump);
    window.setTimeout(jump, 90);
  };

  const progressTemplate = (steps, title) => `
    <div class="dr-msg dr-msg--ai">
      <div class="dr-progress" role="status" aria-live="polite">
        <div class="dr-progress-title">${iconMarkup("sparkles")}${escapeHtml(title)}</div>
        ${steps.map((step, index) => `
          <div class="dr-progress-step" data-wu-step="${index}">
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
      const step = $(`[data-wu-step="${index}"]`, box);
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

  const disableChatActions = () => {
    $$("[data-wu-action]", chat).forEach((button) => { button.disabled = true; });
  };

  const renderUserWelcome = () => {
    if (!chat) return;
    updateAssistantChrome();
    chat.innerHTML = `
      <div class="dr-msg dr-msg--ai">
        <div class="dr-bubble">
          <p>已进入 <strong>2025 年下半年</strong>非居民用水定额申请（用户端）。平台已带入用水户信息、经营规模和供水局提供的近 <strong>24 个月</strong>用水记录。</p>
          <p>当前为 <strong>延续核定</strong>申请，申请周期为 2025-07-01 至 2025-12-31。左侧申请草稿已生成，请核对申请水量、新增用水和材料。</p>
        </div>
      </div>
      <div class="dr-context-chips">
        <span class="dr-context-chip">${iconMarkup("clock")}2025 年下半年</span>
        <span class="dr-context-chip">${iconMarkup("droplet")}供水局历史 24 个月</span>
        <span class="dr-context-chip">${iconMarkup("check-circle")}上期执行率 99.85%</span>
        <span class="dr-context-chip">${iconMarkup("file")}材料 3 / 5</span>
      </div>
      <div class="dr-chat-actions">
        <button class="dr-btn dr-btn--primary" type="button" data-wu-action="check-user">${iconMarkup("search")}检查申请</button>
        <button class="dr-btn" type="button" data-wu-action="goto-history">${iconMarkup("chart")}先看历史用水</button>
      </div>
      <p class="dr-step-note">AI 只做申请辅助和材料预检，不代表最终核定；请确认所有信息后再提交。</p>`;
  };

  /* -----------------------------------------------------------------------
   * User-side check & edits
   * --------------------------------------------------------------------- */
  const buildUserReview = () => {
    const issues = getUserIssues();
    const pass = issues.length === 0;
    const stats = getHistoryStats();
    const amount = parseNumber(state.application.amount);
    const monthly = amount / 6;
    const change = ((amount - stats.lastYearH2) / stats.lastYearH2) * 100;
    const intro = pass
      ? `材料齐全（5 / 5）。申请 ${thousands(amount)} m³ 高于上年同期 ${Math.abs(change).toFixed(2)}%，已补充新增月用水量 ${fixed(parseNumber(state.application.newMonthly))} m³ 及项目说明。最终核定可能低于申请量，提交后由城管局核定。`
      : `还有 ${issues.length} 项需要补充：${issues.filter((item) => item.type === "material").length} 份材料未上传${issues.some((item) => item.id === "newMonthly") ? "，申请量增幅说明未填写" : ""}。补齐后可重新检查。`;
    const counts = pass
      ? `<span><strong>5 / 5</strong> 份材料齐全</span><span><strong>24</strong> 个月历史已核对</span><span><strong>+${Math.abs(change).toFixed(2)}%</strong> 高于上年同期</span>`
      : `<span><strong>${issues.filter((item) => item.type === "material").length}</strong> 份材料缺失</span>${issues.some((item) => item.id === "newMonthly") ? "<span><strong>1</strong> 项新增用水说明待补</span>" : ""}`;
    const issuesHtml = pass
      ? `<div class="dr-clear">${iconMarkup("check-circle")}未发现缺项；申请量增幅已有对应新增用水说明，可提交城管局核定。</div>`
      : `<ul class="dr-issue-list">${issues.map((item) => {
          if (item.type === "material") {
            return `
              <li class="dr-issue" data-wu-issue="${escapeHtml(item.id)}">
                <span class="dr-issue-icon">${iconMarkup("alert")}</span>
                <div>
                  <strong>缺少材料：${escapeHtml(item.title.replace("缺少材料：", ""))}</strong>
                  <p>${escapeHtml(item.description)}</p>
                  <small>依据：${escapeHtml(item.basis)}</small>
                  <div class="dr-issue-actions"><button class="dr-mini-btn dr-mini-btn--primary" type="button" data-wu-action="upload" data-wu-material="${escapeHtml(item.materialId)}">${iconMarkup("upload")}模拟上传</button></div>
                  <p class="dr-issue-resolution" hidden></p>
                </div>
              </li>`;
          }
          if (item.id === "newMonthly") {
            return `
              <li class="dr-issue" data-wu-issue="newMonthly">
                <span class="dr-issue-icon">${iconMarkup("alert")}</span>
                <div>
                  <strong>${escapeHtml(item.title)}</strong>
                  <p>${escapeHtml(item.description)}</p>
                  <small>依据：${escapeHtml(item.basis)}</small>
                  <div class="dr-issue-actions"><button class="dr-mini-btn" type="button" data-wu-action="fill-new">${iconMarkup("edit")}填入示例值 180 m³</button></div>
                  <p class="dr-issue-resolution" hidden></p>
                </div>
              </li>`;
          }
          return `
            <li class="dr-issue" data-wu-issue="${escapeHtml(item.id)}">
              <span class="dr-issue-icon">${iconMarkup("alert")}</span>
              <div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.description)}</p></div>
            </li>`;
        }).join("")}</ul>`;
    const actions = pass
      ? `<button class="dr-btn dr-btn--primary" type="button" data-wu-action="submit-user">${iconMarkup("send")}提交申请（演示）</button>
         <button class="dr-btn" type="button" data-wu-action="check-user">${iconMarkup("refresh")}重新检查</button>`
      : `<button class="dr-btn dr-btn--primary" type="button" data-wu-action="check-user">${iconMarkup("refresh")}重新检查</button>`;
    return `
      <div class="dr-review-wrap">
        <div class="dr-review wu-review dr-review--${pass ? "pass" : "warn"}">
          <div class="dr-review-head">
            <div><span class="dr-review-label">申请预检 · 用户端</span><h4>${pass ? "可以提交申请" : `还需补充 ${issues.length} 项`}</h4><p>${escapeHtml(intro)}</p></div>
            <span class="dr-review-mark" aria-hidden="true">${iconMarkup(pass ? "check-circle" : "alert")}</span>
          </div>
          <div class="dr-review-counts">${counts}</div>
          <section class="dr-review-section">
            <div class="dr-review-title"><h6>${pass ? "预检结果" : "待补充事项"}</h6><span>${pass ? "可提交" : `${issues.length} 项`}</span></div>
            ${issuesHtml}
          </section>
          <div class="dr-review-actions">${actions}</div>
          <p class="dr-review-footnote">${iconMarkup("info")}以上为申请端预检，不代表最终核定；请确认所有信息与材料真实、完整。</p>
        </div>
      </div>`;
  };

  const runUserCheck = async () => {
    if (state.generating || state.mode !== "user" || state.stage !== "draft") return;
    state.generating = true;
    const runId = ++state.runId;
    disableChatActions();
    assistantStatus.textContent = "正在检查申请…";
    const result = await runProgress(STEPS_USER_CHECK, "正在检查申请与材料…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.generating = false;
    state.userChecked = true;
    state.everChecked = true;
    state.userPass = getUserIssues().length === 0;
    if (state.userTab === "materials" && state.userPass) state.userTab = "form";
    renderAll();
    assistantStatus.textContent = state.userPass ? "在线 · 申请预检通过" : "在线 · 还需补充材料";
    const reviewEl = appendMessage(buildUserReview());
    scrollChatToElement(reviewEl);
  };

  const markUserEdited = () => {
    if (state.stage !== "draft") return;
    if (state.userChecked) state.everChecked = true;
    state.userChecked = false;
    state.userPass = false;
    $$('[data-wu-action="submit-user"]', chat).forEach((button) => { button.disabled = true; });
    renderOverallStatus();
    renderModeBar();
  };

  const syncUserIssueUI = () => {
    $$('[data-wu-action="upload"]', chat).forEach((button) => {
      const item = state.materials.find((material) => material.id === button.dataset.wuMaterial);
      if (item && item.uploaded) {
        button.disabled = true;
        button.innerHTML = `${iconMarkup("check")}已上传`;
        const issue = button.closest(".dr-issue");
        if (issue) {
          issue.classList.add("is-resolved");
          const note = $(".dr-issue-resolution", issue);
          if (note) { note.hidden = false; note.textContent = "已模拟上传，重新检查后将更新结果。"; }
        }
      }
    });
    $$('[data-wu-action="fill-new"]', chat).forEach((button) => {
      const monthly = parseNumber(state.application.newMonthly);
      if (Number.isFinite(monthly) && monthly > 0) {
        button.disabled = true;
        button.innerHTML = `${iconMarkup("check")}已填写 ${fixed(monthly)} m³`;
        const issue = button.closest(".dr-issue");
        if (issue) {
          issue.classList.add("is-resolved");
          const note = $(".dr-issue-resolution", issue);
          if (note) { note.hidden = false; note.textContent = `已填写月新增用水量 ${fixed(monthly)} m³，重新检查后更新结果。`; }
        }
      }
    });
  };

  const uploadUserMaterial = (id) => {
    if (state.stage !== "draft") return;
    const item = state.materials.find((material) => material.id === id);
    if (!item || item.uploaded) return;
    item.uploaded = true;
    markUserEdited();
    renderMain();
    syncUserIssueUI();
    showToast(`已模拟上传：${item.name}`);
  };

  const fillExampleNewMonthly = () => {
    if (state.stage !== "draft") return;
    state.application.newMonthly = "180";
    markUserEdited();
    renderMain();
    syncUserIssueUI();
    showToast("已填入预计月新增用水量 180 m³，可继续补充材料");
  };

  const submitApplication = () => {
    if (state.stage !== "draft" || !state.userChecked || !state.userPass) {
      showToast("请先完成申请检查并通过后再提交");
      return;
    }
    disableChatActions();
    state.stage = "submitted";
    state.mode = "admin";
    state.adminTab = "history";
    state.calcDone = false;
    state.calcRound = 0;
    state.calcNewMonthly = parseNumber(state.application.newMonthly) || 0;
    state.finalAmount = null;
    state.supplemented = false;
    state.returnDraftOpen = false;
    renderAll();
    const wrapper = appendMessage(`
      <div class="wu-handoff-card">
        <span class="wu-handoff-icon">${iconMarkup("send")}</span>
        <div>
          <strong>申请已提交（演示），已切换到管理端</strong>
          <p>申请编号 ${escapeHtml(PROFILE.account)} · 申请 ${thousands(parseNumber(state.application.amount))} m³ · 材料 5 / 5。供水局历史用水和申请材料已加载。</p>
          <div class="dr-chat-actions">
            <button class="dr-btn dr-btn--primary" type="button" data-wu-action="start-calc">${iconMarkup("gauge")}开始核定测算</button>
          </div>
          <small>演示流程：管理端先核对历史与材料，再形成测算建议；正式核定由城管局有权限人员确认。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  /* -----------------------------------------------------------------------
   * Admin-side calculation, approval, return
   * --------------------------------------------------------------------- */
  const calcRowsTemplate = (calc) => `
    <div class="wu-calc-mini">
      <div class="wu-calc-mini-row"><span>近 12 个月月均</span><b>${fixed(calc.recentAvg)} × 6</b><strong>${fixed(calc.baseLow)} m³</strong></div>
      <div class="wu-calc-mini-row"><span>2024 年下半年同期</span><b>实际用水</b><strong>${fixed(calc.baseHigh)} m³</strong></div>
      <div class="wu-calc-mini-row"><span>新增月用水量</span><b>${fixed(calc.newMonthly)} × 6</b><strong>+${fixed(calc.extra)} m³</strong></div>
      <div class="wu-calc-mini-row is-total"><span>建议区间</span><b>${fixed(calc.low)}–${fixed(calc.high)}</b><strong>m³</strong></div>
      <div class="wu-calc-mini-row is-result"><span>建议核定</span><b>中值取整至百位</b><strong>${fixed(calc.suggested)} m³</strong></div>
    </div>`;

  const buildCalcReview = () => {
    const calc = getCalc(state.calcNewMonthly);
    const round = state.calcRound;
    const gapText = calc.gap > 0
      ? `较申请量 ${thousands(calc.applicationAmount)} m³ 建议核减 ${thousands(Math.abs(calc.gap))} m³。`
      : calc.gap < 0
        ? `较申请量 ${thousands(calc.applicationAmount)} m³ 高 ${thousands(Math.abs(calc.gap))} m³。`
        : "与申请量一致。";
    return `
      <div class="dr-review-wrap">
        <div class="dr-review wu-review wu-calc-review" data-wu-calc-round="${round}">
          <div class="dr-review-head">
            <div>
              <span class="dr-review-label">测算建议 · 第 ${round} 轮 · 演示口径</span>
              <h4>建议核定 ${thousands(calc.suggested)} m³</h4>
              <p>按近 12 个月月均和上年同期形成参考区间，叠加新增月用水量后，建议核定 ${thousands(calc.suggested)} m³；${gapText}需审核人员确认。</p>
            </div>
            <span class="dr-review-mark" aria-hidden="true">${iconMarkup("gauge")}</span>
          </div>
          <div class="dr-review-counts">
            <span><strong>${thousands(calc.recentAvg)}</strong> m³ / 月 · 近 12 月均</span>
            <span><strong>${thousands(calc.lastYearH2)}</strong> m³ · 上年同期</span>
            <span><strong>${thousands(calc.newMonthly)}</strong> m³ / 月 · 新增用水</span>
          </div>
          <section class="dr-review-section">
            <div class="dr-review-title"><h6>测算过程</h6><span>演示测算口径</span></div>
            ${calcRowsTemplate(calc)}
            <div class="wu-calc-caveat">${iconMarkup("info")}新增月用水量 ${fixed(calc.newMonthly)} m³ 来自企业申请说明与项目材料，非独立计量数据；建议结合项目资料确认。申请量高于建议区间上限 ${fixed(Math.max(0, calc.applicationAmount - calc.high))} m³。</div>
            <div class="wu-calc-override">${iconMarkup("edit")}最终核定水量可在左侧调整，默认按建议值 ${thousands(calc.suggested)} m³ 预填。</div>
          </section>
          <div class="dr-review-actions">
            <button class="dr-btn dr-btn--primary" type="button" data-wu-action="approve">${iconMarkup("check-circle")}确认核定</button>
            <button class="dr-btn" type="button" data-wu-action="return">${iconMarkup("edit")}退回补充说明</button>
            <button class="dr-btn" type="button" data-wu-action="transfer">${iconMarkup("users")}转复核负责人</button>
          </div>
          <p class="dr-review-footnote">${iconMarkup("info")}以上为演示测算建议，不代表正式核定决定；行业参考值、测算法与边界均需按主管部门正式口径确认。</p>
        </div>
      </div>`;
  };

  const runAdminCalc = async () => {
    if (state.generating || state.stage !== "submitted" || state.returnDraftOpen) return;
    state.generating = true;
    const runId = ++state.runId;
    disableChatActions();
    assistantStatus.textContent = "正在测算建议水量…";
    const result = await runProgress(STEPS_ADMIN_CALC, "正在核定测算…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.generating = false;
    state.calcDone = true;
    state.calcRound += 1;
    state.calcNewMonthly = parseNumber(state.application.newMonthly) || 0;
    state.finalAmount = getCalc(state.calcNewMonthly).suggested;
    state.adminTab = "calc";
    renderAll();
    assistantStatus.textContent = "在线 · 已生成测算建议";
    const reviewEl = appendMessage(buildCalcReview());
    scrollChatToElement(reviewEl);
  };

  const approveQuota = () => {
    if (!state.calcDone || state.stage !== "submitted" || state.generating) return;
    if (state.returnDraftOpen) {
      showToast("请先确认或取消补正草稿，再确认核定");
      return;
    }
    const input = $("[data-wu-final]", mainContent) || $("[data-wu-final]");
    if (input) state.finalAmount = input.value;
    const amount = parseNumber(state.finalAmount);
    const applicationAmount = parseNumber(state.application.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast("请填写有效的最终核定水量");
      return;
    }
    if (amount > applicationAmount) {
      showToast("核定水量不应高于申请水量，请调整后再确认");
      return;
    }
    state.finalAmount = amount;
    state.stage = "approved";
    disableChatActions();
    renderAll();
    const copy = resultCopy();
    const wrapper = appendMessage(`
      <div class="dr-approved-card wu-approved-card">
        <span class="dr-approved-icon">${iconMarkup("check-circle")}</span>
        <div>
          <span class="dr-approved-label">演示 · 定额核定</span>
          <h4>已完成核定（演示）</h4>
          <p>2025 年下半年用水定额核定为 <strong>${thousands(copy.amount)} m³</strong>，${escapeHtml(copy.relation)}。核定意见草稿与用户说明稿已生成。</p>
          <div class="dr-chat-actions">
            <button class="dr-btn dr-btn--primary" type="button" data-wu-action="view-user-result">${iconMarkup("arrow-right")}查看用户端结果</button>
          </div>
          <small>以上为演示核定结果，不代表正式行政决定或实际执收依据。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const openReturnDraft = () => {
    if (!state.calcDone || state.stage !== "submitted") return;
    $$("[data-wu-return-draft]", chat).forEach((el) => el.remove());
    state.returnDraftOpen = true;
    const wrapper = appendMessage(`
      <div class="wu-return-draft" data-wu-return-draft>
        <div class="wu-return-head">
          <div><span class="wu-overline">SUPPLEMENT NOTICE DRAFT</span><h4>补正通知草稿</h4></div>
          <span class="wu-draft-state">待审核人员确认</span>
        </div>
        <p class="wu-return-sub">企业：${escapeHtml(PROFILE.name)} · 2025 年下半年 · 申请 ${thousands(parseNumber(state.application.amount))} m³</p>
        <p class="wu-return-lead">请选择需要企业补充的内容。退回后由企业补充材料并重新提交，审核人员不直接修改企业原始申请。</p>
        <ul class="wu-return-list">
          <li><label class="wu-return-item"><input type="checkbox" data-wu-return-reason="proof" checked><span><strong>新增月用水量缺少独立计量或分项测算依据</strong><small>申请说明月新增 180 m³，建议补充宴会厅、洗衣房分项测算或计量说明。</small></span></label></li>
          <li><label class="wu-return-item"><input type="checkbox" data-wu-return-reason="gap" checked><span><strong>申请量高于建议区间，请补充说明或调整申请水量</strong><small>申请 16,000 m³，高于建议区间上限约 840 m³；建议补充原因或下调申请量。</small></span></label></li>
        </ul>
        <div class="wu-return-actions">
          <button class="dr-btn dr-btn--primary" type="button" data-wu-action="confirm-return">确认退回企业</button>
          <button class="dr-btn" type="button" data-wu-action="cancel-return">取消</button>
        </div>
        <p class="wu-return-foot">${iconMarkup("info")}AI 只生成草稿；退回决定由审核人员确认，操作将记入核定记录。</p>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const cancelReturnDraft = () => {
    $$("[data-wu-return-draft]", chat).forEach((el) => el.remove());
    state.returnDraftOpen = false;
    $$('[data-wu-action="return"]', chat).forEach((button) => { button.disabled = false; });
    showToast("已取消补正草稿");
  };

  const confirmReturn = () => {
    const draft = $("[data-wu-return-draft]", chat);
    if (!draft) return;
    const selected = $$("[data-wu-return-reason]:checked", draft).map((input) => input.dataset.wuReturnReason);
    if (!selected.length) {
      showToast("请至少勾选一项需要企业补充的内容");
      return;
    }
    state.returnDraftOpen = false;
    state.returned = true;
    state.stage = "returned";
    draft.remove();
    disableChatActions();
    renderAll();
    const wrapper = appendMessage(`
      <div class="wu-sent-card">
        <span class="wu-sent-icon">${iconMarkup("edit")}</span>
        <div>
          <strong>补正通知已发送（演示）</strong>
          <p>已退回企业补充说明，当前状态更新为 <strong>待补正</strong>。企业补充材料后可重新提交核定。</p>
          <ul class="wu-sent-list">
            ${selected.includes("proof") ? "<li>新增月用水量缺少独立计量或分项测算依据</li>" : ""}
            ${selected.includes("gap") ? "<li>申请量高于建议区间，请补充说明或调整申请水量</li>" : ""}
          </ul>
          <div class="dr-chat-actions"><button class="dr-btn dr-btn--primary" type="button" data-wu-action="resubmit">${iconMarkup("refresh")}模拟企业补充材料后重提</button></div>
          <small>演示流程：补充材料由企业提交，审核人员不直接修改企业原始申请。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const simulateSupplement = () => {
    if (state.stage !== "returned") return;
    state.stage = "submitted";
    state.returned = false;
    state.supplemented = true;
    state.calcDone = false;
    state.finalAmount = null;
    state.adminTab = "materials";
    disableChatActions();
    renderAll();
    const wrapper = appendMessage(`
      <div class="dr-bubble">
        <p>企业已补充《新增用水分项测算及计量说明》（演示），申请水量仍为 ${thousands(parseNumber(state.application.amount))} m³，状态回到 <strong>待核定</strong>。</p>
        <p>可在左侧「申请材料」查看补充材料；本次补充不改变企业原始提交数据。</p>
      </div>
      <div class="dr-chat-actions">
        <button class="dr-btn dr-btn--primary" type="button" data-wu-action="start-calc">${iconMarkup("gauge")}重新测算并核定</button>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const transferToLead = () => {
    $$('[data-wu-action="transfer"]', chat).forEach((button) => {
      if (!button.disabled) {
        button.disabled = true;
        button.innerHTML = `${iconMarkup("check")}已转复核负责人`;
      }
    });
    const wrapper = appendMessage(`
      <div class="dr-handoff">
        <span class="dr-handoff-icon">${iconMarkup("users")}</span>
        <div>
          <strong>已记录转复核负责人</strong>
          <p>请将申请信息、历史用水、测算过程与新增用水说明一并提交复核，由复核负责人确认口径或处理争议。</p>
          <small>演示环境不会真实转办；实际流程请通过平台内部复核渠道处理。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const viewUserResult = () => {
    state.mode = "user";
    renderAll();
    const target = $("#wu-main-panel");
    if (target) target.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  };

  /* -----------------------------------------------------------------------
   * Reset and bindings
   * --------------------------------------------------------------------- */
  const resetDemo = () => {
    state.runId += 1;
    state.mode = "user";
    state.stage = "draft";
    state.userTab = "form";
    state.adminTab = "history";
    state.application = { ...APPLICATION_SEED };
    state.scale = { ...SCALE_SEED };
    state.materials = MATERIAL_SEED.map((item) => ({ ...item }));
    state.supplemented = false;
    state.userChecked = false;
    state.userPass = false;
    state.everChecked = false;
    state.generating = false;
    state.calcDone = false;
    state.calcRound = 0;
    state.calcNewMonthly = null;
    state.finalAmount = null;
    state.returnDraftOpen = false;
    state.returned = false;
    toast.classList.remove("is-visible");
    renderAll();
    renderUserWelcome();
  };

  document.addEventListener("click", (event) => {
    const modeButton = event.target.closest("[data-wu-mode]");
    if (modeButton) {
      switchMode(modeButton.dataset.wuMode);
      return;
    }
    const tab = event.target.closest("[data-wu-tab]");
    if (tab) {
      if (state.mode === "user") state.userTab = tab.dataset.wuTab;
      else state.adminTab = tab.dataset.wuTab;
      renderMain();
      return;
    }
    const action = event.target.closest("[data-wu-action]");
    if (!action) return;
    const name = action.dataset.wuAction;
    if (name === "check-user") runUserCheck();
    else if (name === "submit-user") submitApplication();
    else if (name === "upload") uploadUserMaterial(action.dataset.wuMaterial);
    else if (name === "fill-new") fillExampleNewMonthly();
    else if (name === "start-calc") runAdminCalc();
    else if (name === "approve") approveQuota();
    else if (name === "return") openReturnDraft();
    else if (name === "cancel-return") cancelReturnDraft();
    else if (name === "confirm-return") confirmReturn();
    else if (name === "resubmit") simulateSupplement();
    else if (name === "transfer") transferToLead();
    else if (name === "view-user-result") viewUserResult();
    else if (name === "goto-history") {
      state.userTab = "history";
      renderMain();
    }
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (target.matches && target.matches("[data-wu-field]")) {
      const key = target.dataset.wuField;
      state.application[key] = target.value;
      markUserEdited();
    } else if (target.matches && target.matches("[data-wu-scale]")) {
      state.scale[target.dataset.wuScale] = target.value;
      markUserEdited();
    } else if (target.matches && target.matches("[data-wu-final]")) {
      state.finalAmount = target.value;
    }
  });

  document.addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-wu-return-reason]");
    if (!checkbox) return;
    const draft = checkbox.closest("[data-wu-return-draft]");
    if (!draft) return;
    const count = $$("[data-wu-return-reason]:checked", draft).length;
    const button = $('[data-wu-action="confirm-return"]', draft);
    if (button) button.disabled = count === 0;
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDemo();
      showToast("演示已重置，可重新走一遍申请与核定");
    });
  }

  resetDemo();
})();
