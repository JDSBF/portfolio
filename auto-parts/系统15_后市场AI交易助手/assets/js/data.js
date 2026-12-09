/* ============================================================
   成均AI · 后市场 AI 交易助手 — 业务数据层
   询价 60 · 报价单 20 · 订单 30 · 客户 15 · FAQ 20 · SKU 16
   审核 8 · 审计 25 · 通知 8 · 智能体 3
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  var HOUR = 3600e3;
  var DAY = 86400e3;
  function agoM(m) { return new Date(NOW - m * MIN).getTime(); }
  function agoH(h) { return new Date(NOW - h * HOUR).getTime(); }
  function agoD(d) { return new Date(NOW - d * DAY).getTime(); }

  /* ---------- 人员（8 人） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 供应商（平台代号） ---------- */
  var SUPPLIERS = [
    { id: 'CP-A1', name: '华东协同供应站', region: '华东', rate: 4.6, delivery: '24h', factor: 1.0 },
    { id: 'CP-B2', name: '华南直供站', region: '华南', rate: 4.8, delivery: '12h', factor: 0.96 },
    { id: 'CP-C3', name: '华北仓配站', region: '华北', rate: 4.4, delivery: '48h', factor: 1.04 },
    { id: 'CP-D4', name: '西南物流中心', region: '西南', rate: 4.5, delivery: '36h', factor: 1.01 },
    { id: 'CP-E5', name: '原厂直供通道', region: '全国', rate: 5.0, delivery: '72h', factor: 1.12 }
  ];

  /* ---------- 仓库 ---------- */
  var WAREHOUSES = ['华东中心仓', '华南直供仓', '华北仓配站', '西南物流中心'];

  /* ---------- SKU 库存件（16 个，含 OE 码 / 价格 / 库存 / 仓位） ---------- */
  function mkSku(id, name, oe, cat, price, stock, min, loc, wh) {
    return { id: id, name: name, oe: oe, cat: cat, price: price, stock: stock, min: min, loc: loc, wh: wh };
  }
  var SKUS = [
    mkSku('SP-1001', '涡轮增压器总成', 'OE-TG-7H145', '动力系统', 2850, 12, 5, 'A-01-03', '华东中心仓'),
    mkSku('SP-1002', '前制动片套装', 'OE-BP-8K001', '制动系统', 380, 68, 20, 'B-02-11', '华东中心仓'),
    mkSku('SP-1003', '后制动盘', 'OE-BD-5Q615', '制动系统', 460, 9, 12, 'B-02-15', '华南直供仓'),
    mkSku('SP-1004', '铱金火花塞', 'OE-SP-06H905', '点火系统', 96, 240, 60, 'C-03-02', '华东中心仓'),
    mkSku('SP-1005', '机油滤清器', 'OE-OF-06A115', '保养耗材', 45, 320, 100, 'C-03-08', '华东中心仓'),
    mkSku('SP-1006', '空气滤清器', 'OE-AF-1K129', '保养耗材', 78, 8, 15, 'C-03-12', '华北仓配站'),
    mkSku('SP-1007', '启动机总成', 'OE-ST-02Z911', '电气系统', 1280, 15, 6, 'A-01-08', '华东中心仓'),
    mkSku('SP-1008', '发电机总成', 'OE-AL-06F903', '电气系统', 1680, 11, 5, 'A-01-10', '华东中心仓'),
    mkSku('SP-1009', '电子水泵', 'OE-WP-06H121', '冷却系统', 720, 26, 8, 'D-04-05', '华南直供仓'),
    mkSku('SP-1010', '正时套件', 'OE-TK-06A198', '传动系统', 1580, 7, 10, 'D-04-09', '华北仓配站'),
    mkSku('SP-1011', '前减震器', 'OE-SH-1K041', '悬挂系统', 640, 34, 12, 'E-05-02', '西南物流中心'),
    mkSku('SP-1012', '离合器三件套', 'OE-CL-02J141', '传动系统', 1320, 18, 6, 'D-04-14', '华东中心仓'),
    mkSku('SP-1013', '免维护蓄电池', 'OE-BT-7P091', '电气系统', 580, 52, 20, 'F-06-01', '华北仓配站'),
    mkSku('SP-1014', '无骨雨刮片', 'OE-WB-1K955', '外观附件', 68, 6, 20, 'F-06-07', '华南直供仓'),
    mkSku('SP-1015', '前氧传感器', 'OE-OS-06A906', '电气系统', 420, 28, 10, 'G-07-03', '西南物流中心'),
    mkSku('SP-1016', '点火线圈', 'OE-IC-06H905', '点火系统', 260, 44, 15, 'C-03-20', '华东中心仓')
  ];
  function skuById(id) {
    for (var i = 0; i < SKUS.length; i++) if (SKUS[i].id === id) return SKUS[i];
    return null;
  }

  /* ---------- 缺货替换推荐（m08 联动） ---------- */
  var SUBSTITUTES = [
    { from: 'SP-1003', to: 'SP-1002', note: '同制动系统，适配度 94%' },
    { from: 'SP-1006', to: 'SP-1005', note: '同保养耗材，适配度 91%' },
    { from: 'SP-1010', to: 'SP-1012', note: '同传动系统，适配度 88%' },
    { from: 'SP-1014', to: 'SP-1004', note: '跨类推荐，适配度 76%' }
  ];

  /* ---------- 客户（15 家） ---------- */
  function mkCust(id, name, level, credit, region, contact, orders, amt, day) {
    return { id: id, name: name, level: level, credit: credit, region: region, contact: contact, orders: orders, amt: amt, since: agoD(day), follows: [] };
  }
  var CUSTOMERS = [
    mkCust('CU-0801', '快修连锁 · CP-华01店', 'AAA', 96, '华东', '周凯', 128, 486000, 640),
    mkCust('CU-0802', '汽配门店 · CP-华02店', 'AA', 88, '华东', '林晓芸', 96, 312000, 520),
    mkCust('CU-0803', '维修站 · CP-华南01站', 'AAA', 93, '华南', '陈曦', 152, 578000, 700),
    mkCust('CU-0804', '4S 服务站 · CP-华03', 'AA', 85, '华东', '孙倩', 74, 268000, 410),
    mkCust('CU-0805', '连锁快保 · CP-华北01', 'A', 76, '华北', '李建平', 58, 149000, 360),
    mkCust('CU-0806', '独立修理厂 · CP-西南01', 'B', 64, '西南', '赵海', 31, 72000, 300),
    mkCust('CU-0807', '车队维保 · CP-物流01', 'AA', 87, '华东', '吴敏', 63, 224000, 480),
    mkCust('CU-0808', '汽配商行 · CP-华南02', 'A', 73, '华南', '周凯', 47, 108000, 330),
    mkCust('CU-0809', '维修连锁 · CP-华北02', 'AA', 84, '华北', '陈曦', 82, 296000, 450),
    mkCust('CU-0810', '途修门店 · CP-华04店', 'B', 61, '华东', '林晓芸', 22, 46000, 240),
    mkCust('CU-0811', '重卡服务站 · CP-西南02', 'A', 78, '西南', '孙倩', 55, 182000, 380),
    mkCust('CU-0812', '专修厂 · CP-华南03', 'AAA', 91, '华南', '李建平', 118, 421000, 620),
    mkCust('CU-0813', '快修连锁 · CP-华05店', 'A', 75, '华东', '赵海', 66, 156000, 320),
    mkCust('CU-0814', '配件批发 · CP-华北03', 'B', 58, '华北', '吴敏', 19, 38000, 210),
    mkCust('CU-0815', '新能源维保 · CP-西南03', 'AA', 86, '西南', '王成均', 71, 245000, 430)
  ];
  function custById(id) {
    for (var i = 0; i < CUSTOMERS.length; i++) if (CUSTOMERS[i].id === id) return CUSTOMERS[i];
    return null;
  }

  /* ---------- 询价记录（60 条） ---------- */
  var INQ_POOL = [
    { part: '涡轮增压器总成', sku: 'SP-1001' }, { part: '前制动片套装', sku: 'SP-1002' },
    { part: '后制动盘', sku: 'SP-1003' }, { part: '铱金火花塞', sku: 'SP-1004' },
    { part: '机油滤清器', sku: 'SP-1005' }, { part: '空气滤清器', sku: 'SP-1006' },
    { part: '启动机总成', sku: 'SP-1007' }, { part: '发电机总成', sku: 'SP-1008' },
    { part: '电子水泵', sku: 'SP-1009' }, { part: '正时套件', sku: 'SP-1010' },
    { part: '前减震器', sku: 'SP-1011' }, { part: '离合器三件套', sku: 'SP-1012' },
    { part: '免维护蓄电池', sku: 'SP-1013' }, { part: '无骨雨刮片', sku: 'SP-1014' },
    { part: '前氧传感器', sku: 'SP-1015' }, { part: '点火线圈', sku: 'SP-1016' }
  ];
  var INQUIRIES = [];
  (function genInquiries() {
    var n = 60;
    var stPool = ['待处理', '待处理', '报价中', '报价中', '报价中', '已报价', '已报价', '已报价', '已成交', '已关闭'];
    for (var i = 0; i < n; i++) {
      var recent = i < 10;
      var st = recent ? stPool[i] : (i % 4 === 0 ? '已关闭' : '已成交');
      var p = INQ_POOL[i % INQ_POOL.length];
      var sku = skuById(p.sku);
      var cust = CUSTOMERS[i % CUSTOMERS.length];
      var qty = 1 + ((i * 3) % 12);
      var target = Math.round(sku.price * 0.94);
      var mins = recent ? (i + 1) * 7 : 160 + i * 53;
      INQUIRIES.push({
        id: 'RT-' + (5001 + n - 1 - i),
        custId: cust.id, cust: cust.name, part: p.part, sku: sku.id, oe: sku.oe,
        qty: qty, target: target, budget: target * qty,
        status: st, priority: recent ? ['高', '中', '低'][i % 3] : '低',
        time: agoM(mins), owner: PEOPLE[i % 8], note: recent ? (i % 3 === 0 ? '客户加急，优先比价' : '') : '',
        quoteId: null, orderId: null
      });
    }
  })();

  /* ---------- 报价单（20 张） ---------- */
  var QUOTES = [];
  (function genQuotes() {
    var stPool = ['待确认', '待确认', '待确认', '已发出', '已发出', '已发出', '成交', '成交', '成交', '关闭'];
    for (var i = 0; i < 20; i++) {
      var recent = i < 9;
      var st = recent ? stPool[i] : (i % 3 === 0 ? '关闭' : '成交');
      var inq = INQUIRIES[i + 1];
      var sku = skuById(inq.sku);
      var sup = SUPPLIERS[i % SUPPLIERS.length];
      var price = Math.round(sku.price * sup.factor);
      var qty = inq.qty;
      var mins = recent ? (i + 1) * 11 : 140 + i * 41;
      var qt = {
        id: 'QT-' + (7201 + i), inquiry: inq.id,
        cust: inq.cust, part: inq.part, sku: sku.id, qty: qty,
        price: price, total: price * qty, supplier: sup.name, supplierId: sup.id,
        status: st, time: agoM(mins), owner: PEOPLE[(i + 1) % 8], orderId: null
      };
      QUOTES.push(qt);
      inq.quoteId = qt.id;
      if (st === '成交' || st === '已发出') inq.status = st === '成交' ? '已成交' : '已报价';
    }
  })();

  /* ---------- 订单（30 条） ---------- */
  var ORDERS = [];
  var ORD_STAT = ['待付款', '备货中', '待发货', '运输中', '已签收', '售后中', '已完成', '已关闭'];
  (function genOrders() {
    for (var i = 0; i < 30; i++) {
      var recent = i < 12;
      var st = recent ? ORD_STAT[i % ORD_STAT.length] : (i % 3 === 0 ? '已完成' : '已签收');
      var inq = INQUIRIES[i + 2];
      var sku = skuById(inq.sku);
      var qty = inq.qty;
      var price = Math.round(sku.price * 0.96);
      var mins = recent ? (i + 1) * 19 : 90 + i * 37;
      var od = {
        id: 'OD-' + (9101 + i), quote: 'QT-' + (7201 + (i % 20)),
        cust: inq.cust, custId: inq.custId, part: inq.part, sku: sku.id, qty: qty,
        amt: price * qty, price: price,
        status: st, time: agoM(mins), owner: PEOPLE[(i + 2) % 8],
        logistics: [{ k: '下单', at: agoM(mins), by: PEOPLE[(i + 2) % 8] }],
        aftersale: st === '售后中' ? { reason: '物流外包装破损', status: '处理中', time: agoM(mins - 40) } : null
      };
      if (st !== '待付款') od.logistics.push({ k: '出库', at: agoM(mins - 20), by: PEOPLE[(i + 4) % 8] });
      if (st === '运输中' || st === '已签收' || st === '已完成') od.logistics.push({ k: '发运', at: agoM(mins - 50), by: PEOPLE[(i + 5) % 8] });
      if (st === '已签收' || st === '已完成') od.logistics.push({ k: '签收', at: agoM(mins - 90), by: PEOPLE[(i + 6) % 8] });
      ORDERS.push(od);
      inq.orderId = od.id;
    }
  })();

  /* ---------- 识别记录（历史） ---------- */
  var RECOGNITIONS = [];
  (function genRec() {
    for (var i = 0; i < 14; i++) {
      var sku = SKUS[i % SKUS.length];
      RECOGNITIONS.push({
        id: 'RC-' + (3301 + i), sku: sku.id, part: sku.name, oe: sku.oe,
        conf: 91 + ((i * 7) % 8), price: sku.price, stock: sku.stock,
        time: agoM((i + 1) * 16), owner: PEOPLE[i % 8], imgLabel: '标签-' + (i + 1)
      });
    }
  })();

  /* ---------- FAQ（20 条） ---------- */
  var FAQS = [];
  (function genFaqs() {
    var qa = [
      ['配件适配', '如何根据 OE 码查询适配配件？', '在配件识别模块上传标签照片，或直接在询价输入 OE 码，系统会自动匹配 SKU 并给出适配置信度与库存、价格。'],
      ['配件适配', '平台代号 CP- 前缀代表什么？', 'CP- 是平台对供应商、主机厂与车系的统一匿名代号，用于保护商业信息并统一检索口径。'],
      ['配件适配', '跨车型配件能否互相替换？', '系统按 OE 码与结构参数计算适配度，适配度 ≥ 85% 时展示"采纳替换"建议，供人工确认。'],
      ['订单物流', '订单物流状态如何推进？', '订单详情内按"下单→出库→发运→签收"逐步推进，每步操作自动写入审计日志。'],
      ['订单物流', '物流超时如何处理？', '订单超时由风险模块预警，运营可在订单详情发起售后申请并记录原因。'],
      ['订单物流', '如何申请售后？', '进入订单详情，点击"发起售后"，填写原因后订单进入"售后中"状态，由专人跟进。'],
      ['支付开票', '成交金额如何计算？', '成交金额 = 选中报价单价 × 数量，比价矩阵中标"最优"的单元格为系统推荐价。'],
      ['支付开票', '发票如何开具？', '订单签收后可在订单详情导出对账明细，开票申请由客户管理模块统一处理。'],
      ['支付开票', '支持哪些付款方式？', '支持账期结算与预付款两种方式，信用评级 AA 及以上客户可申请账期。'],
      ['退换售后', '缺货如何处理？', '库存模块会给出可替换 SKU 推荐，采纳替换后自动更新库存并联动询价。'],
      ['退换售后', '质量问题退货流程？', '发起售后→风险审核→退回入库→退款/换货，全程留痕。'],
      ['退换售后', '替换件价格如何定？', '替换件按定价规则与促销活动自动计算，可人工在报价单中调整。'],
      ['账号权限', '信用评级如何调整？', '客户详情中编辑信用评级，变更自动写入审计日志并同步风控。'],
      ['账号权限', '审核队列由谁处理？', '大额询价、异常折扣等高风险单据进入风险控制模块审核队列，由运营主管通过/驳回。'],
      ['账号权限', '审计日志如何查看？', '在数据与洞察模块查看审计日志，可按模块筛选并分页。'],
      ['账号权限', '智能体如何协同？', '识别、询价、问答三个智能体协同处理，低置信度结果进入人工复核队列。'],
      ['价格策略', '定价规则如何生效？', '在价格策略模块新增或编辑规则，开关打开后即时生效，修改会提示相关报价单。'],
      ['价格策略', '促销活动如何参与比价？', '启用中的促销活动会作为折扣因子参与比价矩阵计算。'],
      ['价格策略', '历史价格如何查询？', '价格策略模块展示 SKU 近 12 个月价格曲线，供调价参考。'],
      ['系统使用', '如何批量询价？', '在智能询价模块点击"批量询价"，勾选多个 SKU 后一键生成比价矩阵。']
    ];
    qa.forEach(function (x, i) {
      FAQS.push({ id: 'FAQ-' + (1101 + i), cat: x[0], q: x[1], a: x[2], likes: 8 + ((i * 13) % 90), helped: (i * 5) % 2 === 0, time: agoD((i + 2) * 3) });
    });
  })();

  /* ---------- 审核队列（8 条） ---------- */
  var REVIEWS = [];
  (function genReviews() {
    var types = [
      { t: '大额询价', lv: '高' }, { t: '异常折扣', lv: '高' }, { t: '信用额度超限', lv: '中' },
      { t: '价格异常波动', lv: '中' }, { t: '新客大额下单', lv: '中' }, { t: '套利风险', lv: '高' },
      { t: '替换件跨类', lv: '低' }, { t: '促销叠加异常', lv: '低' }
    ];
    for (var i = 0; i < 8; i++) {
      var inq = INQUIRIES[i];
      REVIEWS.push({
        id: 'AU-' + (3001 + i), type: types[i].t, level: types[i].lv,
        obj: inq.id, part: inq.part, amt: inq.budget, cust: inq.cust,
        applicant: PEOPLE[(i + 3) % 8], time: agoM((i + 1) * 13), status: '待审核'
      });
    }
  })();

  /* ---------- 异常询价列表（风险） ---------- */
  var ABNORMALS = [];
  (function genAbn() {
    var kinds = ['价格偏离市场价', '短时高频询价', '跨区套利嫌疑', '账号关联异常', '退货率异常', '大额拆分询价', '非工作时间批量', '历史纠纷客户', '地址频繁变更', '支付方式异常'];
    var lvs = ['高', '中', '低', '高', '中', '中', '低', '高', '低', '中'];
    for (var i = 0; i < 10; i++) {
      ABNORMALS.push({
        id: 'AB-' + (8801 + i), kind: kinds[i], level: lvs[i],
        obj: 'RT-' + (5001 + i * 6), cust: CUSTOMERS[i % CUSTOMERS.length].name,
        time: agoM((i + 1) * 21), status: i < 3 ? '待处置' : '已关注'
      });
    }
  })();

  /* ---------- 套利检测规则 ---------- */
  var RISK_RULES = [
    { id: 'RR-01', name: '跨区价差套利', desc: '同一 SKU 跨区域询价价差超过 18% 触发', enabled: true, hit: 6 },
    { id: 'RR-02', name: '高频拆分询价', desc: '同一客户 10 分钟内拆单超过 5 次触发', enabled: true, hit: 3 },
    { id: 'RR-03', name: '退换率异常', desc: '近 30 天退货率超过 25% 触发', enabled: true, hit: 2 },
    { id: 'RR-04', name: '账号关联异常', desc: '多账号共用支付或地址触发', enabled: false, hit: 0 },
    { id: 'RR-05', name: '非工作时段批量', desc: '凌晨批量询价超过阈值触发', enabled: true, hit: 4 },
    { id: 'RR-06', name: '大额拆分嫌疑', desc: '单笔超限后快速拆分询价触发', enabled: true, hit: 1 }
  ];

  /* ---------- 定价规则 ---------- */
  var PRICE_RULES = [
    { id: 'PR-01', name: '成本加成定价', type: '成本加成', scope: '全部品类', value: 18, unit: '%', enabled: true, desc: '成本价 ×(1+18%) 作为基准价' },
    { id: 'PR-02', name: '动力系统加价', type: '品类加成', scope: '动力系统', value: 6, unit: '%', enabled: true, desc: '动力系统在基准价上浮 6%' },
    { id: 'PR-03', name: 'AAA 客户折扣', type: '客户折扣', scope: 'AAA 级客户', value: 5, unit: '%', enabled: true, desc: 'AAA 级客户享 5% 专属折扣' },
    { id: 'PR-04', name: '批量阶梯价', type: '数量阶梯', scope: '数量 ≥ 20', value: 4, unit: '%', enabled: true, desc: '单 SKU 数量 ≥ 20 优惠 4%' },
    { id: 'PR-05', name: '滞销清库存', type: '促销定价', scope: '库存周转 > 90 天', value: 12, unit: '%', enabled: false, desc: '滞销件清库存下浮 12%' },
    { id: 'PR-06', name: '华南区运费加成', type: '区域加成', scope: '华南区', value: 3, unit: '%', enabled: true, desc: '华南区订单含 3% 物流加成' },
    { id: 'PR-07', name: '新能源配件溢价', type: '品类加成', scope: '电气系统', value: 8, unit: '%', enabled: false, desc: '电气系统在基准价上浮 8%' },
    { id: 'PR-08', name: '库存预警限价', type: '库存联动', scope: '库存 < 警戒线', value: 5, unit: '%', enabled: true, desc: '预警件最低售价保护 +5%' }
  ];

  /* ---------- 促销活动 ---------- */
  var PROMOTIONS = [
    { id: 'PM-01', name: '保养耗材季', scope: '保养耗材', discount: 8, status: '进行中', enabled: true, start: agoD(3), end: agoD(-27) },
    { id: 'PM-02', name: '点火系统满减', scope: '点火系统', discount: 6, status: '进行中', enabled: true, start: agoD(1), end: agoD(-13) },
    { id: 'PM-03', name: '传动系统专场', scope: '传动系统', discount: 10, status: '即将开始', enabled: false, start: agoD(-2), end: agoD(-22) },
    { id: 'PM-04', name: '会员积分翻倍', scope: '全品类', discount: 0, status: '进行中', enabled: true, start: agoD(6), end: agoD(-24) }
  ];

  /* ---------- 历史价格曲线（SKU 近 12 月） ---------- */
  function priceHist(base, vol) {
    var pts = [];
    var v = base;
    for (var i = 0; i < 12; i++) {
      v = Math.max(base * 0.82, v + (Math.random() - 0.48) * base * vol);
      pts.push(Math.round(v));
    }
    return pts;
  }
  var PRICE_HISTORY = {};
  SKUS.forEach(function (s) { PRICE_HISTORY[s.id] = priceHist(s.price, 0.03); });

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-ID', name: '配件识别智能体', scope: '标签识别 · 适配匹配', today: 328, acc: 96.8, status: '运行中', conf: 90, on: true },
    { id: 'AG-IQ', name: '智能询价智能体', scope: '比价 · 报价生成', today: 214, acc: 92.4, status: '运行中', conf: 85, on: true },
    { id: 'AG-QA', name: '知识问答智能体', scope: 'FAQ · 追问解答', today: 96, acc: 97.1, status: '运行中', conf: 88, on: true }
  ];
  var AGENT_FLOW = [];
  (function genFlow() {
    for (var i = 0; i < 16; i++) {
      AGENT_FLOW.push({
        time: agoM((i + 1) * 5), agent: ['配件识别智能体', '智能询价智能体', '知识问答智能体'][i % 3],
        task: ['识别完成，适配度 96%，结果已写回', '比价完成，推荐 CP-B2 最优报价', '解答 FAQ 完成，满意度 98%', '低置信度识别进入人工复核'][i % 4],
        need: i % 4 === 3 ? 1 : 0
      });
    }
  })();
  var AGENT_REVIEW = [];
  (function genRev() {
    for (var i = 0; i < 6; i++) {
      var rec = RECOGNITIONS[i + 3];
      AGENT_REVIEW.push({
        id: 'RV-' + (401 + i), sku: rec.sku, part: rec.part, oe: rec.oe,
        conf: 82 + i * 2, agent: '配件识别智能体', time: agoM((i + 1) * 9), status: '待复核'
      });
    }
  })();

  /* ---------- 审计日志（25 条） ---------- */
  var AUDITS = [];
  (function genAudits() {
    var acts = [
      '提交新询价', '生成报价单', '确认报价单成交', '创建订单', '推进物流状态', '发起售后申请',
      '审核通过单据', '审核驳回单据', '采纳替换件', '编辑定价规则', '调整客户信用评级', '导出报价 CSV',
      '保存系统设置', '编辑智能体阈值', '识别配件', '加入询价车', '批量询价', '关闭报价单'
    ];
    var mods = ['询价', '报价', '报价', '订单', '订单', '订单', '风控', '风控', '库存', '价格', '客户', '报价', '洞察', '智能体', '识别', '识别', '询价', '报价'];
    for (var i = 0; i < 25; i++) {
      AUDITS.push({
        time: agoM((i + 1) * 17), who: PEOPLE[i % 8], mod: mods[i % mods.length], act: acts[i % acts.length],
        obj: ['RT-5001', 'QT-7201', 'OD-9101', 'AU-3001', 'SP-1001', 'CU-0801'][i % 6]
      });
    }
  })();

  /* ---------- 通知（8 条） ---------- */
  var NOTIFS = [
    { t: '待审核', msg: '大额询价 RT-5001 提交审核，等待运营主管处理', time: agoM(6) },
    { t: '库存预警', msg: 'SP-1003 后制动盘库存降至 9 件，低于警戒线', time: agoM(15) },
    { t: '待复核', msg: '6 条低置信度识别结果等待人工复核', time: agoM(28) },
    { t: '成交', msg: 'QT-7201 已确认成交，订单 OD-9101 已创建', time: agoM(42) },
    { t: '智能体', msg: '智能询价智能体：比价完成，CP-B2 为最优供应站', time: agoM(55) },
    { t: '价格', msg: '定价规则 PR-03（AAA 客户折扣）已生效', time: agoM(70) },
    { t: '售后', msg: 'OD-9101 发起售后申请，进入处理中', time: agoM(95) },
    { t: '风控', msg: '套利检测规则 RR-01 今日命中 6 次，建议复核', time: agoM(130) }
  ];

  /* ---------- 转化漏斗 / 趋势 ---------- */
  var FUNNEL = [
    { stage: '询价', v: 428 },
    { stage: '报价', v: 342 },
    { stage: '成交', v: 189 },
    { stage: '复购', v: 96 }
  ];
  var TRENDS = {
    inquiry: [312, 340, 366, 355, 402, 428, 415, 441, 460, 452, 486, 512],
    deal: [96, 108, 122, 118, 134, 156, 149, 168, 182, 176, 201, 228],
    gmv: [182, 206, 231, 224, 258, 296, 284, 322, 349, 338, 386, 438],
    acc: [88.2, 89.5, 90.8, 91.4, 92.6, 93.8, 94.2, 95.1, 95.8, 96.2, 96.5, 96.8]
  };

  /* ---------- 询价会话（m03 历史会话） ---------- */
  var SESSIONS = [
    { id: 'CS-01', title: '涡轮增压器询价', time: agoM(8), msgs: [
      { role: 'user', text: '需要 2 件涡轮增压器总成，OE-TG-7H145' },
      { role: 'bot', text: '已匹配 SP-1001，库存 12 件，基准价 ¥2,850，是否发起比价？' }
    ] },
    { id: 'CS-02', title: '前制动片比价', time: agoM(31), msgs: [
      { role: 'user', text: '前制动片套装 4 套，求最优价' },
      { role: 'bot', text: '5 家供应站已报价，CP-B2 最优 ¥365/套，已生成报价单 QT-7203。' }
    ] },
    { id: 'CS-03', title: '火花塞批量询价', time: agoM(66), msgs: [
      { role: 'user', text: '铱金火花塞 40 支' },
      { role: 'bot', text: '批量阶梯价已应用，单价 ¥91，合计 ¥3,640。' }
    ] }
  ];

  window.__TX__ = {
    NOW: NOW, PEOPLE: PEOPLE, SUPPLIERS: SUPPLIERS, WAREHOUSES: WAREHOUSES,
    SKUS: SKUS, SUBSTITUTES: SUBSTITUTES, CUSTOMERS: CUSTOMERS,
    INQUIRIES: INQUIRIES, QUOTES: QUOTES, ORDERS: ORDERS, ORD_STAT: ORD_STAT,
    RECOGNITIONS: RECOGNITIONS, FAQS: FAQS, REVIEWS: REVIEWS,
    ABNORMALS: ABNORMALS, RISK_RULES: RISK_RULES, PRICE_RULES: PRICE_RULES,
    PROMOTIONS: PROMOTIONS, PRICE_HISTORY: PRICE_HISTORY,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, AGENT_REVIEW: AGENT_REVIEW,
    AUDITS: AUDITS, NOTIFS: NOTIFS, FUNNEL: FUNNEL, TRENDS: TRENDS, SESSIONS: SESSIONS
  };
})();
