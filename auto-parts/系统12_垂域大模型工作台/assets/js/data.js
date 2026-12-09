/* ============================================================
   成均AI · 垂域大模型工作台 — 业务数据层
   场景 6 · 知识库 5 · 模型 8 · 生成资产 40 · 模板 20 · 评测集 6 · 审计 20
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }
  function agoH(h) { return new Date(NOW - h * HOUR).getTime(); }

  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 场景 6 ---------- */
  var SCENARIOS = [
    { id: 'SC-01', name: '研发辅助', icon: 'edit', desc: '设计参数推荐 / 图纸解析 / 失效模式分析', calls: 12840, today: 1284, hit: 94.2 },
    { id: 'SC-02', name: '营销文案', icon: 'send', desc: '产品卖点 / 落地页 / 投放文案生成', calls: 9320, today: 918, hit: 91.5 },
    { id: 'SC-03', name: '制造工艺', icon: 'graph', desc: '工艺参数问答 / SOP 生成 / 良率归因', calls: 11650, today: 1102, hit: 93.1 },
    { id: 'SC-04', name: '售后问答', icon: 'car', desc: '故障诊断 / 适配查询 / 工单摘要', calls: 15210, today: 1620, hit: 92.8 },
    { id: 'SC-05', name: '数据分析', icon: 'globe', desc: '自然语言取数 / 报表解读 / 趋势洞察', calls: 6840, today: 640, hit: 90.4 },
    { id: 'SC-06', name: '合规审查', icon: 'shield', desc: '合同条款 / 标准符合性 / 风险提示', calls: 4210, today: 388, hit: 95.6 }
  ];

  /* ---------- 知识库 5 ---------- */
  var KB_DOCS = {
    'KB-01': ['产品设计规范 2024', '失效模式库 v3', '平台平台图纸索引', '材料物性表', 'DFMEA 模板'],
    'KB-02': ['产品卖点手册', '品牌话术库', '投放素材库', '竞品口径对照'],
    'KB-03': ['SOP 作业指导书', '工艺参数卡', '设备点检清单', '良率看板说明', '8D 案例库'],
    'KB-04': ['售后知识库', '故障码对照表', '适配查询手册', '工单模板'],
    'KB-05': ['质量标准汇编', '合规条款库', '风险清单']
  };
  var KB = [
    { id: 'KB-01', name: '研发知识库', docs: 5, chunks: 12840, status: '已向量化', updated: agoH(6), hit: 94.2, vec: 100 },
    { id: 'KB-02', name: '营销知识库', docs: 4, chunks: 8620, status: '已向量化', updated: agoH(18), hit: 91.5, vec: 100 },
    { id: 'KB-03', name: '制造工艺库', docs: 5, chunks: 15600, status: '已向量化', updated: agoH(4), hit: 93.1, vec: 100 },
    { id: 'KB-04', name: '售后知识库', docs: 4, chunks: 18920, status: '向量化中', updated: agoH(2), hit: 92.8, vec: 72 },
    { id: 'KB-05', name: '合规知识库', docs: 3, chunks: 5310, status: '待向量化', updated: agoH(30), hit: 95.6, vec: 0 }
  ];

  /* ---------- 模型版本 8 ---------- */
  var MODELS = [
    { id: 'MD-01', name: 'CJ-LM 通用底座', base: 'CJ-Base-13B', ver: 'v1.8', type: '底座', score: 88.6, params: '13B', status: '在线', updated: agoH(120) },
    { id: 'MD-02', name: 'CJ-LM 研发微调', base: 'CJ-Base-13B', ver: 'v2.1', type: '微调', score: 94.2, params: '13B', status: '在线', updated: agoH(48) },
    { id: 'MD-03', name: 'CJ-LM 营销微调', base: 'CJ-Base-7B', ver: 'v1.4', type: '微调', score: 91.5, params: '7B', status: '在线', updated: agoH(72) },
    { id: 'MD-04', name: 'CJ-LM 工艺微调', base: 'CJ-Base-13B', ver: 'v2.0', type: '微调', score: 93.1, params: '13B', status: '灰度', updated: agoH(30) },
    { id: 'MD-05', name: 'CJ-LM 售后微调', base: 'CJ-Base-34B', ver: 'v1.2', type: '微调', score: 92.8, params: '34B', status: '在线', updated: agoH(96) },
    { id: 'MD-06', name: 'CJ-LM 合规微调', base: 'CJ-Base-7B', ver: 'v1.1', type: '微调', score: 95.6, params: '7B', status: '在线', updated: agoH(60) },
    { id: 'MD-07', name: 'CJ-LM 数据分析', base: 'CJ-Base-34B', ver: 'v1.0', type: '微调', score: 90.4, params: '34B', status: '灰度', updated: agoH(20) },
    { id: 'MD-08', name: 'CJ-Base 底座实验版', base: 'CJ-Base-7B', ver: 'v0.9', type: '底座', score: 84.1, params: '7B', status: '下线', updated: agoH(240) }
  ];

  /* ---------- 生成资产 40 ---------- */
  var ASSET_STATUS = ['已采纳', '已采纳', '已采纳', '待审核', '已驳回'];
  var ASSET_TITLES = [
    '制动片工艺参数优化建议', '电子水泵产品卖点文案', '售后工单故障摘要', '质量周报数据解读', '合同合规风险提示',
    '发电机散热方案对比', '落地页投放文案 A 版', 'SOP 作业指导书草稿', '适配车型查询回复', 'DFMEA 失效模式清单',
    '节温器设计参数推荐', '促销活动推广文案', '8D 根因分析报告', '售后热点问题汇总', '标准条款符合性说明',
    '冷却风扇选型建议', '品牌话术库更新稿', '良率归因分析', '工单分类建议', '风险清单审查报告'
  ];
  var ASSETS = [];
  (function () {
    for (var i = 0; i < 40; i++) {
      var sc = SCENARIOS[i % 6];
      ASSETS.push({
        id: 'GA-' + String(1200 + i), scene: sc.name, sceneId: sc.id,
        title: ASSET_TITLES[i % ASSET_TITLES.length],
        content: '基于垂域知识库生成的' + ASSET_TITLES[i % ASSET_TITLES.length] + '内容，已引用 ' + (2 + i % 4) + ' 个知识片段，覆盖关键参数与约束条件。',
        status: ASSET_STATUS[i % 5], by: PEOPLE[i % PEOPLE.length], time: agoH((i + 1) * 3),
        tokens: 800 + (i % 5) * 420, cites: 2 + (i % 4), model: MODELS[(i % 6) + 1].name
      });
    }
  })();

  /* ---------- 模板 20 ---------- */
  var TPL_NAMES = [
    '工艺参数优化', '产品卖点文案', '售后诊断回复', '周报数据解读', '合规审查', '失效模式分析',
    '选型推荐', '推广文案', '8D 报告', '热点问题汇总', '标准符合性', '散热方案对比',
    'SOP 生成', '适配查询', 'DFMEA 清单', '品牌话术', '良率归因', '工单摘要', '风险提示', '设计参数推荐'
  ];
  var TEMPLATES = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      var sc = SCENARIOS[i % 6];
      TEMPLATES.push({
        id: 'TP-' + String(80 + i), name: TPL_NAMES[i], scene: sc.name, sceneId: sc.id,
        content: '你是一位' + sc.name + '专家，请结合知识库{{kb}}，针对以下输入{{input}}输出结构化结果，并给出引用溯源。',
        uses: 40 + (i * 23) % 500, fav: i % 3 === 0, by: PEOPLE[i % PEOPLE.length]
      });
    }
  })();

  /* ---------- 评测集 6 ---------- */
  var EVAL_SETS = [
    { id: 'EV-01', name: '研发问答评测集', size: 320, acc: 94.2, regress: '通过', updated: agoH(24) },
    { id: 'EV-02', name: '营销文案评测集', size: 180, acc: 91.5, regress: '通过', updated: agoH(40) },
    { id: 'EV-03', name: '制造工艺评测集', size: 260, acc: 93.1, regress: '通过', updated: agoH(30) },
    { id: 'EV-04', name: '售后问答评测集', size: 400, acc: 92.8, regress: '回归中', updated: agoH(8) },
    { id: 'EV-05', name: '数据分析评测集', size: 150, acc: 90.4, regress: '通过', updated: agoH(55) },
    { id: 'EV-06', name: '合规审查评测集', size: 220, acc: 95.6, regress: '通过', updated: agoH(18) }
  ];

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-RAG', name: '检索增强智能体', role: '知识召回 / 引用溯源', today: 4210, status: '运行中' },
    { id: 'AG-GEN', name: '生成智能体', role: '内容生成 / 流式输出', today: 3860, status: '运行中' },
    { id: 'AG-CHK', name: '合规审查智能体', role: '敏感信息拦截 / 风险提示', today: 640, status: '运行中' }
  ];
  var AGENT_FLOW = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      var ag = AGENTS[i % 3];
      AGENT_FLOW.push({
        time: agoH((i + 1) * 0.8), agent: ag.name,
        task: i % 3 === 0 ? '召回 6 个知识片段，命中率 94%' : i % 3 === 1 ? '生成内容 420 tokens，已流式输出' : '拦截 1 条敏感信息，已替换为占位符',
        need: i % 5 === 4 ? 1 : 0
      });
    }
  })();

  /* ---------- 权限与安全 ---------- */
  var PERMISSIONS = [
    { scene: '研发辅助', roles: '研发组 / 工艺组', sensitive: '关闭' },
    { scene: '营销文案', roles: '市场组', sensitive: '开启' },
    { scene: '制造工艺', roles: '制造组 / 质量组', sensitive: '开启' },
    { scene: '售后问答', roles: '售后组 / 客服组', sensitive: '开启' },
    { scene: '数据分析', roles: '数据组 / 管理层', sensitive: '开启' },
    { scene: '合规审查', roles: '法务组', sensitive: '开启' }
  ];
  var BLOCK_LOG = [];
  (function () {
    var kinds = ['手机号', '客户名称', '内部成本价', '供应商报价', '个人隐私'];
    for (var i = 0; i < 12; i++) {
      BLOCK_LOG.push({
        time: agoH((i + 1) * 2), scene: SCENARIOS[i % 6].name, kind: kinds[i % 5], action: '已拦截', by: '合规审查智能体'
      });
    }
  })();

  /* ---------- 成本与用量 ---------- */
  var COST_DAILY = [1280, 1420, 1350, 1580, 1720, 1680, 1840, 1760, 1920, 2010, 1980, 2100];
  var QUOTA = { total: 500000, used: 312400, limit: 100000, daily: 64000 };

  /* ---------- 审计日志 20 ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['执行提示词生成', '采纳生成资产', '驳回生成资产', '切换模型版本', '更新知识库', '发起评测', '导出生成资产', '编辑提示词模板', '调整场景权限', '查看成本用量'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: agoH((i + 1) * 2.2), who: PEOPLE[i % PEOPLE.length], mod: ['提示词', '生成资产', '生成资产', '模型', '知识库', '评测', '生成资产', '模板', '权限', '成本'][i % 10],
        act: acts[i % acts.length], obj: ['GA-120' + (i % 10), 'TP-8' + (i % 10), 'MD-0' + (1 + i % 8)][i % 3]
      });
    }
  })();

  /* ---------- 通知 8 ---------- */
  var NOTIFS = [
    { t: '评测', msg: 'EV-04 售后问答评测集回归中，预计 2 小时内完成', time: ago(18) },
    { t: '知识库', msg: 'KB-04 售后知识库向量化进度 72%', time: ago(40) },
    { t: '生成资产', msg: '6 条生成资产待审核', time: ago(65) },
    { t: '安全', msg: '合规审查智能体拦截 3 条敏感信息', time: ago(90) },
    { t: '模型', msg: 'MD-04 工艺微调进入灰度，评测分 93.1', time: ago(130) },
    { t: '配额', msg: '今日 token 消耗达日配额 64%', time: ago(170) },
    { t: '场景', msg: '售后问答场景今日调用 1620 次，创历史新高', time: ago(220) },
    { t: '模型', msg: 'CJ-LM 通用底座完成 v1.8 升级', time: ago(260) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    calls: [8200, 8900, 9400, 10100, 10800, 11400, 12100, 12800, 13600, 14200, 14900, 15210],
    hit: [88.2, 89.1, 90.3, 90.8, 91.5, 92.1, 92.8, 93.2, 93.6, 94.0, 94.3, 94.6],
    cost: [18.2, 20.4, 19.8, 22.1, 24.3, 23.6, 25.8, 24.9, 27.1, 28.4, 27.9, 29.6]
  };

  window.__VLW__ = {
    NOW: NOW, PEOPLE: PEOPLE, SCENARIOS: SCENARIOS, KB: KB, KB_DOCS: KB_DOCS,
    MODELS: MODELS, ASSETS: ASSETS, TEMPLATES: TEMPLATES, EVAL_SETS: EVAL_SETS,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, PERMISSIONS: PERMISSIONS, BLOCK_LOG: BLOCK_LOG,
    COST_DAILY: COST_DAILY, QUOTA: QUOTA, AUDITS: AUDITS, NOTIFS: NOTIFS, TRENDS: TRENDS
  };
})();
