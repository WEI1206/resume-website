/*
 * 简历网站内容数据
 * ------------------------------------------------------------------
 * 上线前请核对项目名称、职责表述、公开数据及来源链接。
 * 仅对已核实正式上线且有公开可访问地址的项目填写 launchUrl；
 * 测试环境、内部系统、仅小程序/APP 提供的项目不填写。
 * AI业务实践：展示适合 AI 业务助手介入的项目场景，
 * 显示在首屏服务客户下方横向滚动区。{ name, icon, theme }
 */

window.RESUME_AI_PRACTICES = [
  {
    name: "项目申报助手",
    icon: "clipboardCheck",
    theme: "declare",
    detailUrl: "assistants/project-assistant.html",
    status: "方案设计 / 内部验证"
  },
  {
    name: "数据报送助手",
    icon: "send",
    theme: "submit",
    detailUrl: "assistants/data-report-assistant.html",
    status: "方案设计 / 内部验证"
  },
  {
    name: "数据审核助手",
    icon: "shieldCheck",
    theme: "audit",
    detailUrl: "assistants/data-audit-assistant.html",
    status: "方案设计 / 内部验证"
  },
  {
    name: "周报助手",
    icon: "calendarReport",
    theme: "weekly",
    detailUrl: "assistants/weekly-report.html",
    status: "已上线"
  },
  {
    name: "定额用水助手",
    icon: "droplet",
    theme: "water",
    detailUrl: "assistants/water-quota-assistant.html",
    status: "方案设计 / 内部验证"
  },
  {
    name: "政策解读助手",
    icon: "bookOpen",
    theme: "policy",
    detailUrl: "assistants/policy-assistant.html",
    status: "内部验证中"
  },
  {
    name: "农事服务助手",
    icon: "sprout",
    theme: "agri",
    detailUrl: "assistants/agri-service-assistant.html",
    status: "方案设计 / 内部验证"
  }
];

window.RESUME_PROJECTS = [
  {
    id: "sx-enterprise",
    no: "01",
    name: "山西省民营经济一站式综合服务平台",
    domain: "enterprise",
    level: "省级总门户",
    featured: true,
    launchUrl: "http://www.sxsmyjj.cn:13080/",
    tagline: "以“1 + 3 + N”架构，搭建服务全省民营企业的统一入口。",
    highlight: { label: "平台里程碑", value: "2025.10 正式上线" },
    summary:
      "集政策、政务、金融、法律等多维服务于一体的省级官方总门户。平台以“1 + 3 + N”架构，通过一个统一入口整合政务服务、运行监测、公共服务三大板块，并衍生政策检索、供需对接、诉求办理等专项功能，服务全省民营企业全生命周期。",
    duties: [
      "负责需求调研、功能体系搭建及各服务端原型设计。",
      "跟进平台上线后的优化迭代。"
    ],
    outcome: "项目通过初验，试运行期间获甲方好评。",
    publicInfo: {
      label: "平台公开进展 · 截至 2026.09",
      facts: [
        "平台于 2025 年 10 月正式上线；截至 2026 年 9 月，已实现 3 个项目线上申报、线上初审。"
      ],
      sources: [
        {
          label: "山西省民营经济发展局 · 2026.09",
          url: "https://myj.shanxi.gov.cn/sxsxqyfzcjjsjb/zfxxgk/fdzdgknr/jytablqk/202609/t20260909_10217244.shtml"
        },
        {
          label: "山西省人民政府网 · 2025.10",
          url: "https://www.shanxi.gov.cn/ywdt/sxyw/202510/t20251029_9984191.shtml"
        }
      ]
    },
    scopeNote: "以上为平台整体公开进展，不代表个人业绩；个人职责见“我的职责”。"
  },
  {
    id: "jc-enterprise",
    no: "02",
    name: "晋城市企业服务平台",
    domain: "enterprise",
    level: "市级 · 持续运营",
    featured: true,
    launchUrl: "https://jcsqyfwpt.jcgov.gov.cn/",
    tagline: "服务“承诺制 + 标准地 + 全代办”的企业全生命周期体系。",
    highlight: { label: "平台公开数据 · 截至 2026.11", value: "8.5万+ 注册用户" },
    summary:
      "由企业服务平台与企业大数据服务平台构成，围绕“承诺制 + 标准地 + 全代办”打造企业全生命周期服务体系。平台自 2021 年上线，我负责升级及上线后的持续迭代。",
    duties: [
      "负责平台升级及上线后的持续迭代。",
      "承接甲方优化需求，完成需求沟通、原型设计与验收。"
    ],
    publicInfo: {
      label: "平台公开数据 · 截至 2026.11",
      facts: [
        "平台自 2021 年上线运行；截至 2026 年 11 月，注册用户超 8.5 万户。",
        "政策匹配准确率 92%，办事时长平均缩短 40%，累计解决企业技术难题 600 余项。",
        "2025 年入选工信部首批国家中小企业公共服务示范平台（基地）创建对象，为山西唯一。"
      ],
      sources: [
        {
          label: "晋城市人民政府 · 2026.11",
          url: "https://jcgov.gov.cn/dtxx/jcdt/202611/t20261127_2416635.shtml"
        }
      ]
    },
    scopeNote: "注册用户等为平台自 2021 年以来累计的公开数据，不能归于某一段个人任职经历；个人职责见“我的职责”。"
  },
  {
    id: "hg-enterprise",
    no: "03",
    name: "壶关县企业服务平台",
    domain: "enterprise",
    level: "区县级",
    featured: true,
    tagline: "整合六大模块，做企业全生命周期的“一站式”服务载体。",
    highlight: { label: "服务架构", value: "六大模块" },
    summary:
      "县级企业全生命周期“一站式”服务载体，整合政策服务、服务超市、展示推介、公共服务、企业信息管理、基础支撑六大模块，覆盖政务审批、政策精准触达、产业链协同、融资担保、产品市场对接等场景。",
    duties: [
      "负责前期需求调研、整体设计理念与功能体系搭建。",
      "承担各服务端部分原型设计，并与团队完成整体原型。"
    ],
    outcome: "项目按期交付并通过验收。"
  },
  {
    id: "tl-agriculture",
    no: "04",
    name: "屯留综合农事服务平台",
    domain: "industry",
    level: "区县级",
    featured: true,
    tagline: "以农事服务中心为主架构，整合农业全产业链资源。",
    highlight: { label: "项目关键词", value: "产前 · 产中 · 产后" },
    summary:
      "围绕“政府搭台、协会引领、金融助力、保险护航、服务主体唱戏”的协同机制，以农事服务中心为主架构，整合产前农资统购、产中耕种防收、产后烘干销售等全产业链资源。",
    duties: [
      "负责前期需求调研、整体设计理念与功能体系搭建。",
      "主责 PC 端原型设计，并参与项目验收和演示。"
    ],
    outcome: "项目按期交付并通过验收。",
    publicInfo: {
      label: "区域背景 · 非平台运营数据",
      facts: [
        "屯留区耕地 72.8 万亩，截至 2026 年 5 月已建成 7 个乡级现代农事综合服务中心。"
      ],
      sources: [
        {
          label: "山西日报（人民论坛网转载）· 2026.05",
          url: "https://www.rmlt.com.cn/2026/0525/751002.shtml"
        },
        {
          label: "屯留区人民政府 · 2026.05",
          url: "http://www.tunliu.gov.cn/szdt/zwyw/202605/t20260529_3171132.html"
        }
      ]
    },
    scopeNote: "区域背景仅说明项目所在地区的产业基础，不是该平台的注册量、使用量或个人业绩。"
  },
  {
    id: "cz-water",
    no: "05",
    name: "长治市城管非居民用水定额管理平台",
    domain: "livelihood",
    level: "市级",
    featured: true,
    tagline: "围绕用水定额做闭环管理，让计划用水有据可依、可视可查。",
    highlight: { label: "项目形态", value: "H5 + 后台管理端" },
    summary:
      "面向长治市主城区非居民用水户的定额化管理平台，包含 H5 公众端与后台管理端，围绕用水定额提供闭环管理与可视化决策支持。",
    duties: [
      "负责后台管理端整体设计，覆盖用水户管理、定额管理、计划用水与数据监控。",
      "设计多维报表、数据大屏与地理分布地图等可视化决策模块。"
    ],
    publicInfo: {
      label: "公开背景 · 非平台运营数据",
      facts: [
        "长治市城市管理局 2026 年 3 月公开信息显示，主城区 2026 年非居民用水计划名单共 560 个用水户（按附件名单序号统计），用水单位可通过“长治城管”微信小程序查询、核对。"
      ],
      sources: [
        {
          label: "长治市城市管理局 · 2026.03",
          url: "https://changzhi.gov.cn/xxgkml/zfxxgkml/szfgzbm/sjtysj_202962/fdzdgknr/zcwj/202604/t20260407_3154729.shtml"
        }
      ]
    },
    scopeNote: "560 为公开通知附件中按有单位名称的名单序号统计所得（560 条记录、547 个去重单位名称）。该信息用于说明业务背景，并非平台运营数据或个人业绩。"
  },
  {
    id: "jz-dangjian",
    no: "06",
    name: "晋中市新兴领域党建工作平台",
    domain: "party",
    level: "市级试点 → 全省推广",
    featured: true,
    tagline: "面向“两企三新”党组织，做党建数据归集、党务管理与可视化。",
    highlight: { label: "项目成果", value: "市级试点 → 全省推广" },
    summary:
      "面向“两企三新”党组织的党建数据归集、党务管理与可视化平台，帮助新兴领域党组织提升党务工作效率与数据透明度。",
    duties: [
      "负责平台整体功能设计，主导党组织信息采集设计。",
      "设计党员活动、党费管理、任务跟进等模块。"
    ],
    outcome: "项目从市级试点起步，向省级领导演示推广，支撑项目在全省中标。",
    publicInfo: {
      label: "平台公开信息 · 截至 2026.03",
      facts: [
        "据晋中组工 2026 年 3 月公开信息，当地智慧党建工作平台已纳入 4800 多家新经济组织、1300 多个新社会组织、1.8 万余名党员、3.1 万余名新就业群体人员信息。"
      ],
      sources: [
        {
          label: "晋中党建网 / 晋中组工 · 2026.03",
          url: "https://sxjzdj.org.cn/index.php/index/show/catid/192/id/81768"
        }
      ]
    },
    scopeNote: "公开报道使用名称为“智慧党建工作平台”，未使用项目全称；按主管单位、服务对象及功能判断为同一平台的后续形态。数据为平台整体情况，非个人业绩。"
  },
  {
    id: "gaowei-bigdata",
    no: "07",
    name: "高危及重要客户大数据深化应用",
    domain: "industry",
    level: "国网山西",
    featured: true,
    tagline: "以客户档案为基础，支撑用电检查、保电任务与应急演练。",
    highlight: { label: "项目成果", value: "通过国网数字化部考核" },
    summary:
      "面向国网山西高危及重要客户的用电安全管理应用，以客户档案为基础，支撑周期、专项、特殊用电检查以及保电任务与应急演练。",
    duties: [
      "负责客户档案管理、周期 / 专项 / 特殊用电检查、保电任务与应急演练模块设计。"
    ],
    outcome: "项目通过国网数字化部考核，在“i国网”完成上架并验收回款，支撑各地市专责开展档案数据收集。"
  },
  {
    id: "xian-sports",
    no: "08",
    name: "西安体育大管家",
    domain: "livelihood",
    level: "市级 · 西安市体育局 × 腾讯云",
    featured: true,
    tagline: "西安市全民健身平台，覆盖市、区、街道、社区四级管理。",
    highlight: { label: "项目成果", value: "服务市十七运会等赛事" },
    summary:
      "西安市体育局联合腾讯云打造的全民健身平台，覆盖市、区、街道、社区四级管理，提供赛事服务、场馆预约、国民体质监测、体育资讯、科学指导等。",
    duties: [
      "负责运营侧与体育局需求收集、产品设计与功能验收测试。",
      "支撑市十七运会等多项大型赛事活动。"
    ],
    publicInfo: {
      label: "平台上线初期公开数据 · 2021.06",
      facts: [
        "平台于 2021 年 6 月上线，上线初期已有 139 个体育场馆、18941 个体育健身设施、2 万余名社会体育指导员入驻。"
      ],
      sources: [
        {
          label: "陕西日报（陕西网转载）· 2021.06",
          url: "https://www.ishaanxi.com/c/2021/0623/2103645.shtml"
        }
      ]
    },
    scopeNote: "以上为平台上线初期的整体公开数据，不代表当前最新规模，也不是个人业绩。"
  },

  /* ------------------------- 更多项目档案（9 个） ------------------------- */
  {
    id: "xy-queue",
    archiveNo: "A1",
    name: "襄垣县排队叫号好差评升级项目",
    domain: "livelihood",
    level: "区县级",
    featured: false,
    archiveSummary: "负责全部服务端产品原型设计，并参与后续验收。",
    summary:
      "针对群众办事等待时间长、服务体验不佳等问题，集成智能取号终端、窗口显示屏和语音播报系统，支持身份证取号与排队信息查询；管理平台可对业务窗口进行动态调度，并通过“好差评”机制让办事群众现场评价服务质量。",
    duties: [
      "负责与售前沟通整体方案，解析产品设计主题。",
      "负责全部服务端产品原型设计，并参与后续产品验收。"
    ]
  },
  {
    id: "yc-sishuang",
    archiveNo: "A2",
    name: "榆次区组织部“四双”专项服务平台",
    domain: "party",
    level: "区县级",
    featured: false,
    archiveSummary: "负责功能设计与需求对接，主导党员报到流程并完成全区培训推广。",
    summary:
      "面向社区党员提供党员报到、服务包联及评分等功能，通过数字化管理优化党员社区服务，提升党组织对党员服务情况的考核与管理效率。",
    duties: [
      "负责平台功能设计与需求对接，主导党员信息录入、报到流程设计。",
      "优化党员服务包联与评分功能，增加活动参与记录与反馈机制。",
      "面向全区各社区、各单位负责人完成培训推广。"
    ],
    outcome: "获甲方一致好评。"
  },
  {
    id: "jinrong-baohan",
    archiveNo: "A3",
    name: "金融保函平台",
    domain: "enterprise",
    featured: false,
    archiveSummary: "主导保函申请、审核、发放到归档的全流程功能设计。",
    summary:
      "与省担保公司合作，简化金融保函申请与发放流程。平台提供从保函申请、审核、发放到归档的全流程数字化管理，后期进一步优化了与投资项目相关的功能。",
    duties: [
      "负责平台整体功能设计与优化，主导金融保函发放申请全流程设计。",
      "设计申请表单、审批流程与发放结果记录展示，并增加投资项目管理等功能。"
    ]
  },
  {
    id: "haijiu-weihu",
    archiveNo: "A4",
    name: "海久六灵维护共享平台",
    domain: "industry",
    level: "通信运维",
    featured: false,
    archiveSummary: "负责移动端与部分后台设计，打通任务派发、进度跟踪、个人结算闭环。",
    summary:
      "面向通信基站的共享维护平台，整合维护任务分配、进度跟踪与结果验收等环节，帮助运营商实现资源共享、优化调度，覆盖任务派发、进度跟踪、个人结算的完整闭环。",
    duties: [
      "负责移动端功能设计与部分后台功能设计。",
      "设计维护任务展示、调度与进度跟踪，参与个人结算优化、任务分配及结果反馈设计。"
    ]
  },
  {
    id: "dili-ziyuan",
    archiveNo: "A5",
    name: "地理资源服务中心",
    domain: "industry",
    level: "电网 GIS",
    featured: false,
    archiveSummary: "负责平台整体架构及地图浏览、图层管理等 GIS 组件设计。",
    summary:
      "基于电网 GIS 的综合展示平台，提供电网图层信息综合展示，以及地图浏览、图层管理、属性查询、空间分析等组件，供其他系统调用，支持跨平台集成、数据共享与协同。",
    duties: [
      "负责平台整体架构设计。",
      "设计地图浏览、图层管理、属性查询、空间分析等组件，确保平台可扩展、可定制。"
    ]
  },
  {
    id: "zhangshang-paichusuo",
    archiveNo: "A6",
    name: "掌上派出所",
    domain: "livelihood",
    level: "数字警务",
    featured: false,
    archiveSummary: "协助原型设计与产品设计，并参与产品验收和整改。",
    summary:
      "运用大数据技术汇聚、分析居民信息，搭建更便捷的警民沟通数字化渠道，提升居民防范意识，打造新型警民互动应用。",
    duties: [
      "协助其他产品经理进行原型设计和产品设计。",
      "参与产品验收并提出整改建议。"
    ]
  },
  {
    id: "binhai-jianfu",
    archiveNo: "A7",
    name: "滨海新区减负平台",
    domain: "livelihood",
    level: "基层减负",
    featured: false,
    archiveSummary: "负责前期调研、产品规划设计，以及社区培训和反馈收集。",
    summary:
      "借助企业微信帮助社区工作人员实现“减表、减群、减APP”等多方位减负，面向基层社区提供多层面、多形式的数字化工作支持。",
    duties: [
      "负责前期产品调研与社区人员沟通。",
      "负责产品规划和设计，并面向社区工作人员开展培训、收集反馈。"
    ]
  },
  {
    id: "yanan-smart",
    archiveNo: "A8",
    name: "延安智慧社区",
    domain: "livelihood",
    level: "智慧社区",
    featured: false,
    archiveSummary: "负责项目规划、多厂商与数据对接，以及最终验收交付。",
    summary:
      "面向延安新区居民的智慧社区平台，提供物业服务和物业缴费等生活服务，为数据中台提供数据依据，并对接其他城市服务。",
    duties: [
      "负责项目整体进度、项目规划、产品规划与研发进度规划。",
      "负责多厂商对接和数据对接。",
      "负责产品整体验收和后期交付。"
    ]
  },
  {
    id: "lanzhong-life",
    archiveNo: "A9",
    name: "兰众生活",
    domain: "livelihood",
    level: "智慧社区",
    featured: false,
    archiveSummary: "负责兰众云物管前后端全模块产品设计与原型输出。",
    summary:
      "面向业主的智慧社区生活服务平台，覆盖智能物业、在线缴费、社区社交与智能安防等场景，让业主足不出户也能享受到便捷的社区生活服务。",
    duties: [
      "负责兰众云物管前后端各模块的产品设计与原型输出。",
      "与设计、研发团队沟通协调，验收开发模块并提出修改建议，推动项目顺利交付。"
    ]
  }
];
