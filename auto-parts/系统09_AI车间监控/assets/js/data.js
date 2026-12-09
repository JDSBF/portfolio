/* ============================================================
   成均AI · AI 车间监控 — 业务数据层
   工位 30 · 机器人 8 · 视觉工位 4 · 检出流 60 · 质检事件 40 · 模型 10 · 审计 24
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8 名） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 产线 ---------- */
  var LINES = [
    { id: 'A', name: '电子水泵总成' },
    { id: 'B', name: '制动钳总成' },
    { id: 'C', name: '发电机再制造' }
  ];

  /* ---------- 工位（30 个，含 4 个 AI 视觉工位） ---------- */
  function mkSt(id, name, line, type, param, unit, lcl, ucl, takt, robot, vision) {
    return { id: id, name: name, line: line, type: type, param: param, unit: unit, lcl: lcl, ucl: ucl, takt: takt, robot: robot || null, vision: !!vision, out: 0, def: 0 };
  }
  var STATIONS = [
    /* A 线 · 电子水泵总成 */
    mkSt('A01', 'ST-01 上线扫码', 'A', '普通工位', '来料标签一致性', '—', 0, 0, '28s', null, false),
    mkSt('A02', 'ST-02 压铸', 'A', '普通工位', '压铸压力', 'MPa', 84, 92, '42s', null, false),
    mkSt('A03', 'ST-03 装配', 'A', '机器人协同', '密封圈压装位移', 'mm', 12.25, 12.85, '33s', 'R01', false),
    mkSt('A04', 'ST-04 AI视觉检测', 'A', 'AI视觉工位', 'AI 检出置信度', '%', 0, 0, '30s', null, true),
    mkSt('A05', 'ST-05 压装', 'A', '机器人协同', '轴承压入位移', 'mm', 8.10, 8.55, '31s', 'R02', false),
    mkSt('A06', 'ST-06 拧紧', 'A', '普通工位', '紧固扭矩', 'N·m', 21.5, 24.5, '36s', null, false),
    mkSt('A07', 'ST-07 流量测试', 'A', '检测工位', '流量 @2000rpm', 'L/min', 50.5, 53.5, '45s', null, false),
    mkSt('A08', 'ST-08 密封测试', 'A', '检测工位', '密封泄漏率', 'Pa/s', 0, 8, '38s', null, false),
    mkSt('A09', 'ST-09 电气测试', 'A', '检测工位', '额定电流', 'A', 7.6, 8.8, '40s', null, false),
    mkSt('A10', 'ST-10 终检包装', 'A', '普通工位', '整机噪音', 'dB', 0, 68, '44s', null, false),
    /* B 线 · 制动钳总成 */
    mkSt('B01', 'ST-11 上线配料', 'B', '普通工位', '配方批号', '—', 0, 0, '20s', null, false),
    mkSt('B02', 'ST-12 混料', 'B', '普通工位', '混料温度', '℃', 118, 128, '48s', null, false),
    mkSt('B03', 'ST-13 热压', 'B', '机器人协同', '热压压力', 'MPa', 26, 32, '35s', 'R03', false),
    mkSt('B04', 'ST-14 AI视觉检测', 'B', 'AI视觉工位', 'AI 检出置信度', '%', 0, 0, '22s', null, true),
    mkSt('B05', 'ST-15 厚度检测', 'B', '检测工位', '成品厚度', 'mm', 18.2, 18.8, '24s', null, false),
    mkSt('B06', 'ST-16 粘接', 'B', '普通工位', '剪切强度', 'kN', 4.2, 6.8, '30s', null, false),
    mkSt('B07', 'ST-17 消音片装配', 'B', '机器人协同', '铆接位移', 'mm', 3.4, 4.2, '26s', 'R04', false),
    mkSt('B08', 'ST-18 称重', 'B', '普通工位', '套装重量', 'kg', 2.05, 2.15, '18s', null, false),
    mkSt('B09', 'ST-19 包装', 'B', '普通工位', '装箱扫码', '—', 0, 0, '20s', null, false),
    mkSt('B10', 'ST-20 台架抽检', 'B', '检测工位', '制动性能', '—', 0, 0, '—', 'R08', false),
    /* C 线 · 发电机再制造 */
    mkSt('C01', 'ST-21 旧件入库', 'C', '普通工位', '来件状态', '—', 0, 0, '15s', null, false),
    mkSt('C02', 'ST-22 拆解', 'C', '机器人协同', '拆解扭矩', 'N·m', 30, 46, '38s', 'R05', false),
    mkSt('C03', 'ST-23 清洗', 'C', '普通工位', '清洗温度', '℃', 62, 74, '28s', null, false),
    mkSt('C04', 'ST-24 AI视觉检测', 'C', 'AI视觉工位', 'AI 检出置信度', '%', 0, 0, '26s', null, true),
    mkSt('C05', 'ST-25 绕组测试', 'C', '检测工位', '绕组电阻', 'Ω', 0.42, 0.56, '42s', null, false),
    mkSt('C06', 'ST-26 组装', 'C', '机器人协同', '轴承压入位移', 'mm', 6.2, 6.9, '34s', 'R06', false),
    mkSt('C07', 'ST-27 性能测试', 'C', '检测工位', '输出电压', 'V', 13.8, 14.6, '50s', null, false),
    mkSt('C08', 'ST-28 AI外观复核', 'C', 'AI视觉工位', 'AI 检出置信度', '%', 0, 0, '20s', null, true),
    mkSt('C09', 'ST-29 包装', 'C', '普通工位', '装箱扫码', '—', 0, 0, '18s', null, false),
    mkSt('C10', 'ST-30 台架抽检', 'C', '检测工位', '耐久抽检', 'h', 0, 0, '—', null, false)
  ];

  var VISION_STATIONS = STATIONS.filter(function (s) { return s.vision; });

  /* ---------- 机器人（8 台） ---------- */
  var ROBOTS = [
    { id: 'R01', name: '装配机器人', type: '六轴关节', st: 'A03', status: '运行中', task: '密封圈压装', load: 72, energy: 3.8, safety: '安全区一', uptime: 99.2, speed: 86, cycle: '11.2s' },
    { id: 'R02', name: '压装机器人', type: '六轴关节', st: 'A05', status: '运行中', task: '轴承压入', load: 64, energy: 3.4, safety: '安全区一', uptime: 98.6, speed: 80, cycle: '9.8s' },
    { id: 'R03', name: '热压上料机器人', type: '协作机器人', st: 'B03', status: '运行中', task: '热压上料', load: 55, energy: 2.9, safety: '安全区二', uptime: 99.5, speed: 70, cycle: '12.4s' },
    { id: 'R04', name: '铆接机器人', type: '协作机器人', st: 'B07', status: '待机', task: '消音片铆接', load: 18, energy: 0.9, safety: '安全区二', uptime: 97.8, speed: 62, cycle: '8.6s' },
    { id: 'R05', name: '拆解机器人', type: '六轴关节', st: 'C02', status: '运行中', task: '旧件拆解', load: 88, energy: 4.6, safety: '安全区三', uptime: 96.4, speed: 92, cycle: '14.2s' },
    { id: 'R06', name: '组装机器人', type: '六轴关节', st: 'C06', status: '运行中', task: '转子组装', load: 76, energy: 4.1, safety: '安全区三', uptime: 98.9, speed: 84, cycle: '10.6s' },
    { id: 'R07', name: '物料搬运机器人', type: 'AGV 移动', st: 'A01', status: '运行中', task: '线边物料配送', load: 41, energy: 1.6, safety: '全车间', uptime: 99.7, speed: 48, cycle: '—' },
    { id: 'R08', name: '检测协作机器人', type: '协作机器人', st: 'B10', status: '维护', task: '台架上下料', load: 6, energy: 0.3, safety: '安全区二', uptime: 95.1, speed: 0, cycle: '—' }
  ];

  /* ---------- 视觉检出流（60 条，分页展示） ---------- */
  var DEF_ITEMS = ['密封圈偏位', '表面划伤', '壳体气孔', '缺件', '毛刺', '划痕'];
  var VISION = [];
  (function () {
    var vs = ['A04', 'B04', 'C04', 'C08'];
    for (var i = 0; i < 60; i++) {
      var isDef = i % 9 === 0 || i % 13 === 0;
      VISION.push({
        time: ago(i * 2), st: vs[i % 4], ok: !isDef,
        conf: isDef ? 80 + (i % 16) : 95 + (i % 4),
        item: isDef ? DEF_ITEMS[i % DEF_ITEMS.length] : '合格'
      });
    }
  })();

  /* ---------- 质检事件（40 条：拦截→返工→复检→闭环） ---------- */
  var QC_STAGE = ['已拦截', '返工中', '待复检', '复检中', '已闭环'];
  var QC_EVENTS = [];
  (function () {
    var n = 40;
    var pool = ['已拦截', '已拦截', '返工中', '返工中', '待复检', '复检中', '复检中'];
    for (var i = 0; i < n; i++) {
      var recent = i < 9;
      var status = recent ? pool[i] : '已闭环';
      var stn = STATIONS[(i * 7 + 2) % STATIONS.length];
      var dt = DEF_ITEMS[i % DEF_ITEMS.length];
      var mins = recent ? (i + 1) * 6 : 130 + i * 31;
      QC_EVENTS.push({
        id: 'QC-' + String(3100 + n - i),
        st: stn.id, stName: stn.name, item: dt,
        batch: 'WP-2501-' + String(100 + i), qty: 1 + (i % 4),
        detect: stn.vision ? 'AI 视觉' : (stn.robot ? '机器人+防错' : '在线检测'),
        sev: i % 3 === 0 ? '高' : (i % 3 === 1 ? '中' : '低'),
        status: status, owner: status === '已闭环' ? PEOPLE[(i + 2) % 8] : PEOPLE[(i + 1) % 8],
        time: ago(mins),
        timeline: status === '已闭环' ? [
          { k: '拦截', by: 'AI 视觉', at: ago(mins) },
          { k: '返工', by: PEOPLE[(i + 1) % 8], at: ago(mins - 9) },
          { k: '复检', by: PEOPLE[(i + 2) % 8], at: ago(mins - 24) },
          { k: '闭环', by: PEOPLE[(i + 2) % 8], at: ago(mins - 36) }
        ] : (status === '已拦截' ? [{ k: '拦截', by: stn.vision ? 'AI 视觉' : '防错装置', at: ago(mins) }] : [
          { k: '拦截', by: stn.vision ? 'AI 视觉' : '防错装置', at: ago(mins) },
          { k: '返工', by: PEOPLE[(i + 1) % 8], at: ago(mins - 4) }
        ])
      });
    }
  })();

  /* ---------- 模型（10 个） ---------- */
  var MODELS = [];
  (function () {
    var sts = ['线上运行', '线上运行', '线上运行', '灰度', '灰度', '训练中', '训练中', '已下线', '线上运行', '灰度'];
    for (var i = 0; i < 10; i++) {
      var vs = VISION_STATIONS[i % VISION_STATIONS.length];
      MODELS.push({
        id: 'MV-' + String(120 + i), name: '视觉检测模型-' + ['密封圈', '壳体气孔', '表面划伤', '缺件', '毛刺', '外观', '再制造', '铆接', '热压', '装配'][i],
        ver: 'v' + (2 + Math.floor(i / 2)) + '.' + (i % 5),
        st: vs.id, stName: vs.name, framework: '边缘推理引擎 ' + (i % 2 === 0 ? 'SE' : 'LE'),
        acc: 96.2 + (i % 5) * 0.5, recall: 95.1 + (i % 4) * 0.6, fpr: 0.4 + (i % 3) * 0.3,
        size: (18 + i * 2.3).toFixed(1) + 'MB', status: sts[i], owner: PEOPLE[i % 8],
        trainedAt: ago((i + 3) * 9 * 24 * 60), params: 4.2 + (i % 4) * 1.1
      });
    }
  })();

  /* ---------- 调参记录（12 条） ---------- */
  var TUNINGS = [];
  (function () {
    var ps = ['置信度阈值', 'NMS 阈值', '输入分辨率', '学习率', '正样本权重', '数据增强强度'];
    for (var i = 0; i < 12; i++) {
      var m = MODELS[i % MODELS.length];
      TUNINGS.push({
        id: 'TP-' + String(400 + i), modelId: m.id, model: m.name,
        param: ps[i % ps.length], oldVal: +(0.5 + i * 0.03).toFixed(2), newVal: +(0.55 + i * 0.03).toFixed(2),
        reason: ['降低误报率', '提升召回', '适配新来料批次', '优化节拍内推理', '补偿光照变化', '横向展开同类'][i % 6],
        by: PEOPLE[(i + 3) % 8], time: ago((i + 2) * 16 * 60),
        effect: ['误报 -12%', '召回 +3.2%', '检出率 +1.8%', '耗时 -18ms', 'FPR -0.4%', '稳定'][i % 6]
      });
    }
  })();

  /* ---------- 能耗与安全 ---------- */
  var ENERGY = {
    curve: [42, 41, 40, 39, 38, 40, 46, 58, 72, 86, 94, 98, 99, 97, 93, 88, 82, 78, 74, 70, 64, 56, 50, 45],
    robotTotal: 24.6,
    peak: 99
  };
  var SAFETY_EVENTS = [];
  (function () {
    var types = ['人员越界预警', '光栅触发', '急停按钮触发', '协作区接近减速', 'AGV 路径冲突'];
    var sts = ['待确认', '处置中', '处置中', '已闭环'];
    for (var i = 0; i < 12; i++) {
      SAFETY_EVENTS.push({
        id: 'SF-' + String(800 + i), type: types[i % types.length],
        area: ['安全区一', '安全区二', '安全区三', '全车间'][i % 4],
        robot: ROBOTS[i % ROBOTS.length].id, sev: i % 4 === 0 ? '高' : (i % 4 === 1 ? '中' : '低'),
        status: i < 4 ? sts[i] : '已闭环', time: ago((i + 1) * 22),
        owner: PEOPLE[(i + 5) % 8], note: ['人员进入协作区触发减速', '光栅被遮挡自动停机', '紧急停止按下，已复位', 'AGV 与人工叉车路径交叉'][i % 4]
      });
    }
  })();

  /* ---------- 路径对标（自研 vs 精益增强） ---------- */
  var ROUTES = [
    { dim: '硬件投入', self: '自研视觉模组 + 机器人集成，单工位约 48 万', lean: '复用现有检测台 + 边缘盒子，单工位约 9 万' },
    { dim: '实施周期', self: '单工位 6-8 周（含算法训练与联调）', lean: '单工位 2-3 周（不改动精益流程）' },
    { dim: '质检覆盖率', self: '100% 全检 + 数据闭环', lean: '关键质量点补强，覆盖 72% 抽检点' },
    { dim: '误报率', self: '0.4%（模型持续迭代）', lean: '0.9%（通用模型，调参空间有限）' },
    { dim: '数据闭环', self: '完整（工位→标注→训练→部署）', lean: '部分（仅采集，模型由平台统一更新）' },
    { dim: '维护成本', self: '高（自研团队运维）', lean: '低（平台订阅 + 现场点检）' },
    { dim: '适用场景', self: '高节拍、高价值、缺陷形态多变工位', lean: '成熟工位快速落地、重复劳动替代' }
  ];
  var ROUTE_METRIC = {
    self: { cost: 384, weeks: 7, cov: 100, fpr: 0.4, score: 88 },
    lean: { cost: 72, weeks: 2.5, cov: 72, fpr: 0.9, score: 76 }
  };

  /* ---------- 产线平衡 ---------- */
  function lineBalance(lineId) {
    var sts = STATIONS.filter(function (s) { return s.line === lineId && s.takt !== '—'; });
    var tt = sts.map(function (s) { return parseInt(s.takt, 10); });
    var max = Math.max.apply(null, tt);
    var sum = tt.reduce(function (a, b) { return a + b; }, 0);
    var bal = +(sum / (max * tt.length) * 100).toFixed(1);
    var bottleneck = sts[tt.indexOf(max)];
    return { line: lineId, sts: sts, takt: tt, max: max, sum: sum, bal: bal, bottleneck: bottleneck };
  }
  var BALANCE = [lineBalance('A'), lineBalance('B'), lineBalance('C')];

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-D', name: '异常初判智能体', scope: '4 个 AI 视觉工位', today: 4212, acc: 96.8, status: '运行中' },
    { id: 'AG-A', name: '归因智能体', scope: '质检事件根因归因', today: 46, acc: 91.2, status: '运行中' },
    { id: 'AG-W', name: '报告生成智能体', scope: '车间日/周报草稿', today: 12, acc: 100, status: '运行中' }
  ];
  var AGENT_FLOW = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 3), agent: ['异常初判智能体', '归因智能体', '报告生成智能体'][i % 3],
        task: ['初判 QC-3108 为密封圈偏位（置信度 96%）', '完成 1 次相似缺陷归因（命中 6 例）', '日报草稿更新，待复核', '低置信度样本进入人工复核队列'][i % 4],
        need: i % 4 === 3 ? 1 : 0
      });
    }
  })();
  var AGENT_REVIEW = [];
  (function () {
    for (var i = 0; i < 6; i++) {
      AGENT_REVIEW.push({
        id: 'RV-' + (40 + i), qcId: QC_EVENTS[i + 5].id, item: QC_EVENTS[i + 5].item,
        conf: 78 + i * 3, agent: '异常初判智能体', time: ago((i + 1) * 8)
      });
    }
  })();

  /* ---------- 审计日志（24 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['标记质检事件开始返工', '下发机器人任务', '复核 AI 误报', '更新检测模型灰度', '确认安全事件处置', '调整置信度阈值', '导出车间质量日报', '编辑智能体阈值', '提交质检复检', '生成产线平衡报告'];
    for (var i = 0; i < 24; i++) {
      AUDITS.push({
        time: ago((i + 1) * 13), who: PEOPLE[i % 8], mod: ['质检闭环', '机器人协同', 'AI 视觉', '模型与调参', '能耗与安全', '模型与调参', '数据与洞察', '智能体协同', '质检闭环', '产线平衡'][i % 10],
        act: acts[i % acts.length], obj: ['QC-3102', 'R03', 'A04', 'MV-121', 'SF-801', 'TP-402', '—', 'AG-D', 'QC-3105', 'B 线'][i % 10]
      });
    }
  })();

  /* ---------- 通知 ---------- */
  var NOTIFS = [
    { t: '安全', msg: '安全区二光栅触发，R04 已自动停机待确认', time: ago(12) },
    { t: '质检', msg: 'QC-3109 复检通过，闭环率提升至 96.1%', time: ago(26) },
    { t: '模型', msg: '模型 MV-124 灰度转线上，FPR 降至 0.5%', time: ago(48) },
    { t: '机器人', msg: 'R08 进入维护状态，B10 台架抽检改人工', time: ago(66) },
    { t: '智能体', msg: '报告生成智能体：第 5 周车间周报草稿已就绪', time: ago(88) },
    { t: '平衡', msg: 'A 线平衡率降至 84.2%，瓶颈工位 A07', time: ago(120) },
    { t: '能耗', msg: '车间峰值能耗 99kW，接近昨日峰值', time: ago(150) },
    { t: '待复核', msg: '6 条低置信度初判等待人工复核', time: ago(180) }
  ];

  /* ---------- 趋势与帕累托 ---------- */
  var TRENDS = {
    detect: [85.2, 86.8, 88.4, 90.1, 92.6, 94.8, 96.2, 97.4, 98.1, 98.6, 98.9, 99.2],
    closure: [88, 89, 90, 91, 92, 93, 93.5, 94, 94.8, 95.4, 95.8, 96.1],
    energy: [52, 50, 48, 47, 46, 49, 53, 60, 66, 70, 72, 71]
  };
  var PARETO = [
    { t: '密封圈压装偏位', v: 42 }, { t: '壳体气孔', v: 31 }, { t: '表面划伤', v: 26 },
    { t: '缺件', v: 18 }, { t: '毛刺', v: 12 }, { t: '扭矩离散', v: 9 },
    { t: '铆接位移超差', v: 7 }, { t: '装箱漏扫', v: 6 }, { t: '绕组电阻异常', v: 4 }, { t: '输出电压漂移', v: 3 }
  ];

  /* ---------- 质量点 × 工位 数据采集覆盖矩阵（6×10=60 格） ---------- */
  var QP = ['密封性', '扭矩', '尺寸', '气孔', '电气', '外观'];
  var MATRIX = (function () {
    var cols = STATIONS.slice(0, 10).map(function (s) { return s.id; });
    var rows = QP.map(function (q, r) {
      return { qp: q, cells: cols.map(function (c, ci) {
        return { st: c, cov: (r * 10 + ci) % 4 === 0 ? 0 : ((r * 10 + ci) % 7 === 0 ? 2 : 1) };
      }) };
    });
    return { rows: QP, cols: cols, data: rows };
  })();

  window.__AIWS__ = {
    NOW: NOW, PEOPLE: PEOPLE, LINES: LINES, STATIONS: STATIONS, VISION_STATIONS: VISION_STATIONS,
    ROBOTS: ROBOTS, VISION: VISION, QC_EVENTS: QC_EVENTS, QC_STAGE: QC_STAGE,
    MODELS: MODELS, TUNINGS: TUNINGS, ENERGY: ENERGY, SAFETY_EVENTS: SAFETY_EVENTS,
    ROUTES: ROUTES, ROUTE_METRIC: ROUTE_METRIC, BALANCE: BALANCE,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, AGENT_REVIEW: AGENT_REVIEW,
    AUDITS: AUDITS, NOTIFS: NOTIFS, TRENDS: TRENDS, PARETO: PARETO, MATRIX: MATRIX
  };
})();
