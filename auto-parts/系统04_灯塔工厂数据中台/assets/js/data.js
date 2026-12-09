/* ============================================================
   成均AI · 灯塔工厂数据中台 — 业务数据层
   设备 40 · 点位 216 · 视觉工位 4 · 告警 60 · 模型 12 · 管道 8 · 审计 25
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, HOUR = 3600e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }
  function agoH(h) { return new Date(NOW - h * HOUR).getTime(); }

  /* ---------- 人员（8） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 边缘节点（8） ---------- */
  var EDGE_NODES = [];
  (function () {
    for (var i = 0; i < 8; i++) {
      EDGE_NODES.push({
        id: 'EN-0' + (i + 1), name: '边缘节点 ' + (i + 1) + ' 号', ws: ['装配一车间', '装配二车间', '机加工车间', '压铸车间'][i % 4],
        devices: 5, online: true, ip: '172.16.8.' + (10 + i), protocol: 'OPC UA / MQTT', load: 32 + (i * 7) % 60
      });
    }
  })();

  /* ---------- 设备（40）· 4 车间 × 10 ---------- */
  var WORKSHOPS = ['装配一车间', '装配二车间', '机加工车间', '压铸车间'];
  var DEV_TYPES = ['压铸机', '加工中心', '装配机器人', '视觉检测机', '拧紧机', '测试台', '清洗机', '激光打标机', 'AGV 运输车', '包装机'];
  var DEVICES = [];
  (function () {
    for (var i = 0; i < 40; i++) {
      var ws = WORKSHOPS[Math.floor(i / 10)];
      var en = EDGE_NODES[i % EDGE_NODES.length];
      var online = i % 9 !== 8;
      DEVICES.push({
        id: 'DV-' + (100 + i), name: ws.charAt(0) + DEV_TYPES[i % 10] + '-' + String(i % 10 + 1).padStart(2, '0'),
        type: DEV_TYPES[i % 10], ws: ws, edge: en.id,
        online: online, state: online ? (i % 7 === 0 ? '告警' : '运行') : '离线',
        protocol: i % 3 === 0 ? 'OPC UA' : i % 3 === 1 ? 'MQTT' : 'Modbus TCP',
        ip: '172.16.8.' + (30 + i), points: 4 + (i % 4) * 2, since: agoH((i % 24 + 1))
      });
    }
  })();

  /* ---------- 点位（216）· 8 组 × 27 ---------- */
  var POINT_GROUPS = [
    { g: '压力', unit: 'MPa', min: 0.4, max: 1.2 },
    { g: '温度', unit: '℃', min: 20, max: 90 },
    { g: '振动', unit: 'mm/s', min: 0, max: 8 },
    { g: '电流', unit: 'A', min: 0, max: 15 },
    { g: '流量', unit: 'L/min', min: 0, max: 60 },
    { g: '位移', unit: 'mm', min: 0, max: 20 },
    { g: '转速', unit: 'rpm', min: 0, max: 3000 },
    { g: '能耗', unit: 'kW', min: 0, max: 80 }
  ];
  var POINTS = [];
  (function () {
    var n = 0;
    POINT_GROUPS.forEach(function (grp, gi) {
      for (var i = 0; i < 27; i++) {
        n++;
        var dev = DEVICES[(gi * 3 + i) % DEVICES.length];
        var base = grp.min + (grp.max - grp.min) * 0.5;
        POINTS.push({
          id: 'PT-' + (1000 + n), dev: dev.id, devName: dev.name, ws: dev.ws,
          name: grp.g + '点位 ' + String(i + 1).padStart(2, '0'), group: grp.g, unit: grp.unit,
          min: grp.min, max: grp.max, value: +base.toFixed(2),
          status: '正常', lost: i % 13 === 0 ? 0.3 : 0
        });
      }
    });
  })();

  /* ---------- 视觉工位（4） ---------- */
  var VISION_STATIONS = [
    { id: 'VS-A04', name: '装配一车间 · 视觉工位 A04', line: '装配一车间', detect: 99.2, false: 0.4, today: 4212, model: 'MOD-01' },
    { id: 'VS-A16', name: '装配二车间 · 视觉工位 A16', line: '装配二车间', detect: 98.8, false: 0.6, today: 3860, model: 'MOD-02' },
    { id: 'VS-B04', name: '机加工车间 · 视觉工位 B04', line: '机加工车间', detect: 99.0, false: 0.5, today: 3150, model: 'MOD-03' },
    { id: 'VS-C01', name: '压铸车间 · 视觉工位 C01', line: '压铸车间', detect: 98.5, false: 0.7, today: 2740, model: 'MOD-04' }
  ];
  var VISION_FLOW = [];
  (function () {
    var sts = ['VS-A04', 'VS-A16', 'VS-B04', 'VS-C01'];
    for (var i = 0; i < 48; i++) {
      var isDef = i % 13 === 0;
      VISION_FLOW.push({
        time: ago(i * 3), st: sts[i % 4], ok: !isDef,
        conf: isDef ? 80 + (i % 15) : 95 + (i % 4),
        item: isDef ? ['表面划伤', '缺件', '气孔', '尺寸超差'][i % 4] : '合格'
      });
    }
  })();

  /* ---------- 告警（60） ---------- */
  var ALARM_LEVELS = ['严重', '一般', '提示'];
  var ALARM_STATS = ['新告警', '响应中', '处置中', '已闭环'];
  var ALARMS = [];
  (function () {
    var descs = ['参数超上限', '参数低于下限', '趋势漂移异常', '通讯中断', '点位值突变', '阈值连续越界', '边缘节点心跳丢失', '数据丢包率超阈值'];
    for (var i = 0; i < 60; i++) {
      var recent = i < 10;
      var status = recent ? ALARM_STATS[i % 3] : '已闭环';
      var dev = DEVICES[(i * 5 + 3) % DEVICES.length];
      var pt = POINTS[(i * 7 + 2) % POINTS.length];
      ALARMS.push({
        id: 'AL-' + (8600 + i), dev: dev.id, devName: dev.name, pt: pt.id, ptName: pt.name,
        level: i % 4 === 0 ? '严重' : (i % 2 ? '一般' : '提示'),
        desc: descs[i % descs.length], value: +(pt.value * 1.15).toFixed(2), unit: pt.unit,
        status: status, sla: recent ? 5 : 0, time: recent ? ago((i + 1) * 4) : agoH(i * 2 + 2),
        owner: status === '已闭环' ? PEOPLE[(i + 2) % 8] : status === '新告警' ? '待响应' : PEOPLE[(i + 1) % 8],
        timeline: status === '已闭环' ? [{ k: '发现', by: '系统', at: agoH(i * 2 + 2) }, { k: '闭环', by: PEOPLE[(i + 2) % 8], at: agoH(i * 2) }] : [{ k: '发现', by: '系统', at: recent ? ago((i + 1) * 4) : agoH(i * 2 + 2) }]
      });
    }
  })();

  /* ---------- 模型（12） ---------- */
  var MODELS = [
    { id: 'MOD-01', name: '表面缺陷检测 V3', type: '视觉检测', ver: 'v3.2.0', acc: 99.2, status: '生产中', st: 'VS-A04', updates: 14, last: agoH(6) },
    { id: 'MOD-02', name: '表面缺陷检测 V3', type: '视觉检测', ver: 'v3.1.0', acc: 98.8, status: '生产中', st: 'VS-A16', updates: 12, last: agoH(20) },
    { id: 'MOD-03', name: '尺寸测量检测', type: '视觉检测', ver: 'v2.6.1', acc: 99.0, status: '生产中', st: 'VS-B04', updates: 9, last: agoH(30) },
    { id: 'MOD-04', name: '压铸件气孔检测', type: '视觉检测', ver: 'v2.4.0', acc: 98.5, status: '生产中', st: 'VS-C01', updates: 7, last: agoH(48) },
    { id: 'MOD-05', name: '设备健康预测', type: '预测维护', ver: 'v1.8.0', acc: 94.6, status: '运行中', st: '全域', updates: 22, last: agoH(2) },
    { id: 'MOD-06', name: '异常归因模型', type: '归因分析', ver: 'v1.5.2', acc: 92.1, status: '运行中', st: '全域', updates: 18, last: agoH(4) },
    { id: 'MOD-07', name: '能耗优化模型', type: '优化', ver: 'v1.3.0', acc: 91.8, status: '运行中', st: '全域', updates: 11, last: agoH(10) },
    { id: 'MOD-08', name: 'OEE 预测模型', type: '预测维护', ver: 'v1.2.1', acc: 90.4, status: '运行中', st: '全域', updates: 8, last: agoH(26) },
    { id: 'MOD-09', name: '表面缺陷检测 V4', type: '视觉检测', ver: 'v4.0.0-rc', acc: 99.5, status: '验证中', st: 'VS-A04', updates: 3, last: agoH(1) },
    { id: 'MOD-10', name: '数据质量评分模型', type: '数据治理', ver: 'v1.0.0', acc: 97.2, status: '运行中', st: '全域', updates: 5, last: agoH(8) },
    { id: 'MOD-11', name: '边缘推理加速模型', type: '边缘推理', ver: 'v1.1.0', acc: 96.5, status: '部署中', st: '边缘', updates: 6, last: agoH(3) },
    { id: 'MOD-12', name: '产线排程优化模型', type: '优化', ver: 'v1.0.1', acc: 89.9, status: '运行中', st: '全域', updates: 4, last: agoH(12) }
  ];

  /* ---------- 数据管道（8） ---------- */
  var PIPES = [
    { id: 'PIPE-01', name: '设备数采→实时库', source: '边缘节点群', sink: '实时时序库', status: '运行中', throughput: 18200, latency: 42, lost: 0.1, records: 1286000 },
    { id: 'PIPE-02', name: '实时库→分析引擎', source: '实时时序库', sink: '流式计算引擎', status: '运行中', throughput: 16200, latency: 55, lost: 0.2, records: 980000 },
    { id: 'PIPE-03', name: '视觉工位→AI 推理', source: '4 个视觉工位', sink: 'AI 推理集群', status: '运行中', throughput: 8400, latency: 68, lost: 0.1, records: 421000 },
    { id: 'PIPE-04', name: '告警→事件中心', source: '规则引擎', sink: '告警事件中心', status: '运行中', throughput: 3200, latency: 35, lost: 0.0, records: 186000 },
    { id: 'PIPE-05', name: '边缘→云端汇聚', source: '8 个边缘节点', sink: '数据湖', status: '运行中', throughput: 26000, latency: 120, lost: 0.4, records: 2100000 },
    { id: 'PIPE-06', name: '数据质量稽核', source: '数据湖', sink: '质量看板', status: '运行中', throughput: 2100, latency: 90, lost: 0.0, records: 96000 },
    { id: 'PIPE-07', name: '历史归档→冷存储', source: '实时时序库', sink: '对象存储', status: '积压', throughput: 5400, latency: 2400, lost: 0.6, records: 320000 },
    { id: 'PIPE-08', name: '第三方系统同步', source: 'MES/ERP 接口', sink: '数据服务层', status: '异常', throughput: 800, latency: 5200, lost: 2.1, records: 42000 }
  ];

  /* ---------- 数据质量 ---------- */
  var DQ = {
    complete: 98.7, timely: 97.2, consistent: 96.4,
    trend: [94.2, 94.8, 95.4, 96.0, 96.5, 96.9, 97.3, 97.6, 98.0, 98.3, 98.5, 98.7],
    byGroup: POINT_GROUPS.map(function (g, i) { return { g: g.g, complete: 96 + (i % 4), timely: 94 + (i % 5), consistent: 93 + (i % 6) }; })
  };

  /* ---------- 产效与能耗 ---------- */
  var OEE = { avail: 92.4, perf: 94.8, quality: 99.2, oee: 86.8, target: 85 };
  var PROD = { output: [1280, 1320, 1290, 1380, 1420, 1450, 1410, 1480, 1520, 1560, 1540, 1620], energy: [88, 90, 86, 92, 94, 96, 93, 98, 100, 102, 99, 104] };
  var PROD_HOURS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  /* ---------- 数据服务目录 ---------- */
  var DATA_APIS = [
    { id: 'API-01', name: '实时点位查询', method: 'REST', path: '/v1/points/live', qps: 820, owner: '数据组', status: '已发布', subs: 34 },
    { id: 'API-02', name: '设备在线状态', method: 'REST', path: '/v1/devices/status', qps: 460, owner: '数据组', status: '已发布', subs: 21 },
    { id: 'API-03', name: '告警推送订阅', method: 'WS', path: '/v1/alarms/stream', qps: 230, owner: '事件组', status: '已发布', subs: 18 },
    { id: 'API-04', name: '视觉检出流', method: 'WS', path: '/v1/vision/stream', qps: 190, owner: 'AI 组', status: '已发布', subs: 12 },
    { id: 'API-05', name: 'OEE 汇总', method: 'REST', path: '/v1/oee/summary', qps: 150, owner: '数据组', status: '已发布', subs: 15 },
    { id: 'API-06', name: '能耗分项', method: 'REST', path: '/v1/energy/by-line', qps: 120, owner: '数据组', status: '已发布', subs: 9 },
    { id: 'API-07', name: '模型推理接口', method: 'gRPC', path: '/v1/inference', qps: 640, owner: 'AI 组', status: '已发布', subs: 7 },
    { id: 'API-08', name: '数据质量评分', method: 'REST', path: '/v1/dq/score', qps: 80, owner: '治理组', status: '测试中', subs: 3 },
    { id: 'API-09', name: '预测性维护提示', method: 'WS', path: '/v1/predict/push', qps: 60, owner: 'AI 组', status: '测试中', subs: 5 },
    { id: 'API-10', name: '数据服务目录元数据', method: 'REST', path: '/v1/catalog/meta', qps: 40, owner: '数据组', status: '开发中', subs: 1 }
  ];
  var DATA_TOPICS = ['设备数采主题', '视觉检出主题', '告警事件主题', '产效能耗主题', '数据质量主题', '预测维护主题'];
  var SUBSCRIBERS = ['华东基地客户 A', '华北基地客户 B', '海外客户 C 区', '集团数据组', 'AI 算法组', '生产运营组'];

  /* ---------- 智能体（3） ---------- */
  var AGENTS = [
    { id: 'AG-ROOT', name: '异常归因智能体', scope: '告警根因归因', today: 128, conf: 92, status: '运行中' },
    { id: 'AG-PRED', name: '预测性维护智能体', scope: '设备健康预测', today: 46, conf: 94, status: '运行中' },
    { id: 'AG-DQ', name: '数据巡检智能体', scope: '数据质量稽核', today: 82, conf: 96, status: '运行中' }
  ];
  var AGENT_FLOW = [];
  (function () {
    var tasks = ['归因告警 AL-8601（压铸机温度漂移）', '完成设备 DV-105 剩余寿命预测', '数据质量稽核发现 1 处缺失', '归因告警 AL-8603（扭矩超限）', '预测 DV-118 振动异常提前 6 小时', '发布数据质量日报'];
    for (var i = 0; i < 20; i++) {
      AGENT_FLOW.push({ time: ago((i + 1) * 4), agent: ['异常归因智能体', '预测性维护智能体', '数据巡检智能体'][i % 3], task: tasks[i % 6], need: i % 5 === 0 ? 1 : 0 });
    }
  })();
  var PREDICT_MAINT = [
    { id: 'PM-01', dev: 'DV-118', devName: '装配机器人-09', risk: '振动趋势异常', level: '高', lead: '6 小时', action: '建议更换减速机润滑', status: '待确认' },
    { id: 'PM-02', dev: 'DV-127', devName: '加工中心-08', risk: '主轴温度爬升', level: '中', lead: '24 小时', action: '建议检查冷却液流量', status: '待确认' },
    { id: 'PM-03', dev: 'DV-133', devName: '压铸机-04', risk: '能耗波动', level: '低', lead: '48 小时', action: '建议复核液压压力', status: '已转工单' }
  ];

  /* ---------- 审计日志（25） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['调整点位采集频率', '发布模型版本', '处置告警', '更新数据服务订阅', '切换数据管道', '配置告警阈值', '导出数据报表', '确认预测性维护提示', '复核视觉误报', '更新边缘节点固件', '生成数据质量日报', '标记设备离线'];
    for (var i = 0; i < 25; i++) {
      AUDITS.push({
        time: ago((i + 1) * 18), who: PEOPLE[i % 8], mod: ['点位', '模型', '告警', '目录', '管道', '告警', '洞察', '智能体', '视觉', '设备', '数据质量', '设备'][i % 12],
        act: acts[i % acts.length], obj: ['PT-1001', 'MOD-01', 'AL-8600', 'API-03', 'PIPE-01', 'THRESHOLD', 'REPORT', 'PM-01', 'VS-A04', 'EN-01', 'DQ', 'DV-108'][i % 12]
      });
    }
  })();

  /* ---------- 通知（8） ---------- */
  var NOTIFS = [
    { t: '告警', msg: '压铸机温度参数超上限，触发严重告警 AL-8601', time: ago(6) },
    { t: '预测', msg: '装配机器人 DV-118 振动异常，预计 6 小时后故障', time: ago(18) },
    { t: '管道', msg: '数据管道 PIPE-07 出现积压，延迟升至 2.4s', time: ago(30) },
    { t: '模型', msg: '表面缺陷检测 V4 验证集准确率 99.5%，待发布', time: ago(45) },
    { t: '数据质量', msg: '数据完整率 98.7%，及时率 97.2%，保持稳定', time: ago(70) },
    { t: '视觉', msg: 'VS-A04 误报率 0.4%，检出率 99.2%', time: ago(100) },
    { t: '边缘', msg: '边缘节点 EN-03 心跳正常，负载 58%', time: ago(140) },
    { t: '告警', msg: '近 24 小时告警风暴 3 起，均 5 分钟内响应', time: ago(200) }
  ];

  window.__LTH__ = {
    NOW: NOW, PEOPLE: PEOPLE, EDGE_NODES: EDGE_NODES, WORKSHOPS: WORKSHOPS, DEVICES: DEVICES,
    POINT_GROUPS: POINT_GROUPS, POINTS: POINTS, VISION_STATIONS: VISION_STATIONS, VISION_FLOW: VISION_FLOW,
    ALARM_LEVELS: ALARM_LEVELS, ALARM_STATS: ALARM_STATS, ALARMS: ALARMS, MODELS: MODELS, PIPES: PIPES,
    DQ: DQ, OEE: OEE, PROD: PROD, PROD_HOURS: PROD_HOURS, DATA_APIS: DATA_APIS, DATA_TOPICS: DATA_TOPICS,
    SUBSCRIBERS: SUBSCRIBERS, AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, PREDICT_MAINT: PREDICT_MAINT,
    AUDITS: AUDITS, NOTIFS: NOTIFS
  };
})();
