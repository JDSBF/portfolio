/* ============================================================
   成均AI · FDE 质量前置平台 — 业务数据层
   工位 30 · 事件 80 · SPC 12 参数 · 知识案例 24 · 措施 20 · 投诉 14
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员 ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸'];

  /* ---------- 产线工位（A 水泵 12 · B 制动片 10 · C 再制造 8） ---------- */
  function mkSt(id, name, line, param, unit, lcl, ucl, takt, det, pk) {
    return { id: id, name: name, line: line, param: param, unit: unit, lcl: lcl, ucl: ucl, takt: takt, detect: det, pk: pk || false, out: 0, def: 0 };
  }
  var STATIONS = [
    /* A 线 · 电子水泵总成 */
    mkSt('A01', 'ST-01 上线扫码', 'A', '来料标签一致性', '—', 0, 0, '28s', '扫码防混批', true),
    mkSt('A02', 'ST-02 压铸', 'A', '压铸压力', 'MPa', 84, 92, '42s', '在线监控+SPC', false),
    mkSt('A03', 'ST-03 装配', 'A', '密封圈压装位移', 'mm', 12.25, 12.85, '33s', '视觉+位移防错', true),
    mkSt('A04', 'ST-04 视觉检测', 'A', 'AI 检出置信度', '%', 0, 0, '30s', 'AI 视觉全检', true),
    mkSt('A05', 'ST-05 压装', 'A', '轴承压入位移', 'mm', 8.10, 8.55, '31s', '位移互锁', true),
    mkSt('A06', 'ST-06 拧紧', 'A', '紧固扭矩', 'N·m', 21.5, 24.5, '36s', '扭矩自动补偿', true),
    mkSt('A07', 'ST-07 流量测试', 'A', '流量 @2000rpm', 'L/min', 50.5, 53.5, '45s', '测试台全检', false),
    mkSt('A08', 'ST-08 密封测试', 'A', '密封泄漏率', 'Pa/s', 0, 8, '38s', '气密全检', false),
    mkSt('A09', 'ST-09 电气测试', 'A', '额定电流', 'A', 7.6, 8.8, '40s', '台架全检', false),
    mkSt('A10', 'ST-10 终检', 'A', '整机噪音', 'dB', 0, 68, '44s', '声学全检', false),
    mkSt('A11', 'ST-11 包装', 'A', '装箱扫码', '—', 0, 0, '22s', '扫码+称重', true),
    mkSt('A12', 'ST-12 抽检试验', 'A', '耐久抽检', 'h', 0, 0, '—', '实验室抽检', false),
    /* B 线 · 制动片套装 */
    mkSt('B01', 'ST-13 上线配料', 'B', '配方批号', '—', 0, 0, '20s', '扫码防错料', true),
    mkSt('B02', 'ST-14 混料', 'B', '混料温度', '℃', 118, 128, '48s', '温度监控', false),
    mkSt('B03', 'ST-15 热压', 'B', '热压压力', 'MPa', 26, 32, '35s', '压力曲线监控', true),
    mkSt('B04', 'ST-16 视觉检测', 'B', 'AI 检出置信度', '%', 0, 0, '22s', 'AI 视觉全检', true),
    mkSt('B05', 'ST-17 厚度检测', 'B', '成品厚度', 'mm', 18.2, 18.8, '24s', '激光全检', false),
    mkSt('B06', 'ST-18 粘接测试', 'B', '剪切强度', 'kN', 4.2, 6.8, '30s', '抽检+全检', false),
    mkSt('B07', 'ST-19 消音片装配', 'B', '铆接位移', 'mm', 3.4, 4.2, '26s', '位移防错', true),
    mkSt('B08', 'ST-20 称重', 'B', '套装重量', 'kg', 2.05, 2.15, '18s', '称重防漏装', true),
    mkSt('B09', 'ST-21 包装', 'B', '装箱扫码', '—', 0, 0, '20s', '扫码', true),
    mkSt('B10', 'ST-22 台架抽检', 'B', '制动性能', '—', 0, 0, '—', '台架抽检', false),
    /* C 线 · 发电机再制造 */
    mkSt('C01', 'ST-23 旧件入库', 'C', '来件状态', '—', 0, 0, '15s', '人工分级', false),
    mkSt('C02', 'ST-24 拆解', 'C', '拆解扭矩', 'N·m', 30, 46, '38s', '扭矩记录', false),
    mkSt('C03', 'ST-25 清洗', 'C', '清洗温度', '℃', 62, 74, '28s', '温度监控', false),
    mkSt('C04', 'ST-26 视觉检测', 'C', 'AI 检出置信度', '%', 0, 0, '26s', 'AI 视觉全检', true),
    mkSt('C05', 'ST-27 绕组测试', 'C', '绕组电阻', 'Ω', 0.42, 0.56, '42s', '电气全检', false),
    mkSt('C06', 'ST-28 组装', 'C', '轴承压入位移', 'mm', 6.2, 6.9, '34s', '位移互锁', true),
    mkSt('C07', 'ST-29 性能测试', 'C', '输出电压', 'V', 13.8, 14.6, '50s', '台架全检', false),
    mkSt('C08', 'ST-30 包装', 'C', '装箱扫码', '—', 0, 0, '18s', '扫码', true)
  ];

  /* ---------- SPC 参数（12 组，每组 60 点历史） ---------- */
  function spcSeries(base, sigma, n) {
    var pts = [];
    for (var i = 0; i < (n || 60); i++) {
      pts.push(+(base + (Math.random() - 0.5) * 2 * sigma).toFixed(3));
    }
    return pts;
  }
  var SPC_PARAMS = [
    { key: 'P-A03', st: 'A03', name: '密封圈压装位移', unit: 'mm', cl: 12.55, ucl: 12.85, lcl: 12.25, cpk: 1.82, sigma: 0.08, pts: spcSeries(12.55, 0.09) },
    { key: 'P-A02', st: 'A02', name: '压铸压力', unit: 'MPa', cl: 88.0, ucl: 92.0, lcl: 84.0, cpk: 1.64, sigma: 1.1, pts: spcSeries(88, 1.2) },
    { key: 'P-A06', st: 'A06', name: '紧固扭矩', unit: 'N·m', cl: 23.0, ucl: 24.5, lcl: 21.5, cpk: 1.91, sigma: 0.35, pts: spcSeries(23, 0.4) },
    { key: 'P-A07', st: 'A07', name: '流量 @2000rpm', unit: 'L/min', cl: 52.0, ucl: 53.5, lcl: 50.5, cpk: 1.55, sigma: 0.45, pts: spcSeries(52, 0.5) },
    { key: 'P-A09', st: 'A09', name: '额定电流', unit: 'A', cl: 8.2, ucl: 8.8, lcl: 7.6, cpk: 1.72, sigma: 0.18, pts: spcSeries(8.2, 0.2) },
    { key: 'P-B03', st: 'B03', name: '热压压力', unit: 'MPa', cl: 29.0, ucl: 32.0, lcl: 26.0, cpk: 1.38, sigma: 0.9, pts: spcSeries(29, 1.0) },
    { key: 'P-B05', st: 'B05', name: '成品厚度', unit: 'mm', cl: 18.5, ucl: 18.8, lcl: 18.2, cpk: 1.79, sigma: 0.07, pts: spcSeries(18.5, 0.08) },
    { key: 'P-B07', st: 'B07', name: '铆接位移', unit: 'mm', cl: 3.8, ucl: 4.2, lcl: 3.4, cpk: 1.66, sigma: 0.1, pts: spcSeries(3.8, 0.12) },
    { key: 'P-C04', st: 'C04', name: '拆解扭矩', unit: 'N·m', cl: 38.0, ucl: 46.0, lcl: 30.0, cpk: 1.26, sigma: 2.4, pts: spcSeries(38, 2.6) },
    { key: 'P-C05', st: 'C05', name: '绕组电阻', unit: 'Ω', cl: 0.49, ucl: 0.56, lcl: 0.42, cpk: 1.71, sigma: 0.02, pts: spcSeries(0.49, 0.022) },
    { key: 'P-C07', st: 'C07', name: '输出电压', unit: 'V', cl: 14.2, ucl: 14.6, lcl: 13.8, cpk: 1.58, sigma: 0.12, pts: spcSeries(14.2, 0.13) },
    { key: 'P-B02', st: 'B02', name: '混料温度', unit: '℃', cl: 123.0, ucl: 128.0, lcl: 118.0, cpk: 1.44, sigma: 1.5, pts: spcSeries(123, 1.6) }
  ];

  /* ---------- 缺陷事件（80 条：类型池 × 工位循环 × 时间递减） ---------- */
  var DEF_TYPES = [
    { t: '密封圈压装偏位', sev: '高' }, { t: '扭矩离散超限', sev: '中' }, { t: '壳体气孔', sev: '高' },
    { t: '流量测试波动', sev: '中' }, { t: '来料批次混批', sev: '高' }, { t: '轴承压入位移异常', sev: '中' },
    { t: '热压厚度超差', sev: '中' }, { t: '粘接强度不足', sev: '高' }, { t: '绕组电阻异常', sev: '高' },
    { t: '输出电压漂移', sev: '中' }, { t: '装箱扫码漏扫', sev: '低' }, { t: 'AI 检出低置信度', sev: '低' }
  ];
  var EV_STAT = ['新发生', '响应中', '分析中', '整改中', '待验证', '已闭环'];
  var EVENTS = [];
  (function genEvents() {
    var n = 80;
    var stPool = ['新发生', '新发生', '新发生', '响应中', '响应中', '分析中', '分析中', '整改中', '待验证'];
    for (var i = 0; i < n; i++) {
      var recent = i < 8; /* 前 8 条为进行中 */
      var stName = recent ? stPool[i] : '已闭环';
      var dt = DEF_TYPES[i % DEF_TYPES.length];
      var stn = STATIONS[(i * 7 + 3) % STATIONS.length];
      var mins = recent ? (i + 1) * 9 : 120 + i * 47;
      EVENTS.push({
        id: 'DE-' + String(2600 + n - i).slice(-4),
        time: ago(mins),
        st: stn.id, stName: stn.name, type: dt.t, sev: dt.sev,
        batch: 'WP-2412-' + String(100 + i), qty: 1 + (i % 5), detect: stn.detect === 'AI 视觉全检' ? 'AI 视觉' : (stn.detect.indexOf('防') >= 0 ? '防错装置' : '在线检测'),
        status: stName, owner: stName === '已闭环' ? PEOPLE[(i + 2) % PEOPLE.length] : PEOPLE[(i + 1) % PEOPLE.length],
        sla: recent ? 15 : 0,
        measure: recent ? { val: +(12.42 + (i % 3) * 0.05).toFixed(2), spec: '12.25 ~ 12.85', unit: 'mm' } : null,
        timeline: stName === '已闭环' ? [
          { k: '发现', by: PEOPLE[(i + 3) % 6], at: ago(mins) },
          { k: '响应', by: PEOPLE[(i + 1) % 6], at: ago(mins - 4) },
          { k: '分析', by: PEOPLE[(i + 2) % 6], at: ago(mins - 22) },
          { k: '整改', by: PEOPLE[(i + 4) % 6], at: ago(mins - 60) },
          { k: '验证', by: PEOPLE[(i + 5) % 6], at: ago(mins - 90) },
          { k: '闭环', by: PEOPLE[(i + 1) % 6], at: ago(mins - 110) }
        ] : [{ k: '发现', by: PEOPLE[(i + 3) % 6], at: ago(mins) }]
      });
    }
  })();

  /* ---------- 根因任务 14 ---------- */
  var ROOTS = [];
  (function () {
    var steps = ['发生机理', '流出原因', '横向展开', '防再发'];
    for (var i = 0; i < 14; i++) {
      var ev = EVENTS[i + 3];
      ROOTS.push({
        id: 'RT-' + String(1180 + i), evId: ev.id, evType: ev.type, st: ev.stName,
        step: i % 4, steps: steps.map(function (s, j) {
          return { name: s, done: j < (i % 4) ? 1 : 0, text: j < (i % 4) ? ('第' + (j + 1) + '步分析结论已确认（历史同类 3 例引用）') : '' };
        }),
        why: [
          { q: '为什么产生该缺陷？', a: i % 2 ? '设备定位精度漂移导致过程参数偏移' : '来料批次波动叠加过程参数上限运行' },
          { q: '为什么参数会偏移？', a: '工装定位销磨损未纳入点检项' },
          { q: '为什么未纳入点检？', a: '点检清单自量产以来未随设备状态更新' }
        ],
        assign: '工艺', due: ago(-(24 - i) * 60), owner: PEOPLE[i % 6], similar: 3 + i * 5
      });
    }
  })();

  /* ---------- 整改任务 14 ---------- */
  var ACTIONS = [];
  (function () {
    var sts = ['待实施', '实施中', '实施中', '待验收', '待验收', '已验收', '已验收', '逾期'];
    for (var i = 0; i < 14; i++) {
      var r = ROOTS[i % 14];
      ACTIONS.push({
        id: 'CT-' + String(900 + i), rootId: r.id, evId: r.evId,
        content: ['更换 A03 工位定位销并更新点检清单', '调整热压保压时间并增加曲线监控', '升级来料扫码防混批规则', '校准流量测试台并封样复核'][i % 4],
        owner: PEOPLE[(i + 1) % 6], progress: sts[i] === '待实施' ? 0 : (i * 17) % 100,
        status: sts[i], due: ago(-(i + 2) * 12 * 60)
      });
    }
  })();

  /* ---------- 防错措施 20 ---------- */
  var POKAYOKES = [];
  (function () {
    var types = ['光电检测', '程序互锁', '工装防错', '扫码防混批', '称重防漏装'];
    var sts = ['生效', '生效', '生效', '生效', '生效', '生效', '生效', '验证中', '验证中', '实施中', '实施中', '审批中', '提案', '提案', '生效', '生效', '失效', '失效', '生效', '验证中'];
    for (var i = 0; i < 20; i++) {
      var stn = STATIONS[(i * 5 + 2) % STATIONS.length];
      POKAYOKES.push({
        id: 'PK-' + String(210 + i), name: ['密封圈到位光电检测', '扭矩自动补偿拧紧', '轴承压入位移互锁', '装箱称重防漏装', '配方扫码防错料', '壳体气孔超声全检', '铆接位移下限互锁', '来料标签防混批', '热压曲线异常停线', '绕组电阻上下限互锁'][i % 10],
        st: stn.name, type: types[i % types.length], status: sts[i],
        intercept: sts[i] === '生效' ? 12 + i * 7 : 0, owner: PEOPLE[i % 6], since: ago((i + 2) * 9 * 24 * 60),
        trial: sts[i] === '验证中' ? { days: 3 + (i % 4), hit: 2 + (i % 3), false: 1 } : null
      });
    }
  })();

  /* ---------- 投诉 14 ---------- */
  var COMPLAINTS = [];
  (function () {
    var custs = ['华东基地客户 A', '华北基地客户 B', '海外客户 C 区', '华南基地客户 D', '西南基地客户 E'];
    var prods = ['CJ-WP-0188A 电子水泵', 'CJ-BP-1102A 前制动片', 'CJ-AL-4001A 发电机', 'CJ-TB-6001A 正时套件', 'CJ-SP-7501A 火花塞'];
    for (var i = 0; i < 14; i++) {
      COMPLAINTS.push({
        id: 'CC-' + String(2024 + i), src: i % 3 === 0 ? '0km' : '市场', cust: custs[i % 5],
        prod: prods[i % 5], batch: 'WP-2411-' + String(80 + i), phen: ['异响', '渗漏', '扭矩衰减', '电气故障', '外观缺陷'][i % 5],
        d8: i % 8, qty: 2 + i * 3, amt: (2 + i * 3) * 285,
        status: i < 5 ? '处理中' : '已关闭', owner: PEOPLE[i % 6], due: ago(-(i + 3) * 24 * 60),
        linkedEv: EVENTS[10 + i].id
      });
    }
  })();

  /* ---------- 知识库案例 24 ---------- */
  var KB = [];
  (function () {
    for (var i = 0; i < 24; i++) {
      var dt = DEF_TYPES[i % DEF_TYPES.length];
      KB.push({
        id: 'KC-' + String(300 + i), type: dt.t, st: STATIONS[(i * 3 + 1) % STATIONS.length].name,
        root: ['设备定位精度漂移', '来料批次波动', '检测基准偏移', '工装磨损未点检', '参数漂移叠加', '操作防错失效'][i % 6],
        fix: ['更换定位销并更新点检清单', '升级来料抽检规则', '校准检测基准并封样', '工装纳入周点检', '参数加严监控规则', '恢复防错并培训复核'][i % 6],
        poke: POKAYOKES[i % POKAYOKES.length].name,
        refs: 8 + i * 3, when: ago((i + 4) * 6 * 24 * 60),
        kw: dt.t + ' 根因 ' + KB ? '' : ''
      });
      KB[i].kw = dt.t;
    }
  })();

  /* ---------- 团队 ---------- */
  var TEAM = [
    { name: '王成均', no: 'CJ-E0827', role: 'FDE 主管', resp: 92, closed: 38, skills: { s1: 5, s2: 5, s3: 4, s4: 5 } },
    { name: '陈曦', no: 'CJ-E1103', role: '驻线 FDE', resp: 74, closed: 44, skills: { s1: 5, s2: 4, s3: 5, s4: 4 } },
    { name: '李建平', no: 'CJ-E0618', role: '驻线 FDE', resp: 96, closed: 41, skills: { s1: 4, s2: 5, s3: 3, s4: 4 } },
    { name: '孙倩', no: 'CJ-E0921', role: '数据分析师', resp: 141, closed: 22, skills: { s1: 3, s2: 5, s3: 4, s4: 3 } },
    { name: '赵海', no: 'CJ-E1207', role: '工艺工程师', resp: 118, closed: 30, skills: { s1: 4, s2: 3, s3: 4, s4: 3 } },
    { name: '林晓芸', no: 'CJ-E0530', role: '质量工程师', resp: 103, closed: 35, skills: { s1: 4, s2: 4, s3: 3, s4: 5 } }
  ];
  var SHIFTS = [
    { line: 'A', s: '白班', who: '陈曦', st: '在岗' }, { line: 'A', s: '夜班', who: '李建平', st: '在岗' },
    { line: 'B', s: '白班', who: '王成均', st: '在岗' }, { line: 'B', s: '夜班', who: '赵海', st: '交接中' },
    { line: 'C', s: '白班', who: '林晓芸', st: '在岗' }, { line: 'C', s: '夜班', who: '孙倩', st: '在岗' }
  ];
  var HANDOVERS = [];
  (function () {
    for (var i = 0; i < 10; i++) {
      HANDOVERS.push({
        id: 'HO-' + String(90 + i), time: ago((i + 1) * 12 * 60), from: PEOPLE[i % 6], to: PEOPLE[(i + 1) % 6],
        line: ['A 线', 'B 线', 'C 线'][i % 3],
        note: ['3 单事件待闭环，已挂接下一班', 'SPC 2 组参数接近控制限，关注', '正常交接，无遗留事项', '防错 PK-224 验证中，记录拦截数据'][i % 4]
      });
    }
  })();

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-V', name: '缺陷初判智能体', scope: '3 个视觉工位', today: 4212, acc: 96.8, status: '运行中', conf: 90 },
    { id: 'AG-R', name: '根因检索智能体', scope: '缺陷知识库 24 案例', today: 46, acc: 91.2, status: '运行中', conf: 85 },
    { id: 'AG-W', name: '报告生成智能体', scope: '周报/月报草稿', today: 12, acc: 100, status: '运行中', conf: 95 }
  ];
  var AGENT_FLOW = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 3), agent: ['缺陷初判智能体', '根因检索智能体', '报告生成智能体'][i % 3],
        task: ['初判结果已写入 DE-2607（置信度 96%）', '完成 1 次相似缺陷检索（命中 6 例）', '周报草稿更新，待人工复核', '初判置信度 82%，进入人工复核队列'][i % 4],
        need: i % 4 === 3 ? 1 : 0
      });
    }
  })();
  var AGENT_REVIEW = [];
  (function () {
    for (var i = 0; i < 6; i++) {
      AGENT_REVIEW.push({
        id: 'RV-' + (40 + i), evId: EVENTS[i + 5].id, type: EVENTS[i + 5].type, conf: 78 + i * 3,
        agent: '缺陷初判智能体', time: ago((i + 1) * 8)
      });
    }
  })();

  /* ---------- 审计日志 30 ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['标记事件开始响应', '生成根因任务', '确认四步法第 3 步', '提交整改任务验收', '审批通过防错措施', '更新 SPC 控制限', '生成缺陷事件（SPC 规则）', '导出批次质量报告', '处理误报复核', '更新交接班日志', '编辑智能体置信度阈值', '生成周报'];
    for (var i = 0; i < 30; i++) {
      AUDITS.push({
        time: ago((i + 1) * 14), who: PEOPLE[i % 6], mod: ['事件台', '根因', '根因', '整改', '防错', 'SPC', 'SPC', '洞察', '视觉', '团队', '智能体', '洞察'][i % 12],
        act: acts[i % acts.length], obj: ['DE-2601', 'RT-1181', 'PK-221', 'CC-2024', 'P-A03'][i % 5]
      });
    }
  })();

  /* ---------- 通知 ---------- */
  var NOTIFS = [
    { t: '待审批', msg: '防错措施 PK-225 提交审批，等待质量主管处理', time: ago(12) },
    { t: '超时升级', msg: 'DE-2603 响应超时，已升级至 FDE 主管', time: ago(24) },
    { t: '智能体', msg: '报告生成智能体：第 49 周周报草稿已就绪', time: ago(40) },
    { t: 'SPC', msg: '参数 P-C04（拆解扭矩）CPK 降至 1.26，低于警戒线', time: ago(55) },
    { t: '待复核', msg: '6 条低置信度初判等待人工复核', time: ago(70) },
    { t: '闭环', msg: 'DE-2598 已完成闭环，累计拦截 +1', time: ago(95) },
    { t: '投诉', msg: 'CC-2025 8D 已推进至 D4，剩余 2 个工作日', time: ago(130) },
    { t: '视觉', msg: 'A04 视觉工位检出率 99.2%，误报率 0.4%', time: ago(180) }
  ];

  /* ---------- 趋势与帕累托 ---------- */
  var TRENDS = {
    detect: [85.2, 86.8, 88.4, 90.1, 92.6, 94.8, 96.2, 97.4, 98.1, 98.6, 98.9, 99.2],
    zero: [1.8, 1.7, 1.5, 1.4, 1.3, 1.1, 1.0, 0.9, 0.8, 0.7, 0.7, 0.6],
    market: [3.6, 3.5, 3.3, 3.1, 2.9, 2.8, 2.6, 2.5, 2.3, 2.2, 2.2, 2.1],
    cycle: [38, 36, 34, 33, 30, 29, 27, 26, 24, 23, 22, 21],
    poke: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
  };
  var PARETO = [
    { t: '密封圈压装偏位', v: 42 }, { t: '扭矩离散超限', v: 31 }, { t: '壳体气孔', v: 26 },
    { t: '流量测试波动', v: 18 }, { t: 'AI 低置信度', v: 12 }, { t: '来料混批', v: 9 },
    { t: '热压厚度超差', v: 7 }, { t: '装箱漏扫', v: 6 }, { t: '绕组电阻异常', v: 4 }, { t: '输出电压漂移', v: 3 }
  ];

  /* ---------- 视觉检出流 ---------- */
  var VISION = [];
  (function () {
    var sts = ['A04', 'B04', 'C04'];
    for (var i = 0; i < 50; i++) {
      var isDef = i % 11 === 0;
      VISION.push({
        time: ago(i * 2), st: sts[i % 3], ok: !isDef,
        conf: isDef ? 82 + (i % 14) : 95 + (i % 4),
        item: isDef ? ['密封圈偏位', '表面划伤', '气孔', '缺件'][i % 4] : '合格'
      });
    }
  })();

  /* ---------- 回放数据（每个关键工位 240 点，含异常段） ---------- */
  function replayData(base, sigma, anomalyAt) {
    var pts = [];
    for (var i = 0; i < 240; i++) {
      var v = base + (Math.random() - 0.5) * 2 * sigma;
      if (i >= anomalyAt && i < anomalyAt + 14) v = base + sigma * (3.2 + (i - anomalyAt) * 0.35);
      pts.push(+v.toFixed(3));
    }
    return pts;
  }
  var REPLAYS = {
    A03: { name: '密封圈压装位移', unit: 'mm', lcl: 12.25, ucl: 12.85, pts: replayData(12.55, 0.09, 118), eventAt: 125 },
    A06: { name: '紧固扭矩', unit: 'N·m', lcl: 21.5, ucl: 24.5, pts: replayData(23.0, 0.4, 100), eventAt: 108 },
    B03: { name: '热压压力', unit: 'MPa', lcl: 26.0, ucl: 32.0, pts: replayData(29.0, 1.0, 90), eventAt: 98 },
    C07: { name: '输出电压', unit: 'V', lcl: 13.8, ucl: 14.6, pts: replayData(14.2, 0.13, 130), eventAt: 138 }
  };

  window.__FDE__ = {
    NOW: NOW, PEOPLE: PEOPLE, STATIONS: STATIONS, SPC_PARAMS: SPC_PARAMS,
    EVENTS: EVENTS, EV_STAT: EV_STAT, ROOTS: ROOTS, ACTIONS: ACTIONS,
    POKAYOKES: POKAYOKES, COMPLAINTS: COMPLAINTS, KB: KB,
    TEAM: TEAM, SHIFTS: SHIFTS, HANDOVERS: HANDOVERS,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, AGENT_REVIEW: AGENT_REVIEW,
    AUDITS: AUDITS, NOTIFS: NOTIFS, TRENDS: TRENDS, PARETO: PARETO,
    VISION: VISION, REPLAYS: REPLAYS
  };
})();
