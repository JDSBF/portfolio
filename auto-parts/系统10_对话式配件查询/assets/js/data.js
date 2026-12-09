/* ============================================================
   成均AI · 对话式配件查询 — 业务数据层
   会话 40 · 配件卡 20 · 意图 16 · 话术 30 · FAQ 25 · 渠道 5 · 转人工 8 · 审计 20
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8 名） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 车辆平台（10 个，平台代号，无真实品牌） ---------- */
  var VEHICLES = [
    { id: 'PL-08A', type: '紧凑型轿车', year: '2018-2022', engine: '1.5T 汽油', disp: '1.5L' },
    { id: 'PL-11B', type: '中型轿车', year: '2019-2023', engine: '2.0T 汽油', disp: '2.0L' },
    { id: 'PL-14C', type: '紧凑型 SUV', year: '2020-2024', engine: '1.5T 汽油', disp: '1.5L' },
    { id: 'PL-17D', type: '中型 SUV', year: '2019-2023', engine: '2.0T 汽油', disp: '2.0L' },
    { id: 'PL-21E', type: 'MPV', year: '2018-2022', engine: '2.0L 混动', disp: '2.0L' },
    { id: 'PL-24F', type: '小型 SUV', year: '2021-2024', engine: '1.5L 自吸', disp: '1.5L' },
    { id: 'PL-27G', type: '纯电轿车', year: '2022-2024', engine: '纯电 150kW', disp: '—' },
    { id: 'PL-30H', type: '插混 SUV', year: '2021-2024', engine: '1.5T 插混', disp: '1.5L' },
    { id: 'PL-33I', type: '大型 SUV', year: '2020-2024', engine: '3.0T 汽油', disp: '3.0L' },
    { id: 'PL-36J', type: '轻型商用车', year: '2019-2023', engine: '2.4L 柴油', disp: '2.4L' }
  ];

  /* ---------- 配件卡（20 个，含 OE 与适配映射） ---------- */
  var PARTS = [
    { id: 'PJ-2201', name: '前刹车片套装', oe: 'OE-2104-A', cat: '刹车系统', fit: ['PL-08A', 'PL-11B', 'PL-14C'], price: 286, stock: 1200, status: '在售', fitRate: 98, desc: '低金属配方，适配多平台前桥' },
    { id: 'PJ-2202', name: '后刹车片套装', oe: 'OE-2105-B', cat: '刹车系统', fit: ['PL-08A', 'PL-11B'], price: 218, stock: 860, status: '在售', fitRate: 96, desc: '陶瓷配方，低噪音' },
    { id: 'PJ-2203', name: '机油滤清器', oe: 'OE-3201-C', cat: '保养件', fit: ['PL-08A', 'PL-11B', 'PL-14C', 'PL-21E'], price: 45, stock: 3200, status: '在售', fitRate: 99, desc: '高流量滤材，长寿命' },
    { id: 'PJ-2204', name: '火花塞（四支装）', oe: 'OE-4102-D', cat: '点火系统', fit: ['PL-08A', 'PL-11B', 'PL-14C'], price: 158, stock: 1500, status: '在售', fitRate: 97, desc: '铱金电极，点火稳定' },
    { id: 'PJ-2205', name: '前雨刮片', oe: 'OE-5103-E', cat: '雨刮', fit: ['PL-08A', 'PL-11B', 'PL-14C', 'PL-24F'], price: 68, stock: 2800, status: '在售', fitRate: 95, desc: '无骨雨刮，静音刮净' },
    { id: 'PJ-2206', name: '蓄电池 60Ah', oe: 'OE-6104-F', cat: '电气', fit: ['PL-08A', 'PL-11B', 'PL-17D'], price: 528, stock: 420, status: '在售', fitRate: 94, desc: '免维护启停电池' },
    { id: 'PJ-2207', name: '空气滤清器', oe: 'OE-3205-G', cat: '保养件', fit: ['PL-08A', 'PL-11B', 'PL-14C'], price: 52, stock: 1900, status: '在售', fitRate: 98, desc: '高效过滤，保护发动机' },
    { id: 'PJ-2208', name: '空调滤清器', oe: 'OE-3206-H', cat: '保养件', fit: ['PL-08A', 'PL-11B', 'PL-14C', 'PL-21E'], price: 38, stock: 3600, status: '在售', fitRate: 99, desc: 'PM2.5 过滤，含活性炭' },
    { id: 'PJ-2209', name: '前减震器', oe: 'OE-7201-I', cat: '悬挂', fit: ['PL-08A', 'PL-11B'], price: 688, stock: 320, status: '在售', fitRate: 93, desc: '原厂阻尼调校' },
    { id: 'PJ-2210', name: '正时套件', oe: 'OE-8301-J', cat: '发动机', fit: ['PL-08A', 'PL-11B'], price: 1080, stock: 180, status: '在售', fitRate: 92, desc: '含皮带与张紧轮' },
    { id: 'PJ-2211', name: '氧传感器', oe: 'OE-4401-K', cat: '传感器', fit: ['PL-08A', 'PL-11B', 'PL-14C'], price: 328, stock: 520, status: '在售', fitRate: 96, desc: '精准反馈空燃比' },
    { id: 'PJ-2212', name: '刹车盘（前）', oe: 'OE-2106-L', cat: '刹车系统', fit: ['PL-11B', 'PL-17D'], price: 398, stock: 700, status: '在售', fitRate: 95, desc: '高碳合金，散热好' },
    { id: 'PJ-2213', name: '机油 5W-30（4L）', oe: 'OE-3207-M', cat: '保养件', fit: ['PL-08A', 'PL-11B', 'PL-14C', 'PL-21E'], price: 268, stock: 2100, status: '在售', fitRate: 99, desc: '全合成，长换油周期' },
    { id: 'PJ-2214', name: '点火线圈', oe: 'OE-4103-N', cat: '点火系统', fit: ['PL-08A', 'PL-11B'], price: 188, stock: 640, status: '在售', fitRate: 94, desc: '高压稳定点火' },
    { id: 'PJ-2215', name: '制动液 DOT4', oe: 'OE-2107-O', cat: '刹车系统', fit: ['PL-08A', 'PL-11B', 'PL-14C', 'PL-17D', 'PL-24F'], price: 46, stock: 4000, status: '在售', fitRate: 100, desc: '高沸点，抗气阻' },
    { id: 'PJ-2216', name: '冷却液（-35℃）', oe: 'OE-5201-P', cat: '保养件', fit: ['PL-08A', 'PL-11B', 'PL-14C', 'PL-17D', 'PL-24F'], price: 58, stock: 3300, status: '在售', fitRate: 100, desc: '长效有机酸型' },
    { id: 'PJ-2217', name: '空调压缩机', oe: 'OE-9101-Q', cat: '空调', fit: ['PL-11B', 'PL-14C'], price: 1580, stock: 60, status: '在售', fitRate: 90, desc: '变频压缩机总成' },
    { id: 'PJ-2218', name: '雨刮电机', oe: 'OE-5104-R', cat: '雨刮', fit: ['PL-08A', 'PL-11B'], price: 238, stock: 140, status: '下架', fitRate: 91, desc: '静音雨刮电机' },
    { id: 'PJ-2219', name: '发电机总成', oe: 'OE-6105-S', cat: '电气', fit: ['PL-08A', 'PL-11B'], price: 1280, stock: 90, status: '在售', fitRate: 93, desc: '再制造发电机总成' },
    { id: 'PJ-2220', name: '前下摆臂', oe: 'OE-7202-T', cat: '悬挂', fit: ['PL-08A', 'PL-14C'], price: 458, stock: 260, status: '在售', fitRate: 94, desc: '锻钢球头下摆臂' }
  ];

  var PARTS_CATS = ['刹车系统', '保养件', '点火系统', '雨刮', '电气', '悬挂', '发动机', '传感器', '空调'];

  /* ---------- 会话（40 条） ---------- */
  function maskPhone(i) {
    var tail = String(200 + i * 37).slice(-4);
    return '车主 · 尾号 ' + tail;
  }
  var SESSIONS = [];
  (function () {
    var sts = ['已成交', '询价中', '已转人工', '已结束', '询价中', '已成交'];
    var channels = ['微信', '小程序', '网页', 'API', '工单'];
    for (var i = 0; i < 40; i++) {
      var part = PARTS[i % PARTS.length];
      SESSIONS.push({
        id: 'CS-' + String(5000 + i), channel: channels[i % 5], customer: maskPhone(i),
        intent: ['刹车片查询', '保养件查询', '适配确认', '雨刮查询', '蓄电池查询'][i % 5],
        partId: i % 3 === 0 ? null : part.id, partName: part.name,
        status: sts[i % 6], msgCount: 4 + (i % 14), time: ago((i + 1) * 7),
        tags: i % 4 === 0 ? ['高意向'] : (i % 4 === 1 ? ['询价'] : []),
        vehicle: VEHICLES[i % VEHICLES.length].id, agent: PEOPLE[i % 8]
      });
    }
  })();

  /* ---------- 意图（16 类） ---------- */
  var INTENTS = [];
  (function () {
    var names = ['刹车片查询', '机油机滤查询', '火花塞查询', '雨刮查询', '蓄电池查询', '适配确认', '价格咨询', '库存查询', '发货时效', '安装咨询', '退换货', '投诉建议', '人工客服', '车型识别', '保养提醒', '复购推荐'];
    for (var i = 0; i < 16; i++) {
      INTENTS.push({
        id: 'IN-' + String(10 + i).padStart(2, '0'), name: names[i],
        sample: ['我的车刹车片该换了', '机油机滤多少钱', '火花塞有货吗', '雨刮怎么选', '电瓶没电了', '这个配件适配我的车吗'][i % 6],
        hits: 80 + i * 47, status: i < 12 ? '启用' : '停用'
      });
    }
  })();

  /* ---------- 话术（30 条） ---------- */
  var SCRIPTS = [];
  (function () {
    var types = ['开场白', '配件推荐', '询价引导', '适配确认', '转人工', '结束语'];
    for (var i = 0; i < 30; i++) {
      SCRIPTS.push({
        id: 'SP-' + String(100 + i), intent: INTENTS[i % 16].name, type: types[i % 6],
        content: ['您好，请问您需要查询哪类配件？', '根据您的车型，推荐以下适配配件：', '是否需要为您报价？当前价格含税包邮。', '请确认您的车型平台，以便精准适配。', '已为您转接人工客服，请稍候。', '感谢您的咨询，祝您用车愉快！'][i % 6],
        channel: ['微信', '小程序', '网页', 'API', '工单'][i % 5], status: i < 24 ? '启用' : '停用'
      });
    }
  })();

  /* ---------- FAQ（25 条） ---------- */
  var FAQ = [];
  (function () {
    var qs = ['刹车片多久更换一次？', '如何确认配件是否适配？', '机油机滤多久保养？', '火花塞更换周期？', '雨刮有异响怎么办？', '蓄电池寿命多久？', '配件是否有质保？', '发货时效多久？', '可以安装指导吗？', '支持退换货吗？'];
    for (var i = 0; i < 25; i++) {
      FAQ.push({
        id: 'FK-' + String(300 + i), cat: ['适配知识', '安装说明', '保养常识', '售后政策'][i % 4],
        q: qs[i % qs.length] + (i >= qs.length ? '（扩展条目 ' + (i - qs.length + 1) + '）' : ''),
        a: ['一般 3-5 万公里或视磨损指示片提示。', '提供车辆平台代号即可精准匹配 OE 数据。', '全合成机油建议 1 万公里或 12 个月。', '铱金火花塞建议 6-8 万公里。', '检查雨刮胶条是否老化，必要时更换。', '免维护电池一般 3-5 年。', '正规渠道配件提供 12 个月质保。', '现货当日发，最快次日达。', '提供图文安装说明，复杂件可约门店。', '支持 7 天无理由退换，需保持原包装。'][i % 10],
        hits: 120 + i * 33
      });
    }
  })();

  /* ---------- 渠道（5 个） ---------- */
  var CHANNELS = [
    { id: 'CH-1', name: '微信客服', type: '即时通讯', online: true, msgCount: 1280, today: 86, agent: PEOPLE[1] },
    { id: 'CH-2', name: '小程序助手', type: '小程序', online: true, msgCount: 960, today: 64, agent: PEOPLE[2] },
    { id: 'CH-3', name: '网页在线客服', type: '网页', online: true, msgCount: 520, today: 31, agent: PEOPLE[3] },
    { id: 'CH-4', name: 'API 对接', type: 'API', online: true, msgCount: 2400, today: 120, agent: PEOPLE[4] },
    { id: 'CH-5', name: '工单渠道', type: '工单', online: false, msgCount: 180, today: 8, agent: PEOPLE[5] }
  ];

  /* ---------- 转人工队列（8 条） ---------- */
  var HANDOFF = [];
  (function () {
    var sts = ['排队中', '排队中', '已接管', '已接管', '排队中', '已解决', '已解决', '排队中'];
    for (var i = 0; i < 8; i++) {
      HANDOFF.push({
        id: 'HO-' + String(70 + i), sessionId: SESSIONS[i + 2].id, customer: SESSIONS[i + 2].customer,
        channel: SESSIONS[i + 2].channel, reason: ['适配存疑', '价格协商', '投诉处理', '复杂安装'][i % 4],
        status: sts[i], agent: sts[i].indexOf('已') === 0 ? PEOPLE[i % 8] : null,
        priority: i % 3 === 0 ? '高' : '中', time: ago((i + 1) * 5)
      });
    }
  })();

  /* ---------- 审计日志（20 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['编辑意图话术', '上架配件卡', '下架配件卡', '接管转人工会话', '导出会话记录', '调整推荐规则', '配置渠道在线状态', '回复客户询价', '更新 FAQ 知识库', '生成转化分析报告'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: ago((i + 1) * 12), who: PEOPLE[i % 8], mod: ['意图与话术', '配件推荐', '配件推荐', '人工接管', '会话记录', '配件推荐', '渠道管理', '对话工作台', '知识库', '转化分析'][i % 10],
        act: acts[i % acts.length], obj: ['IN-03', 'PJ-2203', 'PJ-2218', 'HO-71', 'CS-5002', '规则 R1', 'CH-5', 'CS-5005', 'FK-302', '—'][i % 10]
      });
    }
  })();

  /* ---------- 通知 ---------- */
  var NOTIFS = [
    { t: '转人工', msg: '3 条会话等待人工接管，最早已排队 5 分钟', time: ago(12) },
    { t: '询价', msg: '会话 CS-5007 产生新询价，配件 PJ-2201 前刹车片', time: ago(28) },
    { t: '渠道', msg: '工单渠道 CH-5 已离线，消息量下降 40%', time: ago(50) },
    { t: '知识库', msg: 'FAQ「刹车片多久更换」本周命中 320 次，建议置顶', time: ago(74) },
    { t: '意图', msg: '新意图「纯电平台适配」识别率偏低，建议补充样本', time: ago(96) },
    { t: '报告', msg: '第 5 周转化分析报告草稿已就绪', time: ago(130) },
    { t: '配件', msg: '配件 PJ-2217 空调压缩机库存仅余 60 件', time: ago(160) },
    { t: '质检', msg: '配件卡适配数据完成全量校验，通过率 99.2%', time: ago(190) }
  ];

  /* ---------- 转化漏斗与趋势 ---------- */
  var FUNNEL = [
    { stage: '进入会话', v: 1280 }, { stage: '识别意图', v: 1152 }, { stage: '推荐配件', v: 896 },
    { stage: '点击询价', v: 512 }, { stage: '提交询价', v: 320 }, { stage: '成交', v: 214 }
  ];
  var TRENDS = {
    conv: [8.2, 8.8, 9.4, 10.1, 11.6, 12.8, 14.2, 15.4, 16.1, 16.8, 17.2, 17.9],
    hit: [88, 89, 90, 91, 92, 93, 93.5, 94, 94.8, 95.4, 95.8, 96.1],
    dur: [86, 88, 90, 92, 95, 98, 102, 105, 108, 110, 112, 115]
  };
  var HOT_WORDS = [
    { w: '刹车片', v: 420 }, { w: '机滤', v: 318 }, { w: '火花塞', v: 266 },
    { w: '适配吗', v: 205 }, { w: '多少钱', v: 178 }, { w: '雨刮', v: 142 },
    { w: '电瓶', v: 98 }, { w: '多久到', v: 76 }
  ];
  var FEEDBACK = [
    { f: '适配准确', v: 42 }, { f: '响应快', v: 36 }, { f: '价格透明', v: 28 }, { f: '发货快', v: 22 }, { f: '安装指导清晰', v: 16 }
  ];

  window.__CHAT__ = {
    NOW: NOW, PEOPLE: PEOPLE, VEHICLES: VEHICLES, PARTS: PARTS, PARTS_CATS: PARTS_CATS,
    SESSIONS: SESSIONS, INTENTS: INTENTS, SCRIPTS: SCRIPTS, FAQ: FAQ,
    CHANNELS: CHANNELS, HANDOFF: HANDOFF, AUDITS: AUDITS, NOTIFS: NOTIFS,
    FUNNEL: FUNNEL, TRENDS: TRENDS, HOT_WORDS: HOT_WORDS, FEEDBACK: FEEDBACK
  };
})();
