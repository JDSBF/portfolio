/* ============================================================
   成均AI · 匹配关系数据中心 — 业务数据层
   关系条目 80 · 图谱 30 节点 / 44 边 · 导入批次 15 · 调用日志 60
   数据产品 8 · 伙伴 10 · 审计 25 · 通知 8 · 关联矩阵 5×10(50 格)
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 关系类型（5） ---------- */
  var REL_TYPES = [
    { key: 'alt', name: '替代', color: '#f5b03c' },
    { key: 'inter', name: '互换', color: '#34d399' },
    { key: 'sub', name: '从属', color: '#60a5fa' },
    { key: 'kit', name: '配套', color: '#a78bfa' },
    { key: 'fit', name: '适用', color: '#22d3ee' }
  ];

  /* ---------- 来源（10） ---------- */
  var SOURCES = ['厂商目录', '供应商申报', '交易撮合', '工单反馈', '标准引用', '智能体挖掘', '人工录入', '批量导入', '第三方校验', '历史迁移'];

  /* ---------- 图谱节点（30） ---------- */
  var NODES = [
    { id: 'n01', code: 'CP-8261', name: '电子水泵总成', cat: '冷却泵', x: 450, y: 280, hub: true },
    { id: 'n02', code: 'CP-8261A', name: '水泵叶轮', cat: '冷却泵', x: 372, y: 210, hub: false },
    { id: 'n03', code: 'CP-7720', name: '前制动片·陶瓷', cat: '制动', x: 200, y: 140, hub: true },
    { id: 'n04', code: 'CP-7721', name: '前制动片·半金属', cat: '制动', x: 288, y: 104, hub: false },
    { id: 'n05', code: 'CP-7722', name: '制动盘', cat: '制动', x: 176, y: 228, hub: false },
    { id: 'n06', code: 'CP-7723', name: '制动卡钳', cat: '制动', x: 278, y: 262, hub: false },
    { id: 'n07', code: 'CP-9401', name: '起动机', cat: '电气', x: 716, y: 120, hub: true },
    { id: 'n08', code: 'CP-9402', name: '发电机', cat: '电气', x: 788, y: 188, hub: false },
    { id: 'n09', code: 'CP-9403', name: '点火线圈', cat: '电气', x: 700, y: 214, hub: false },
    { id: 'n10', code: 'CP-6400', name: '火花塞·铱金', cat: '电气', x: 636, y: 122, hub: false },
    { id: 'n11', code: 'CP-6401', name: '火花塞·铂金', cat: '电气', x: 596, y: 194, hub: false },
    { id: 'n12', code: 'CP-5001', name: '机油滤清器', cat: '滤清', x: 122, y: 300, hub: false },
    { id: 'n13', code: 'CP-5002', name: '空气滤清器', cat: '滤清', x: 122, y: 376, hub: false },
    { id: 'n14', code: 'CP-5003', name: '燃油滤清器', cat: '滤清', x: 188, y: 344, hub: false },
    { id: 'n15', code: 'CP-3100', name: '正时皮带', cat: '传动', x: 200, y: 470, hub: false },
    { id: 'n16', code: 'CP-3101', name: '张紧轮', cat: '传动', x: 268, y: 522, hub: false },
    { id: 'n17', code: 'CP-3102', name: '正时套件', cat: '传动', x: 150, y: 522, hub: false },
    { id: 'n18', code: 'CP-8800', name: '转向机', cat: '转向悬挂', x: 762, y: 438, hub: false },
    { id: 'n19', code: 'CP-8801', name: '转向拉杆', cat: '转向悬挂', x: 826, y: 490, hub: false },
    { id: 'n20', code: 'CP-8802', name: '助力泵', cat: '转向悬挂', x: 704, y: 500, hub: false },
    { id: 'n21', code: 'CP-7200', name: '前减震器', cat: '转向悬挂', x: 680, y: 356, hub: false },
    { id: 'n22', code: 'CP-7201', name: '后减震器', cat: '转向悬挂', x: 618, y: 424, hub: false },
    { id: 'n23', code: 'CP-7202', name: '悬挂弹簧', cat: '转向悬挂', x: 706, y: 296, hub: false },
    { id: 'n24', code: 'CP-6500', name: '散热器', cat: '冷却泵', x: 530, y: 206, hub: true },
    { id: 'n25', code: 'CP-6501', name: '节温器', cat: '冷却泵', x: 612, y: 282, hub: false },
    { id: 'n26', code: 'CP-6502', name: '冷却风扇', cat: '冷却泵', x: 560, y: 360, hub: false },
    { id: 'n27', code: 'CP-7700', name: '离合器总成', cat: '传动', x: 342, y: 468, hub: true },
    { id: 'n28', code: 'CP-7701', name: '离合器片', cat: '传动', x: 306, y: 542, hub: false },
    { id: 'n29', code: 'CP-5400', name: '蓄电池', cat: '电气', x: 828, y: 286, hub: false },
    { id: 'n30', code: 'CP-5401', name: '线束总成', cat: '电气', x: 770, y: 356, hub: false }
  ];

  var HUB_CODES = ['CP-8261', 'CP-7720', 'CP-9401', 'CP-6500', 'CP-7700'];

  /* ---------- 图谱边（44 条，5 类） ---------- */
  var EDGES = [];
  function mkEdge(a, b, t, w) {
    var na = NODES.filter(function (n) { return n.id === a; })[0];
    var nb = NODES.filter(function (n) { return n.id === b; })[0];
    EDGES.push({ id: 'EG-' + (EDGES.length + 1), a: a, b: b, t: t, w: w, fromCode: na.code, toCode: nb.code });
  }
  /* 从属 sub（7） */
  mkEdge('n02', 'n01', 'sub', 98); mkEdge('n15', 'n17', 'sub', 97); mkEdge('n16', 'n17', 'sub', 96);
  mkEdge('n28', 'n27', 'sub', 95); mkEdge('n26', 'n24', 'sub', 94); mkEdge('n19', 'n18', 'sub', 93);
  mkEdge('n23', 'n21', 'sub', 92);
  /* 配套 kit（12） */
  mkEdge('n01', 'n25', 'kit', 95); mkEdge('n15', 'n16', 'kit', 94); mkEdge('n03', 'n05', 'kit', 93);
  mkEdge('n05', 'n06', 'kit', 92); mkEdge('n10', 'n09', 'kit', 96); mkEdge('n08', 'n29', 'kit', 91);
  mkEdge('n18', 'n20', 'kit', 90); mkEdge('n24', 'n25', 'kit', 89); mkEdge('n29', 'n07', 'kit', 88);
  mkEdge('n21', 'n22', 'kit', 87); mkEdge('n12', 'n13', 'kit', 86); mkEdge('n30', 'n08', 'kit', 85);
  /* 互换 inter（4） */
  mkEdge('n03', 'n04', 'inter', 99); mkEdge('n10', 'n11', 'inter', 98);
  mkEdge('n07', 'n08', 'inter', 82); mkEdge('n12', 'n14', 'inter', 78);
  /* 替代 alt（4） */
  mkEdge('n04', 'n03', 'alt', 95); mkEdge('n11', 'n10', 'alt', 96);
  mkEdge('n22', 'n21', 'alt', 80); mkEdge('n13', 'n12', 'alt', 76);
  /* 适用 fit（17） */
  mkEdge('n25', 'n01', 'fit', 97); mkEdge('n24', 'n01', 'fit', 96); mkEdge('n26', 'n01', 'fit', 94);
  mkEdge('n30', 'n07', 'fit', 88); mkEdge('n05', 'n03', 'fit', 93); mkEdge('n06', 'n05', 'fit', 92);
  mkEdge('n04', 'n05', 'fit', 91); mkEdge('n11', 'n09', 'fit', 90); mkEdge('n09', 'n08', 'fit', 85);
  mkEdge('n29', 'n07', 'fit', 89); mkEdge('n30', 'n29', 'fit', 87); mkEdge('n12', 'n01', 'fit', 80);
  mkEdge('n15', 'n01', 'fit', 82); mkEdge('n22', 'n21', 'fit', 84); mkEdge('n23', 'n21', 'fit', 83);
  mkEdge('n13', 'n01', 'fit', 79); mkEdge('n14', 'n01', 'fit', 78);

  /* ---------- 关系条目（80） ---------- */
  var TYPE_NAMES = REL_TYPES.map(function (t) { return t.name; });
  var ENTRIES = [];
  (function () {
    var sts = ['待认证', '待认证', '待认证', '待认证', '待认证', '待认证', '待认证', '待认证', '待认证', '待认证',
      '认证驳回', '认证驳回', '认证驳回', '认证驳回', '认证驳回', '认证驳回', '认证通过'];
    var notes = ['双向等效件，历史成交 12 笔', '跨目录比对命中，置信度较高', '装配从属关系，多批次佐证', '维修工单高频组合件', '适配关系经第三方校验', '智能体挖掘候选，待复核'];
    for (var i = 0; i < 80; i++) {
      var a = NODES[(i * 3 + 1) % NODES.length];
      var b = NODES[(i * 5 + 2) % NODES.length];
      if (a.id === b.id) b = NODES[(i * 5 + 7) % NODES.length];
      var status = i < 10 ? '待认证' : (i < 16 ? '认证驳回' : '认证通过');
      ENTRIES.push({
        id: 'RL-' + String(8600 + i),
        fromCode: a.code, toCode: b.code, fromName: a.name, toName: b.name,
        type: TYPE_NAMES[i % TYPE_NAMES.length],
        source: SOURCES[i % SOURCES.length],
        conf: 80 + (i * 7) % 19,
        status: status,
        owner: status === '认证通过' ? PEOPLE[(i + 3) % 8] : PEOPLE[i % 8],
        time: ago((i + 1) * 7),
        note: notes[i % notes.length],
        weight: 1 + (i % 4)
      });
    }
  })();

  /* ---------- 导入批次（15） ---------- */
  var IMPORTS = [];
  (function () {
    var names = ['电子水泵冷却系关系包', '制动系统等效件批次', '点火电气适配关系包', '滤清器保养套件批次', '正时传动从属关系包',
      '转向悬挂关系快照', '离合器组件关系包', '全量历史关系迁移', '电商交易撮合关系导入', '工单反馈关系沉淀',
      '第三方校验回传批次', '智能体挖掘候选批次', '标准引用关系清单', '厂商目录增量同步', '供应商申报关系包'];
    for (var i = 0; i < 15; i++) {
      var total = 40 + i * 13;
      var added = Math.round(total * (0.5 + (i % 4) * 0.08));
      var conflict = i % 4 === 2 ? 3 + (i % 5) : 0;
      var failed = i % 5 === 0 ? 1 + (i % 3) : 0;
      IMPORTS.push({
        id: 'IB-' + String(2400 + i), name: names[i], src: SOURCES[i % SOURCES.length],
        fileName: 'RL-BATCH-' + String(2411 - (i % 6)) + '.csv',
        total: total, added: added, conflict: conflict, failed: failed,
        status: i < 4 ? ['校验中', '待处理', '已入库', '已入库'][i] : (i < 6 ? '待处理' : (i < 12 ? '已入库' : '已驳回')),
        owner: PEOPLE[i % 8], time: ago((i + 1) * 5 * 60),
        checks: [
          { k: '格式校验', ok: true, msg: 'CSV 结构合规，字段完整' },
          { k: '编码识别', ok: failed === 0, msg: failed === 0 ? '件号编码已识别' : failed + ' 行编码无法识别' },
          { k: '冲突检测', ok: conflict === 0, msg: conflict === 0 ? '无主数据冲突' : conflict + ' 条与现有关系冲突' }
        ]
      });
    }
  })();

  /* ---------- 下游应用与调用日志（60） ---------- */
  var DOWNSTREAM_APPS = ['CP-零件目录', 'CP-交易撮合', 'CP-维修工单', 'CP-库存联动', 'CP-保险定损', 'CP-质量追溯'];
  var CALLS = [];
  (function () {
    var apis = ['/rel/match', '/rel/equivalents', '/rel/components', '/rel/kit', '/rel/fit', '/rel/batch'];
    var methods = ['GET', 'GET', 'POST', 'GET', 'GET', 'POST'];
    for (var i = 0; i < 60; i++) {
      var st = i % 17 === 0 ? '失败' : (i % 11 === 0 ? '限流' : '成功');
      CALLS.push({
        id: 'CALL-' + String(10000 + i), app: DOWNSTREAM_APPS[i % DOWNSTREAM_APPS.length],
        api: apis[i % apis.length], method: methods[i % methods.length],
        status: st, latency: st === '成功' ? 18 + (i * 7) % 60 : (st === '限流' ? 120 + (i % 40) : 0),
        param: ['件号', 'VIN 平台码', '关系类型', '批次号', '目录 ID'][i % 5],
        time: ago(i * 3)
      });
    }
  })();

  /* ---------- 数据产品（8） ---------- */
  var PRODUCTS = [
    { id: 'DP-901', name: '等效互换关系集', scope: '全部 5 类关系', status: '已发布', sub: true, quota: 5000, owner: '王成均', time: ago(2 * 24 * 60), desc: '面向目录与交易应用的等效件/互换件关系查询', fields: ['件号', '关系类型', '置信度', '来源'], subs: 6 },
    { id: 'DP-902', name: '配套组合关系集', scope: '配套 / 从属', status: '已发布', sub: true, quota: 3000, owner: '陈曦', time: ago(4 * 24 * 60), desc: '维修与保养场景的配套组合与从属关系', fields: ['主件', '从件', '组合权重'], subs: 5 },
    { id: 'DP-903', name: '适配关系检索', scope: '适用关系', status: '已发布', sub: false, quota: 2000, owner: '李建平', time: ago(6 * 24 * 60), desc: '按件号检索适用关系与适配候选', fields: ['件号', '适配目标', '置信度'], subs: 3 },
    { id: 'DP-904', name: '关系质量画像', scope: '质量指标', status: '已发布', sub: true, quota: 800, owner: '孙倩', time: ago(9 * 24 * 60), desc: '覆盖率 / 冲突率 / 来源分布等质量画像数据', fields: ['指标', '维度', '周期'], subs: 4 },
    { id: 'DP-905', name: '批量匹配服务', scope: '批量导入', status: '草稿', sub: false, quota: 0, owner: '赵海', time: ago(11 * 24 * 60), desc: '批量件号匹配与冲突回传能力（建设中）', fields: ['批次', '匹配结果', '冲突'], subs: 0 },
    { id: 'DP-906', name: '伙伴交换数据包', scope: '生态交换', status: '已发布', sub: false, quota: 1500, owner: '林晓芸', time: ago(14 * 24 * 60), desc: '面向签署协议的伙伴提供关系数据交换包', fields: ['伙伴', '协议', '交换量'], subs: 2 },
    { id: 'DP-907', name: '审计追溯数据集', scope: '治理审计', status: '已发布', sub: true, quota: 600, owner: '周凯', time: ago(18 * 24 * 60), desc: '关系变更与认证流转的审计追溯数据', fields: ['时间', '操作人', '对象'], subs: 3 },
    { id: 'DP-908', name: '智能体洞察输出', scope: '智能体', status: '已下线', sub: false, quota: 0, owner: '吴敏', time: ago(26 * 24 * 60), desc: '关系挖掘与冲突检测智能体输出数据（暂下线）', fields: ['任务', '发现', '置信度'], subs: 0 }
  ];

  /* ---------- 合作伙伴（10） ---------- */
  var PARTNERS = [
    { id: 'PT-301', name: '华东区域配件联盟', level: 'A', type: '目录交换', dataIn: 12800, dataOut: 9600, agreement: '已签署', owner: '王成均', time: ago(30 * 24 * 60), scope: '等效互换 + 配套' },
    { id: 'PT-302', name: '华北售后网络', level: 'A', type: '调用接入', dataIn: 8200, dataOut: 7400, agreement: '已签署', owner: '陈曦', time: ago(40 * 24 * 60), scope: '适配 + 从属' },
    { id: 'PT-303', name: '西南维修连锁', level: 'B', type: '目录交换', dataIn: 6100, dataOut: 5300, agreement: '已签署', owner: '李建平', time: ago(50 * 24 * 60), scope: '配套 + 互换' },
    { id: 'PT-304', name: '华南零部件流通商', level: 'B', type: '交易撮合', dataIn: 7400, dataOut: 6800, agreement: '未签署', owner: '孙倩', time: ago(55 * 24 * 60), scope: '全量关系' },
    { id: 'PT-305', name: '中部再制造基地', level: 'B', type: '调用接入', dataIn: 3900, dataOut: 3600, agreement: '已签署', owner: '赵海', time: ago(60 * 24 * 60), scope: '替代 + 互换' },
    { id: 'PT-306', name: '东北物流枢纽', level: 'C', type: '目录交换', dataIn: 2100, dataOut: 1800, agreement: '未签署', owner: '林晓芸', time: ago(70 * 24 * 60), scope: '配套 + 从属' },
    { id: 'PT-307', name: '西北服务商', level: 'C', type: '调用接入', dataIn: 1500, dataOut: 1300, agreement: '未签署', owner: '周凯', time: ago(80 * 24 * 60), scope: '适用' },
    { id: 'PT-308', name: '沿海出口代理', level: 'B', type: '目录交换', dataIn: 5600, dataOut: 5100, agreement: '已签署', owner: '吴敏', time: ago(90 * 24 * 60), scope: '等效互换' },
    { id: 'PT-309', name: '内陆仓储联盟', level: 'C', type: '交易撮合', dataIn: 900, dataOut: 760, agreement: '未签署', owner: '王成均', time: ago(100 * 24 * 60), scope: '配套' },
    { id: 'PT-310', name: '区域保险合作体', level: 'B', type: '调用接入', dataIn: 4300, dataOut: 3900, agreement: '未签署', owner: '陈曦', time: ago(110 * 24 * 60), scope: '适用 + 互换' }
  ];

  /* ---------- 智能体（3）与任务流 ---------- */
  var AGENTS = [
    { id: 'AG-RM', name: '关系挖掘智能体', scope: '厂商目录 × 交易撮合', today: 1284, status: '运行中', conf: 92, desc: '从目录与交易数据中挖掘等效/适配候选关系' },
    { id: 'AG-CD', name: '冲突检测智能体', scope: '全量关系主数据', today: 86, status: '运行中', conf: 88, desc: '检测重复、矛盾与低置信关系，输出处置建议' },
    { id: 'AG-RP', name: '报告生成智能体', scope: '质量 / 生态周报', today: 12, status: '已暂停', conf: 95, desc: '生成关系质量与平台生态周报草稿' }
  ];
  var AGENT_FLOW = [];
  (function () {
    var tasks = ['挖掘候选关系 3 条进入待认证', '完成 1 次等效件聚类（命中 12 例）', '周报草稿更新，待人工复核', '检测到 2 条重复关系，已挂起', '低置信关系复核建议已生成', '适配关系批量校验完成'];
    for (var i = 0; i < 20; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 4), agent: ['关系挖掘智能体', '冲突检测智能体', '报告生成智能体'][i % 3],
        task: tasks[i % tasks.length], need: i % 5 === 0 ? 1 : 0
      });
    }
  })();

  /* ---------- 治理规则（6）与白名单（10） ---------- */
  var RULES = [
    { id: 'GR-01', name: '等效件认证规则', desc: '互换/替代关系需 ≥2 个独立来源佐证方可认证通过', on: true, level: '强制', updatedBy: '王成均' },
    { id: 'GR-02', name: '从属关系规则', desc: '从属关系须匹配总成 BOM 结构且编码前缀一致', on: true, level: '强制', updatedBy: '陈曦' },
    { id: 'GR-03', name: '低置信拦截规则', desc: '置信度 < 82 的关系自动进入人工复核队列', on: true, level: '强制', updatedBy: '李建平' },
    { id: 'GR-04', name: '来源佐证规则', desc: '交易撮合来源须有 ≥3 笔历史成交佐证', on: false, level: '建议', updatedBy: '孙倩' },
    { id: 'GR-05', name: '第三方校验规则', desc: '标准引用与第三方校验来源优先采用', on: true, level: '建议', updatedBy: '赵海' },
    { id: 'GR-06', name: '白名单豁免规则', desc: '白名单内件号可跳过来源佐证校验', on: true, level: '建议', updatedBy: '林晓芸' }
  ];
  var WHITELIST = [
    { id: 'WL-001', code: 'CP-8261', name: '电子水泵总成', reason: '核心件，多来源一致', owner: '王成均', time: ago(3 * 24 * 60) },
    { id: 'WL-002', code: 'CP-7720', name: '前制动片·陶瓷', reason: '交易数据充分', owner: '陈曦', time: ago(5 * 24 * 60) },
    { id: 'WL-003', code: 'CP-6400', name: '火花塞·铱金', reason: '标准引用权威', owner: '李建平', time: ago(7 * 24 * 60) },
    { id: 'WL-004', code: 'CP-5001', name: '机油滤清器', reason: '保养套件高频件', owner: '孙倩', time: ago(9 * 24 * 60) },
    { id: 'WL-005', code: 'CP-3102', name: '正时套件', reason: '从属结构稳定', owner: '赵海', time: ago(12 * 24 * 60) },
    { id: 'WL-006', code: 'CP-8800', name: '转向机', reason: '适配关系已校准', owner: '林晓芸', time: ago(15 * 24 * 60) },
    { id: 'WL-007', code: 'CP-6500', name: '散热器', reason: '冷却系核心件', owner: '周凯', time: ago(18 * 24 * 60) },
    { id: 'WL-008', code: 'CP-7700', name: '离合器总成', reason: '从属件完整', owner: '吴敏', time: ago(21 * 24 * 60) },
    { id: 'WL-009', code: 'CP-9402', name: '发电机', reason: '电气适配充分', owner: '王成均', time: ago(24 * 24 * 60) },
    { id: 'WL-010', code: 'CP-7200', name: '前减震器', reason: '悬挂配套稳定', owner: '陈曦', time: ago(28 * 24 * 60) }
  ];

  /* ---------- 关联矩阵（关系类型 × 来源 = 5 × 10 = 50 格） ---------- */
  var MATRIX = { rows: REL_TYPES.map(function (t) { return t.name; }), cols: SOURCES.slice(), cells: [] };
  (function () {
    for (var i = 0; i < REL_TYPES.length; i++) {
      var row = [];
      for (var j = 0; j < SOURCES.length; j++) {
        row.push(4 + ((i * 3 + j * 5 + (i * j * 2)) % 18));
      }
      MATRIX.cells.push(row);
    }
  })();

  /* ---------- 审计日志（25） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['认证通过关系条目', '驳回关系条目', '处理导入批次冲突', '新建数据产品', '切换产品订阅', '签署伙伴数据交换协议', '切换认证规则', '更新白名单', '设置调用配额', '导出关系清单', '智能体冲突检测', '编辑系统阈值'];
    var mods = ['条目', '条目', '导入', '产品', '产品', '生态', '治理', '治理', '调用', '条目', '智能体', '洞察'];
    for (var i = 0; i < 25; i++) {
      AUDITS.push({
        id: 'LOG-' + String(1200 + i), time: ago((i + 1) * 9), who: PEOPLE[i % 8],
        mod: mods[i % mods.length], act: acts[i % acts.length],
        obj: ['RL-8601', 'IB-2401', 'DP-901', 'PT-301', 'GR-01', 'CALL-10001'][i % 6]
      });
    }
  })();

  /* ---------- 通知（8） ---------- */
  var NOTIFS = [
    { t: '待认证', msg: '新增 10 条关系条目待认证，请进入条目管理处理', time: ago(12) },
    { t: '冲突', msg: '导入批次 IB-2402 存在 5 条冲突待处置', time: ago(26) },
    { t: '智能体', msg: '关系挖掘智能体：3 条候选关系已进入待认证队列', time: ago(40) },
    { t: '质量', msg: '关系覆盖率 92.8%，冲突率降至 4.1%', time: ago(58) },
    { t: '生态', msg: '伙伴 PT-304 数据交换协议待签署', time: ago(75) },
    { t: '配额', msg: '数据产品 DP-901 配额使用率已达 82%', time: ago(95) },
    { t: '审计', msg: '周凯 导出了关系清单（80 条）', time: ago(130) },
    { t: '规则', msg: '治理规则 GR-04 已暂停，待复核', time: ago(180) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    growth: [412, 436, 461, 489, 518, 551, 587, 621, 658, 692, 731, 772],
    health: [88.1, 89.0, 89.6, 90.2, 90.8, 91.3, 91.9, 92.2, 92.6, 93.1, 93.4, 93.8],
    quality: [86.2, 87.4, 88.1, 89.0, 89.8, 90.4, 91.0, 91.5, 92.0, 92.4, 92.6, 92.8],
    conflict: [6.8, 6.4, 6.1, 5.8, 5.4, 5.1, 4.8, 4.6, 4.3, 4.2, 4.1, 4.1],
    calls: [860, 1040, 1210, 1420, 1680, 1950, 2210, 2480, 2760, 3010, 3290, 3560]
  };
  var TYPE_DIST = [
    { name: '替代', v: 14 }, { name: '互换', v: 16 }, { name: '从属', v: 16 }, { name: '配套', v: 18 }, { name: '适用', v: 16 }
  ];

  window.__REL__ = {
    NOW: NOW, PEOPLE: PEOPLE, REL_TYPES: REL_TYPES, SOURCES: SOURCES,
    NODES: NODES, HUB_CODES: HUB_CODES, EDGES: EDGES, ENTRIES: ENTRIES,
    IMPORTS: IMPORTS, DOWNSTREAM_APPS: DOWNSTREAM_APPS, CALLS: CALLS,
    PRODUCTS: PRODUCTS, PARTNERS: PARTNERS, AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW,
    RULES: RULES, WHITELIST: WHITELIST, MATRIX: MATRIX, AUDITS: AUDITS, NOTIFS: NOTIFS,
    TRENDS: TRENDS, TYPE_DIST: TYPE_DIST
  };
})();
