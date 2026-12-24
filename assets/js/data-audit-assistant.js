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
  const thousands = (value) => Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* -----------------------------------------------------------------------
   * Demo data — all enterprises, rules and outcomes are illustrative.
   * --------------------------------------------------------------------- */
  const COMPANY = {
    name: "晋城市示例精密制造有限公司",
    city: "晋城市",
    industry: "制造业 · 通用设备制造",
    size: "小微企业",
    creditCode: "91140500MA0****01X",
    reviewer: "张审核（示例）"
  };

  const PREV = {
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

  const V1 = {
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

  const EXPLANATION = "8 月集中交付确认收入较多，9 月部分订单验收延后至 10 月，导致本月营业收入环比下降。";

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

  const UPLOADS = [
    { name: "2024年9月利润表.png", type: "图片", icon: "image", extracted: "营业收入 420.00 · 营业成本 352.00 · 利润总额 36.50 · 研发费用 28.00（万元）" },
    { name: "2024年9月工资表.xlsx", type: "表格", icon: "table", extracted: "期末用工 82 人 · 新增就业 3 人 · 研发人员 12 人 · 工资 56.40 万元" },
    { name: "2024年9月纳税申报表.pdf", type: "PDF", icon: "file", extracted: "本月纳税 18.60 万元" },
    { name: "2024年9月电费发票.jpg", type: "图片", icon: "image", extracted: "本月用电 18.20 万千瓦时" },
    { name: "2024年9月用水与能耗台账.xlsx", type: "表格", icon: "table", extracted: "本月用水 1,260 吨 · 综合能耗 42.60 吨标准煤" }
  ];

  const BASE_ENTERPRISES = [
    { id: "jincheng", name: "晋城市示例精密制造有限公司", city: "晋城市", status: "市已审核", risk: "中风险", hint: "4 项疑点待核实", current: true },
    { id: "changzhi", name: "长治市示例装备制造有限公司", city: "长治市", status: "待审核", risk: "高风险", hint: "数据失真：研发人员数连续 4 个月未变化" },
    { id: "linfen", name: "临汾市示例新材料有限公司", city: "临汾市", status: "已驳回", risk: "高风险", hint: "企业不存在：统一社会信用代码未匹配登记库" },
    { id: "yuncheng", name: "运城市示例食品有限公司", city: "运城市", status: "县已审核", risk: "低风险", hint: "暂未发现明显疑点" },
    { id: "taiyuan", name: "太原市示例软件有限公司", city: "太原市", status: "省已审核", risk: "低风险", hint: "已通过省级审核，进入报送清单" },
    { id: "yangquan", name: "阳泉市示例贸易有限公司", city: "阳泉市", status: "待审核", risk: "中风险", hint: "营业收入环比波动较大，待核实" }
  ];

  const BATCH_TOTALS = [
    { city: "长治市", value: 860 },
    { city: "临汾市", value: 720 },
    { city: "运城市", value: 510 },
    { city: "太原市", value: 486 },
    { city: "阳泉市", value: 290 }
  ];

  const MAPPINGS = [
    { local: "营业收入（本月数）", national: "营业收入", unit: "万元", status: "pass" },
    { local: "本年累计用电量", national: "累计用电量", unit: "万千瓦时", status: "pass" },
    { local: "期末用工人数", national: "期末从业人员数", unit: "人", status: "pass" },
    { local: "研发费用（本年累计）", national: "研究开发费用", unit: "万元", status: "warn", note: "是否含资本化研发支出，待数据管理员确认" },
    { local: "本月综合能耗", national: "综合能源消费量", unit: "吨标准煤", status: "pass" }
  ];

  const STEPS_REVIEW = [
    { running: "正在读取审核规则与历史已审定数据…", label: "读取规则与历史", detail: "规则 v2024.09 · 上月已审定", ms: 440 },
    { running: "正在核对表间、跨月与凭证数据…", label: "核对跨表与跨月关系", detail: "3 张表 · 25 项指标", ms: 500 },
    { running: "正在匹配国家平台字段与报送口径…", label: "匹配国家平台口径", detail: "25 项映射 · 6 家企业", ms: 460 }
  ];

  /* -----------------------------------------------------------------------
   * State
   * --------------------------------------------------------------------- */
  const state = {
    fields: { ...V1 },
    explanation: "",
    version: 1,
    status: "市已审核",
    reviewed: false,
    reviewedVersion: 0,
    reviewRound: 0,
    pass: false,
    resubmitted: false,
    returned: false,
    returnedIssueIds: [],
    previousIssueCount: 0,
    approved: false,
    generating: false,
    returnDraftOpen: false,
    activeTab: "review",
    activeSubtab: "submission",
    lastDiff: [],
    changedFieldKeys: [],
    runId: 0
  };

  const chat = $("#au-chat");
  const assistantStatus = $("#au-assistant-status");
  const reviewContent = $("#au-review-content");
  const batchContent = $("#au-batch-content");
  const precheckContent = $("#au-precheck-content");
  const batchStrip = $("#au-batch-strip");
  const overallStatus = $("#au-overall-status");
  const statusText = $("#au-status-text");
  const toast = $("#au-toast");
  const resetBtn = $("#au-reset-btn");
  const topTabs = $$("[data-au-tab]");
  const panels = { review: $("#au-panel-review"), batch: $("#au-panel-batch"), precheck: $("#au-panel-precheck") };

  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
  };

  /* -----------------------------------------------------------------------
   * Issue logic
   * --------------------------------------------------------------------- */
  const issueResult = (id, reasonKey, reason, title, description, leftLabel, leftValue, rightLabel, rightValue, diff, basis, material, ask) => ({
    id, reasonKey, reason, title, description, leftLabel, leftValue, rightLabel, rightValue, diff, basis, material, ask
  });

  const getIssues = () => {
    const issues = [];
    const revenue = parseAmount(state.fields.revenueMonth);
    const revenueYtd = parseAmount(state.fields.revenueYtd);
    const employees = parseAmount(state.fields.employees);
    const basicEmployees = parseAmount(state.fields.basicEmployees);
    const electricityMonth = parseAmount(state.fields.electricityMonth);
    const electricityYtd = parseAmount(state.fields.electricityYtd);

    if (Number.isFinite(revenue) && Math.abs(revenue - EVIDENCE.revenueMonth) >= 0.01) {
      issues.push(issueResult(
        "voucher", "wrong", "数据不对", "本月营业收入与利润表不一致",
        `经营情况表填 ${fixed(revenue)} 万元，上传的利润表识别为 ${fixed(EVIDENCE.revenueMonth)} 万元，相差 ${fixed(Math.abs(revenue - EVIDENCE.revenueMonth))} 万元。`,
        "企业申报", `${fixed(revenue)} 万元`, "利润表识别", `${fixed(EVIDENCE.revenueMonth)} 万元`, `差 ${fixed(Math.abs(revenue - EVIDENCE.revenueMonth))} 万元`,
        "审核规则 v2024.09 · 凭证一致性", "2024年9月利润表.png · 营业收入", "请核对利润表营业收入，更正本月数及本年累计后重新提交。"
      ));
    }
    if (Number.isFinite(employees) && Number.isFinite(basicEmployees) && Math.abs(employees - basicEmployees) >= 0.01) {
      issues.push(issueResult(
        "crossTable", "wrong", "数据不对", "期末用工人数跨表不一致",
        `企业基本情况表填 ${whole(basicEmployees)} 人，用工与能耗表填 ${whole(employees)} 人；上传的工资表识别结果为 82 人。`,
        "基本情况表", `${whole(basicEmployees)} 人`, "用工表 / 工资表", `${whole(employees)} 人 / 82 人`, `差 ${whole(Math.abs(employees - basicEmployees))} 人`,
        "审核规则 v2024.09 · 表间一致", "企业基本情况表 · 用工与能耗表 · 工资表", "请确认用工人数口径，统一两张表的人数后重新提交。"
      ));
    }
    if (Number.isFinite(electricityMonth) && Number.isFinite(electricityYtd)) {
      const expected = PREV.electricityYtd + electricityMonth;
      if (Math.abs(electricityYtd - expected) >= 0.01) {
        issues.push(issueResult(
          "cumulative", "wrong", "数据不对", "本年累计用电量勾稽不一致",
          `上月累计 ${fixed(PREV.electricityYtd)} + 本月 ${fixed(electricityMonth)} = ${fixed(expected)} 万千瓦时，表内填 ${fixed(electricityYtd)}，相差 ${fixed(Math.abs(electricityYtd - expected))}。`,
          "表内累计", `${fixed(electricityYtd)} 万千瓦时`, "上月 + 本月", `${fixed(PREV.electricityYtd)} + ${fixed(electricityMonth)} = ${fixed(expected)}`, `差 ${fixed(Math.abs(electricityYtd - expected))} 万千瓦时`,
          "审核规则 v2024.09 · 跨月累计", "电费发票 · 上月已审定数据", "请核对本月用电量与累计数，按上月累计 + 本月数更正后重新提交。"
        ));
      }
    }
    if (Number.isFinite(revenue)) {
      const change = ((revenue - PREV.revenueMonth) / PREV.revenueMonth) * 100;
      if (Math.abs(change) >= 20 && !state.explanation.trim()) {
        issues.push(issueResult(
          "anomaly", "distort", "数据失真", "营业收入环比下降明显，缺少变动说明",
          `本月营业收入 ${fixed(revenue)} 万元，上月 ${fixed(PREV.revenueMonth)} 万元，环比下降 ${Math.abs(change).toFixed(2)}%，超过 20% 预警阈值；企业未填写变动原因。`,
          "本月", `${fixed(revenue)} 万元`, "上月已审定", `${fixed(PREV.revenueMonth)} 万元`, `-${Math.abs(change).toFixed(2)}%`,
          "审核规则 v2024.09 · 环比波动（±20%）", "企业情况说明（未填写）", "请企业补充可核实的变动原因，仅作提示，不直接判错。"
        ));
      }
    }
    return issues;
  };

  const getPassedChecks = (issues) => {
    const issueIds = new Set(issues.map((item) => item.id));
    const passes = [];
    passes.push({ title: "必填项与格式", detail: "25 / 25 项已填写，数值格式符合审核规则" });
    const revenue = parseAmount(state.fields.revenueMonth);
    const revenueYtd = parseAmount(state.fields.revenueYtd);
    if (Math.abs(revenueYtd - (PREV.revenueYtd + revenue)) < 0.01) {
      passes.push({ title: "本年累计营业收入", detail: `${fixed(PREV.revenueYtd)} + ${fixed(revenue)} = ${fixed(revenueYtd)} 万元` });
    }
    if (!issueIds.has("voucher")) {
      passes.push({ title: "营业收入凭证", detail: `申报 ${fixed(revenue)} = 利润表 ${fixed(EVIDENCE.revenueMonth)} 万元` });
    }
    if (!issueIds.has("crossTable")) {
      passes.push({ title: "跨表用工人数", detail: "基本情况表、用工与能耗表均为 82 人，与工资表一致" });
    }
    if (!issueIds.has("cumulative")) {
      const expected = PREV.electricityYtd + parseAmount(state.fields.electricityMonth);
      passes.push({ title: "本年累计用电量", detail: `${fixed(PREV.electricityYtd)} + ${fixed(parseAmount(state.fields.electricityMonth))} = ${fixed(expected)} 万千瓦时` });
    }
    if (!issueIds.has("anomaly") && parseAmount(state.fields.revenueMonth) < PREV.revenueMonth) {
      passes.push({ title: "营业收入环比波动", detail: `环比下降 ${Math.abs(((parseAmount(state.fields.revenueMonth) - PREV.revenueMonth) / PREV.revenueMonth) * 100).toFixed(2)}%，已补充变动说明` });
    }
    passes.push({ title: "其他凭证与资料", detail: "利润总额、营业成本、研发费用、纳税、工资、用电、用水、综合能耗共 8 项与资料一致" });
    passes.push({ title: "登记信息与重复提交", detail: "统一社会信用代码匹配登记库，未发现重复主体" });
    return passes;
  };

  const currentRisk = () => {
    if (state.approved) return "低风险";
    const issues = getIssues();
    if (state.reviewed && issues.length === 0) return "低风险";
    if (state.resubmitted && !state.reviewed) return "中风险";
    if (state.status === "已驳回") return "中风险";
    return issues.length > 0 ? "中风险" : "低风险";
  };

  const currentHint = () => {
    const issues = getIssues();
    if (state.approved) return "已通过省级审核，进入报送清单";
    if (state.status === "已驳回") return "已退回企业补正";
    if (state.resubmitted && !state.reviewed) return "补正后重新提交，待复核";
    if (state.reviewed && issues.length === 0) return "本轮未发现未处理疑点";
    return `${issues.length} 项疑点待核实`;
  };

  const getEnterprises = () =>
    BASE_ENTERPRISES.map((item) =>
      item.current
        ? { ...item, status: state.status, risk: currentRisk(), hint: currentHint() }
        : { ...item });

  const countByStatus = (list) => {
    const counts = { "待审核": 0, "县已审核": 0, "市已审核": 0, "省已审核": 0, "已驳回": 0 };
    list.forEach((item) => { if (counts[item.status] !== undefined) counts[item.status] += 1; });
    return counts;
  };

  /* -----------------------------------------------------------------------
   * Top-level rendering: strip, status, tabs
   * --------------------------------------------------------------------- */
  const renderBatchStrip = () => {
    if (!batchStrip) return;
    const list = getEnterprises();
    const counts = countByStatus(list);
    const high = list.filter((item) => item.risk === "高风险").length;
    const classes = { "待审核": "pending", "县已审核": "county", "市已审核": "city", "省已审核": "province", "已驳回": "rejected" };
    batchStrip.innerHTML = `
      <span class="au-batch-title">批次状态</span>
      <div class="au-batch-counts">
        ${Object.entries(counts).map(([label, count]) => `<span class="au-batch-count is-${classes[label]}"><b>${count}</b>${label}</span>`).join("")}
      </div>
      <span class="au-batch-highrisk">${iconMarkup("alert")}高风险 ${high} 家</span>
      <span class="au-batch-total">共 ${list.length} 家</span>`;
  };

  const statusLabel = () => {
    if (state.status === "市已审核") return "市已审核 · 待省级审核";
    if (state.status === "已驳回") return "已驳回 · 待企业补正";
    if (state.status === "待审核" && state.reviewed && state.pass) return "待审核 · 建议通过";
    if (state.status === "待审核" && state.version > 1) return "待审核 · 补正后重提";
    return state.status;
  };

  const renderOverallStatus = () => {
    if (!overallStatus || !statusText) return;
    let tone = "is-ready";
    if (state.status === "省已审核") tone = "is-ok";
    else if (state.status === "已驳回") tone = "is-warn";
    else if (state.status === "待审核") tone = "is-pending";
    statusText.textContent = statusLabel();
    overallStatus.className = `dr-overall-status au-overall-status ${tone}`;
  };

  const setActiveTab = (name) => {
    if (!panels[name]) return;
    state.activeTab = name;
    topTabs.forEach((tab) => {
      const active = tab.dataset.auTab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, panel]) => { panel.hidden = key !== name; });
  };

  const setActiveSubtab = (name) => {
    state.activeSubtab = name;
    renderReviewContent();
  };

  /* -----------------------------------------------------------------------
   * Review tab — header, subtabs, compare, submission, versions
   * --------------------------------------------------------------------- */
  const statusClass = (status) => {
    if (status === "省已审核") return "approved";
    if (status === "已驳回") return "rejected";
    if (status === "待审核") return "pending";
    if (status === "县已审核") return "county";
    return "city";
  };

  const enterpriseHeaderTemplate = () => {
    const risk = currentRisk();
    const riskClass = risk === "高风险" ? "high" : risk === "中风险" ? "mid" : "low";
    const versionTime = state.version === 1 ? "2024-09-23 16:40" : state.version === 2 ? "2024-09-25 10:20" : "2024-09-26 09:10";
    const versionNote = state.version === 1 ? "初次提交" : "补正后重新提交";
    return `
      <div class="au-enterprise-head">
        <div class="au-enterprise-title">
          <span class="au-overline">CURRENT ENTERPRISE · 单户审核</span>
          <h3>${escapeHtml(COMPANY.name)}</h3>
          <p>${escapeHtml(COMPANY.city)} · ${escapeHtml(COMPANY.industry)} · ${escapeHtml(COMPANY.size)} · 统一社会信用代码 ${escapeHtml(COMPANY.creditCode)}</p>
          <div class="au-version-line">
            <span class="au-version-chip">V${state.version} ${escapeHtml(versionNote)}</span>
            <span>${versionTime}</span>
            <span aria-hidden="true">·</span>
            <span>有效版本 1 个 · 历史版本 ${state.version - 1} 个</span>
          </div>
        </div>
        <div class="au-enterprise-side">
          <span class="au-status-pill is-${statusClass(state.status)}">${escapeHtml(state.status)}</span>
          <span class="au-risk-pill is-${riskClass}">${escapeHtml(risk)}</span>
          <span class="au-mode-pill">${iconMarkup("shield")}审核人员只读</span>
        </div>
      </div>`;
  };

  const subtabTemplate = () => {
    const issues = getIssues();
    const compareCount = state.reviewed ? (issues.length ? `${issues.length} 项` : "通过") : state.resubmitted ? "待复核" : "待审";
    const tabs = [
      { id: "compare", label: "比对明细", count: compareCount },
      { id: "submission", label: "申报数据", count: `V${state.version}` },
      { id: "versions", label: "凭证与版本", count: `${UPLOADS.length + (state.explanation.trim() ? 1 : 0)} 份` }
    ];
    return `
      <div class="au-subtabs" role="tablist" aria-label="单户审核内容">
        ${tabs.map((tab) => `
          <button class="au-subtab${state.activeSubtab === tab.id ? " is-active" : ""}" type="button" role="tab" aria-selected="${state.activeSubtab === tab.id}" data-au-subtab="${tab.id}">
            ${escapeHtml(tab.label)}<span class="au-subtab-count">${escapeHtml(tab.count)}</span>
          </button>`).join("")}
      </div>`;
  };

  const issueCardTemplate = (issue) => `
    <article class="au-issue-card">
      <div class="au-issue-head">
        <span class="au-reason-tag au-reason-tag--${issue.reasonKey}">${escapeHtml(issue.reason)}</span>
        <strong>${escapeHtml(issue.title)}</strong>
        <span class="au-issue-state">待核实</span>
      </div>
      <div class="au-compare-values">
        <div class="au-compare-side"><small>${escapeHtml(issue.leftLabel)}</small><b>${escapeHtml(issue.leftValue)}</b></div>
        <span class="au-compare-neq" aria-hidden="true">≠</span>
        <div class="au-compare-side"><small>${escapeHtml(issue.rightLabel)}</small><b>${escapeHtml(issue.rightValue)}</b></div>
        <span class="au-diff-chip">${escapeHtml(issue.diff)}</span>
      </div>
      <p class="au-issue-advice">${escapeHtml(issue.description)}</p>
      <p class="au-issue-basis">${iconMarkup("info")}依据：${escapeHtml(issue.basis)} · 材料：${escapeHtml(issue.material)}</p>
    </article>`;

  const passedListTemplate = (passes) => `
    <ul class="au-passed-list">
      ${passes.map((item) => `
        <li class="au-passed-item">
          <span class="au-passed-icon">${iconMarkup("check")}</span>
          <div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)}</small></div>
          <span class="au-passed-state">通过</span>
        </li>`).join("")}
    </ul>`;

  const buildComparePanel = () => {
    if (!state.reviewed) {
      return `
        <div class="au-placeholder">
          <span class="au-placeholder-icon">${iconMarkup("search")}</span>
          <h4>${state.resubmitted ? "企业已补正重提，等待复核" : "还没有开始审核本户"}</h4>
          <p>${state.resubmitted
            ? "点击右侧「重新审核本户」，助手会按最新版本重新核对 25 个字段，并给出补正后的审核建议。"
            : "点击右侧「开始单户审核」，助手会核对跨表、跨月、凭证和历史数据，并把需要确认的疑点排在前面。"}</p>
        </div>`;
    }
    const issues = getIssues();
    const passes = getPassedChecks(issues);
    const failed = issues.length > 0;
    const head = `
      <div class="au-compare-head">
        <div><span class="au-overline">${failed ? "ISSUE COMPARISON" : "REVIEW RESULT"}</span><h4>${failed ? `待核实疑点 <span class="au-count">${issues.length}</span>` : "本轮未发现未处理的疑点"}</h4></div>
        <p>${failed
          ? "按风险排序列出差异，所有数值保留企业原始申报口径。"
          : state.version > 1
            ? `上一轮 ${state.previousIssueCount} 项疑点已处理，其中 ${state.lastDiff.length} 项补正内容已留痕。`
            : "所有自动比对项均已通过，请审核人员确认后作出审核决定。"}</p>
      </div>`;
    const clear = failed ? "" : `<div class="au-compare-clear">${iconMarkup("check-circle")}跨表、跨月、凭证与波动检查均已通过，请继续确认审核决定。</div>`;
    const passedHead = `
      <div class="au-passed-head">
        <div><span class="au-overline">PASSED CHECKS</span><h4>已通过核对 <span class="au-count au-count--pass">${passes.length}</span></h4></div>
        <span>${failed ? "以下项目未发现异常" : "全部通过"}</span>
      </div>`;
    return `
      ${head}
      ${failed ? `<div class="au-issue-cards">${issues.map(issueCardTemplate).join("")}</div>` : clear}
      ${passedHead}
      ${passedListTemplate(passes)}`;
  };

  const buildSubmissionPanel = () => {
    const changed = new Set(state.changedFieldKeys);
    const readonlyInput = (key) => `<input class="dr-cell-input au-readonly-input${changed.has(key) ? " is-changed" : ""}" type="text" value="${escapeHtml(state.fields[key] ?? "")}" disabled aria-label="${escapeHtml(FIELD_LABELS[key] || key)}">`;
    const tablesHtml = TABLES.map((table) => {
      if (table.kind === "matrix") {
        return `
          <section class="dr-table-card au-readonly-table" aria-label="${escapeHtml(table.title)}">
            <div class="dr-table-head"><div><span class="dr-table-code">${escapeHtml(table.code)}</span><h4>${escapeHtml(table.title)}</h4><p>${escapeHtml(table.note)}</p></div></div>
            <div class="dr-data-head" aria-hidden="true"><span>指标</span><span>本月数</span><span>本年累计</span></div>
            <div class="dr-data-rows">
              ${table.rows.map((row) => `
                <div class="dr-data-row dr-data-row--matrix">
                  <span class="dr-cell-label">${escapeHtml(row.label)}</span>
                  <span class="dr-cell">${readonlyInput(row.month)}</span>
                  <span class="dr-cell">${readonlyInput(row.ytd)}</span>
                </div>`).join("")}
            </div>
          </section>`;
      }
      return `
        <section class="dr-table-card au-readonly-table" aria-label="${escapeHtml(table.title)}">
          <div class="dr-table-head"><div><span class="dr-table-code">${escapeHtml(table.code)}</span><h4>${escapeHtml(table.title)}</h4><p>${escapeHtml(table.note)}</p></div></div>
          <div class="dr-data-rows">
            ${table.rows.map((row) => `
              <div class="dr-data-row dr-data-row--list">
                <span class="dr-cell-label">${escapeHtml(row.label)}</span>
                <span class="dr-cell dr-cell--single">${readonlyInput(row.key)}${row.unit ? `<em>${escapeHtml(row.unit)}</em>` : ""}</span>
              </div>`).join("")}
          </div>
        </section>`;
    }).join("");
    return `
      <div class="au-subhead">
        <div><span class="au-overline">SUBMITTED DATA · V${state.version}</span><h4>企业申报数据（只读）</h4></div>
        ${changed.size ? `<span class="au-changed-legend"><i></i>本轮补正修改 ${changed.size} 个字段</span>` : ""}
      </div>
      <div class="au-readonly-note">${iconMarkup("shield")}审核人员只能退回企业补正，不能直接修改企业原始数据。${changed.size ? "带紫色边框的字段为本轮补正修改项。" : ""}</div>
      ${tablesHtml}`;
  };

  const renderUploadItems = () => {
    const items = [...UPLOADS];
    if (state.explanation.trim()) {
      items.push({ name: "2024年9月营业收入波动说明.pdf", type: "说明", icon: "file", extracted: `企业补正时补充：${state.explanation}`, extra: true });
    }
    return items.map((file) => `
      <li class="dr-upload-item">
        <span class="dr-upload-icon dr-upload-icon--${file.type === "表格" ? "table" : file.type === "PDF" || file.type === "说明" ? "pdf" : "image"}">${iconMarkup(file.icon)}</span>
        <div class="dr-upload-copy">
          <div class="dr-upload-name"><strong>${escapeHtml(file.name)}</strong><span class="dr-upload-type">${escapeHtml(file.type)}</span></div>
          <p><span>AI 识别</span>${escapeHtml(file.extracted)}</p>
        </div>
        <span class="dr-upload-status">${iconMarkup("check")}${file.extra ? "已补充" : "已识别"}</span>
      </li>`).join("");
  };

  const buildVersionsPanel = () => {
    const timeline = [];
    if (state.version > 1) {
      timeline.push({
        version: state.version,
        label: state.version === 2 ? "补正后重新提交" : `第 ${state.version} 次补正提交`,
        time: state.version === 2 ? "2024-09-25 10:20" : "2024-09-26 09:10",
        note: `根据退回通知修改 ${state.lastDiff.filter((item) => item.key).length} 个字段${state.lastDiff.some((item) => !item.key) ? "，并补充情况说明" : ""}`,
        current: true
      });
    }
    timeline.push({
      version: 1,
      label: "初次提交",
      time: "2024-09-23 16:40",
      note: "企业首次提交，包含 25 个字段与 5 份上传资料",
      current: state.version === 1
    });
    const diffHtml = state.lastDiff.length ? `
      <div class="au-diff-block">
        <div class="au-diff-head"><div><span class="au-overline">VERSION DIFF</span><h4>补正前后差异</h4></div><span>${state.lastDiff.length} 项改动</span></div>
        <div class="au-diff-list">
          ${state.lastDiff.map((item) => `
            <div class="au-diff-row">
              <span class="au-diff-label">${escapeHtml(item.label)}</span>
              <span class="au-diff-old">${escapeHtml(item.old)}</span>
              <span class="au-diff-arrow" aria-hidden="true">→</span>
              <span class="au-diff-new">${escapeHtml(item.new)}</span>
            </div>`).join("")}
        </div>
        <p class="au-diff-foot">${iconMarkup("info")}改动由企业补正时提交，审核人员不直接修改。第 ${state.version - 1} 版内容仍保留在历史版本中。</p>
      </div>` : "";
    return `
      <div class="au-subhead">
        <div><span class="au-overline">VERSIONS &amp; EVIDENCE</span><h4>版本与凭证</h4></div>
        <span class="au-subhead-note">当前有效版本 V${state.version}</span>
      </div>
      <div class="au-version-timeline">
        ${timeline.map((item, index) => `
          <div class="au-version-item${item.current ? " is-current" : ""}">
            <span class="au-version-dot">${item.current ? iconMarkup("check") : index + 1}</span>
            <div><strong>V${item.version} · ${escapeHtml(item.label)}</strong><small>${escapeHtml(item.time)} · ${escapeHtml(item.note)}</small></div>
            ${item.current ? '<em>当前版本</em>' : '<em class="is-history">历史版本</em>'}
          </div>`).join("")}
      </div>
      ${diffHtml}
      <div class="au-subhead au-subhead--files">
        <div><span class="au-overline">UPLOADED EVIDENCE</span><h4>上传资料 ${iconMarkup("file")}</h4></div>
        <span class="au-subhead-note">${UPLOADS.length + (state.explanation.trim() ? 1 : 0)} 份</span>
      </div>
      <ul class="dr-upload-list au-evidence-list">${renderUploadItems()}</ul>`;
  };

  const renderReviewContent = () => {
    if (!reviewContent) return;
    let subpanel = "";
    if (state.activeSubtab === "compare") subpanel = buildComparePanel();
    else if (state.activeSubtab === "submission") subpanel = buildSubmissionPanel();
    else subpanel = buildVersionsPanel();
    reviewContent.innerHTML = `
      ${enterpriseHeaderTemplate()}
      ${subtabTemplate()}
      <div class="au-subpanel">${subpanel}</div>`;
  };

  /* -----------------------------------------------------------------------
   * Batch tab
   * --------------------------------------------------------------------- */
  const renderBatchContent = () => {
    if (!batchContent) return;
    const list = getEnterprises();
    const counts = countByStatus(list);
    const high = list.filter((item) => item.risk === "高风险");
    batchContent.innerHTML = `
      <div class="dr-panel-head">
        <div><span class="dr-overline">BATCH OVERVIEW</span><h3>批次总览</h3></div>
        <p>2024 年 9 月 · 6 家示例企业。演示重点展开当前企业，其余记录展示批次状态与风险分布。</p>
      </div>
      <div class="au-batch-callout">
        <span class="au-batch-callout-icon">${iconMarkup("alert")}</span>
        <div><strong>高风险 ${high.length} 家，建议优先复核</strong><p>${high.map((item) => `${item.city} · ${item.name}`).join("；")}。风险标签仅为审核辅助排序，不代表违规结论。</p></div>
      </div>
      <div class="au-batch-list">
        ${list.map((item, index) => `
          <article class="au-batch-item${item.current ? " is-current" : ""}">
            <span class="au-batch-rank">${String(index + 1).padStart(2, "0")}</span>
            <div class="au-batch-main">
              <strong>${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(item.city)} · ${escapeHtml(item.status)}${item.current ? ` · V${state.version}` : ""}</small>
            </div>
            <span class="au-risk-pill is-${item.risk === "高风险" ? "high" : item.risk === "中风险" ? "mid" : "low"}">${escapeHtml(item.risk)}</span>
            <p class="au-batch-hint">${escapeHtml(item.hint)}</p>
            ${item.current ? '<span class="au-current-chip">当前审核</span>' : ""}
          </article>`).join("")}
      </div>
      <div class="au-batch-foot">
        <span>${iconMarkup("info")}批次状态：待审核 ${counts["待审核"]} · 县已审核 ${counts["县已审核"]} · 市已审核 ${counts["市已审核"]} · 省已审核 ${counts["省已审核"]} · 已驳回 ${counts["已驳回"]}</span>
        <span class="au-batch-foot-note">演示仅展开晋城企业，其余企业为批次状态与风险示例。</span>
      </div>`;
  };

  /* -----------------------------------------------------------------------
   * National platform precheck tab
   * --------------------------------------------------------------------- */
  const getCityTotals = () => {
    const list = [{ city: "晋城市", value: parseAmount(state.fields.revenueYtd) }, ...BATCH_TOTALS].sort((a, b) => b.value - a.value);
    const sum = list.reduce((total, item) => total + item.value, 0);
    return { list, sum };
  };

  const renderPrecheckContent = () => {
    if (!precheckContent) return;
    const list = getEnterprises();
    const counts = countByStatus(list);
    const approved = counts["省已审核"];
    const unfinished = list.length - approved;
    const { list: totals, sum } = getCityTotals();
    const blocked = unfinished > 0 || true;
    const conclusion = "暂不能生成正式报送包";
    const reasons = [];
    if (unfinished > 0) {
      reasons.push(`仍有 ${unfinished} 家未完成省级审核（待审核 ${counts["待审核"]}、县已审核 ${counts["县已审核"]}、市已审核 ${counts["市已审核"]}、已驳回 ${counts["已驳回"]}）`);
    }
    reasons.push("国家平台接口反馈 1 条校验错误待整改");
    reasons.push("1 项字段口径待数据管理员确认");
    precheckContent.innerHTML = `
      <div class="au-precheck-head">
        <div><span class="dr-overline">NATIONAL PLATFORM PRE-CHECK</span><h3>国家平台报送预检</h3><p>系统接口 · 2024 年 9 月批次 · 演示环境</p></div>
        <span class="au-precheck-status is-blocked">${iconMarkup("alert")}${conclusion}</span>
      </div>

      <div class="au-precheck-grid">
        <section class="au-check-card au-check-card--wide">
          <div class="au-check-card-head"><div><span class="au-check-icon is-scope">${iconMarkup("layers")}</span><div><small>SCOPE</small><h4>报送范围与企业数量</h4></div></div><span class="au-check-result is-warn">未全部就绪</span></div>
          <div class="au-kpi-row">
            <div class="au-kpi"><small>本批次企业</small><strong>${list.length}</strong><span>家</span></div>
            <div class="au-kpi is-ok"><small>已通过省级审核</small><strong>${approved}</strong><span>家</span></div>
            <div class="au-kpi is-warn"><small>未完成审核</small><strong>${unfinished}</strong><span>家</span></div>
            <div class="au-kpi"><small>重复主体</small><strong>0</strong><span>家</span></div>
            <div class="au-kpi"><small>漏报主体</small><strong>0</strong><span>家</span></div>
          </div>
          <p class="au-check-note">${iconMarkup("info")}正式报送范围只包含完成全部审核流程的企业；当前仅 ${approved} 家具备报送条件。</p>
        </section>

        <section class="au-check-card au-check-card--wide">
          <div class="au-check-card-head"><div><span class="au-check-icon is-map">${iconMarkup("table")}</span><div><small>FIELD MAPPING</small><h4>字段映射与口径</h4></div></div><span class="au-check-result is-warn">25 / 25 已映射 · 1 项待确认</span></div>
          <div class="au-table-scroll">
            <table class="au-mapping-table">
              <thead><tr><th>本地字段</th><th>国家平台字段</th><th>单位</th><th>状态</th></tr></thead>
              <tbody>
                ${MAPPINGS.map((item) => `
                  <tr>
                    <td>${escapeHtml(item.local)}</td>
                    <td>${escapeHtml(item.national)}</td>
                    <td>${escapeHtml(item.unit)}</td>
                    <td>${item.status === "pass" ? `<span class="au-map-status is-pass">${iconMarkup("check")}已匹配</span>` : `<span class="au-map-status is-warn">${iconMarkup("alert")}口径待确认</span><small class="au-map-note">${escapeHtml(item.note)}</small>`}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="au-check-card">
          <div class="au-check-card-head"><div><span class="au-check-icon is-sum">${iconMarkup("chart")}</span><div><small>RECONCILIATION</small><h4>汇总勾稽（本年累计营业收入）</h4></div></div><span class="au-check-result is-pass">${iconMarkup("check")}加总一致</span></div>
          <div class="au-total-list">
            ${totals.map((item) => `<div class="au-total-row"><span>${escapeHtml(item.city)}</span><b>${thousands(item.value)}</b><small>万元</small></div>`).join("")}
          </div>
          <div class="au-equation">
            <span>企业明细合计 <b>${thousands(sum)}</b></span>
            <i>=</i>
            <span>地市小计 <b>${thousands(sum)}</b></span>
            <i>=</i>
            <span>省级合计 <b>${thousands(sum)}</b></span>
          </div>
          <p class="au-check-note">${iconMarkup("info")}按当前提交版本计算：晋城市取所选企业 V${state.version} 的本年累计营业收入。</p>
        </section>

        <section class="au-check-card">
          <div class="au-check-card-head"><div><span class="au-check-icon is-feedback">${iconMarkup("send")}</span><div><small>PLATFORM FEEDBACK</small><h4>国家平台接口校验反馈</h4></div></div><span class="au-check-result is-fail">1 条待整改</span></div>
          <div class="au-feedback-item">
            <span class="au-feedback-icon">${iconMarkup("alert")}</span>
            <div>
              <strong>临汾市示例新材料有限公司</strong>
              <p>统一社会信用代码未匹配到登记主体（企业不存在）。</p>
              <small>定位字段：统一社会信用代码 · 已关联企业风险记录 · 建议退回核实主体信息</small>
            </div>
          </div>
          <div class="au-precheck-conclusion">
            <span>${iconMarkup("shield")}</span>
            <div>
              <strong>${conclusion}</strong>
              <p>${escapeHtml(reasons.join("；"))}。请先完成审核并处理接口反馈，再由授权人员确认生成正式报送包。</p>
            </div>
          </div>
        </section>
      </div>`;
  };

  const renderAll = () => {
    renderBatchStrip();
    renderOverallStatus();
    renderReviewContent();
    renderBatchContent();
    renderPrecheckContent();
    setActiveTab(state.activeTab);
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
          <div class="dr-progress-step" data-au-step="${index}">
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
      const step = $(`[data-au-step="${index}"]`, box);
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
    assistantStatus.textContent = "在线 · 已读取 9 月审核批次";
    chat.innerHTML = `
      <div class="dr-msg dr-msg--ai">
        <div class="dr-bubble">
          <p>已进入 <strong>2024 年 9 月</strong>民营企业数据审核批次（省级审核工作台）。当前批次共 <strong>6 家</strong>示例企业，其中待审核 2 家、高风险 2 家。</p>
          <p>已定位本次重点企业：<strong>晋城市示例精密制造有限公司</strong>，当前状态为 <strong>市已审核</strong>，有效版本为 <strong>V1 初次提交</strong>，等待省级审核。</p>
        </div>
      </div>
      <div class="dr-context-chips">
        <span class="dr-context-chip">${iconMarkup("clock")}批次 2024-09</span>
        <span class="dr-context-chip">${iconMarkup("layers")}6 家示例企业</span>
        <span class="dr-context-chip">${iconMarkup("alert")}高风险 2 家</span>
        <span class="dr-context-chip">${iconMarkup("shield")}省 · 市 · 县三级审核</span>
      </div>
      <div class="dr-chat-actions">
        <button class="dr-btn dr-btn--primary" type="button" data-au-action="review">${iconMarkup("search")}开始单户审核</button>
      </div>
      <p class="dr-step-note">AI 只生成预审疑点和审核建议，不替代审核人员作决定，也不直接修改企业数据。</p>`;
  };

  /* -----------------------------------------------------------------------
   * Review result
   * --------------------------------------------------------------------- */
  const chatIssueTemplate = (issue) => `
    <li class="dr-issue au-issue" data-au-issue="${issue.id}">
      <span class="dr-issue-icon">${iconMarkup("alert")}</span>
      <div>
        <div class="au-issue-title"><span class="au-reason-tag au-reason-tag--${issue.reasonKey}">${escapeHtml(issue.reason)}</span><strong>${escapeHtml(issue.title)}</strong></div>
        <p>${escapeHtml(issue.description)}</p>
        <div class="au-mini-compare">
          <span><small>${escapeHtml(issue.leftLabel)}</small><b>${escapeHtml(issue.leftValue)}</b></span>
          <span><small>${escapeHtml(issue.rightLabel)}</small><b>${escapeHtml(issue.rightValue)}</b></span>
          <em>${escapeHtml(issue.diff)}</em>
        </div>
        <small>依据：${escapeHtml(issue.basis)} · 材料：${escapeHtml(issue.material)}</small>
      </div>
    </li>`;

  const buildReview = () => {
    const issues = getIssues();
    const pass = issues.length === 0;
    const passes = getPassedChecks(issues);
    const wrong = issues.filter((item) => item.reasonKey === "wrong").length;
    const distort = issues.filter((item) => item.reasonKey === "distort").length;
    const heading = pass ? "建议通过" : "建议退回补正";
    const intro = pass
      ? state.version > 1
        ? `企业已补正并重新提交（V${state.version}），上一轮 ${state.previousIssueCount} 项疑点已处理，本轮未发现新的数据冲突。建议审核人员确认后通过。`
        : "本轮未发现明显疑点，建议审核人员确认后通过。"
      : `发现 ${issues.length} 项待核实疑点，涉及数据不对 ${wrong} 项${distort ? `、数据失真 ${distort} 项` : ""}。建议退回企业补正或补充说明后再审。`;
    const counts = pass
      ? `<span><strong>${passes.length}</strong> 项已通过核对</span><span><strong>0</strong> 项待核实</span>${state.version > 1 ? `<span><strong>${state.previousIssueCount}</strong> 项已补正处理</span>` : ""}`
      : `<span><strong>${issues.length}</strong> 项待核实</span>${wrong ? `<span><strong>${wrong}</strong> 项数据不对</span>` : ""}${distort ? `<span><strong>${distort}</strong> 项数据失真</span>` : ""}`;
    const passTitles = passes.slice(0, 5).map((item) => `<span>${iconMarkup("check")}${escapeHtml(item.title)}</span>`).join("");
    const issuesHtml = pass
      ? `<div class="dr-clear">${iconMarkup("check-circle")}本轮未发现未处理的跨表、跨月、凭证或异常波动疑点。</div>`
      : `<ul class="dr-issue-list">${issues.map(chatIssueTemplate).join("")}</ul>`;
    const resolved = pass && state.version > 1
      ? `<div class="au-review-resolved">${iconMarkup("refresh")}上一轮 ${state.previousIssueCount} 项疑点已处理；补正前后差异已留痕，可在左侧「凭证与版本」查看。</div>`
      : "";
    const actions = pass
      ? `<button class="dr-btn dr-btn--primary" type="button" data-au-action="approve">${iconMarkup("shield")}审核通过（省已审核）</button>
         <button class="dr-btn" type="button" data-au-action="review">${iconMarkup("refresh")}重新审核本户</button>
         <button class="dr-btn" type="button" data-au-action="transfer">${iconMarkup("users")}转复核负责人</button>`
      : `<button class="dr-btn dr-btn--primary" type="button" data-au-action="return">${iconMarkup("edit")}生成退回通知</button>
         <button class="dr-btn" type="button" data-au-action="transfer">${iconMarkup("users")}转复核负责人</button>
         <button class="dr-btn" type="button" disabled title="仍有 ${issues.length} 项疑点待核实，暂不能审核通过">审核通过</button>`;
    return `
      <div class="dr-review-wrap">
        <div class="dr-review au-review dr-review--${pass ? "pass" : "warn"}" data-au-round="${state.reviewRound}">
          <div class="dr-review-head">
            <div>
              <span class="dr-review-label">审核建议 · 第 ${state.reviewRound} 轮</span>
              <h4>${escapeHtml(heading)}</h4>
              <p>${escapeHtml(intro)}</p>
            </div>
            <span class="dr-review-mark" aria-hidden="true">${iconMarkup(pass ? "check-circle" : "alert")}</span>
          </div>
          <div class="dr-review-counts">${counts}</div>
          <section class="dr-review-section">
            <div class="dr-review-title"><h6>${pass ? "本轮校验" : "待核实疑点"}</h6><span>${pass ? `${passes.length} 项通过` : `${issues.length} 项待处理`}</span></div>
            ${issuesHtml}
            ${resolved}
            ${pass ? `<div class="au-mini-passes">${passTitles}${passes.length > 5 ? `<span>等 ${passes.length} 项</span>` : ""}</div>` : ""}
          </section>
          <div class="dr-review-actions au-review-actions">${actions}</div>
          ${pass ? "" : `<p class="au-action-hint">${iconMarkup("info")}仍有 ${issues.length} 项疑点待核实；审核通过暂不可用，可退回企业补正或转复核。</p>`}
          <p class="dr-review-footnote">${iconMarkup("info")}以上为审核辅助建议，不代表正式审核决定；疑点需审核人员核实，不能不经核实直接判错。</p>
        </div>
      </div>`;
  };

  const disableChatActions = () => {
    $$("[data-au-action]", chat).forEach((button) => { button.disabled = true; });
  };

  const runReview = async () => {
    if (state.generating || state.approved) return;
    if (state.returnDraftOpen) return;
    state.generating = true;
    const runId = ++state.runId;
    disableChatActions();
    assistantStatus.textContent = "正在审核本户…";
    const result = await runProgress(STEPS_REVIEW, "正在审核本户数据…", runId);
    if (result.interrupted) return;
    result.wrapper.remove();
    state.generating = false;
    state.reviewed = true;
    state.reviewedVersion = state.version;
    state.reviewRound += 1;
    state.pass = getIssues().length === 0;
    state.activeTab = "review";
    state.activeSubtab = "compare";
    assistantStatus.textContent = state.pass ? "在线 · 已生成建议通过" : "在线 · 已生成退回建议";
    renderAll();
    const reviewEl = appendMessage(buildReview());
    scrollChatToElement(reviewEl);
  };

  /* -----------------------------------------------------------------------
   * Return notice, resubmission diff, approval
   * --------------------------------------------------------------------- */
  const openReturnDraft = () => {
    if (state.generating || state.approved) return;
    const issues = getIssues();
    if (!issues.length) {
      showToast("当前没有需要退回的疑点");
      return;
    }
    $$("[data-au-return-draft]", chat).forEach((el) => el.remove());
    state.returnDraftOpen = true;
    const wrapper = appendMessage(`
      <div class="au-return-draft" data-au-return-draft>
        <div class="au-return-head">
          <div><span class="au-overline">RETURN NOTICE DRAFT</span><h4>退回补正通知草稿</h4></div>
          <span class="au-draft-state">待审核人员确认</span>
        </div>
        <p class="au-return-sub">企业：${escapeHtml(COMPANY.name)} · 2024 年 9 月 · 审核人员：${escapeHtml(COMPANY.reviewer)}</p>
        <p class="au-return-lead">请勾选需要企业补正的问题。退回后由企业修改或补充说明并重新提交，审核人员不直接修改企业数据。</p>
        <ul class="au-return-list">
          ${issues.map((issue) => `
            <li>
              <label class="au-return-item">
                <input type="checkbox" data-au-return-issue="${escapeHtml(issue.id)}" checked>
                <span class="au-reason-tag au-reason-tag--${issue.reasonKey}">${escapeHtml(issue.reason)}</span>
                <span class="au-return-copy"><strong>${escapeHtml(issue.title)}</strong><small>${escapeHtml(issue.ask)}</small></span>
              </label>
            </li>`).join("")}
        </ul>
        <div class="au-return-actions">
          <button class="dr-btn dr-btn--primary" type="button" data-au-action="confirm-return">确认退回企业（${issues.length} 项）</button>
          <button class="dr-btn" type="button" data-au-action="cancel-return">取消</button>
        </div>
        <p class="au-return-foot">${iconMarkup("info")}AI 只生成草稿；退回决定由审核人员确认，操作将记入审核记录。</p>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const cancelReturnDraft = () => {
    $$("[data-au-return-draft]", chat).forEach((el) => el.remove());
    state.returnDraftOpen = false;
    $$('[data-au-action="return"]', chat).forEach((button) => { button.disabled = false; });
    showToast("已取消退回草稿");
  };

  const confirmReturn = () => {
    const draft = $("[data-au-return-draft]", chat);
    if (!draft) return;
    const selected = $$("[data-au-return-issue]:checked", draft).map((input) => input.dataset.auReturnIssue);
    if (!selected.length) {
      showToast("请至少勾选一项需要企业补正的问题");
      return;
    }
    const issues = getIssues();
    const chosen = issues.filter((item) => selected.includes(item.id));
    state.returnedIssueIds = selected;
    state.previousIssueCount = chosen.length;
    state.status = "已驳回";
    state.returned = true;
    state.returnDraftOpen = false;
    draft.remove();
    disableChatActions();
    renderAll();
    assistantStatus.textContent = "在线 · 已记录退回意见";
    const wrapper = appendMessage(`
      <div class="au-sent-card">
        <div class="au-sent-head">
          <span class="au-sent-icon">${iconMarkup("check")}</span>
          <div><strong>退回补正通知已发送（演示）</strong><small>2024-09-24 11:05 · 审核人员 ${escapeHtml(COMPANY.reviewer)}</small></div>
        </div>
        <p>已退回 <strong>${chosen.length}</strong> 项问题，企业状态更新为 <strong>已驳回</strong>。企业补正后重新提交，将进入下一轮审核。</p>
        <ul class="au-sent-list">
          ${chosen.map((issue) => `<li><span class="au-reason-tag au-reason-tag--${issue.reasonKey}">${escapeHtml(issue.reason)}</span><span>${escapeHtml(issue.title)}</span></li>`).join("")}
        </ul>
        <div class="dr-chat-actions">
          <button class="dr-btn dr-btn--primary" type="button" data-au-action="resubmit">${iconMarkup("refresh")}模拟企业补正后重提</button>
        </div>
        <small>演示流程：企业补正后重新提交，审核人员不直接修改企业数据。</small>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const formatDiff = (key, value) => {
    if (key === "phone") return value;
    if (key === "contact" || key === "legalRep" || key === "regAddress" || key === "mainProducts" || key === "businessStatus") return value;
    return `${fixed(Number(value))}`;
  };

  const simulateResubmit = () => {
    if (!state.returned || state.generating || state.approved) return;
    const before = { ...state.fields };
    const oldExplanation = state.explanation;
    const changes = [];
    const apply = (key, value) => {
      if (state.fields[key] !== value) {
        changes.push({ key, label: FIELD_LABELS[key] || key, old: formatDiff(key, before[key]), new: formatDiff(key, value) });
        state.fields[key] = value;
      }
    };
    const ids = new Set(state.returnedIssueIds);
    if (ids.has("voucher")) {
      apply("revenueMonth", EVIDENCE.revenueMonth.toFixed(2));
      apply("revenueYtd", (PREV.revenueYtd + EVIDENCE.revenueMonth).toFixed(2));
    }
    if (ids.has("crossTable")) {
      apply("basicEmployees", String(Math.round(parseAmount(state.fields.employees))));
    }
    if (ids.has("cumulative")) {
      apply("electricityYtd", (PREV.electricityYtd + parseAmount(state.fields.electricityMonth)).toFixed(2));
    }
    if (ids.has("anomaly") && !state.explanation.trim()) {
      state.explanation = EXPLANATION;
      changes.push({ key: "", label: "情况说明（营业收入波动）", old: "未填写", new: "已补充" });
    }
    state.version += 1;
    state.status = "待审核";
    state.returned = false;
    state.returnedIssueIds = [];
    state.resubmitted = true;
    state.reviewed = false;
    state.pass = false;
    state.lastDiff = changes;
    state.changedFieldKeys = changes.filter((item) => item.key).map((item) => item.key);
    state.activeTab = "review";
    state.activeSubtab = "versions";
    renderAll();
    assistantStatus.textContent = "在线 · 企业已补正重提";
    disableChatActions();
    const wrapper = appendMessage(`
      <div class="au-resubmit-block">
        <div class="dr-bubble">
          <p>企业已根据退回通知补正并重新提交（演示），当前为 <strong>V${state.version}</strong>，共改动 <strong>${changes.length}</strong> 项。</p>
          <p>已自动切换到左侧「凭证与版本」，可核对补正前后差异；确认后请重新审核本户。</p>
        </div>
        <div class="au-chat-diff">
          <div class="au-chat-diff-head">${iconMarkup("refresh")}补正前后差异 <span>V${state.version - 1} → V${state.version}</span></div>
          <div class="au-diff-list">
            ${changes.map((item) => `
              <div class="au-diff-row">
                <span class="au-diff-label">${escapeHtml(item.label)}</span>
                <span class="au-diff-old">${escapeHtml(item.old)}</span>
                <span class="au-diff-arrow" aria-hidden="true">→</span>
                <span class="au-diff-new">${escapeHtml(item.new)}</span>
              </div>`).join("")}
          </div>
        </div>
        <div class="dr-chat-actions">
          <button class="dr-btn dr-btn--primary" type="button" data-au-action="review">${iconMarkup("search")}重新审核本户</button>
        </div>
        <p class="dr-step-note">补正内容由企业修改并重新提交；审核人员未编辑企业原始数据。</p>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const approveReview = () => {
    if (state.approved || state.generating || getIssues().length > 0) return;
    state.approved = true;
    state.status = "省已审核";
    disableChatActions();
    renderAll();
    assistantStatus.textContent = "在线 · 本户已通过省级审核";
    const wrapper = appendMessage(`
      <div class="dr-approved-card au-approved-card">
        <span class="dr-approved-icon">${iconMarkup("check-circle")}</span>
        <div>
          <span class="dr-approved-label">演示 · 省级审核</span>
          <h4>省级审核通过（演示）</h4>
          <p>${escapeHtml(COMPANY.name)} 的 2024 年 9 月数据已由审核人员确认通过，状态更新为 <strong>省已审核</strong>，进入可报送范围。</p>
          <p>审核记录：${escapeHtml(COMPANY.reviewer)} · 2024-09-25 11:20 · 审核版本 V${state.version}。</p>
          <div class="dr-chat-actions">
            <button class="dr-btn dr-btn--primary" type="button" data-au-action="precheck">${iconMarkup("send")}查看国家平台报送预检</button>
          </div>
          <small>以上为演示审核动作，不代表真实行政决定或国家平台接收结果。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const transferToLead = () => {
    $$('[data-au-action="transfer"]', chat).forEach((button) => {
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
          <p>请把企业提交版本、疑点字段、原始材料位置和本轮比对意见一并提交复核，由复核负责人确认口径或处理争议。</p>
          <small>演示环境不会真实转办；实际流程请通过平台内部复核渠道处理。</small>
        </div>
      </div>`);
    scrollChatToElement(wrapper);
  };

  const openPrecheck = () => {
    state.activeTab = "precheck";
    renderAll();
    const tab = $("#au-tab-precheck");
    if (tab) tab.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  };

  /* -----------------------------------------------------------------------
   * Reset and bindings
   * --------------------------------------------------------------------- */
  const resetDemo = () => {
    state.runId += 1;
    state.fields = { ...V1 };
    state.explanation = "";
    state.version = 1;
    state.status = "市已审核";
    state.reviewed = false;
    state.reviewedVersion = 0;
    state.reviewRound = 0;
    state.pass = false;
    state.resubmitted = false;
    state.returned = false;
    state.returnedIssueIds = [];
    state.previousIssueCount = 0;
    state.approved = false;
    state.generating = false;
    state.returnDraftOpen = false;
    state.activeTab = "review";
    state.activeSubtab = "submission";
    state.lastDiff = [];
    state.changedFieldKeys = [];
    toast.classList.remove("is-visible");
    renderAll();
    renderWelcome();
  };

  document.addEventListener("click", (event) => {
    const topTab = event.target.closest("[data-au-tab]");
    if (topTab) {
      setActiveTab(topTab.dataset.auTab);
      return;
    }
    const subtab = event.target.closest("[data-au-subtab]");
    if (subtab) {
      setActiveSubtab(subtab.dataset.auSubtab);
      return;
    }
    const action = event.target.closest("[data-au-action]");
    if (action) {
      const name = action.dataset.auAction;
      if (name === "review") runReview();
      else if (name === "return") openReturnDraft();
      else if (name === "cancel-return") cancelReturnDraft();
      else if (name === "confirm-return") confirmReturn();
      else if (name === "resubmit") simulateResubmit();
      else if (name === "approve") approveReview();
      else if (name === "transfer") transferToLead();
      else if (name === "precheck") openPrecheck();
    }
  });

  document.addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-au-return-issue]");
    if (!checkbox) return;
    const draft = checkbox.closest("[data-au-return-draft]");
    if (!draft) return;
    const count = $$("[data-au-return-issue]:checked", draft).length;
    const button = $('[data-au-action="confirm-return"]', draft);
    if (button) {
      button.textContent = `确认退回企业（${count} 项）`;
      button.disabled = count === 0;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDemo();
      showToast("演示已重置，可重新体验单户审核比对");
    });
  }

  resetDemo();
})();
