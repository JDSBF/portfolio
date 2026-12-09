/* ============================================================
   成均AI · 数字件档案平台 — 业务数据层
   档案 64 · 工艺参数 10 · 数字员工 20 · 异常单 12 · 上云 30 · 审计 20
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }
  function agoH(h) { return new Date(NOW - h * HOUR).getTime(); }

  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 类别 / 名称 / 供应商 / 车型（平台代号） ---------- */
  var CATS = ['动力附件', '制动系统', '电气部件', '滤清耗材', '传动部件', '传感部件', '热管理', '底盘部件'];
  var NAMES = [
    '电子水泵总成', '前制动片', '发电机', '火花塞', '正时套件', '机油滤清器', '曲轴位置传感器',
    '电动助力转向电机', '冷却风扇', '节温器', '燃油泵', '氧传感器', '点火线圈', '水泵皮带轮',
    '制动卡钳', '减振器', '空气滤清器', '涡轮增压器', 'EGR 阀', '轮毂轴承'
  ];
  var SUPPLIERS = ['华东精密制造', '华北制动系统', '西南电驱科技', '华南滤材工业', '中部铸造重工', '东北传动部件'];
  var VEHICLES = ['平台A 轿车', '平台B SUV', '平台C MPV', '平台D 皮卡', '平台E 新能源', '平台F 商用车'];
  var ARCH_STAT = ['已上云', '补录中', '待治理'];

  /* ---------- 档案 64 条 ---------- */
  var ARCHIVES = [];
  (function () {
    for (var i = 0; i < 64; i++) {
      var name = NAMES[i % NAMES.length];
      var cat = CATS[i % CATS.length];
      var status = ARCH_STAT[i % 3];
      var complete = status === '已上云' ? 88 + (i % 12) : status === '补录中' ? 70 + (i % 18) : 40 + (i % 28);
      if (complete > 100) complete = 100;
      ARCHIVES.push({
        id: 'DA-' + String(24001 + i),
        oe: 'CJ-' + (['AP', 'BP', 'AL', 'SP', 'TB', 'FL', 'SE'][i % 7]) + '-' + String(88210 + i * 3),
        name: name, cat: cat, ver: 'V' + (1 + (i % 4)) + '.' + (i % 10),
        complete: complete, status: status,
        today: i % 7 === 0 ? 1 : 0,
        models: 2 + (i % 5),
        supplier: SUPPLIERS[i % SUPPLIERS.length],
        batch: 'WP-2412-' + String(100 + i),
        serial: 'SN-2412-' + String(9000 + i * 13),
        cloud: agoH((i + 1) * 2), created: agoH((i + 2) * 5),
        spec: { key: name === '电子水泵总成' ? '流量 @2000rpm' : name === '前制动片' ? '成品厚度' : '额定电流', val: +(8 + (i % 40) * 0.35).toFixed(2), unit: ['L/min', 'mm', 'A', 'N·m', 'Ω'][i % 5], lo: +(6 + (i % 30) * 0.2).toFixed(2), hi: +(12 + (i % 40) * 0.4).toFixed(2) }
      });
    }
  })();

  /* ---------- 质量履历时间线（每档 5-8 节点） ---------- */
  var TL_KINDS = ['下线检测', '过程巡检', '台架试验', '市场反馈', 'ECN 变更', '售后索赔', '供应商整改', '工艺优化'];
  var ARCH_TIMELINE = {};
  ARCHIVES.forEach(function (a, idx) {
    var n = 5 + (idx % 4); /* 5~8 */
    var nodes = [];
    for (var j = 0; j < n; j++) {
      var kind = TL_KINDS[(idx + j) % TL_KINDS.length];
      var actor = PEOPLE[(idx + j) % PEOPLE.length];
      var warn = kind === '市场反馈' && j % 3 === 0;
      nodes.push({
        kind: kind, at: agoH((idx + 1) * 30 - j * 18),
        by: actor, ok: !warn,
        note: warn ? '识别到批量波动，触发横向展开核查' : (kind + '记录已归档，参数处于规格限内')
      });
    }
    ARCH_TIMELINE[a.id] = nodes;
  });

  /* ---------- 售后链路 ---------- */
  var AFTERSALES = {};
  ARCHIVES.forEach(function (a, idx) {
    AFTERSALES[a.id] = {
      vehicles: VEHICLES.slice(0, a.models),
      replace: idx % 3 === 0 ? ['CJ-' + (['AP', 'BP', 'AL'][idx % 3]) + '-' + String(88210 + idx * 3 + 7), 'CJ-' + (['AP', 'BP', 'AL'][idx % 3]) + '-' + String(88210 + idx * 3 + 9)] : [],
      repairs: (function () {
        var r = [];
        for (var k = 0; k < 2 + (idx % 4); k++) {
          r.push({
            id: 'RW-2412-' + String(5100 + idx * 7 + k), shop: '华东基地服务站 ' + String(1 + (idx + k) % 6),
            vehicle: VEHICLES[(idx + k) % VEHICLES.length], item: ['更换总成', '异响排查', '密封更换', '性能复测'][(idx + k) % 4],
            at: agoH((idx + 2) * 40 - k * 60), cost: (120 + (idx + k) * 55)
          });
        }
        return r;
      })()
    };
  });

  /* ---------- 工艺参数 10 组 ---------- */
  function ptSeries(base, sigma, n) {
    var pts = [];
    for (var i = 0; i < (n || 60); i++) pts.push(+(base + (Math.random() - 0.5) * 2 * sigma).toFixed(3));
    return pts;
  }
  var PROCESS_PARAMS = [
    { key: 'PC-01', name: '压装位移', unit: 'mm', cl: 12.55, lcl: 12.25, ucl: 12.85, cpk: 1.82, sigma: 0.09, pts: ptSeries(12.55, 0.09), line: 'A 线' },
    { key: 'PC-02', name: '压铸压力', unit: 'MPa', cl: 88.0, lcl: 84.0, ucl: 92.0, cpk: 1.64, sigma: 1.1, pts: ptSeries(88, 1.2), line: 'A 线' },
    { key: 'PC-03', name: '紧固扭矩', unit: 'N·m', cl: 23.0, lcl: 21.5, ucl: 24.5, cpk: 1.91, sigma: 0.35, pts: ptSeries(23, 0.4), line: 'B 线' },
    { key: 'PC-04', name: '热压压力', unit: 'MPa', cl: 29.0, lcl: 26.0, ucl: 32.0, cpk: 1.38, sigma: 0.9, pts: ptSeries(29, 1.0), line: 'B 线' },
    { key: 'PC-05', name: '成品厚度', unit: 'mm', cl: 18.5, lcl: 18.2, ucl: 18.8, cpk: 1.79, sigma: 0.07, pts: ptSeries(18.5, 0.08), line: 'B 线' },
    { key: 'PC-06', name: '绕组电阻', unit: 'Ω', cl: 0.49, lcl: 0.42, ucl: 0.56, cpk: 1.71, sigma: 0.02, pts: ptSeries(0.49, 0.022), line: 'C 线' },
    { key: 'PC-07', name: '输出电压', unit: 'V', cl: 14.2, lcl: 13.8, ucl: 14.6, cpk: 1.58, sigma: 0.12, pts: ptSeries(14.2, 0.13), line: 'C 线' },
    { key: 'PC-08', name: '混料温度', unit: '℃', cl: 123.0, lcl: 118.0, ucl: 128.0, cpk: 1.44, sigma: 1.5, pts: ptSeries(123, 1.6), line: 'B 线' },
    { key: 'PC-09', name: '密封泄漏率', unit: 'Pa/s', cl: 4.0, lcl: 0, ucl: 8.0, cpk: 1.62, sigma: 1.2, pts: ptSeries(4, 1.3), line: 'A 线' },
    { key: 'PC-10', name: '整机噪音', unit: 'dB', cl: 63.0, lcl: 58.0, ucl: 68.0, cpk: 1.5, sigma: 1.4, pts: ptSeries(63, 1.5), line: 'A 线' }
  ];
  var PROC_ANOMALIES = []; /* 工艺异常自动识别 */

  /* ---------- 数字员工任务 20 条 ---------- */
  var STAFF_TYPES = ['自动巡检', '补录提醒', '履历生成', '同步校验'];
  var STAFF_STATUS = ['执行中', '已完成', '排队中', '失败'];
  var DIGITAL_STAFF = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      var type = STAFF_TYPES[i % 4];
      var arch = ARCHIVES[i % ARCHIVES.length];
      DIGITAL_STAFF.push({
        id: 'DS-' + String(7100 + i), type: type, name: type + ' · ' + arch.name,
        target: arch.id, status: STAFF_STATUS[i % 4], time: agoH((i + 1) * 1.5),
        detail: type === '自动巡检' ? '扫描 128 项字段，发现 ' + (i % 3) + ' 项待补录' : type === '补录提醒' ? '工艺参数缺 ' + (1 + i % 3) + ' 项，已通知责任人' : type === '履历生成' ? '已生成质量履历草稿，待人工复核' : '与云端主数据校验一致，无异常'
      });
    }
  })();

  /* ---------- 上云管线记录 30 条 ---------- */
  var PIPE_STATUS = ['成功', '成功', '成功', '同步中', '失败', '重试中'];
  var PIPELINE = [];
  (function () {
    for (var i = 0; i < 30; i++) {
      var st = PIPE_STATUS[i % 6];
      var arch = ARCHIVES[(i * 3) % ARCHIVES.length];
      PIPELINE.push({
        id: 'UP-' + String(3300 + i), archId: arch.id, name: arch.name, batch: arch.batch,
        stage: st === '成功' ? 4 : st === '同步中' ? 2 : st === '重试中' ? 3 : 1,
        status: st, at: agoH((i + 1) * 0.6),
        retry: st === '重试中' ? 2 + (i % 3) : 0, by: st === '失败' || st === '重试中' ? '系统自动' : PEOPLE[i % PEOPLE.length]
      });
    }
  })();

  /* ---------- 档案治理 · 异常单 12 条 ---------- */
  var GOV_ISSUES = [];
  (function () {
    var kinds = ['工艺参数缺失', 'OE 码重复', '售后记录缺失', '批次未关联', '设计来源缺失', '规格限冲突'];
    var sts = ['待处理', '处理中', '已处置'];
    for (var i = 0; i < 12; i++) {
      var arch = ARCHIVES[(i * 5 + 2) % ARCHIVES.length];
      GOV_ISSUES.push({
        id: 'GI-' + String(920 + i), archId: arch.id, name: arch.name, kind: kinds[i % kinds.length],
        status: sts[i % 3], score: 40 + (i % 35), owner: PEOPLE[i % PEOPLE.length], at: agoH((i + 1) * 3)
      });
    }
  })();

  /* ---------- 关联图谱（档案-车型-供应商-批次） ---------- */
  var GRAPH_NODES = [];
  var GRAPH_EDGES = [];
  (function () {
    var archPts = ARCHIVES.slice(0, 14);
    archPts.forEach(function (a, i) {
      GRAPH_NODES.push({ id: a.id, type: 'arch', label: a.name.slice(0, 6) });
    });
    VEHICLES.forEach(function (v) { GRAPH_NODES.push({ id: 'VH-' + v, type: 'veh', label: v.replace('平台', '').replace(' ', '') }); });
    SUPPLIERS.forEach(function (s) { GRAPH_NODES.push({ id: 'SU-' + s, type: 'sup', label: s.slice(0, 4) }); });
    ['WP-2412-100', 'WP-2412-104', 'WP-2412-108', 'WP-2412-112'].forEach(function (b) { GRAPH_NODES.push({ id: 'BT-' + b, type: 'bat', label: b }); });
    archPts.forEach(function (a, i) {
      GRAPH_EDGES.push({ s: a.id, t: 'VH-' + VEHICLES[i % VEHICLES.length] });
      GRAPH_EDGES.push({ s: a.id, t: 'SU-' + a.supplier });
      GRAPH_EDGES.push({ s: a.id, t: 'BT-WP-2412-' + (100 + (i % 4) * 4) });
    });
  })();

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-ARCH', name: '档案审查智能体', scope: '完整度 / 字段合规审查', today: 286, status: '运行中', rate: 98.2 },
    { id: 'AG-HIST', name: '履历生成智能体', scope: '质量履历自动生成', today: 132, status: '运行中', rate: 96.6 },
    { id: 'AG-RPT', name: '报告智能体', scope: '档案健康周报草稿', today: 18, status: '运行中', rate: 100 }
  ];
  var AGENT_RUN = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      var ag = AGENTS[i % 3];
      AGENT_RUN.push({
        time: agoH((i + 1) * 0.5), agent: ag.name,
        task: i % 3 === 0 ? '审查 DA-' + (24001 + i) + ' 通过，完整度 ' + (90 + (i % 10)) + '%' : i % 3 === 1 ? '生成 DA-' + (24002 + i) + ' 履历草稿（8 节点）' : '更新周报草稿，待人工复核',
        need: i % 4 === 3 ? 1 : 0
      });
    }
  })();

  /* ---------- 审计日志 20 条 ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['检索档案', '打开档案详情', '生成质量履历', '确认上云同步', '重试失败同步', '处置异常单', '补录工艺参数', '导出档案清单', '发起 ECN 变更', '更新完整度评分'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: agoH((i + 1) * 2), who: PEOPLE[i % PEOPLE.length], mod: ['检索', '详情', '履历', '上云', '上云', '治理', '工艺', '洞察', '履历', '治理'][i % 10],
        act: acts[i % acts.length], obj: 'DA-' + String(24001 + (i * 3) % 64)
      });
    }
  })();

  /* ---------- 通知 8 条 ---------- */
  var NOTIFS = [
    { t: '异常单', msg: 'GI-920 工艺参数缺失异常单待处理', time: ago(12) },
    { t: '上云', msg: 'UP-3302 同步失败，已进入重试队列', time: ago(26) },
    { t: '数字员工', msg: '补录提醒：DA-24006 缺 3 项工艺参数', time: ago(48) },
    { t: '履历', msg: '履历生成智能体：6 份草稿待复核', time: ago(75) },
    { t: '治理', msg: 'DA-24011 完整度低于 60%，触发治理', time: ago(110) },
    { t: '工艺', msg: 'PC-04 热压压力连续 3 点接近控制限', time: ago(140) },
    { t: '上云', msg: '今日上云件数达 128，同步成功率 99.1%', time: ago(190) },
    { t: '审计', msg: '完成档案月度完整度巡检', time: ago(230) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    cloud: [82, 88, 91, 95, 101, 108, 112, 118, 121, 124, 126, 128],
    complete: [84.2, 85.6, 87.1, 88.4, 89.6, 90.8, 91.5, 92.3, 93.1, 93.8, 94.2, 94.6],
    sync: [98.2, 98.4, 98.6, 98.7, 98.9, 99.0, 99.1, 99.0, 99.2, 99.1, 99.2, 99.1]
  };

  window.__DPA__ = {
    NOW: NOW, PEOPLE: PEOPLE, ARCHIVES: ARCHIVES, ARCH_TIMELINE: ARCH_TIMELINE,
    AFTERSALES: AFTERSALES, PROCESS_PARAMS: PROCESS_PARAMS, PROC_ANOMALIES: PROC_ANOMALIES,
    DIGITAL_STAFF: DIGITAL_STAFF, PIPELINE: PIPELINE, GOV_ISSUES: GOV_ISSUES,
    GRAPH_NODES: GRAPH_NODES, GRAPH_EDGES: GRAPH_EDGES, AGENTS: AGENTS, AGENT_RUN: AGENT_RUN,
    AUDITS: AUDITS, NOTIFS: NOTIFS, TRENDS: TRENDS, VEHICLES: VEHICLES, SUPPLIERS: SUPPLIERS
  };
})();
