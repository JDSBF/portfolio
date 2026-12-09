/* ============================================================
   成均AI · 星枢智能体平台 — 业务数据层
   智能体 12 · 路由规则 10 · 数据源 15 · 提示词 20 · 调用日志 60 · 评测集 8 · 审计 25
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 智能体 12 ---------- */
  var DOMAINS = ['研发设计', '生产工艺', '供应链', '售后服务', '质量检测', '数据分析', '采购寻源', '物流调度', '设备运维', '知识检索', '营销策略', '报告生成'];
  var AGENTS = [];
  (function () {
    var sts = ['运行中', '运行中', '运行中', '运行中', '运行中', '灰度发布', '灰度发布', '运行中', '运行中', '停用', '运行中', '灰度发布'];
    var names = ['设计校核智能体', '工艺参数优化智能体', '供应风险预测智能体', '售后问答智能体', '视觉质检编排智能体', '经营分析智能体', '寻源比价智能体', '物流调度智能体', '设备预测维护智能体', '知识检索智能体', '营销内容生成智能体', '报告生成智能体'];
    for (var i = 0; i < 12; i++) {
      AGENTS.push({
        id: 'AG-' + (101 + i), name: names[i], domain: DOMAINS[i],
        version: 'v' + (2 + (i % 2)) + '.' + (i % 5) + '.' + (1 + (i % 3)),
        status: sts[i], calls: 1200 + i * 347, success: +(97.4 - (i % 7) * 0.6).toFixed(1),
        owner: PEOPLE[i % 8], desc: '覆盖 ' + DOMAINS[i] + ' 域的自动化决策与内容生成能力',
        level: ['私有', '私有', '私有', '共享', '私有', '私有', '共享', '私有', '私有', '私有', '共享', '私有'][i],
        tokens: 4800 + i * 660
      });
    }
  })();

  /* ---------- 路由规则 10 ---------- */
  var ROUTES = [];
  (function () {
    var acts = [
      { name: '研发工单分流', match: '来源=研发平台 且 意图=设计校核', target: 'AG-101', weight: 100 },
      { name: '生产异常分流', match: '来源=产线 且 级别≥P2', target: 'AG-102', weight: 78 },
      { name: '供应预警分流', match: '事件=供应商交期风险', target: 'AG-103', weight: 92 },
      { name: '售后会话分流', match: '渠道=售后 且 语言=中文', target: 'AG-104', weight: 100 },
      { name: '视觉质检分流', match: '任务=图像质检', target: 'AG-105', weight: 85 },
      { name: '经营问询分流', match: '意图=经营指标', target: 'AG-106', weight: 66 },
      { name: '寻源请求分流', match: '意图=寻源比价', target: 'AG-107', weight: 100 },
      { name: '物流调度分流', match: '意图=运单调度', target: 'AG-108', weight: 54 },
      { name: '设备告警分流', match: '事件=设备告警', target: 'AG-109', weight: 88 },
      { name: '知识问答分流', match: '意图=知识检索', target: 'AG-110', weight: 100 }
    ];
    var sts = ['生效', '生效', '生效', '生效', '生效', '生效', '灰度', '生效', '生效', '停用'];
    for (var i = 0; i < 10; i++) {
      ROUTES.push({
        id: 'RT-' + (301 + i), name: acts[i].name, match: acts[i].match,
        target: acts[i].target, targetName: agentName(acts[i].target),
        weight: acts[i].weight, fallback: 'AG-110',
        status: sts[i], qps: 12 + i * 7
      });
    }
  })();
  function agentName(id) {
    var a = AGENTS.filter(function (x) { return x.id === id; })[0];
    return a ? a.name : '未绑定';
  }

  /* ---------- 数据源 15 ---------- */
  var DS_TYPES = ['关系数据库', '接口服务', '对象存储', '消息队列', '数据仓库', '时序库', '文档库', '实时流'];
  var DATA_SOURCES = [];
  (function () {
    var names = ['研发设计库', '工艺参数库', '供应商主数据库', '售后工单库', '质检影像库', '经营指标仓', '寻源报价库', '物流运单库', '设备时序库', '知识文档库', '营销素材库', '主数据仓库', '制造执行库', '告警事件流', '指标缓存层'];
    var sts = ['已连接', '已连接', '已连接', '已连接', '已连接', '已连接', '异常', '已连接', '已连接', '已连接', '未连接', '已连接', '已连接', '已连接', '异常'];
    var lv = ['私有', '私有', '私有', '共享', '私有', '私有', '共享', '私有', '私有', '共享', '私有', '私有', '私有', '出境', '私有'];
    for (var i = 0; i < 15; i++) {
      DATA_SOURCES.push({
        id: 'DS-' + (501 + i), name: names[i], type: DS_TYPES[i % DS_TYPES.length],
        host: 'sr-' + (801 + i) + '.hz.cjnet', status: sts[i], fields: 18 + i * 6,
        level: lv[i], rows: (120 + i * 37) * 1000, sync: ago((i + 1) * 9), owner: PEOPLE[(i + 2) % 8]
      });
    }
  })();

  /* ---------- 提示词 20 ---------- */
  var PROMPTS = [];
  (function () {
    var scenes = ['设计校核', '工艺优化', '供应风险', '售后问答', '质检判定', '经营分析', '寻源比价', '物流调度', '设备维护', '知识检索'];
    var sts = ['已发布', '已发布', '草稿', '已发布', '已发布', '灰度', '已发布', '草稿', '已发布', '已发布'];
    for (var i = 0; i < 20; i++) {
      var sc = scenes[i % 10];
      PROMPTS.push({
        id: 'PM-' + (601 + i), name: sc + '·提示词模板 ' + (i % 10 + 1),
        agent: 'AG-' + (101 + (i % 12)), agentName: agentName('AG-' + (101 + (i % 12))),
        version: 'v' + (1 + (i % 4)) + '.' + (i % 6),
        status: sts[i % 10], updated: ago((i + 1) * 16), tokens: 320 + i * 41,
        kb: 'KB-' + (90 + (i % 5)), owner: PEOPLE[i % 8],
        history: [1, 2, 3].map(function (v) { return { ver: 'v' + v + '.' + (i % 6), at: ago((i + v) * 22), by: PEOPLE[(i + v) % 8] }; })
      });
    }
  })();

  /* ---------- 知识库绑定 6 ---------- */
  var KBINDS = [
    { id: 'KB-90', name: '设计规范知识库', docs: 1240, vec: '已向量化' },
    { id: 'KB-91', name: '工艺标准知识库', docs: 860, vec: '已向量化' },
    { id: 'KB-92', name: '供应合同知识库', docs: 430, vec: '向量化中' },
    { id: 'KB-93', name: '售后话术知识库', docs: 1580, vec: '已向量化' },
    { id: 'KB-94', name: '设备手册知识库', docs: 720, vec: '已向量化' },
    { id: 'KB-95', name: '营销素材知识库', docs: 310, vec: '待向量化' }
  ];

  /* ---------- 调用日志 60 ---------- */
  var CALL_LOGS = [];
  (function () {
    var sts = ['成功', '成功', '成功', '成功', '降级', '成功', '成功', '失败', '成功', '成功'];
    var levels = ['私有', '私有', '共享', '私有', '私有', '出境', '私有', '共享', '私有', '私有'];
    for (var i = 0; i < 60; i++) {
      var ag = AGENTS[i % 12];
      CALL_LOGS.push({
        id: 'CL-' + (9001 + i), time: ago((i + 1) * 5), agent: ag.name, agentId: ag.id,
        route: 'RT-' + (301 + (i % 10)), latency: 180 + (i % 7) * 55, tokens: 240 + (i % 6) * 80,
        cost: +(0.8 + (i % 5) * 0.32).toFixed(2), status: sts[i % 10], user: PEOPLE[i % 8],
        level: levels[i % 10], scene: DOMAINS[i % 12]
      });
    }
  })();

  /* ---------- 路由实时流（短队列） ---------- */
  var ROUTE_STREAM = [];
  (function () {
    for (var i = 0; i < 14; i++) {
      var ag = AGENTS[i % 12];
      ROUTE_STREAM.push({
        time: ago(i * 2), route: 'RT-' + (301 + (i % 10)), agent: ag.name,
        msg: '命中规则 ' + (301 + (i % 10)) + ' · ' + DOMAINS[i % 12] + ' → ' + ag.name,
        status: i % 9 === 0 ? '失败' : (i % 7 === 0 ? '降级' : '成功')
      });
    }
  })();

  /* ---------- 评测集 8 ---------- */
  var EVAL_SETS = [];
  (function () {
    var scs = ['设计校核', '工艺优化', '售后问答', '质检判定', '经营分析', '物流调度', '知识检索', '报告生成'];
    var sts = ['已通过', '已通过', '回归中', '已通过', '未通过', '已通过', '排队中', '已通过'];
    for (var i = 0; i < 8; i++) {
      EVAL_SETS.push({
        id: 'EV-' + (701 + i), name: scs[i] + '场景评测集', scenario: scs[i], cases: 120 + i * 35,
        pass: +((94 + i) - (i % 4) * 1.5).toFixed(1), status: sts[i], lastRun: ago((i + 2) * 30),
        agent: 'AG-' + (101 + (i % 12)), gates: [
          { k: '准确率 ≥ 90%', v: (94 + i) - (i % 4) * 1.5, ok: (94 + i) - (i % 4) * 1.5 >= 90 },
          { k: '延迟 ≤ 800ms', v: 620 + i * 40, ok: 620 + i * 40 <= 800 },
          { k: '数据主权合规', v: 100, ok: true }
        ]
      });
    }
  })();

  /* ---------- 发布记录 / 灰度 ---------- */
  var RELEASES = [];
  (function () {
    var acts = ['发布新版本', '灰度放量', '全量发布', '回滚', '灰度放量', '发布新版本', '全量发布', '回滚'];
    for (var i = 0; i < 12; i++) {
      RELEASES.push({
        id: 'RL-' + (400 + i), agent: AGENTS[i % 12].name, agentId: AGENTS[i % 12].id,
        from: 'v' + (i % 3) + '.0.' + (i % 5), to: 'v' + ((i + 1) % 3) + '.' + (i % 4) + '.' + (1 + (i % 3)),
        act: acts[i % 8], gray: (i % 3) * 20 + 20, status: i < 3 ? '进行中' : '已完成',
        time: ago((i + 1) * 11), by: PEOPLE[i % 8], note: ['发布完成', '灰度观察中', '已回滚至上一版本'][i % 3]
      });
    }
  })();

  /* ---------- 敏感拦截记录 18 ---------- */
  var INTERCEPTS = [];
  (function () {
    var rules = ['手机号脱敏', '身份证号脱敏', '合同金额掩码', '供应商报价越权', '出境字段阻断', '私有主键外发'];
    var sts = ['已拦截', '已拦截', '已放行', '已拦截', '已拦截', '待复核'];
    for (var i = 0; i < 18; i++) {
      INTERCEPTS.push({
        id: 'IC-' + (700 + i), time: ago((i + 1) * 7), rule: rules[i % 6],
        agent: AGENTS[i % 12].name, field: ['客户手机号', '法人证件号', '合同金额', '供应商报价', '港口代码', '设备序列号'][i % 6],
        status: sts[i % 6], user: PEOPLE[i % 8], level: i % 5 === 0 ? '出境' : '共享'
      });
    }
  })();

  /* ---------- 审计日志 25 ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['注册新智能体', '启停智能体', '切换数据分级', '发布提示词版本', '执行场景评测', '发起灰度发布', '调整路由权重', '处理敏感拦截', '回滚版本', '连接数据源', '导出审计报告', '编辑编排画布'];
    for (var i = 0; i < 25; i++) {
      AUDITS.push({
        time: ago((i + 1) * 13), who: PEOPLE[i % 8],
        mod: ['目录', '目录', '主权', '提示词', '评测', '发布', '路由', '安全', '发布', '中台', '洞察', '画布'][i % 12],
        act: acts[i % 12], obj: ['AG-101', 'AG-102', 'DS-501', 'PM-601', 'EV-701', 'RL-400', 'RT-301', 'IC-700', 'CL-9001', 'DS-502', '—', 'CANVAS'][i % 12]
      });
    }
  })();

  /* ---------- 通知 8 ---------- */
  var NOTIFS = [
    { t: '发布', msg: '报告生成智能体 AG-112 灰度放量至 40%，观察窗口 24 小时', time: ago(9) },
    { t: '安全', msg: '检测到 1 条出境字段请求被拦截，等待人工复核', time: ago(22) },
    { t: '评测', msg: '物流调度场景评测集回归完成，通过率 95.5%', time: ago(36) },
    { t: '中台', msg: '数据源 DS-507（寻源报价库）连接异常，已自动降级', time: ago(50) },
    { t: '提示词', msg: '供应风险预测智能体提示词草稿待发布', time: ago(68) },
    { t: '主权', msg: '数据分级策略变更：主数据仓库调整为私有', time: ago(85) },
    { t: '调用', msg: '今日累计调用突破 50,000 次，成功率 97.2%', time: ago(110) },
    { t: '成本', msg: '本周 token 消耗环比上升 8.4%，建议查看成本分摊', time: ago(160) }
  ];

  /* ---------- 趋势（近 12 时段） ---------- */
  var TRENDS = {
    calls: [31200, 33800, 35100, 37200, 39600, 41800, 43100, 45600, 47200, 48900, 49700, 51200],
    success: [96.2, 96.5, 96.8, 96.6, 97.0, 97.1, 96.9, 97.3, 97.2, 97.5, 97.4, 97.6],
    tokens: [18.2, 19.6, 21.1, 22.8, 24.5, 26.3, 28.0, 30.1, 32.4, 34.6, 36.9, 39.2],
    cost: [12.4, 13.8, 15.2, 16.9, 18.3, 19.6, 21.2, 22.7, 24.1, 25.8, 27.4, 29.0],
    agents: [4, 5, 6, 6, 8, 8, 9, 10, 10, 11, 12, 12]
  };
  var DOMAIN_DIST = DOMAINS.map(function (d, i) { return { t: d, v: 320 + ((i * 137) % 400) }; });

  /* ---------- 分页工具 ---------- */
  function paginate(arr, page, size) {
    size = size || 10;
    var total = arr.length;
    var pages = Math.max(1, Math.ceil(total / size));
    page = Math.max(1, Math.min(page, pages));
    return { total: total, pages: pages, page: page, size: size, items: arr.slice((page - 1) * size, page * size) };
  }
  function pagerBar(pg) {
    var i, nums = [];
    var start = Math.max(1, pg.page - 2), end = Math.min(pg.pages, pg.page + 2);
    if (start > 1) nums.push('<button class="pg" data-pg="1">1</button>');
    if (start > 2) nums.push('<span class="pg" style="cursor:default">…</span>');
    for (i = start; i <= end; i++) nums.push('<button class="pg' + (i === pg.page ? ' on' : '') + '" data-pg="' + i + '">' + i + '</button>');
    if (end < pg.pages - 1) nums.push('<span class="pg" style="cursor:default">…</span>');
    if (end < pg.pages) nums.push('<button class="pg" data-pg="' + pg.pages + '">' + pg.pages + '</button>');
    return '<div class="pager"><span>共 ' + pg.total + ' 条 · 第 ' + pg.page + ' / ' + pg.pages + ' 页</span>' +
      '<div class="btns"><button class="pg" data-pg="' + Math.max(1, pg.page - 1) + '">‹</button>' +
      nums.join('') +
      '<button class="pg" data-pg="' + Math.min(pg.pages, pg.page + 1) + '">›</button></div></div>';
  }

  window.__STAR__ = {
    NOW: NOW, PEOPLE: PEOPLE, DOMAINS: DOMAINS,
    AGENTS: AGENTS, ROUTES: ROUTES, DATA_SOURCES: DATA_SOURCES, PROMPTS: PROMPTS, KBINDS: KBINDS,
    CALL_LOGS: CALL_LOGS, ROUTE_STREAM: ROUTE_STREAM, EVAL_SETS: EVAL_SETS,
    RELEASES: RELEASES, INTERCEPTS: INTERCEPTS, AUDITS: AUDITS, NOTIFS: NOTIFS,
    TRENDS: TRENDS, DOMAIN_DIST: DOMAIN_DIST,
    paginate: paginate, pagerBar: pagerBar, agentName: agentName
  };
})();
