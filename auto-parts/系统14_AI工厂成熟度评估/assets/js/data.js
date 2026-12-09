/* ============================================================
   成均AI · AI 工厂成熟度评估 — 业务数据层
   工厂 10 · 范式 3 · 问卷 6 · 基准 8 · 方案 12 · 行动计划 20 · 历史 8 · 审计 20
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8 人） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 六维 ---------- */
  var DIMS = [
    { key: 'collect', name: '数据采集', desc: '关键过程数据采集的覆盖与实时性' },
    { key: 'intercept', name: '质量拦截', desc: '质量缺陷自动拦截能力阶段' },
    { key: 'govern', name: '数据治理', desc: '数据资产治理与分级成熟度' },
    { key: 'agent', name: '智能体', desc: '智能体在业务中的应用深度' },
    { key: 'loop', name: '数据闭环', desc: '采集→分析→决策→改进闭环程度' },
    { key: 'talent', name: '人才结构', desc: 'AI 与数据人才配置结构' }
  ];

  /* ---------- 三范式 ---------- */
  var PARADIGMS = [
    { id: 'P-1', name: '平台输出型', tag: '平台 + 生态', focus: '借助成熟底座平台，把资源投向数据与场景',
      features: ['底座复用，快速上线', '数据资产为核心壁垒', '场景深度决定差异', '生态协同降低门槛'],
      fit: '零部件 / 中小规模制造企业', cost: '中低', dims: { collect: 78, intercept: 82, govern: 70, agent: 66, loop: 72, talent: 58 } },
    { id: 'P-2', name: '垂直一体型', tag: '全栈自建', focus: '从底座到应用全栈自建，追求完全自主可控',
      features: ['底座自建，自主可控', '投入大、周期长', '适合头部规模企业', '数据与模型深度绑定'],
      fit: '头部整车与总成企业', cost: '高', dims: { collect: 92, intercept: 88, govern: 90, agent: 84, loop: 88, talent: 86 } },
    { id: 'P-3', name: '极限制造型', tag: '极限制造', focus: '面向极限精度与极端工况，AI 深度嵌入工艺',
      features: ['AI 深入工艺参数', '极端精度质量控制', '高价值产线', '专家知识密集'],
      fit: '精密加工 / 高可靠性部件', cost: '高', dims: { collect: 88, intercept: 94, govern: 80, agent: 76, loop: 84, talent: 72 } }
  ];

  /* ---------- 工厂档案（10 个） ---------- */
  function factory(id, name, type, location, products, scale, score, dims, since) {
    return { id: id, name: name, type: type, location: location, products: products, scale: scale, score: score, level: levelOf(score), dims: dims, since: since };
  }
  function levelOf(s) { return s < 40 ? 'L0' : s < 60 ? 'L1' : s < 80 ? 'L2' : 'L3'; }
  var FACTORIES = [
    factory('F-01', '华东·泵体事业部', '平台输出型', '华东基地', '电子水泵 / 热管理泵', 420, 71, { collect: 74, intercept: 78, govern: 66, agent: 62, loop: 70, talent: 54 }, ago(260 * 24 * 60)),
    factory('F-02', '华北·制动系统厂', '垂直一体型', '华北基地', '制动片 / 卡钳总成', 860, 84, { collect: 90, intercept: 86, govern: 82, agent: 78, loop: 84, talent: 80 }, ago(240 * 24 * 60)),
    factory('F-03', '西南·再制造基地', '平台输出型', '西南基地', '发电机 / 起动机再制造', 310, 58, { collect: 60, intercept: 64, govern: 52, agent: 46, loop: 56, talent: 40 }, ago(200 * 24 * 60)),
    factory('F-04', '华南·电子电器厂', '极限制造型', '华南基地', '车灯控制 / 传感器', 540, 66, { collect: 70, intercept: 72, govern: 58, agent: 54, loop: 62, talent: 48 }, ago(180 * 24 * 60)),
    factory('F-05', '华东·热管理系统厂', '垂直一体型', '华东基地', '散热器 / 空调管路', 720, 79, { collect: 82, intercept: 80, govern: 76, agent: 70, loop: 78, talent: 68 }, ago(160 * 24 * 60)),
    factory('F-06', '华中·底盘部件厂', '平台输出型', '华中基地', '摆臂 / 转向节', 460, 49, { collect: 52, intercept: 56, govern: 44, agent: 38, loop: 46, talent: 34 }, ago(140 * 24 * 60)),
    factory('F-07', '西北·传动系统厂', '垂直一体型', '西北基地', '变速箱壳体 / 齿轮', 680, 73, { collect: 76, intercept: 78, govern: 68, agent: 60, loop: 72, talent: 58 }, ago(120 * 24 * 60)),
    factory('F-08', '东北·密封件厂', '极限制造型', '东北基地', '油封 / 密封圈', 260, 62, { collect: 66, intercept: 70, govern: 54, agent: 50, loop: 58, talent: 42 }, ago(96 * 24 * 60)),
    factory('F-09', '华北·灯具事业部', '平台输出型', '华北基地', '前照灯 / 尾灯模组', 380, 55, { collect: 58, intercept: 60, govern: 50, agent: 44, loop: 52, talent: 36 }, ago(72 * 24 * 60)),
    factory('F-10', '华东·线束厂', '极限制造型', '华东基地', '整车线束 / 连接器', 920, 68, { collect: 72, intercept: 74, govern: 62, agent: 56, loop: 66, talent: 50 }, ago(48 * 24 * 60))
  ];

  /* ---------- 问卷（6 题） ---------- */
  var QUESTIONS = [
    { dim: 'collect', title: '产线关键过程数据采集覆盖情况如何？',
      options: [
        { label: '以人工记录为主，自动化程度低', score: 0 },
        { label: '关键工位已实现自动采集', score: 1 },
        { label: '全工位自动采集 + 边缘计算', score: 2 },
        { label: '全链路实时采集 + IoT 平台', score: 3 } ] },
    { dim: 'intercept', title: '质量缺陷自动拦截能力处于哪个阶段？',
      options: [
        { label: '以事后抽检为主', score: 0 },
        { label: '在线检测 + SPC 过程控制', score: 1 },
        { label: 'AI 视觉 + 防错装置全检', score: 2 },
        { label: '全闭环预测性拦截', score: 3 } ] },
    { dim: 'govern', title: '企业数据资产的治理成熟度如何？',
      options: [
        { label: '数据分散，尚未系统治理', score: 0 },
        { label: '局部标准化，目录未统一', score: 1 },
        { label: '统一数据目录 + 分级管理', score: 2 },
        { label: '全生命周期数据治理', score: 3 } ] },
    { dim: 'agent', title: '智能体在业务流程中的应用深度？',
      options: [
        { label: '尚未应用智能体', score: 0 },
        { label: '单点试点应用', score: 1 },
        { label: '多场景协同应用', score: 2 },
        { label: '智能体自主编排与协作', score: 3 } ] },
    { dim: 'loop', title: '数据是否形成完整改进闭环？',
      options: [
        { label: '尚未形成闭环', score: 0 },
        { label: '部分环节已闭环', score: 1 },
        { label: '主要环节已闭环', score: 2 },
        { label: '全链路闭环 + 自动优化', score: 3 } ] },
    { dim: 'talent', title: 'AI 与数据人才的配置结构？',
      options: [
        { label: '几乎无专职人员', score: 0 },
        { label: '少量兼职人员', score: 1 },
        { label: '专职小组支撑', score: 2 },
        { label: '完整人才梯队 + 外部协同', score: 3 } ] }
  ];

  /* ---------- 行业基准（8 组） ---------- */
  var BENCHMARK = [
    { id: 'BM-01', name: '整车与总成', avg: 74, top: 88, dist: { l0: 4, l1: 16, l2: 46, l3: 34 }, dims: { collect: 88, intercept: 84, govern: 82, agent: 78, loop: 82, talent: 76 } },
    { id: 'BM-02', name: '电子电器', avg: 66, top: 82, dist: { l0: 8, l1: 24, l2: 42, l3: 26 }, dims: { collect: 80, intercept: 78, govern: 72, agent: 68, loop: 74, talent: 66 } },
    { id: 'BM-03', name: '精密加工', avg: 70, top: 90, dist: { l0: 5, l1: 20, l2: 44, l3: 31 }, dims: { collect: 84, intercept: 90, govern: 74, agent: 70, loop: 80, talent: 70 } },
    { id: 'BM-04', name: '铸锻热加工', avg: 54, top: 70, dist: { l0: 22, l1: 36, l2: 30, l3: 12 }, dims: { collect: 66, intercept: 70, govern: 58, agent: 50, loop: 60, talent: 48 } },
    { id: 'BM-05', name: '橡胶与密封', avg: 58, top: 76, dist: { l0: 16, l1: 34, l2: 36, l3: 14 }, dims: { collect: 70, intercept: 74, govern: 60, agent: 52, loop: 64, talent: 50 } },
    { id: 'BM-06', name: '表面处理', avg: 52, top: 68, dist: { l0: 24, l1: 38, l2: 28, l3: 10 }, dims: { collect: 64, intercept: 68, govern: 56, agent: 48, loop: 58, talent: 44 } },
    { id: 'BM-07', name: '线束与连接', avg: 60, top: 78, dist: { l0: 14, l1: 30, l2: 40, l3: 16 }, dims: { collect: 72, intercept: 76, govern: 64, agent: 56, loop: 66, talent: 54 } },
    { id: 'BM-08', name: '检测与装备', avg: 72, top: 92, dist: { l0: 4, l1: 16, l2: 44, l3: 36 }, dims: { collect: 86, intercept: 88, govern: 78, agent: 74, loop: 82, talent: 72 } }
  ];

  /* ---------- 建设方案库（12 个） ---------- */
  var SOLUTIONS = [
    { id: 'SL-01', name: '产线数据采集上云', type: '平台输出型', budget: 80, cycle: 3, dim: 'collect', desc: '关键工位加装传感与边缘网关，接入 IoT 平台' },
    { id: 'SL-02', name: 'AI 视觉检测落地', type: '平台输出型', budget: 120, cycle: 4, dim: 'intercept', desc: '3 个检测工位部署 AI 视觉全检与防错' },
    { id: 'SL-03', name: '统一数据目录治理', type: '平台输出型', budget: 60, cycle: 3, dim: 'govern', desc: '建立数据目录、分级与质量评分机制' },
    { id: 'SL-04', name: '质量智能体试点', type: '平台输出型', budget: 45, cycle: 2, dim: 'agent', desc: '部署缺陷初判与根因检索智能体' },
    { id: 'SL-05', name: '数据闭环平台', type: '垂直一体型', budget: 200, cycle: 6, dim: 'loop', desc: '打通采集→分析→决策→改进全链路' },
    { id: 'SL-06', name: 'AI 人才梯队建设', type: '平台输出型', budget: 35, cycle: 6, dim: 'talent', desc: '招募数据工程师 + 内部认证培训' },
    { id: 'SL-07', name: '底座私有化部署', type: '垂直一体型', budget: 350, cycle: 8, dim: 'agent', desc: '行业垂域底座私有化部署与调优' },
    { id: 'SL-08', name: '极限工艺参数优化', type: '极限制造型', budget: 150, cycle: 5, dim: 'intercept', desc: 'AI 嵌入精密加工工艺参数实时优化' },
    { id: 'SL-09', name: '供应链数据协同', type: '平台输出型', budget: 90, cycle: 4, dim: 'govern', desc: '供应商主数据接入与质量追溯' },
    { id: 'SL-10', name: '预测性质量拦截', type: '极限制造型', budget: 180, cycle: 6, dim: 'loop', desc: '基于过程参数的缺陷预测与提前拦截' },
    { id: 'SL-11', name: '边缘推理集群', type: '垂直一体型', budget: 130, cycle: 4, dim: 'collect', desc: '产线边缘推理集群，降低云端依赖' },
    { id: 'SL-12', name: '多智能体编排平台', type: '垂直一体型', budget: 110, cycle: 5, dim: 'agent', desc: '构建智能体编排与任务协作平台' }
  ];

  /* ---------- 行动计划（20 条） ---------- */
  var ACTION_STAT = ['待开始', '进行中', '进行中', '已完成', '已完成', '逾期'];
  var ACTIONS = [];
  (function () {
    var items = [
      '完成关键工位数据采集改造', '部署 AI 视觉检测工位', '建立统一数据目录', '试点质量智能体', '打通质量数据闭环',
      '组建 AI 人才小组', '底座私有化评估', '工艺参数 AI 优化', '供应商数据接入', '预测拦截模型上线',
      '边缘推理网关部署', '智能体编排平台选型', '数据分级与权限落地', '智能体多场景推广', '闭环流程制度发布',
      '人才认证培训', '成本与效率复盘', '同业对标差距整改', '数据质量评分机制', '年度成熟度复评'
    ];
    for (var i = 0; i < 20; i++) {
      var f = FACTORIES[i % FACTORIES.length];
      ACTIONS.push({
        id: 'AC-' + String(320 + i), item: items[i], factory: f.id, dim: DIMS[i % DIMS.length].name,
        owner: PEOPLE[(i + 1) % 8], due: ago(-(i + 2) * 9 * 24 * 60),
        status: ACTION_STAT[i % ACTION_STAT.length], priority: ['高', '中', '低'][i % 3],
        progress: ACTION_STAT[i % ACTION_STAT.length] === '已完成' ? 100 : ACTION_STAT[i % ACTION_STAT.length] === '进行中' ? (i * 23) % 90 + 10 : 0
      });
    }
  })();

  /* ---------- 评估历史（8 条） ---------- */
  var HISTORY = [];
  (function () {
    for (var i = 0; i < 8; i++) {
      var f = FACTORIES[(i * 3 + 1) % FACTORIES.length];
      HISTORY.push({
        id: 'EV-' + String(2100 + i), factory: f.id, time: ago((i + 1) * 38 * 24 * 60),
        level: levelOf(f.score - (i % 3) * 12), score: f.score - (i % 3) * 12, assessor: PEOPLE[i % 8]
      });
    }
  })();

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-S', name: '自动评分智能体', scope: '六维问卷 → 雷达 → 评级', today: 34, status: '运行中', conf: 96 },
    { id: 'AG-R', name: '报告生成智能体', scope: '评估报告草稿', today: 11, status: '运行中', conf: 98 },
    { id: 'AG-A', name: '建议推荐智能体', scope: '路径建议 / 方案推荐', today: 26, status: '运行中', conf: 93 }
  ];

  /* ---------- 评估动态流 ---------- */
  var MAT_FEED = [];
  (function () {
    for (var i = 0; i < 12; i++) {
      var f = FACTORIES[i % FACTORIES.length];
      MAT_FEED.push({
        time: ago((i + 1) * 9), factory: f.name,
        msg: ['六维评分已更新', '评级重新核定', '雷达图生成', '行动计划自动生成'][i % 4],
        score: f.score + ((i % 3) - 1), level: f.level
      });
    }
  })();

  /* ---------- 审计日志（20 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['提交六维自评问卷', '生成评估报告', '采纳建设方案', '更新行动计划状态', '发起差距分析', '对标行业基准', '生成智能体报告', '调整评估阈值', '导出评估报告', '复核评估结果'];
    var mods = ['问卷', '报告', '方案库', '行动计划', '差距分析', '行业基准', '智能体', '数据洞察', '报告', '报告'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: ago((i + 1) * 15), who: PEOPLE[i % 8], mod: mods[i % mods.length],
        act: acts[i % acts.length], obj: ['F-01', 'F-05', 'SL-03', 'AC-322', 'F-08', 'BM-02', '—', '—', 'F-02', 'F-07'][i % 10]
      });
    }
  })();

  /* ---------- 通知（8 条） ---------- */
  var NOTIFS = [
    { t: '评估', msg: 'F-03 西南·再制造基地待发起季度成熟度复评', time: ago(20) },
    { t: '报告', msg: 'F-05 评估报告已生成，评级 L2', time: ago(40) },
    { t: '行动', msg: 'AC-324 行动项已逾期，等待处理', time: ago(55) },
    { t: '智能体', msg: '建议推荐智能体：2 条方案建议待确认', time: ago(70) },
    { t: '差距', msg: 'F-08 数据治理维度差距 28 分，建议优先整改', time: ago(90) },
    { t: '方案', msg: '方案库新增 2 个极限制造型模板', time: ago(130) },
    { t: '对标', msg: 'BM-03 精密加工标杆值已更新', time: ago(160) },
    { t: '审计', msg: '本月评估审计记录 20 条，无异常', time: ago(200) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    avgScore: [52, 55, 57, 60, 61, 63, 65, 67, 69, 71, 72, 74],
    l3Ratio: [12, 14, 16, 18, 21, 23, 26, 28, 30, 32, 34, 36],
    assessed: [3, 4, 4, 5, 6, 6, 7, 7, 8, 9, 9, 10]
  };

  /* ---------- 当前评估结果（问卷 → 报告 联动） ---------- */
  var CURRENT = null;

  window.__MAT__ = {
    NOW: NOW, PEOPLE: PEOPLE, DIMS: DIMS, PARADIGMS: PARADIGMS, FACTORIES: FACTORIES,
    QUESTIONS: QUESTIONS, BENCHMARK: BENCHMARK, SOLUTIONS: SOLUTIONS, ACTIONS: ACTIONS,
    HISTORY: HISTORY, AGENTS: AGENTS, MAT_FEED: MAT_FEED, AUDITS: AUDITS, NOTIFS: NOTIFS,
    TRENDS: TRENDS, CURRENT: CURRENT, levelOf: levelOf
  };
})();
