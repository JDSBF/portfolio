/* ============================================================
   成均AI · 大模型底座接入中心 — 业务数据层
   底座 6 · 场景 10 · 矩阵 60 · 部门 8 · 应用 12 · 路由日志 60 · 审计 25
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8 人） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 底座（6 个） ---------- */
  function trend(base, amp, n) {
    var pts = [];
    for (var i = 0; i < (n || 12); i++) {
      pts.push(Math.round(base * (1 + (Math.sin(i / 2) + (Math.random() - 0.5)) * amp)));
    }
    return pts;
  }
  var BASES = [
    { id: 'LLM-01', name: '云枢-通用基座', model: 'YunShu-Pro-72B', ver: 'v2.4.1', vendor: '云枢科技', region: '华东节点',
      status: '在用', role: '主', latencyP50: 128, latencyP95: 340, success: 99.6, cost1k: 0.008, tokens: 12800000, trend: trend(12800000, 0.14), since: ago(190 * 24 * 60) },
    { id: 'LLM-02', name: '云枢-多模态基座', model: 'YunShu-Vision-30B', ver: 'v1.9.0', vendor: '云枢科技', region: '华东节点',
      status: '在用', role: '备', latencyP50: 186, latencyP95: 512, success: 99.1, cost1k: 0.016, tokens: 6420000, trend: trend(6420000, 0.18), since: ago(140 * 24 * 60) },
    { id: 'LLM-03', name: '极光-代码基座', model: 'JiGuang-Code-33B', ver: 'v3.0.2', vendor: '极光智能', region: '华南节点',
      status: '在用', role: '灰度', latencyP50: 96, latencyP95: 268, success: 98.9, cost1k: 0.006, tokens: 3560000, trend: trend(3560000, 0.2), since: ago(72 * 24 * 60) },
    { id: 'LLM-04', name: '极光-边缘轻量基座', model: 'JiGuang-Edge-7B', ver: 'v0.8.5', vendor: '极光智能', region: '边缘节点',
      status: '灰度', role: '无', latencyP50: 42, latencyP95: 108, success: 98.2, cost1k: 0.002, tokens: 890000, trend: trend(890000, 0.22), since: ago(38 * 24 * 60) },
    { id: 'LLM-05', name: '天工-行业垂域基座', model: 'TianGong-Domain-65B', ver: 'v2.1.3', vendor: '天工计算', region: '私有云',
      status: '在用', role: '主', latencyP50: 156, latencyP95: 428, success: 99.4, cost1k: 0.011, tokens: 8970000, trend: trend(8970000, 0.12), since: ago(220 * 24 * 60) },
    { id: 'LLM-06', name: '天工-长上下文基座', model: 'TianGong-Long-128K', ver: 'v1.5.0', vendor: '天工计算', region: '私有云',
      status: '维护', role: '无', latencyP50: 0, latencyP95: 0, success: 0, cost1k: 0.014, tokens: 0, trend: trend(1200000, 0.1, 12), since: ago(300 * 24 * 60) }
  ];

  /* ---------- 场景（10 类） ---------- */
  var SCENES = [
    { id: 'SC-01', name: '智能座舱', dept: '智能座舱部', secret: false, calls: 421200, tokens: 6180000 },
    { id: 'SC-02', name: '智能研发', dept: '研发中心', secret: true, calls: 182400, tokens: 4420000 },
    { id: 'SC-03', name: '智能制造', dept: '制造工程部', secret: false, calls: 96600, tokens: 1680000 },
    { id: 'SC-04', name: '供应链协同', dept: '供应链部', secret: true, calls: 71200, tokens: 1240000 },
    { id: 'SC-05', name: '售后诊断', dept: '售后服务部', secret: false, calls: 148300, tokens: 2310000 },
    { id: 'SC-06', name: '质量检测', dept: '质量管理部', secret: true, calls: 58900, tokens: 960000 },
    { id: 'SC-07', name: '智能营销', dept: '市场营销部', secret: false, calls: 86700, tokens: 1420000 },
    { id: 'SC-08', name: '智能客服', dept: '售后服务部', secret: false, calls: 302100, tokens: 3950000 },
    { id: 'SC-09', name: '财务分析', dept: '财务与合规部', secret: true, calls: 44600, tokens: 680000 },
    { id: 'SC-10', name: '合规风控', dept: '财务与合规部', secret: true, calls: 32800, tokens: 510000 }
  ];

  /* ---------- 场景覆盖矩阵（6 底座 × 10 场景 = 60 格，可点击切换） ---------- */
  var MATRIX = [];
  (function () {
    var lockScenes = SCENES.filter(function (s) { return s.secret; }).map(function (s) { return s.id; });
    BASES.forEach(function (b, bi) {
      SCENES.forEach(function (sc, si) {
        var locked = lockScenes.indexOf(sc.id) >= 0;
        var on = locked ? true : ((bi * 3 + si * 2 + 1) % 4 !== 0);
        MATRIX.push({
          b: b.id, s: sc.id, on: on, locked: locked,
          calls: Math.round((sc.calls / 6) * (0.6 + ((bi * 7 + si * 5) % 9) / 10)),
          cost: +(sc.tokens / 6 * (on ? 1 : 0.3) / 1000000).toFixed(2)
        });
      });
    });
  })();

  /* ---------- 部门（8 个） ---------- */
  var DEPARTMENTS = [
    { id: 'DE-01', name: '智能座舱部', head: '陈曦', quota: 12000000, used: 9180000, apps: 2 },
    { id: 'DE-02', name: '研发中心', head: '李建平', quota: 9000000, used: 6340000, apps: 2 },
    { id: 'DE-03', name: '制造工程部', head: '赵海', quota: 5000000, used: 2480000, apps: 1 },
    { id: 'DE-04', name: '供应链部', head: '孙倩', quota: 4500000, used: 2290000, apps: 2 },
    { id: 'DE-05', name: '售后服务部', head: '林晓芸', quota: 8000000, used: 6710000, apps: 2 },
    { id: 'DE-06', name: '质量管理部', head: '周凯', quota: 4000000, used: 1260000, apps: 1 },
    { id: 'DE-07', name: '市场营销部', head: '吴敏', quota: 5500000, used: 3180000, apps: 1 },
    { id: 'DE-08', name: '财务与合规部', head: '王成均', quota: 3500000, used: 890000, apps: 1 }
  ];

  /* ---------- 应用（12 个） ---------- */
  function maskKey(i) {
    var head = 'lm_';
    var mid = 'xxxxxxxxxxxxxxxx'.replace(/x/g, function () { return 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; });
    return head + mid + '·' + String(i + 1).padStart(2, '0');
  }
  var APPS = [
    { id: 'AP-01', name: '座舱语音助手', dept: '智能座舱部', owner: '陈曦', base: 'LLM-01', key: '', status: '在用', calls: 218400, tokens: 3860000, since: ago(160 * 24 * 60) },
    { id: 'AP-02', name: '智能排程系统', dept: '制造工程部', owner: '赵海', base: 'LLM-05', key: '', status: '在用', calls: 46200, tokens: 720000, since: ago(120 * 24 * 60) },
    { id: 'AP-03', name: '研发知识问答', dept: '研发中心', owner: '李建平', base: 'LLM-01', key: '', status: '在用', calls: 98600, tokens: 2110000, since: ago(140 * 24 * 60) },
    { id: 'AP-04', name: '供应链预测', dept: '供应链部', owner: '孙倩', base: 'LLM-05', key: '', status: '在用', calls: 39400, tokens: 640000, since: ago(110 * 24 * 60) },
    { id: 'AP-05', name: '售后诊断助手', dept: '售后服务部', owner: '林晓芸', base: 'LLM-01', key: '', status: '在用', calls: 88700, tokens: 1340000, since: ago(150 * 24 * 60) },
    { id: 'AP-06', name: '质量报告生成', dept: '质量管理部', owner: '周凯', base: 'LLM-05', key: '', status: '在用', calls: 22100, tokens: 410000, since: ago(90 * 24 * 60) },
    { id: 'AP-07', name: '营销文案引擎', dept: '市场营销部', owner: '吴敏', base: 'LLM-01', key: '', status: '在用', calls: 51400, tokens: 820000, since: ago(70 * 24 * 60) },
    { id: 'AP-08', name: '客服工单分流', dept: '售后服务部', owner: '林晓芸', base: 'LLM-01', key: '', status: '待审核', calls: 0, tokens: 0, since: ago(6 * 24 * 60) },
    { id: 'AP-09', name: '财务报表分析', dept: '财务与合规部', owner: '王成均', base: 'LLM-05', key: '', status: '在用', calls: 18400, tokens: 320000, since: ago(100 * 24 * 60) },
    { id: 'AP-10', name: '合规审查助手', dept: '财务与合规部', owner: '王成均', base: 'LLM-05', key: '', status: '停用', calls: 9600, tokens: 140000, since: ago(80 * 24 * 60) },
    { id: 'AP-11', name: '代码辅助平台', dept: '研发中心', owner: '李建平', base: 'LLM-03', key: '', status: '在用', calls: 152000, tokens: 2310000, since: ago(66 * 24 * 60) },
    { id: 'AP-12', name: '供应商对账', dept: '供应链部', owner: '孙倩', base: 'LLM-05', key: '', status: '在用', calls: 31800, tokens: 600000, since: ago(58 * 24 * 60) }
  ].map(function (a, i) { a.key = maskKey(i); return a; });

  /* ---------- 路由日志（60 条，分页） ---------- */
  var ROUTE_REASONS = ['自动路由', '延迟最优', '成本最低', '主备切换', '降级保底', '熔断保护', '人工指定', '涉密锁定', '配额调度', '负载均衡'];
  var ROUTE_STATUS = ['成功', '成功', '成功', '成功', '成功', '降级', '降级', '失败', '熔断'];
  var ROUTES = [];
  (function () {
    for (var i = 0; i < 60; i++) {
      var b = BASES[i % BASES.length];
      var sc = SCENES[(i * 3 + 1) % SCENES.length];
      var ap = APPS[i % APPS.length];
      var st = ROUTE_STATUS[i % ROUTE_STATUS.length];
      var from = BASES[(i + 2) % BASES.length];
      ROUTES.push({
        id: 'RT-' + String(8800 + (59 - i)),
        time: ago((i + 1) * 4),
        base: b.id, baseName: b.name, scene: sc.id, sceneName: sc.name, app: ap.id,
        from: from.id, to: b.id,
        reason: ROUTE_REASONS[(i * 5 + 1) % ROUTE_REASONS.length],
        latency: st === '失败' ? '—' : (40 + ((i * 13) % 380)) + 'ms',
        status: st
      });
    }
  })();

  /* ---------- 数据资产目录（12 项） ---------- */
  var DATA_ASSETS = [
    { id: 'DA-01', name: '整车诊断语料库', owner: '售后', grade: 'L1', status: '已接入', quality: 94, rows: 1280000, since: ago(200 * 24 * 60) },
    { id: 'DA-02', name: '研发图纸知识库', owner: '研发', grade: 'L3', status: '已接入', quality: 88, rows: 460000, since: ago(180 * 24 * 60) },
    { id: 'DA-03', name: '产线工单数据', owner: '制造', grade: 'L2', status: '已接入', quality: 91, rows: 3120000, since: ago(150 * 24 * 60) },
    { id: 'DA-04', name: '供应链主数据', owner: '供应链', grade: 'L2', status: '接入中', quality: 76, rows: 890000, since: ago(24 * 24 * 60) },
    { id: 'DA-05', name: '客户投诉语音', owner: '客服', grade: 'L2', status: '已接入', quality: 82, rows: 720000, since: ago(130 * 24 * 60) },
    { id: 'DA-06', name: '质量缺陷样本', owner: '质量', grade: 'L2', status: '已接入', quality: 96, rows: 540000, since: ago(160 * 24 * 60) },
    { id: 'DA-07', name: '营销投放记录', owner: '营销', grade: 'L1', status: '已接入', quality: 85, rows: 4600000, since: ago(90 * 24 * 60) },
    { id: 'DA-08', name: '财务凭证数据', owner: '财务', grade: 'L3', status: '待接入', quality: 0, rows: 2100000, since: ago(30 * 24 * 60) },
    { id: 'DA-09', name: '合规条款库', owner: '合规', grade: 'L3', status: '接入中', quality: 79, rows: 180000, since: ago(18 * 24 * 60) },
    { id: 'DA-10', name: '零部件图谱', owner: '研发', grade: 'L2', status: '已接入', quality: 92, rows: 1560000, since: ago(140 * 24 * 60) },
    { id: 'DA-11', name: '设备点检记录', owner: '制造', grade: 'L1', status: '已接入', quality: 87, rows: 960000, since: ago(75 * 24 * 60) },
    { id: 'DA-12', name: '售后维修工单', owner: '售后', grade: 'L2', status: '未接入', quality: 0, rows: 1820000, since: ago(12 * 24 * 60) }
  ];

  /* ---------- 性能告警（8 条） ---------- */
  var ALERTS = [
    { id: 'AL-301', base: 'LLM-02', level: '高', type: '延迟劣化', msg: 'P95 延迟 512ms 连续 6 分钟超阈值 480ms', time: ago(9), status: '待处理' },
    { id: 'AL-300', base: 'LLM-04', level: '中', type: '成功率下降', msg: '成功率 98.2%，环比下降 0.6pp', time: ago(26), status: '待处理' },
    { id: 'AL-299', base: 'LLM-03', level: '中', type: '成本突增', msg: '灰度放量后单日成本 +18%', time: ago(48), status: '已确认' },
    { id: 'AL-298', base: 'LLM-05', level: '低', type: '配额预警', msg: '行业垂域基座配额使用 92%', time: ago(70), status: '已确认' },
    { id: 'AL-297', base: 'LLM-01', level: '低', type: '缓存命中下降', msg: '语义缓存命中率 61%，低于基线 72%', time: ago(120), status: '已忽略' },
    { id: 'AL-296', base: 'LLM-06', level: '高', type: '维护窗口', msg: '长上下文基座维护中，相关路由已降级', time: ago(160), status: '已确认' },
    { id: 'AL-295', base: 'LLM-02', level: '中', type: '连接池耗尽', msg: '多模态基座连接池水位 96%', time: ago(210), status: '已忽略' },
    { id: 'AL-294', base: 'LLM-01', level: '低', type: '限流触发', msg: '通用基座 10:20 触发一次限流', time: ago(300), status: '已确认' }
  ];

  /* ---------- 敏感拦截记录（10 条） ---------- */
  var SEC_BLOCKS = [];
  (function () {
    var reasons = ['涉密数据出境', '越权访问 L3 数据', '未授权模型调用', '敏感字段外发', '越域数据混合', '密钥泄露风险'];
    var actions = ['阻断', '阻断', '脱敏', '脱敏', '放行记录', '阻断'];
    for (var i = 0; i < 10; i++) {
      SEC_BLOCKS.push({
        id: 'SB-' + (700 + i), time: ago((i + 1) * 35), app: APPS[i % APPS.length].id,
        scene: SCENES[(i * 2 + 4) % SCENES.length].name, reason: reasons[i % reasons.length],
        action: actions[i % actions.length], grade: 'L' + (1 + (i % 3)), by: PEOPLE[i % 8]
      });
    }
  })();

  /* ---------- 成本 ---------- */
  var COST_CURVE = [38, 42, 40, 47, 51, 55, 53, 61, 66, 70, 74, 79]; /* 近 12 周消耗（万元） */
  var COST_SHARE = DEPARTMENTS.map(function (d) {
    return { dept: d.id, name: d.name, used: d.used, cost: Math.round(d.used / 1000000 * 1.85), pct: 0 };
  });
  (function () {
    var total = COST_SHARE.reduce(function (a, c) { return a + c.cost; }, 0);
    COST_SHARE.forEach(function (c) { c.pct = Math.round(c.cost / total * 100); });
  })();
  var BUDGET = { year: 620, used: 471, q: 4, progress: 0 }; /* 万元 */
  BUDGET.progress = Math.round(BUDGET.used / BUDGET.year * 100);

  /* ---------- 智能体建议（5 条） ---------- */
  var SUGGESTS = [
    { id: 'SG-01', type: '路由优化', title: '通用基座延迟最优路由建议', detail: 'SC-07 智能营销近 7 日 P95 波动大，建议将 30% 流量切至 LLM-03 以平滑延迟。', base: 'LLM-01', scene: 'SC-07', status: '待采纳' },
    { id: 'SG-02', type: '异常检测', title: '检测到多模态基座延迟劣化', detail: 'LLM-02 P95 连续 6 分钟超阈值，疑似并发峰值，建议触发备基座承载。', base: 'LLM-02', scene: 'SC-01', status: '待采纳' },
    { id: 'SG-03', type: '成本优化', title: '长尾场景边缘基座下沉', detail: 'SC-03 制造场景短文本请求占比 78%，下沉至 LLM-04 预计节省成本 41%。', base: 'LLM-04', scene: 'SC-03', status: '待采纳' },
    { id: 'SG-04', type: '配额调度', title: '售后服务部配额将超支', detail: 'DE-05 本月配额使用 84%，按当前增速 9 天后触顶，建议上调 15%。', base: 'LLM-01', scene: 'SC-05', status: '已采纳' },
    { id: 'SG-05', type: '异常检测', title: '涉密场景流量异动', detail: 'SC-09 财务分析单日调用量异常 +340%，建议复核应用密钥与权限。', base: 'LLM-05', scene: 'SC-09', status: '已忽略' }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    token: [3.2, 3.6, 4.1, 3.9, 4.6, 5.2, 5.8, 6.4, 7.1, 7.8, 8.5, 9.3], /* 月消耗（亿 token） */
    cost: COST_CURVE,
    success: [98.2, 98.5, 98.6, 98.9, 99.0, 99.2, 99.1, 99.4, 99.5, 99.6, 99.6, 99.7]
  };

  /* ---------- 审计日志（25 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['调整场景覆盖矩阵', '切换底座主备角色', '修改路由降级策略', '确认性能告警', '更新数据资产接入状态', '调整部门配额', '重置应用接入密钥', '停用应用', '采纳智能体建议', '导出成本报告', '配置数据出境策略', '处理敏感拦截记录'];
    var mods = ['场景矩阵', '底座管理', '路由策略', '性能监控', '数据资产', '配额管理', '应用接入', '应用接入', '智能体协同', '成本中心', '数据主权', '数据主权'];
    for (var i = 0; i < 25; i++) {
      AUDITS.push({
        time: ago((i + 1) * 16), who: PEOPLE[i % 8], mod: mods[i % mods.length],
        act: acts[i % acts.length], obj: ['SC-03', 'LLM-01', 'RT-8812', 'AL-301', 'DA-08', 'DE-05', 'AP-07', 'AP-10', 'SG-01', '—', 'SC-09', 'SB-703'][i % 12]
      });
    }
  })();

  /* ---------- 通知（8 条） ---------- */
  var NOTIFS = [
    { t: '告警', msg: 'LLM-02 多模态基座 P95 延迟超阈值，建议关注', time: ago(9) },
    { t: '路由', msg: 'LLM-06 维护中，相关请求已自动降级至备基座', time: ago(22) },
    { t: '配额', msg: '售后服务部配额使用 84%，接近预警线', time: ago(40) },
    { t: '智能体', msg: '3 条路由优化建议待采纳', time: ago(55) },
    { t: '数据', msg: 'DA-08 财务凭证数据已提交接入申请', time: ago(70) },
    { t: '安全', msg: '检测到 1 起涉密数据出境风险，已自动阻断', time: ago(90) },
    { t: '成本', msg: '本月底座消耗已达预算 76%', time: ago(130) },
    { t: '应用', msg: 'AP-08 客服工单分流接入申请待审核', time: ago(180) }
  ];

  window.__LLM__ = {
    NOW: NOW, PEOPLE: PEOPLE, BASES: BASES, SCENES: SCENES, MATRIX: MATRIX,
    DEPARTMENTS: DEPARTMENTS, APPS: APPS, ROUTES: ROUTES, DATA_ASSETS: DATA_ASSETS,
    ALERTS: ALERTS, SEC_BLOCKS: SEC_BLOCKS, COST_CURVE: COST_CURVE, COST_SHARE: COST_SHARE,
    BUDGET: BUDGET, SUGGESTS: SUGGESTS, TRENDS: TRENDS, AUDITS: AUDITS, NOTIFS: NOTIFS,
    ROUTE_REASONS: ROUTE_REASONS
  };
})();
