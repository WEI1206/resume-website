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
  const num = (value) => parseFloat(String(value ?? "").replace(/[^\d.-]/g, ""));
  const money = (value) => Number.isFinite(value) ? Number(value).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : "—";
  const fixed = (value) => Number.isFinite(value) ? value.toFixed(2) : "—";
  const qty = (value) => Number.isFinite(value) ? Number(value).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : "—";

  /* -----------------------------------------------------------------------
   * Demo data — crop plans, prices, stocks and loan are all illustrative.
   * --------------------------------------------------------------------- */
  const FARMER = {
    name: "屯留区示例种植户",
    contact: "王师傅（示例）",
    phone: "136****7281",
    village: "屯留区示例镇示例村",
    plot: "示例村东地块 · 1 块",
    season: "2026 年春播",
    stage: "播前准备"
  };

  const LOAN_PRODUCT = {
    name: "惠农经营贷 · 农资农机专项（演示）",
    lender: "屯留农事平台合作金融机构（演示）",
    min: 1000,
    max: 50000,
    termMonths: 12,
    annualRate: 4.35,
    repayment: "按月付息，到期还本",
    purpose: "2026 年春耕农资采购及农机作业服务",
    docs: ["身份证明", "土地承包或流转证明", "农资／农机订单", "征信授权"]
  };

  const CROP_PLANS = {
    corn: {
      key: "corn",
      label: "春玉米",
      planName: "屯留区春玉米种植技术方案（演示）",
      stage: "播前准备",
      materials: [
        { id: "seed", name: "春玉米良种", spec: "2 kg/袋", packSize: 2, measure: "kg", perMu: 2.2, unitPrice: 58, stockUnit: "袋", platformStock: 120, stage: "播种", note: "选用适合当地积温与茬口的品种，以平台农技方案为准" },
        { id: "baseFert", name: "缓释复合肥", spec: "40 kg/袋", packSize: 40, measure: "kg", perMu: 40, unitPrice: 135, stockUnit: "袋", platformStock: 96, stage: "播前底施", note: "按平台推荐配方施用，可根据测土结果调整" },
        { id: "topFert", name: "尿素", spec: "50 kg/袋", packSize: 50, measure: "kg", perMu: 20, unitPrice: 105, stockUnit: "袋", platformStock: 80, stage: "拔节追施", note: "根据苗情、墒情和农技指导追施" },
        { id: "herbicide", name: "玉米苗后除草剂", spec: "500 ml/瓶", packSize: 500, measure: "ml", perMu: 100, unitPrice: 42, stockUnit: "瓶", platformStock: 60, stage: "苗后除草", note: "严格按产品标签及农技指导使用", caution: true }
      ],
      services: [
        { id: "tillage", name: "机械旋耕整地", perMu: 65, window: "2026-04-18 至 04-22", provider: "屯留示例农机合作社", machine: "120 马力拖拉机 + 旋耕机", earliest: "2026-04-19" },
        { id: "sowing", name: "机械精量播种", perMu: 40, window: "2026-04-23 至 05-02", provider: "屯留示例农机合作社", machine: "精量播种机", earliest: "2026-04-23" },
        { id: "topFert", name: "机械追肥", perMu: 25, window: "2026-06-05 至 06-12", provider: "屯留示例农机服务队", machine: "追肥机", earliest: "2026-06-06" },
        { id: "plantProtect", name: "植保飞防（1 次）", perMu: 12, window: "2026-05-26 至 06-05", provider: "屯留示例植保服务队", machine: "植保无人机", earliest: "2026-05-28" },
        { id: "harvest", name: "机械收获", perMu: 75, window: "2026-09-26 至 10-08", provider: "屯留示例农机合作社", machine: "玉米联合收获机", earliest: "2026-09-28" }
      ]
    },
    millet: {
      key: "millet",
      label: "春谷子",
      planName: "屯留区春谷子种植技术方案（演示）",
      stage: "播前准备",
      materials: [
        { id: "seed", name: "谷子良种", spec: "1 kg/袋", packSize: 1, measure: "kg", perMu: 0.75, unitPrice: 28, stockUnit: "袋", platformStock: 200, stage: "播种", note: "选用适合当地积温与茬口的品种，以平台农技方案为准" },
        { id: "baseFert", name: "缓释复合肥", spec: "40 kg/袋", packSize: 40, measure: "kg", perMu: 30, unitPrice: 135, stockUnit: "袋", platformStock: 96, stage: "播前底施", note: "按平台推荐配方施用，可根据测土结果调整" },
        { id: "topFert", name: "尿素", spec: "50 kg/袋", packSize: 50, measure: "kg", perMu: 15, unitPrice: 105, stockUnit: "袋", platformStock: 80, stage: "拔节追施", note: "根据苗情、墒情和农技指导追施" },
        { id: "herbicide", name: "谷子田除草剂", spec: "500 ml/瓶", packSize: 500, measure: "ml", perMu: 80, unitPrice: 42, stockUnit: "瓶", platformStock: 60, stage: "苗期除草", note: "严格按产品标签及农技指导使用", caution: true }
      ],
      services: [
        { id: "tillage", name: "机械旋耕整地", perMu: 60, window: "2026-04-18 至 04-22", provider: "屯留示例农机合作社", machine: "120 马力拖拉机 + 旋耕机", earliest: "2026-04-19" },
        { id: "sowing", name: "机械精量播种", perMu: 35, window: "2026-04-23 至 05-02", provider: "屯留示例农机合作社", machine: "精量播种机", earliest: "2026-04-23" },
        { id: "topFert", name: "机械追肥", perMu: 20, window: "2026-06-05 至 06-12", provider: "屯留示例农机服务队", machine: "追肥机", earliest: "2026-06-06" },
        { id: "plantProtect", name: "植保飞防（1 次）", perMu: 10, window: "2026-05-26 至 06-05", provider: "屯留示例植保服务队", machine: "植保无人机", earliest: "2026-05-28" },
        { id: "harvest", name: "机械收获", perMu: 60, window: "2026-09-16 至 09-30", provider: "屯留示例农机合作社", machine: "谷子联合收获机", earliest: "2026-09-18" }
      ]
    }
  };

  const STEPS_GENERATE = [
    { running: "正在读取当地种植方案与农户库存…", label: "读取方案与库存", detail: "春耕方案 · 已有农资", ms: 420 },
    { running: "正在按亩数核算农资用量…", label: "计算农资参考用量", detail: "种子 · 肥料 · 除草剂", ms: 490 },
    { running: "正在匹配农机服务、价格与时间窗口…", label: "匹配农机与平台目录", detail: "耕整 · 播种 · 植保 · 收获", ms: 470 },
    { running: "正在汇总成本与资金缺口…", label: "测算成本与资金", detail: "农资 + 农机 - 可投入资金", ms: 380 }
  ];

  const STEPS_LOAN = [
    { running: "正在读取资金缺口与订单金额…", label: "核对资金缺口", detail: "不高于缺口", ms: 400 },
    { running: "正在匹配平台合作贷款产品…", label: "匹配贷款产品", detail: "额度 · 期限 · 条件", ms: 460 },
    { running: "正在生成贷款申请预填草稿…", label: "生成贷款申请草稿", detail: "金额 · 用途 · 材料", ms: 410 }
  ];

  /* -----------------------------------------------------------------------
   * State
   * --------------------------------------------------------------------- */
  const state = {
    crop: "corn",
    area: "80",
    budget: "26000",
    stock: { seed: "0", baseFert: "20", topFert: "0", herbicide: "0" },
    activeTab: "input",
    generated: false,
    generating: false,
    materialOrderSubmitted: false,
    machineryOrderSubmitted: false,
    loanGenerated: false,
    loanSubmitted: false,
    loanApproved: false,
    runId: 0
  };

  const chat = $("#ag-chat");
  const assistantStatus = $("#ag-assistant-status");
  const subtabs = $("#ag-subtabs");
  const mainContent = $("#ag-main-content");
  const summaryStrip = $("#ag-summary-strip");
  const overallStatus = $("#ag-overall-status");
  const statusText = $("#ag-status-text");
  const toast = $("#ag-toast");
  const resetBtn = $("#ag-reset-btn");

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
  const getPlan = () => CROP_PLANS[state.crop] || CROP_PLANS.corn;
  const getArea = () => {
    const value = num(state.area);
    return Number.isFinite(value) && value > 0 ? value : 0;
  };
  const getBudget = () => {
    if (String(state.budget).trim() === "") return null;
    const value = num(state.budget);
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const getStock = (id) => {
    const value = num(state.stock[id]);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  };

  const getMaterialLines = () => {
    const plan = getPlan();
    const area = getArea();
    return plan.materials.map((item, index) => {
      const rawAmount = area * item.perMu;
      const totalPacks = area > 0 ? Math.ceil(rawAmount / item.packSize) : 0;
      const stockPacks = Math.min(getStock(item.id), totalPacks);
      const purchasePacks = Math.max(0, totalPacks - stockPacks);
      const cost = purchasePacks * item.unitPrice;
      return {
        ...item,
        index,
        area,
        rawAmount,
        totalPacks,
        stockPacks,
        purchasePacks,
        cost,
        stockCredit: stockPacks * item.unitPrice
      };
    });
  };

  const getServiceLines = () => {
    const plan = getPlan();
    const area = getArea();
    return plan.services.map((item, index) => ({ ...item, index, area, cost: area * item.perMu }));
  };

  const getSummary = () => {
    const materials = getMaterialLines();
    const services = getServiceLines();
    const materialTotal = materials.reduce((total, item) => total + item.cost, 0);
    const machineryTotal = services.reduce((total, item) => total + item.cost, 0);
    const stockCredit = materials.reduce((total, item) => total + item.stockCredit, 0);
    const total = materialTotal + machineryTotal;
    const budget = getBudget();
    const gap = budget === null ? null : total - budget;
    const area = getArea();
    return {
      materials,
      services,
      materialTotal,
      machineryTotal,
      stockCredit,
      total,
      budget,
      gap,
      area,
      validArea: area > 0,
      budgetFilled: budget !== null
    };
  };

  const getLoanQuote = () => {
    const summary = getSummary();
    if (!summary.validArea || !summary.budgetFilled || summary.gap === null || summary.gap <= 0) return null;
    const desired = Math.ceil(summary.gap / 100) * 100;
    if (desired < LOAN_PRODUCT.min) {
      return { status: "too-small", summary, desired, product: LOAN_PRODUCT };
    }
    const amount = Math.min(desired, LOAN_PRODUCT.max);
    const shortfall = Math.max(0, summary.gap - amount);
    const interest = amount * (LOAN_PRODUCT.annualRate / 100) * (LOAN_PRODUCT.termMonths / 12);
    return {
      status: "matched",
      summary,
      desired,
      amount,
      shortfall,
      interest,
      monthlyInterest: interest / LOAN_PRODUCT.termMonths,
      product: LOAN_PRODUCT
    };
  };

  /* -----------------------------------------------------------------------
   * Tabs, summary, status
   * --------------------------------------------------------------------- */
  const tabsData = () => {
    const summary = getSummary();
    const gapText = summary.gap === null ? "预算待填" : summary.gap > 0 ? `缺口 ¥${money(summary.gap)}` : "资金充足";
    return [
      { id: "input", label: "农事输入", count: state.generated ? `${getPlan().label} ${qty(summary.area)} 亩` : "待生成" },
      { id: "materials", label: "农资清单", count: state.generated ? `${summary.materials.length} 类` : "待生成" },
      { id: "machinery", label: "农机订单", count: state.generated ? `${summary.services.length} 项` : "待生成" },
      { id: "finance", label: "资金与贷款", count: !state.generated ? "待生成" : gapText }
    ];
  };

  const renderSubtabs = () => {
    if (!subtabs) return;
    subtabs.innerHTML = tabsData().map((tab) => `
      <button class="wu-subtab${state.activeTab === tab.id ? " is-active" : ""}" type="button" role="tab" aria-selected="${state.activeTab === tab.id}" data-ag-tab="${tab.id}">
        ${escapeHtml(tab.label)}<span class="wu-subtab-count">${escapeHtml(tab.count)}</span>
      </button>`).join("");
  };

  const renderSummaryStrip = () => {
    if (!summaryStrip) return;
    const summary = getSummary();
    const gap = summary.gap;
    const gapLabel = gap === null ? "预算待填写" : gap > 0 ? "资金缺口" : "资金结余";
    const gapValue = gap === null ? "—" : `¥${money(Math.abs(gap))}`;
    const gapNote = gap === null ? "填写可投入资金后测算" : gap > 0 ? "可申请平台合作贷款产品" : "资金充足，无需贷款";
    summaryStrip.innerHTML = `
      <div class="ag-summary-card">
        <small>农资采购</small>
        <strong>${summary.validArea ? `¥${money(summary.materialTotal)}` : "—"}</strong>
        <span>${summary.validArea ? `已抵扣库存 ¥${money(summary.stockCredit)}` : "待填写面积"}</span>
      </div>
      <div class="ag-summary-card">
        <small>农机作业</small>
        <strong>${summary.validArea ? `¥${money(summary.machineryTotal)}` : "—"}</strong>
        <span>${summary.services.length} 项作业服务</span>
      </div>
      <div class="ag-summary-card is-total">
        <small>预计总成本</small>
        <strong>${summary.validArea ? `¥${money(summary.total)}` : "—"}</strong>
        <span>${summary.validArea ? `${summary.materials.length} 类农资 + ${summary.services.length} 项农机` : "待填写面积"}</span>
      </div>
      <div class="ag-summary-card">
        <small>可投入资金</small>
        <strong>${summary.budgetFilled ? `¥${money(summary.budget)}` : "待填写"}</strong>
        <span>农户自筹</span>
      </div>
      <div class="ag-summary-card ${gap !== null && gap > 0 ? "is-gap" : gap === 0 ? "is-even" : "is-surplus"}">
        <small>${gapLabel}</small>
        <strong>${gapValue}</strong>
        <span>${gapNote}</span>
      </div>`;
  };

  const getStatusInfo = () => {
    const summary = getSummary();
    if (!state.generated) return { text: "待生成农事清单", tone: "is-idle" };
    if (!summary.validArea) return { text: "清单已生成 · 面积待确认", tone: "is-warn" };
    if (!summary.budgetFilled) return { text: "清单已生成 · 可投入资金待填写", tone: "is-warn" };
    if (state.loanApproved) {
      const bothOrders = state.materialOrderSubmitted && state.machineryOrderSubmitted;
      return { text: bothOrders ? "贷款已通过 · 农资与农机订单已提交（演示）" : "贷款已通过（演示） · 可继续确认订单", tone: "is-ok" };
    }
    if (state.loanSubmitted) return { text: "贷款审核中（演示） · 待金融机构反馈", tone: "is-pending" };
    if (summary.gap > 0) {
      const prefix = state.materialOrderSubmitted && state.machineryOrderSubmitted ? "订单已提交 · " : "";
      const suffix = state.loanGenerated ? "贷款草稿待提交" : `资金缺口 ¥${money(summary.gap)}`;
      return { text: `清单已生成 · ${prefix}${suffix}`, tone: state.loanGenerated ? "is-pending" : "is-warn" };
    }
    if (state.materialOrderSubmitted && state.machineryOrderSubmitted) return { text: "清单与订单已提交（演示）", tone: "is-ok" };
    return { text: `清单已生成 · 资金结余 ¥${money(-summary.gap)}`, tone: "is-ready" };
  };

  const renderOverallStatus = () => {
    if (!overallStatus || !statusText) return;
    const info = getStatusInfo();
    statusText.textContent = info.text;
    overallStatus.className = `dr-overall-status ag-overall-status ${info.tone}`;
  };

  /* -----------------------------------------------------------------------
   * Input panel
   * --------------------------------------------------------------------- */
  const buildInputPanel = () => {
    const plan = getPlan();
    const generated = state.generated;
    return `
      <div class="wu-form-card ag-input-card">
        <div class="wu-form-heading">
          <div><span class="wu-overline">FARM INPUT · 2026 SPRING</span><h3>2026 年春耕农事需求</h3><p>填写作物、面积和可投入资金。已有农资库存可在「农资清单」中调整。</p></div>
          <div class="wu-form-side"><span class="wu-status-pill ${generated ? "is-approved" : "is-city"}">${generated ? "清单已生成" : "待生成"}</span><span class="wu-form-type">${escapeHtml(FARMER.season)}</span></div>
        </div>

        <section class="wu-form-section">
          <div class="wu-form-section-head"><h4>农户与地块</h4><span>平台已有信息</span></div>
          <div class="wu-info-grid">
            <div class="wu-info-item"><small>农户／主体</small><strong>${escapeHtml(FARMER.name)}</strong></div>
            <div class="wu-info-item"><small>联系人</small><strong>${escapeHtml(FARMER.contact)} · ${escapeHtml(FARMER.phone)}</strong></div>
            <div class="wu-info-item"><small>所在乡镇村</small><strong>${escapeHtml(FARMER.village)}</strong></div>
            <div class="wu-info-item"><small>种植地块</small><strong>${escapeHtml(FARMER.plot)}</strong></div>
            <div class="wu-info-item"><small>种植季节</small><strong>${escapeHtml(FARMER.season)}</strong></div>
            <div class="wu-info-item"><small>当前阶段</small><strong>${escapeHtml(plan.stage)}</strong></div>
          </div>
        </section>

        <section class="wu-form-section">
          <div class="wu-form-section-head"><h4>本次农事需求</h4><span>修改后自动重算</span></div>
          <div class="wu-form-grid">
            <label class="wu-field">
              <span>种植作物</span>
              <select class="wu-input ag-select" data-ag-field="crop">
                ${Object.values(CROP_PLANS).map((item) => `<option value="${item.key}"${state.crop === item.key ? " selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}
              </select>
            </label>
            <label class="wu-field">
              <span>种植面积（亩）<b>*</b></span>
              <input class="wu-input" type="text" inputmode="decimal" data-ag-field="area" value="${escapeHtml(state.area)}" placeholder="请填写面积">
            </label>
            <label class="wu-field">
              <span>可投入资金（元）</span>
              <input class="wu-input" type="text" inputmode="decimal" data-ag-field="budget" value="${escapeHtml(state.budget)}" placeholder="填写可投入资金">
            </label>
            <div class="wu-field">
              <span>期望作业时间</span>
              <div class="wu-static-field">按平台建议农时窗口安排</div>
            </div>
          </div>
          <p class="wu-form-hint">${iconMarkup("info")}演示作物方案：${Object.values(CROP_PLANS).map((item) => item.label).join("、")}；用量、价格与贷款产品均为演示设定。实际用量请以当地农技方案、产品标签和农技人员指导为准。</p>
        </section>

        ${generated ? "" : `<div class="ag-start-row">
          <button class="dr-btn dr-btn--primary" type="button" data-ag-action="generate">${iconMarkup("sparkles")}生成农事准备清单</button>
          <span>按当前作物、亩数和预算测算</span>
        </div>`}
      </div>`;
  };

  /* -----------------------------------------------------------------------
   * Materials panel
   * --------------------------------------------------------------------- */
  const buildMaterialsPanel = () => {
    const summary = getSummary();
    const plan = getPlan();
    return `
      <div class="ag-panel-head">
        <div><span class="wu-overline">INPUT PROCUREMENT</span><h3>农资采购清单</h3><p>按${escapeHtml(plan.label)} ${qty(summary.area)} 亩和平台种植方案计算；已有库存可直接修改。</p></div>
        <span class="ag-plan-ref">${escapeHtml(plan.planName)}</span>
      </div>
      <div class="ag-material-list">
        ${summary.materials.map((item) => `
          <article class="ag-material-card">
            <div class="ag-material-head">
              <div class="ag-material-title">
                <span class="ag-material-code">农资 ${String(item.index + 1).padStart(2, "0")}</span>
                <h4>${escapeHtml(item.name)}</h4>
                <p>${escapeHtml(item.spec)} · ${escapeHtml(item.stage)} · ${escapeHtml(item.note)}</p>
              </div>
              <span class="ag-stock-chip">${iconMarkup("check")}平台库存 ${item.platformStock}${item.stockUnit}</span>
            </div>
            <div class="ag-material-calc">
              <div><small>${qty(summary.area)} 亩建议总量</small><b>${item.totalPacks} ${item.stockUnit}</b><span>${qty(item.rawAmount)} ${item.measure}</span></div>
              <label class="ag-stock-field">
                <span>已有库存（${item.stockUnit}）</span>
                <span class="ag-stock-input"><input type="text" inputmode="decimal" data-ag-stock="${item.id}" value="${escapeHtml(state.stock[item.id] ?? "0")}" aria-label="${escapeHtml(item.name)}已有库存"><em>${item.stockUnit}</em></span>
              </label>
              <div><small>还需采购</small><b class="is-buy">${item.purchasePacks} ${item.stockUnit}</b><span>${item.stockPacks > 0 ? `库存抵扣 ¥${money(item.stockCredit)}` : "暂无库存抵扣"}</span></div>
              <div class="ag-material-total"><small>小计</small><b>¥${money(item.cost)}</b><span>${item.purchasePacks} × ¥${item.unitPrice}</span></div>
            </div>
          </article>`).join("")}
      </div>
      <div class="ag-total-bar">
        <div><small>农资采购合计</small><strong>¥${money(summary.materialTotal)}</strong><span>已抵扣已有库存 ¥${money(summary.stockCredit)}</span></div>
        <div class="ag-order-control">
          ${state.materialOrderSubmitted
            ? `<span class="ag-order-state is-done">${iconMarkup("check")}农资采购单已提交（演示） · 待商家确认</span>`
            : `<button class="dr-btn dr-btn--primary" type="button" data-ag-action="submit-materials"${summary.materialTotal <= 0 ? " disabled" : ""}>${iconMarkup("send")}确认提交农资采购单（演示）</button>
               <small>${summary.materialTotal <= 0 ? "已有库存已覆盖，无需采购" : "提交后由平台商家确认库存与配送；AI 不自动下单"}</small>`}
        </div>
      </div>
      <p class="ag-panel-note">${iconMarkup("info")}已按平台当前商品展示参考价与库存；实际成交价、库存和配送以商家确认及下单时为准。农药／除草剂须按标签和农技指导使用。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Machinery panel
   * --------------------------------------------------------------------- */
  const buildMachineryPanel = () => {
    const summary = getSummary();
    const plan = getPlan();
    return `
      <div class="ag-panel-head">
        <div><span class="wu-overline">MACHINERY SERVICE</span><h3>农机作业订单</h3><p>按${escapeHtml(plan.label)} ${qty(summary.area)} 亩和农时窗口匹配；具体时间、价格以服务组织确认为准。</p></div>
        <span class="ag-plan-ref">${summary.services.length} 项作业 · ${escapeHtml(FARMER.season)}</span>
      </div>
      <div class="ag-service-list">
        ${summary.services.map((item, index) => `
          <article class="ag-service-card">
            <div class="ag-service-head">
              <span class="ag-service-rank">${String(index + 1).padStart(2, "0")}</span>
              <div><h4>${escapeHtml(item.name)}</h4><p>${escapeHtml(item.machine)} · ${escapeHtml(item.provider)}</p></div>
              <span class="ag-service-window">${iconMarkup("calendar")}${escapeHtml(item.window)}</span>
            </div>
            <div class="ag-service-meta">
              <span>作业面积 <b>${qty(item.area)} 亩</b></span>
              <span>参考价 <b>¥${item.perMu} / 亩</b></span>
              <span>最早可约 <b>${escapeHtml(item.earliest)}</b></span>
            </div>
            <div class="ag-service-foot"><span>${qty(item.area)} 亩 × ¥${item.perMu}</span><strong>¥${money(item.cost)}</strong></div>
          </article>`).join("")}
      </div>
      <div class="ag-total-bar">
        <div><small>农机作业合计</small><strong>¥${money(summary.machineryTotal)}</strong><span>${summary.services.length} 项服务 · 按建议农时窗口</span></div>
        <div class="ag-order-control">
          ${state.machineryOrderSubmitted
            ? `<span class="ag-order-state is-done">${iconMarkup("check")}农机预约单已提交（演示） · 待服务组织确认</span>`
            : `<button class="dr-btn dr-btn--primary" type="button" data-ag-action="submit-machinery">${iconMarkup("send")}确认预约农机作业（演示）</button>
               <small>提交后由服务组织确认机具与作业时间；AI 不自动预约</small>`}
        </div>
      </div>
      <p class="ag-panel-note">${iconMarkup("info")}农机时间窗口按农技方案和演示日历给出，遇天气、墒情或机具调度变化需重新协调；如时间冲突可联系农事服务员。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Finance panel
   * --------------------------------------------------------------------- */
  const costRowsTemplate = (summary) => `
    <div class="ag-cost-rows">
      <div><span>农资采购</span><small>${summary.materials.length} 类 · 已扣库存 ¥${money(summary.stockCredit)}</small><b>¥${money(summary.materialTotal)}</b></div>
      <div><span>农机作业</span><small>${summary.services.length} 项作业服务</small><b>¥${money(summary.machineryTotal)}</b></div>
      <div><span>其他明确费用</span><small>本次演示暂无</small><b>¥0</b></div>
      <div class="is-total"><span>预计总成本</span><small>农资 + 农机</small><b>¥${money(summary.total)}</b></div>
      <div><span>可投入资金</span><small>农户自筹</small><b>${summary.budgetFilled ? `¥${money(summary.budget)}` : "待填写"}</b></div>
    </div>`;

  const loanFactsTemplate = (quote) => {
    const product = quote.product;
    return `
      <div class="ag-loan-facts">
        <div><small>匹配产品</small><strong>${escapeHtml(product.name)}</strong></div>
        <div><small>合作机构</small><strong>${escapeHtml(product.lender)}</strong></div>
        <div><small>可申请额度</small><strong>¥${money(product.min)}–¥${money(product.max)}</strong></div>
        <div><small>期限 / 还款</small><strong>${product.termMonths} 个月 · ${escapeHtml(product.repayment)}</strong></div>
        <div><small>年化利率参考</small><strong>${product.annualRate.toFixed(2)}% 起（演示）</strong></div>
        <div><small>申请用途</small><strong>${escapeHtml(product.purpose)}</strong></div>
      </div>`;
  };

  const buildFinancePanel = () => {
    const summary = getSummary();
    const gap = summary.gap;
    let gapHtml = "";
    if (gap === null) {
      gapHtml = `<div class="ag-finance-note is-warn">${iconMarkup("info")}<div><strong>可投入资金待填写</strong><p>请先在「农事输入」中填写可投入资金，才能判断是否存在资金缺口。当前不自动推荐贷款。</p></div></div>`;
    } else if (gap <= 0) {
      gapHtml = `
        <div class="ag-no-loan">
          <span class="ag-no-loan-icon">${iconMarkup("check-circle")}</span>
          <div><h4>资金充足，无需贷款</h4><p>预计总成本 ¥${money(summary.total)}，可投入资金 ¥${money(summary.budget)}，结余 <strong>¥${money(-gap)}</strong>。无需生成贷款申请，可直接确认农资与农机订单。</p></div>
        </div>`;
    } else {
      const quote = getLoanQuote();
      if (!quote) {
        gapHtml = `<div class="ag-finance-note is-warn">${iconMarkup("info")}<div><strong>暂无法匹配贷款产品</strong><p>请检查面积、预算与平台订单信息。</p></div></div>`;
      } else if (quote.status === "too-small") {
        gapHtml = `<div class="ag-finance-note is-warn">${iconMarkup("info")}<div><strong>资金缺口 ¥${money(gap)}，低于产品起贷金额 ¥${money(LOAN_PRODUCT.min)}</strong><p>建议自筹或调整预算；也可联系平台客服咨询是否有其他产品。</p></div></div>`;
      } else if (!state.loanGenerated) {
        gapHtml = `
          <div class="ag-finance-note is-gap">${iconMarkup("coins")}<div><strong>资金缺口 ¥${money(gap)}</strong><p>平台可匹配 1 款合作贷款产品，建议申请金额不超过缺口。可查看产品并生成贷款申请草稿。</p></div></div>
          <div class="ag-loan-preview">
            <div class="ag-loan-preview-head"><div><span class="wu-overline">MATCHED LOAN PRODUCT</span><h4>${escapeHtml(LOAN_PRODUCT.name)}</h4><p>${escapeHtml(LOAN_PRODUCT.lender)} · 年化 ${LOAN_PRODUCT.annualRate.toFixed(2)}% 起 · ${LOAN_PRODUCT.termMonths} 个月</p></div><span class="ag-match-badge">推荐</span></div>
            ${loanFactsTemplate(quote)}
            <div class="ag-loan-preview-actions"><button class="dr-btn dr-btn--primary" type="button" data-ag-action="generate-loan">${iconMarkup("file")}生成贷款申请草稿</button><small>生成草稿后仍需农户确认提交，贷款由金融机构审核</small></div>
          </div>`;
      } else {
        gapHtml = `
          <div class="ag-finance-note is-gap">${iconMarkup("coins")}<div><strong>资金缺口 ¥${money(gap)}</strong><p>已生成贷款申请预填草稿，建议申请金额 ¥${money(quote.amount)}，期限 ${quote.product.termMonths} 个月。贷款是否批准、额度与利率以金融机构最终审核为准。</p></div></div>
          <div class="ag-loan-preview">
            <div class="ag-loan-preview-head"><div><span class="wu-overline">LOAN APPLICATION DRAFT</span><h4>贷款申请预填草稿</h4><p>${escapeHtml(LOAN_PRODUCT.name)} · ${escapeHtml(LOAN_PRODUCT.lender)}</p></div><span class="ag-match-badge">待确认</span></div>
            <div class="ag-app-grid">
              <div><small>申请人</small><strong>${escapeHtml(FARMER.name)}</strong></div>
              <div><small>联系电话</small><strong>${escapeHtml(FARMER.phone)}</strong></div>
              <div><small>申请金额</small><strong>¥${money(quote.amount)}</strong></div>
              <div><small>申请期限</small><strong>${quote.product.termMonths} 个月</strong></div>
              <div><small>年化利率参考</small><strong>${quote.product.annualRate.toFixed(2)}% 起（演示）</strong></div>
              <div><small>还款方式</small><strong>${escapeHtml(quote.product.repayment)}</strong></div>
              <div class="ag-app-wide"><small>申请用途</small><strong>${escapeHtml(quote.product.purpose)}</strong></div>
            </div>
            <div class="ag-loan-estimate">
              <span>预计总利息 <b>¥${fixed(quote.interest)}</b></span>
              <span>月均付息约 <b>¥${fixed(quote.monthlyInterest)}</b></span>
              <span>申请金额不超过缺口，不超额借贷</span>
            </div>
            <div class="ag-doc-list"><span>所需材料</span>${quote.product.docs.map((doc) => `<em>${escapeHtml(doc)}</em>`).join("")}</div>
            ${quote.shortfall > 0 ? `<div class="ag-finance-note is-warn">${iconMarkup("alert")}<div><strong>缺口高于产品最高额度</strong><p>申请 ¥${money(quote.amount)} 后仍有 ¥${money(quote.shortfall)} 需自筹或另行咨询。</p></div></div>` : ""}
            <div class="ag-loan-preview-actions">
              ${state.loanApproved
                ? `<span class="ag-order-state is-done">${iconMarkup("check")}贷款申请已审核通过（演示）</span>`
                : state.loanSubmitted
                  ? `<span class="ag-order-state is-pending">${iconMarkup("clock")}贷款申请已提交（演示） · 等待金融机构审核</span>`
                  : `<button class="dr-btn dr-btn--primary" type="button" data-ag-action="submit-loan">${iconMarkup("send")}提交贷款申请（演示）</button><small>最终由农户确认提交；AI 不自动提交贷款</small>`}
            </div>
          </div>`;
      }
    }
    return `
      <div class="ag-panel-head">
        <div><span class="wu-overline">BUDGET &amp; FINANCE</span><h3>资金与贷款</h3><p>先算总成本与资金缺口；资金不足时，再匹配贷款产品并生成申请草稿。</p></div>
        <span class="ag-plan-ref">${summary.budgetFilled ? (gap > 0 ? `缺口 ¥${money(gap)}` : gap === 0 ? "刚好覆盖" : `结余 ¥${money(-gap)}`) : "预算待填写"}</span>
      </div>
      <div class="ag-finance-grid">
        <section class="ag-cost-card">
          <div class="ag-cost-head"><div><span class="wu-overline">COST BREAKDOWN</span><h4>成本测算</h4></div><span>${escapeHtml(getPlan().label)} ${qty(summary.area)} 亩</span></div>
          ${costRowsTemplate(summary)}
        </section>
        <section class="ag-funding-card">
          ${gapHtml}
        </section>
      </div>
      <p class="ag-panel-note">${iconMarkup("info")}演示利率、期限、额度与材料来自平台展示的示例贷款产品；不构成金融建议，实际授信结果以合作金融机构审核为准。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Main content
   * --------------------------------------------------------------------- */
  const placeholderPanel = (message) => `
    <div class="wu-placeholder">
      <span class="wu-placeholder-icon">${iconMarkup("sprout")}</span>
      <h4>还没有生成农事准备清单</h4>
      <p>${escapeHtml(message)}</p>
    </div>`;

  const renderMain = () => {
    if (!mainContent) return;
    renderSubtabs();
    if (state.activeTab === "input") {
      mainContent.innerHTML = buildInputPanel();
      return;
    }
    if (!state.generated) {
      mainContent.innerHTML = placeholderPanel("请先点击右侧「生成农事准备清单」，助手会按作物和亩数计算农资、农机、成本与资金缺口。");
      return;
    }
    if (state.activeTab === "materials") mainContent.innerHTML = buildMaterialsPanel();
    else if (state.activeTab === "machinery") mainContent.innerHTML = buildMachineryPanel();
    else mainContent.innerHTML = buildFinancePanel();
  };

  const renderAll = () => {
    renderSummaryStrip();
    renderOverallStatus();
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
          <div class="dr-progress-step" data-ag-step="${index}">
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
      const step = $(`[data-ag-step="${index}"]`, box);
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
    $$("[data-ag-action]", chat).forEach((button) => { button.disabled = true; });
  };

  const disableActionEverywhere = (name) => {
    $$(`[data-ag-action="${name}"]`).forEach((button) => { button.disabled = true; });
  };

  const renderWelcome = () => {
    if (!chat) return;
    const plan = getPlan();
    const summary = getSummary();
    chat.innerHTML = `
      <div class="dr-msg dr-msg--ai">
        <div class="dr-bubble">
          <p>已进入 <strong>${escapeHtml(FARMER.season)}</strong>农事服务（农户端）。平台已带入农户、地块信息，以及当地 ${escapeHtml(plan.label)} 种植方案和农资农机目录（演示）。</p>
          <p>当前示例：<strong>${escapeHtml(plan.label)} ${qty(summary.area)} 亩</strong>，已有底肥库存 ${escapeHtml(state.stock.baseFert)} 袋，可投入资金 <strong>${summary.budgetFilled ? `¥${money(summary.budget)}` : "待填写"}</strong>。点击生成清单，可查看农资、农机和资金缺口。</p>
        </div>
      </div>
      <div class="dr-context-chips">
        <span class="dr-context-chip">${iconMarkup("sprout")}${escapeHtml(plan.label)} · ${qty(summary.area)} 亩</span>
        <span class="dr-context-chip">${iconMarkup("bag")}已有库存 20 袋</span>
        <span class="dr-context-chip">${iconMarkup("coins")}可投入 ¥${money(summary.budget || 0)}</span>
        <span class="dr-context-chip">${iconMarkup("calendar")}2026 年春播</span>
      </div>
      <div class="dr-chat-actions">
        <button class="dr-btn dr-btn--primary" type="button" data-ag-action="generate">${iconMarkup("sparkles")}生成农事准备清单</button>
      </div>
      <p class="dr-step-note">农资用量、价格、库存、贷款产品均为演示设定；所有下单与贷款申请需农户本人确认。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Generate list
   * --------------------------------------------------------------------- */
  const buildGenerateReview = () => {
    const summary = getSummary();
    const plan = getPlan();
    const hasGap = summary.gap !== null && summary.gap > 0;
    const gapText = summary.gap === null
      ? "未填写可投入资金，贷款匹配暂缓"
      : summary.gap > 0
        ? `资金缺口 ¥${money(summary.gap)}`
        : `资金结余 ¥${money(-summary.gap)}`;
    const intro = `按${plan.label} ${qty(summary.area)} 亩生成 ${summary.materials.length} 类农资、${summary.services.length} 项农机作业。扣除已有库存抵扣 ¥${money(summary.stockCredit)} 后，预计总成本 ¥${money(summary.total)}；${gapText}。`;
    const actions = [
      hasGap ? `<button class="dr-btn dr-btn--primary" type="button" data-ag-action="generate-loan">${iconMarkup("coins")}生成贷款申请草稿</button>` : "",
      `<button class="dr-btn" type="button" data-ag-action="go-machinery">${iconMarkup("tractor")}查看农机订单</button>`,
      `<button class="dr-btn" type="button" data-ag-action="go-finance">${iconMarkup("coins")}查看资金测算</button>`
    ].filter(Boolean).join("");
    const rows = `
      <ul class="ag-review-list">
        <li><span>农资采购</span><small>${summary.materials.length} 类 · 已抵库存 ¥${money(summary.stockCredit)}</small><b>¥${money(summary.materialTotal)}</b></li>
        <li><span>农机作业</span><small>${summary.services.length} 项服务</small><b>¥${money(summary.machineryTotal)}</b></li>
        <li><span>可投入资金</span><small>农户自筹</small><b>${summary.budgetFilled ? `¥${money(summary.budget)}` : "待填写"}</b></li>
        <li class="${hasGap ? "is-gap" : "is-ok"}"><span>${summary.gap !== null && summary.gap > 0 ? "资金缺口" : summary.gap !== null ? "资金结余" : "资金情况"}</span><small>${summary.gap !== null && summary.gap <= 0 ? "无需贷款" : "按缺口匹配"}</small><b>${summary.gap === null ? "待确认" : `¥${money(Math.abs(summary.gap))}`}</b></li>
      </ul>`;
    return `
      <div class="dr-review-wrap">
        <div class="dr-review ag-review dr-review--${hasGap ? "warn" : "pass"}">
          <div class="dr-review-head">
            <div><span class="dr-review-label">农事准备 · 生成结果</span><h4>春耕准备清单已生成</h4><p>${escapeHtml(intro)}</p></div>
            <span class="dr-review-mark" aria-hidden="true">${iconMarkup(hasGap ? "coins" : "check-circle")}</span>
          </div>
          <div class="dr-review-counts">
            <span><strong>${summary.materials.length}</strong> 类农资</span>
            <span><strong>${summary.services.length}</strong> 项农机</span>
            <span><strong>¥${money(summary.total)}</strong> 预计总成本</span>
            <span><strong>${summary.gap === null ? "待确认" : summary.gap > 0 ? `¥${money(summary.gap)}` : "¥0"}</strong> ${summary.gap !== null && summary.gap <= 0 ? "无需贷款" : "资金缺口"}</span>
          </div>
          <section class="dr-review-section">
            <div class="dr-review-title"><h6>成本与资金</h6><span>${plan.label} ${qty(summary.area)} 亩</span></div>
            ${rows}
            <div class="ag-review-hint">${iconMarkup("info")}可在左侧切换查看农资清单、农机订单和资金与贷款；改动作物、亩数、预算或库存后会实时重算。</div>
          </section>
          <div class="dr-review-actions">${actions}</div>
          <p class="dr-review-footnote">${iconMarkup("info")}用量与价格为演示口径，不替代当地农技方案；下单和贷款申请均需农户本人确认。</p>
        </div>
      </div>`;
  };

  const runGenerate = async () => {
    if (state.generating) return;
    const summary = getSummary();
    if (!summary.validArea) {
      state.activeTab = "input";
      renderAll();
      showToast("请先填写大于 0 的种植面积");
      return;
    }
    if (state.generated) {
      state.activeTab = "materials";
      renderAll();
      return;
    }
    state.generating = true;
    const runId = ++state.runId;
    disableChatActions();
    $$('[data-ag-action="generate"]').forEach((button) => { button.disabled = true; });
    assistantStatus.textContent = "正在生成农事准备清单…";
    const result = await runProgress(STEPS_GENERATE, "正在按作物与亩数生成清单…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.generating = false;
    state.generated = true;
    state.activeTab = "materials";
    renderAll();
    assistantStatus.textContent = "在线 · 已生成清单";
    const reviewEl = appendMessage(buildGenerateReview());
    scrollChatToElement(reviewEl);
  };

  /* -----------------------------------------------------------------------
   * Live recalculation when inputs or stock change
   * --------------------------------------------------------------------- */
  const resetDownstreamStates = () => {
    state.materialOrderSubmitted = false;
    state.machineryOrderSubmitted = false;
    state.loanGenerated = false;
    state.loanSubmitted = false;
    state.loanApproved = false;
    ["generate-loan", "submit-loan", "approve-loan"].forEach(disableActionEverywhere);
  };

  const appendUpdateMessage = () => {
    if (!state.generated) return;
    const summary = getSummary();
    const plan = getPlan();
    if (!summary.validArea) {
      const wrapper = appendMessage(`<div class="dr-msg dr-msg--ai"><div class="dr-bubble"><p>种植面积还未填写，请补充后再查看清单。</p></div></div>`);
      scrollChatToElement(wrapper);
      return;
    }
    const gapText = summary.gap === null
      ? "可投入资金还未填写，贷款匹配暂缓"
      : summary.gap > 0
        ? `资金缺口 <strong>¥${money(summary.gap)}</strong>`
        : `资金结余 <strong>¥${money(-summary.gap)}</strong>，无需贷款`;
    const actions = [];
    if (summary.gap !== null && summary.gap > 0) {
      actions.push(`<button class="dr-btn dr-btn--primary" type="button" data-ag-action="generate-loan">${iconMarkup("coins")}生成贷款申请草稿</button>`);
    }
    actions.push(`<button class="dr-btn" type="button" data-ag-action="go-finance">${iconMarkup("coins")}查看资金测算</button>`);
    const wrapper = appendMessage(`
      <div class="dr-msg dr-msg--ai">
        <div class="dr-bubble">
          <p>已按当前输入更新：<strong>${escapeHtml(plan.label)} ${qty(summary.area)} 亩</strong>，可投入资金 ${summary.budgetFilled ? `¥${money(summary.budget)}` : "待填写"}。预计总成本 <strong>¥${money(summary.total)}</strong>，${gapText}。</p>
          <p>农资、农机与费用已重算；之前提交的订单和贷款草稿需要重新确认。</p>
        </div>
      </div>
      <div class="dr-chat-actions">${actions.join("")}</div>`);
    scrollChatToElement(wrapper);
  };

  const handleFieldChange = (target) => {
    if (target.matches("[data-ag-field]")) {
      const key = target.dataset.agField;
      state[key] = target.value;
    } else if (target.matches("[data-ag-stock]")) {
      state.stock[target.dataset.agStock] = target.value;
    } else {
      return;
    }
    const wasGenerated = state.generated;
    resetDownstreamStates();
    renderAll();
    if (wasGenerated) {
      assistantStatus.textContent = "在线 · 已按新输入更新";
      appendUpdateMessage();
    }
  };

  /* -----------------------------------------------------------------------
   * Order submission
   * --------------------------------------------------------------------- */
  const notifyCard = (icon, title, text, actionHtml = "") => `
    <div class="ag-notice-card">
      <span class="ag-notice-icon">${iconMarkup(icon)}</span>
      <div><strong>${escapeHtml(title)}</strong><p>${text}</p>${actionHtml}</div>
    </div>`;

  const submitMaterialOrder = () => {
    if (!state.generated || state.materialOrderSubmitted) return;
    const summary = getSummary();
    if (summary.materialTotal <= 0) {
      showToast("已有库存已覆盖，无需提交农资采购单");
      return;
    }
    state.materialOrderSubmitted = true;
    renderAll();
    const wrapper = appendMessage(notifyCard("send", "农资采购单已提交（演示）", `共 ${summary.materials.length} 类农资，预计采购金额 <strong>¥${money(summary.materialTotal)}</strong>。已提交平台农资商家，等待确认库存与配送；实际成交以商家确认为准。`));
    scrollChatToElement(wrapper);
  };

  const submitMachineryOrder = () => {
    if (!state.generated || state.machineryOrderSubmitted) return;
    const summary = getSummary();
    state.machineryOrderSubmitted = true;
    renderAll();
    const wrapper = appendMessage(notifyCard("tractor", "农机作业预约单已提交（演示）", `共 ${summary.services.length} 项作业，预计服务费 <strong>¥${money(summary.machineryTotal)}</strong>。已提交平台农机服务组织，等待确认机具与作业时间；如遇天气或调度变化需重新协调。`));
    scrollChatToElement(wrapper);
  };

  /* -----------------------------------------------------------------------
   * Loan application
   * --------------------------------------------------------------------- */
  const loanFactsForChat = (quote) => `
    <ul class="ag-loan-facts ag-loan-facts--chat">
      <li><span>匹配产品</span><strong>${escapeHtml(quote.product.name)}</strong></li>
      <li><span>合作机构</span><strong>${escapeHtml(quote.product.lender)}</strong></li>
      <li><span>建议申请</span><strong>¥${money(quote.amount)}</strong></li>
      <li><span>期限 / 还款</span><strong>${quote.product.termMonths} 个月 · ${escapeHtml(quote.product.repayment)}</strong></li>
      <li><span>利率参考</span><strong>${quote.product.annualRate.toFixed(2)}% 起（演示）</strong></li>
      <li><span>预计总利息</span><strong>约 ¥${fixed(quote.interest)}（月均付息约 ¥${fixed(quote.monthlyInterest)}）</strong></li>
      <li><span>所需材料</span><strong>${quote.product.docs.map(escapeHtml).join("、")}</strong></li>
    </ul>`;

  const buildLoanReview = () => {
    const quote = getLoanQuote();
    if (!quote || quote.status !== "matched") return "";
    const intro = `资金缺口 ¥${money(quote.summary.gap)}，建议申请不超过缺口的 <strong>¥${money(quote.amount)}</strong>。按演示产品测算，期限 ${quote.product.termMonths} 个月，年化 ${quote.product.annualRate.toFixed(2)}% 起，预计总利息约 ¥${fixed(quote.interest)}。贷款是否批准、额度与利率以金融机构最终审核为准。`;
    return `
      <div class="dr-review-wrap">
        <div class="dr-review ag-review dr-review--warn">
          <div class="dr-review-head">
            <div><span class="dr-review-label">资金方案 · 演示产品匹配</span><h4>建议申请贷款 ¥${money(quote.amount)}</h4><p>${intro}</p></div>
            <span class="dr-review-mark" aria-hidden="true">${iconMarkup("coins")}</span>
          </div>
          <div class="dr-review-counts">
            <span><strong>¥${money(quote.summary.gap)}</strong> 资金缺口</span>
            <span><strong>${quote.product.termMonths}</strong> 个月</span>
            <span><strong>${quote.product.annualRate.toFixed(2)}%</strong> 年化利率参考</span>
          </div>
          <section class="dr-review-section">
            <div class="dr-review-title"><h6>产品与申请草稿</h6><span>不超过资金缺口</span></div>
            ${loanFactsForChat(quote)}
            ${quote.shortfall > 0 ? `<div class="ag-review-hint is-warn">${iconMarkup("alert")}缺口高于产品最高额度，申请后仍有 ¥${money(quote.shortfall)} 需自筹或另行咨询。</div>` : ""}
            <div class="ag-review-hint">${iconMarkup("info")}提交后进入金融机构审核；AI 不自动提交、不自动放款，也不保证审核通过。</div>
          </section>
          <div class="dr-review-actions">
            <button class="dr-btn dr-btn--primary" type="button" data-ag-action="submit-loan">${iconMarkup("send")}提交贷款申请（演示）</button>
            <button class="dr-btn" type="button" data-ag-action="go-finance">${iconMarkup("coins")}查看资金与贷款</button>
          </div>
          <p class="dr-review-footnote">${iconMarkup("info")}本产品、额度、利率、期限为演示设定，不构成金融建议；最终以合作金融机构授信结果为准。</p>
        </div>
      </div>`;
  };

  const generateLoanDraft = async () => {
    if (state.generating || !state.generated || state.loanGenerated) return;
    const quote = getLoanQuote();
    if (!quote) {
      showToast("当前没有可用于匹配贷款的资金缺口");
      return;
    }
    if (quote.status === "too-small") {
      showToast("资金缺口低于产品起贷金额，建议自筹或咨询平台客服");
      return;
    }
    state.generating = true;
    const runId = ++state.runId;
    disableChatActions();
    disableActionEverywhere("generate-loan");
    assistantStatus.textContent = "正在匹配贷款产品…";
    const result = await runProgress(STEPS_LOAN, "正在生成贷款申请草稿…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.generating = false;
    state.loanGenerated = true;
    state.loanSubmitted = false;
    state.loanApproved = false;
    state.activeTab = "finance";
    renderAll();
    assistantStatus.textContent = "在线 · 已生成贷款申请草稿";
    const reviewEl = appendMessage(buildLoanReview());
    scrollChatToElement(reviewEl);
  };

  const submitLoanApplication = () => {
    if (!state.loanGenerated || state.loanSubmitted || state.generating) return;
    const quote = getLoanQuote();
    if (!quote || quote.status !== "matched") return;
    state.loanSubmitted = true;
    disableActionEverywhere("submit-loan");
    renderAll();
    const wrapper = appendMessage(notifyCard(
      "send",
      "贷款申请已提交（演示）",
      `申请金额 <strong>¥${money(quote.amount)}</strong> · 期限 ${quote.product.termMonths} 个月 · 用途为春耕农资采购及农机作业服务。申请编号 LOAN-2026-0318，当前等待 <strong>${escapeHtml(quote.product.lender)}</strong> 审核。`,
      `<div class="dr-chat-actions"><button class="dr-btn dr-btn--primary" type="button" data-ag-action="approve-loan">${iconMarkup("check-circle")}模拟金融机构审核通过（演示）</button></div><small>演示操作，不代表真实授信；贷款审批由金融机构决定。</small>`
    ));
    scrollChatToElement(wrapper);
  };

  const approveLoanApplication = () => {
    if (!state.loanSubmitted || state.loanApproved) return;
    const quote = getLoanQuote();
    if (!quote || quote.status !== "matched") return;
    state.loanApproved = true;
    disableActionEverywhere("approve-loan");
    renderAll();
    const wrapper = appendMessage(`
      <div class="dr-approved-card ag-approved-card">
        <span class="dr-approved-icon">${iconMarkup("check-circle")}</span>
        <div>
          <span class="dr-approved-label">DEMO · 金融机构审核</span>
          <h4>贷款申请审核通过（演示）</h4>
          <p>申请金额 <strong>¥${money(quote.amount)}</strong> 已获演示审核通过，期限 ${quote.product.termMonths} 个月，年化利率参考 ${quote.product.annualRate.toFixed(2)}%。预计总利息约 ¥${fixed(quote.interest)}，资金缺口已覆盖。</p>
          <p>请继续确认农资采购单和农机作业预约单；实际放款、额度与利率以合作金融机构最终结果为准。</p>
          <div class="dr-chat-actions"><button class="dr-btn dr-btn--primary" type="button" data-ag-action="go-finance">${iconMarkup("coins")}查看资金方案</button><button class="dr-btn" type="button" data-ag-action="go-materials">${iconMarkup("bag")}查看农资清单</button></div>
          <small>以上为演示审核动作，不代表真实授信决定。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  /* -----------------------------------------------------------------------
   * Reset and bindings
   * --------------------------------------------------------------------- */
  const resetDemo = () => {
    state.runId += 1;
    state.crop = "corn";
    state.area = "80";
    state.budget = "26000";
    state.stock = { seed: "0", baseFert: "20", topFert: "0", herbicide: "0" };
    state.activeTab = "input";
    state.generated = false;
    state.generating = false;
    state.materialOrderSubmitted = false;
    state.machineryOrderSubmitted = false;
    state.loanGenerated = false;
    state.loanSubmitted = false;
    state.loanApproved = false;
    toast.classList.remove("is-visible");
    renderAll();
    renderWelcome();
  };

  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-ag-tab]");
    if (tab) {
      state.activeTab = tab.dataset.agTab;
      renderAll();
      return;
    }
    const action = event.target.closest("[data-ag-action]");
    if (!action) return;
    const name = action.dataset.agAction;
    if (name === "generate") runGenerate();
    else if (name === "submit-materials") submitMaterialOrder();
    else if (name === "submit-machinery") submitMachineryOrder();
    else if (name === "generate-loan") generateLoanDraft();
    else if (name === "submit-loan") submitLoanApplication();
    else if (name === "approve-loan") approveLoanApplication();
    else if (name === "go-materials" || name === "go-machinery" || name === "go-finance" || name === "go-input") {
      state.activeTab = name.replace("go-", "");
      renderAll();
    }
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (target.matches && target.matches("[data-ag-field]")) {
      const key = target.dataset.agField;
      state[key] = target.value;
      renderSummaryStrip();
    } else if (target.matches && target.matches("[data-ag-stock]")) {
      state.stock[target.dataset.agStock] = target.value;
      renderSummaryStrip();
    }
  });

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (!target.matches || !(target.matches("[data-ag-field]") || target.matches("[data-ag-stock]"))) return;
    handleFieldChange(target);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDemo();
      showToast("演示已重置，可重新填写作物、亩数与预算");
    });
  }

  resetDemo();
})();
