/* ============================================================
   成均AI · 产线工业助手 — 业务数据层
   会话 20 · 代码资产 15 · 知识文档 60 · 故障案例 20 · 模板 12 · 审计 20
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 工位 12 ---------- */
  var STATIONS = ['ST-01 上线扫码', 'ST-02 压铸', 'ST-03 装配', 'ST-04 视觉检测', 'ST-05 压装', 'ST-06 拧紧', 'ST-07 流量测试', 'ST-08 密封测试', 'ST-09 电气测试', 'ST-10 终检', 'ST-11 包装', 'ST-12 抽检试验'].map(function (n, i) {
    return { id: 'ST-' + String(1 + i).padStart(2, '0'), name: n };
  });

  /* ---------- 会话 20 ---------- */
  var SESSIONS = [];
  (function () {
    var types = ['代码生成', '故障诊断', '知识问答', '代码修改', '代码生成', '故障诊断', '知识问答', '知识问答'];
    var titles = ['生成压铸保压控制块', '诊断 A02 压铸压力异常', '查询密封圈压装公差规范', '修改拧紧扭矩补偿逻辑', '生成气密测试判定代码', '诊断 E301 过载报警', '查询热压温度工艺窗口', '查询轴承压入位移标准'];
    for (var i = 0; i < 20; i++) {
      SESSIONS.push({
        id: 'SS-' + (2101 + i), title: titles[i % 8], type: types[i % 8],
        agent: ['代码生成智能体', '故障诊断智能体', '知识问答智能体', '代码审查智能体'][i % 4],
        status: i % 5 === 0 ? '进行中' : '已完成', star: i % 4 === 0,
        msgs: 4 + (i % 7), time: ago((i + 1) * 9), owner: PEOPLE[i % 8]
      });
    }
  })();

  /* ---------- 代码资产 15 ---------- */
  var CODE_ASSETS = [];
  (function () {
    var samples = [
      { name: '压铸保压控制块', lang: '结构化文本(ST)', device: 'ST-02 压铸', ver: 'v1.2' },
      { name: '拧紧扭矩补偿', lang: '结构化文本(ST)', device: 'ST-06 拧紧', ver: 'v2.0' },
      { name: '气密测试判定', lang: '梯形图(LD)', device: 'ST-08 密封测试', ver: 'v1.0' },
      { name: '轴承压入位移互锁', lang: '结构化文本(ST)', device: 'ST-05 压装', ver: 'v1.4' },
      { name: '流量测试数据采集', lang: 'Python', device: 'ST-07 流量测试', ver: 'v1.1' },
      { name: '热压曲线监控', lang: '结构化文本(ST)', device: 'ST-02 压铸', ver: 'v1.3' }
    ];
    var sts = ['已上线', '已采纳', '草稿', '已上线', '已采纳', '草稿'];
    for (var i = 0; i < 15; i++) {
      var s = samples[i % samples.length];
      CODE_ASSETS.push({
        id: 'CA-' + (301 + i), name: s.name + ' ' + (i + 1), lang: s.lang, device: s.device,
        version: s.ver, status: sts[i % sts.length], created: ago((i + 1) * 13), author: PEOPLE[i % 8],
        reused: 3 + (i % 9), stars: (i % 6) * 4,
        code: codeSample(i % samples.length),
        history: [1, 2].map(function (v) { return { ver: 'v' + v + '.' + (i % 3), at: ago((i + v) * 20), by: PEOPLE[(i + v) % 8], note: v === 1 ? '初始生成' : '参数修正' }; })
      });
    }
  })();
  function codeSample(k) {
    if (k === 4) {
      return '# 流量测试数据采集\nimport serial\n\nclass FlowSampler:\n    def __init__(self, port, baud=9600):\n        self.ser = serial.Serial(port, baud, timeout=1)\n\n    def read(self):\n        line = self.ser.readline().decode().strip()\n        return float(line) if line else None';
    }
    if (k === 2) {
      return '// 气密测试判定（LD 转写）\nIF 泄漏率 < 8.0 THEN\n    OK := TRUE;\n    REJECT := FALSE;\nELSE\n    OK := FALSE;\n    REJECT := TRUE;\nEND_IF';
    }
    return '// ' + ['压铸保压控制块', '拧紧扭矩补偿', '轴承压入位移互锁', '热压曲线监控'][k % 4] + '\nFUNCTION_BLOCK Ctrl\nVAR_INPUT\n    Setpoint : REAL;\n    Actual   : REAL;\nEND_VAR\nVAR_OUTPUT\n    Out : REAL;\nEND_VAR\n\nOut := LIMIT(Setpoint * 0.98, Actual, Setpoint * 1.02);';
  }

  /* ---------- 知识文档 60 ---------- */
  var KNOWLEDGE = [];
  (function () {
    var cats = ['工艺规程', '设备手册', '标准规范', '维护指南', '设计图纸'];
    var prefixes = ['压铸工艺参数', '拧紧扭矩规范', '密封圈压装标准', '轴承压入公差', '热压温度窗口', '流量测试基准', '气密泄漏限值', '绕组电阻判定', '输出电压标准', '装箱扫码规则'];
    var sts = ['已向量化', '已向量化', '向量化中', '待向量化'];
    for (var i = 0; i < 60; i++) {
      KNOWLEDGE.push({
        id: 'KD-' + (401 + i), name: prefixes[i % 10] + ' · 第' + (1 + (i % 6)) + '版',
        category: cats[i % 5], status: sts[i % 4], pages: 6 + (i % 9) * 3,
        updated: ago((i + 1) * 7), author: PEOPLE[i % 8],
        tags: [prefixes[i % 10].slice(0, 4), 'V' + (1 + (i % 6))],
        station: STATIONS[i % 12].name
      });
    }
  })();

  /* ---------- 故障案例 20 ---------- */
  var FAULTS = [];
  (function () {
    var alarms = ['E101 压铸压力越限', 'E203 密封圈压装偏位', 'E301 扭矩离散超限', 'E402 气密泄漏超差', 'E505 流量波动', 'E607 绕组电阻异常', 'E708 输出电压漂移', 'E809 装箱漏扫'];
    var sts = ['已闭环', '已闭环', '处理中', '已闭环', '处理中', '已闭环'];
    for (var i = 0; i < 20; i++) {
      FAULTS.push({
        id: 'FC-' + (501 + i), alarm: alarms[i % 8], device: STATIONS[(i * 3 + 1) % 12].name,
        desc: ['压铸机压力输出周期性漂移，峰值超出控制上限', '密封圈压入位移接近下限，多次触发互锁', '拧紧扭矩离散度上升，CPK 降至 1.32'][i % 3],
        cause: ['比例阀响应迟滞叠加油温升高', '工装定位销磨损导致基准偏移', '来料批次硬度波动'][i % 3],
        status: sts[i % 6], time: ago((i + 1) * 15), owner: PEOPLE[i % 8],
        related: 'KD-' + (401 + (i % 10)), resolved: sts[i % 6] === '已闭环' ? ago((i + 1) * 3) : null,
        steps: [
          { t: '确认报警码与发生频次', d: '读取历史报警曲线，确认是否周期性复现' },
          { t: '检查关联工艺参数', d: '核对压力/位移/扭矩的实时值与控制限' },
          { t: '定位根因方向', d: '结合知识库检索相似案例，缩小至设备/工装/来料' },
          { t: '给出处置建议', d: '输出停机检修或参数补偿建议并生成报告' }
        ]
      });
    }
  })();

  /* ---------- 模板 12 ---------- */
  var TEMPLATES = [];
  (function () {
    var scenes = ['代码生成', '故障诊断', '知识问答', '代码修改', '报告生成', '工艺评审'];
    for (var i = 0; i < 12; i++) {
      TEMPLATES.push({
        id: 'TP-' + (601 + i), name: scenes[i % 6] + '·模板 ' + (i % 6 + 1),
        scene: scenes[i % 6], usage: 40 + i * 13, status: i % 3 === 0 ? '停用' : '启用',
        content: '请基于工位「' + STATIONS[i % 12].name + '」的工艺约束，完成' + scenes[i % 6] + '任务。',
        owner: PEOPLE[i % 8]
      });
    }
  })();

  /* ---------- 智能体 4 ---------- */
  var AGENTS = [
    { id: 'AG-C', name: '代码生成智能体', scope: '产线控制代码生成', today: 46, status: '运行中' },
    { id: 'AG-D', name: '故障诊断智能体', scope: '设备报警诊断', today: 38, status: '运行中' },
    { id: 'AG-R', name: '代码审查智能体', scope: '代码质量审查', today: 22, status: '运行中' },
    { id: 'AG-K', name: '知识问答智能体', scope: '工艺知识 RAG 问答', today: 61, status: '运行中' }
  ];

  /* ---------- 审计 20 ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['生成控制代码', '采纳代码修改', '回滚代码版本', '诊断设备故障', '问答引用知识文档', '上传知识文档', '收藏会话', '使用提示词模板', '变更工位权限', '生成诊断报告', '导出会话记录', '编辑模板'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: ago((i + 1) * 12), who: PEOPLE[i % 8],
        mod: ['代码生成', '代码对比', '代码仓库', '诊断', '问答', '知识库', '会话', '模板', '权限', '协同', '会话', '模板'][i % 12],
        act: acts[i % 12], obj: ['CA-301', 'CA-302', 'CA-303', 'FC-501', 'KD-401', 'KD-402', 'SS-2101', 'TP-601', 'ST-03', 'RPT-88', 'SS-2102', 'TP-602'][i % 12]
      });
    }
  })();

  /* ---------- 通知 8 ---------- */
  var NOTIFS = [
    { t: '协同', msg: '代码审查智能体已生成审查报告，发现 2 处需人工确认', time: ago(10) },
    { t: '诊断', msg: '故障案例 FC-503 诊断已完成，排查路径 4 步可查看', time: ago(24) },
    { t: '知识库', msg: '知识文档 KD-405 向量化完成，可参与 RAG 检索', time: ago(40) },
    { t: '代码', msg: '代码资产 CA-307 已被 3 个工位复用', time: ago(55) },
    { t: '权限', msg: '工位 ST-03 敏感工艺保护已锁定', time: ago(70) },
    { t: '问答', msg: '工艺知识问答命中率本周 94.6%，引用溯源正常', time: ago(95) },
    { t: '代码', msg: '气密测试判定代码通过审查并上线', time: ago(120) },
    { t: '会话', msg: '会话 SS-2103 已生成导出包待下载', time: ago(160) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    usage: [120, 145, 138, 162, 178, 190, 205, 220, 238, 252, 271, 286],
    eff: [12, 14, 15, 17, 19, 21, 22, 24, 26, 27, 29, 31],
    hit: [88.2, 89.1, 90.4, 91.0, 92.3, 92.8, 93.1, 93.6, 94.0, 94.3, 94.5, 94.6],
    gen: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
  };
  var TYPE_DIST = ['代码生成', '故障诊断', '知识问答', '代码修改'].map(function (t, i) { return { t: t, v: 180 + ((i * 97) % 240) }; });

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

  window.__COP__ = {
    NOW: NOW, PEOPLE: PEOPLE, STATIONS: STATIONS,
    SESSIONS: SESSIONS, CODE_ASSETS: CODE_ASSETS, KNOWLEDGE: KNOWLEDGE, FAULTS: FAULTS,
    TEMPLATES: TEMPLATES, AGENTS: AGENTS, AUDITS: AUDITS, NOTIFS: NOTIFS,
    TRENDS: TRENDS, TYPE_DIST: TYPE_DIST,
    paginate: paginate, pagerBar: pagerBar
  };
})();
