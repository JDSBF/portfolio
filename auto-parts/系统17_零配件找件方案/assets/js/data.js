/* ============================================================
   成均AI · 零配件找件方案 — 业务数据层
   车型 10 · OE 库 62 · 找件记录 60 · 客户 20 · 适配规则 20
   渠道订单 30 · 工单 12 · 审计 20 · 过知 8 · 适配矩阵 60
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8 名） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 车型档案（10 个平台代号车型） ---------- */
  var VEHICLES = [
    { code: 'CP-SED-2500A', series: 'CP SED 2500 系列', body: '中型轿车', engine: 'CP-EN-1.5T', gear: '7DCT', year: '2023', vin: 'CPLF2500A0CJ12081', brand: 'CP 平台 A 系' },
    { code: 'CP-SUV-1800B', series: 'CP SUV 1800 系列', body: '中型 SUV', engine: 'CP-EN-2.0T', gear: '8AT', year: '2023', vin: 'CPSV1800B0CJ33042', brand: 'CP 平台 B 系' },
    { code: 'CP-MPV-3200C', series: 'CP MPV 3200 系列', body: '大型 MPV', engine: 'CP-EN-2.5L', gear: '6AT', year: '2022', vin: 'CPMP3200C0CJ15017', brand: 'CP 平台 C 系' },
    { code: 'CP-HB-1400D', series: 'CP HB 1400 系列', body: '紧凑掀背', engine: 'CP-EN-1.2T', gear: 'CVT', year: '2023', vin: 'CPHB1400D0CJ22055', brand: 'CP 平台 D 系' },
    { code: 'CP-PU-2600E', series: 'CP PU 2600 系列', body: '皮卡', engine: 'CP-EN-2.8T', gear: '6MT', year: '2021', vin: 'CPPU2600E0CJ50091', brand: 'CP 平台 E 系' },
    { code: 'CP-EV-2100F', series: 'CP EV 2100 系列', body: '纯电轿车', engine: 'CP-MT-65kWh', gear: '单速', year: '2024', vin: 'CPEV2100F0CJ44088', brand: 'CP 平台 F 系' },
    { code: 'CP-SUV-2200G', series: 'CP SUV 2200 系列', body: '中大型 SUV', engine: 'CP-EN-3.0T', gear: '9AT', year: '2024', vin: 'CPSV2200G0CJ66023', brand: 'CP 平台 G 系' },
    { code: 'CP-SED-2800H', series: 'CP SED 2800 系列', body: '行政轿车', engine: 'CP-EN-2.0T', gear: '8AT', year: '2023', vin: 'CPSD2800H0CJ77034', brand: 'CP 平台 H 系' },
    { code: 'CP-WAG-1900I', series: 'CP WAG 1900 系列', body: '旅行车', engine: 'CP-EN-1.8T', gear: '7DCT', year: '2022', vin: 'CPWG1900I0CJ88016', brand: 'CP 平台 I 系' },
    { code: 'CP-MPV-3500J', series: 'CP MPV 3500 系列', body: '商务 MPV', engine: 'CP-EN-2.0T', gear: '8AT', year: '2024', vin: 'CPMP3500J0CJ99072', brand: 'CP 平台 J 系' }
  ];
  function vehName(code) {
    for (var i = 0; i < VEHICLES.length; i++) if (VEHICLES[i].code === code) return VEHICLES[i].series;
    return code;
  }

  /* ---------- 配件品类与名称池 ---------- */
  var CATS = ['制动系统', '转向系统', '悬挂系统', '发动机系统', '电气系统', '车身附件'];
  var CAT_CODE = { '制动系统': 'BR', '转向系统': 'ST', '悬挂系统': 'SU', '发动机系统': 'EN', '电气系统': 'EL', '车身附件': 'BD' };
  var PART_NAMES = {
    '制动系统': ['前制动片', '后制动片', '制动盘', '制动卡钳', '制动总泵', '制动软管', '轮速传感器', '制动液壶', 'ABS 泵', '刹车分泵', '制动助力器', '手刹拉线'],
    '转向系统': ['转向机总成', '转向拉杆', '转向助力泵', '转向节', '方向机防尘套', '横拉杆球头', '转向柱', '助力油管'],
    '悬挂系统': ['前减震器', '后减震器', '下摆臂', '平衡杆', '下球头', '螺旋弹簧', '顶胶轴承', '稳定杆连杆'],
    '发动机系统': ['火花塞', '机油滤清器', '空气滤清器', '燃油泵', '正时皮带', '水泵总成', '发电机', '起动机', '点火线圈', '节气门体', '曲轴位置传感器', '凸轮轴传感器', '涡轮增压器', 'EGR 阀'],
    '电气系统': ['大灯总成', '尾灯总成', '蓄电池', '雨刮电机', '车窗升降器', '中控锁模块', '氧传感器', '进气压力传感器', '高压线束', '组合开关'],
    '车身附件': ['前保险杠', '后保险杠', '引擎盖', '翼子板', '车门', '后视镜总成', '前格栅', '水箱框架', '中网', '雨刮臂']
  };

  /* ---------- OE 库（62 条） ---------- */
  var OE_LIBRARY = [];
  (function () {
    var n = 0;
    CATS.forEach(function (cat, ci) {
      var names = PART_NAMES[cat];
      var prefix = CAT_CODE[cat];
      names.forEach(function (name, ni) {
        var fit = VEHICLES[(ci * 2 + ni) % VEHICLES.length].code;
        n++;
        OE_LIBRARY.push({
          oe: 'CP-OE-' + prefix + '-' + String(1000 + n),
          name: name, cat: cat, fit: fit, fitName: vehName(fit),
          spec: ['原厂配套', 'OES 品质', '售后加强型', '再制造件'][n % 4],
          price: 60 + (n * 37) % 900,
          stock: (n * 13) % 80,
          source: '原厂目录',
          updated: ago((n % 40 + 1) * 36)
        });
      });
    });
  })();

  /* ---------- OE 覆盖统计（6 组） ---------- */
  var OE_STATS = CATS.map(function (cat, i) {
    var total = OE_LIBRARY.filter(function (o) { return o.cat === cat; }).length;
    return { cat: cat, total: total, coverage: 90 + (i % 4) * 2, growth: '+' + (3 + i * 2) + '%', updated: ago((i + 1) * 24 * 60) };
  });

  /* ---------- 适配规则（20 条） ---------- */
  var ADAPTER_RULES = [];
  (function () {
    var sts = ['生效', '生效', '生效', '生效', '生效', '生效', '生效', '生效', '校验中', '校验中', '校验中', '冲突', '冲突', '停用', '生效', '生效', '生效', '校验中', '冲突', '停用'];
    var names = ['制动片与盘径适配', '轮速传感器齿圈匹配', '减震器阻尼等级', '球头锥度校验', '火花塞热值适配', '正时皮带齿数', '转向助力泵流量', '下摆臂衬套硬度', '大灯插脚定义', '节气门体口径', '氧传感器加热型', '涡轮增压器冷却', 'EGR 阀口径', '中控锁协议', '雨刮电机力矩', '蓄电池冷启动值', '车门铰链承重', '保险杠卡扣结构', '后视镜折叠电机', '车窗升降器行程'];
    for (var i = 0; i < 20; i++) {
      ADAPTER_RULES.push({
        id: 'AD-' + String(300 + i), cat: CATS[i % 6], name: names[i % names.length],
        veh: VEHICLES[i % 10].code, vehName: VEHICLES[i % 10].series,
        oe: OE_LIBRARY[(i * 5 + 2) % OE_LIBRARY.length].oe,
        status: sts[i], conf: 78 + (i * 3) % 20, owner: PEOPLE[i % 8],
        updated: ago((i + 1) * 9 * 60),
        desc: '基于 ' + VEHICLES[i % 10].series + ' 的 ' + CATS[i % 6] + ' 参数矩阵校验规则',
        conflictNote: sts[i] === '冲突' ? '与 AD-' + String(300 + (i + 7) % 20) + ' 存在参数冲突，待人工裁定' : ''
      });
    }
  })();

  /* ---------- 车型×配件 适配矩阵（60 格） ---------- */
  var ADAPTER_MATRIX = [];
  (function () {
    VEHICLES.forEach(function (v, vi) {
      CATS.forEach(function (cat, ci) {
        var r = (vi * 7 + ci * 3) % 10;
        var fit = r < 7 ? '适配' : (r < 9 ? '待校验' : '不适用');
        ADAPTER_MATRIX.push({ v: v.code, vname: v.series, c: cat, fit: fit, samples: (vi * 6 + ci + 3) });
      });
    });
  })();

  /* ---------- 客户（20 家） ---------- */
  var CUSTOMERS = [];
  (function () {
    var tiers = ['金牌', '金牌', '银牌', '银牌', '银牌', '铜牌', '铜牌', '铜牌', '金牌', '银牌', '铜牌', '银牌', '金牌', '铜牌', '银牌', '铜牌', '银牌', '铜牌', '金牌', '银牌'];
    var subs = ['在服', '在服', '在服', '在服', '在服', '在服', '在服', '试用', '试用', '在服', '在服', '到期', '在服', '停用', '在服', '到期', '在服', '试用', '在服', '在服'];
    var names = ['华东维修连锁 A 站', '华北汽配城 B 店', '华南连锁养护 C 中心', '西南维修连锁 D 店', '华中快修连锁 E 站', '东北汽配批发 F 部', '西北连锁养护 G 中心', '东部快修连锁 H 站', '中原维修连锁 I 店', '沿海汽配连锁 J 中心', '西南快修连锁 K 站', '华北连锁养护 L 店', '华南汽配连锁 M 部', '华东批发连锁 N 部', '华中维修连锁 O 站', '西北快修连锁 P 店', '东部养护连锁 Q 中心', '沿海维修连锁 R 站', '中原快修连锁 S 店', '东北连锁养护 T 中心'];
    for (var i = 0; i < 20; i++) {
      var expDays;
      if (subs[i] === '在服') expDays = 90 + i * 13;
      else if (subs[i] === '试用') expDays = 15 + i;
      else if (subs[i] === '到期') expDays = 1 + (i % 7);
      else expDays = -(10 + i);
      CUSTOMERS.push({
        id: 'CU-' + String(2080 + i), name: names[i], tier: tiers[i], sub: subs[i],
        exp: ago(-expDays * 24 * 60), contact: PEOPLE[i % 8],
        phone: '138' + String(10000000 + i * 137911).slice(0, 8),
        monthFind: 20 + (i * 11) % 180, active: 60 + (i * 7) % 40,
        since: ago((i + 2) * 30 * 24 * 60), addr: ['华东', '华北', '华南', '西南', '华中', '东北', '西北', '中原'][i % 8] + '运营区'
      });
    }
  })();

  /* ---------- 渠道 ---------- */
  var CHANNELS = ['CP 商城', 'CP 供应链', 'CP 汽配云', 'CP 连锁分销'];

  /* ---------- 找件记录（60 条） ---------- */
  var FIND_RECORDS = [];
  (function () {
    var sts = ['待询价', '询价中', '已报价', '已报价', '已下单', '已完成', '待询价', '询价中', '已报价', '已下单'];
    for (var i = 0; i < 60; i++) {
      var oe = OE_LIBRARY[(i * 3 + 1) % OE_LIBRARY.length];
      var c = CUSTOMERS[i % 20];
      FIND_RECORDS.push({
        id: 'FJ-' + String(90200 + i), veh: oe.fit, vehName: vehName(oe.fit),
        part: oe.name, cat: oe.cat, oe: oe.oe, match: 82 + (i * 7) % 18,
        price: oe.price, stock: oe.stock, channel: CHANNELS[i % 3],
        status: sts[i % 10], cust: c.id, custName: c.name,
        time: ago((i + 1) * 11), owner: PEOPLE[(i + 2) % 8]
      });
    }
  })();

  /* ---------- 渠道订单（30 条） ---------- */
  var ORDERS = [];
  (function () {
    var sts = ['待付款', '待付款', '待发货', '已发货', '待回款', '待回款', '对账中', '已回款', '待发货', '已回款'];
    for (var i = 0; i < 30; i++) {
      var fr = FIND_RECORDS[(i * 2 + 4) % 60];
      var qty = 1 + (i % 8);
      var s = sts[i % 10];
      ORDERS.push({
        id: 'OD-' + String(80100 + i), channel: CHANNELS[i % 4], cust: fr.cust, custName: fr.custName,
        part: fr.part, oe: fr.oe, cat: fr.cat, qty: qty, amt: fr.price * qty,
        status: s, findId: fr.id, time: ago((i + 1) * 7), owner: PEOPLE[(i + 3) % 8],
        reconcile: s === '已回款' ? '已对账' : (s === '对账中' ? '对账中' : '待对账')
      });
    }
  })();

  /* ---------- 工单（12 条） ---------- */
  var TICKETS = [];
  (function () {
    var types = ['操作支持', '故障报修', '数据咨询', '培训申请'];
    var titles = ['找件结果无法导出', 'VIN 解析返回为空', 'API 调用超限提示', '新员工找件操作培训', 'OE 码复制异常', '适配规则导入失败', '渠道订单对账差异', '客户续费未生效', '海报生成配色异常', '智能体任务卡顿', '报表数据不刷新', '订阅到期提醒未推送'];
    var sts = ['待处理', '待处理', '处理中', '处理中', '已解决', '已解决', '已关闭', '待处理', '处理中', '已解决', '已关闭', '处理中'];
    for (var i = 0; i < 12; i++) {
      TICKETS.push({
        id: 'TK-' + String(1200 + i), type: types[i % 4], title: titles[i],
        status: sts[i], pri: ['高', '中', '低'][i % 3], owner: PEOPLE[(i + 4) % 8],
        cust: CUSTOMERS[(i * 2) % 20].name, time: ago((i + 1) * 5), due: ago(-(i + 1) * 8)
      });
    }
  })();

  /* ---------- 审计日志（20 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['创建询价订单', '完成 VIN 解析', '编辑适配规则', '处理规则冲突', '客户订阅续费', '渠道订单回款登记', '切换数据服务密钥', '新建支持工单', '工单状态流转', '发布促销活动', '复核采纳适配校验', '导出找件明细', '更新系统阈值', '批量导入适配规则', '复制 OE 码', '生成经营报告', '切换订阅状态', '对账完成', '关闭支持工单', '驳回适配校验'];
    var mods = ['找件', 'VIN', '适配', '适配', '客户', '渠道', '数据服务', '培训', '培训', '营销', '智能体', '找件', '洞察', '适配', 'OE', '智能体', '客户', '渠道', '培训', '智能体'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        id: 'LOG-' + String(1000 + i), time: ago((i + 1) * 16), who: PEOPLE[i % 8],
        mod: mods[i], act: acts[i], obj: ['FJ-90203', 'OD-80102', 'AD-307', 'CU-2085', 'TK-1203', 'CP-OE-BR-1001'][i % 6]
      });
    }
  })();

  /* ---------- 过知（8 条） ---------- */
  var NOTIFS = [
    { t: '续费提醒', msg: '客户 CU-2085 订阅将于 2 天后到期，请及时跟进续费', time: ago(18) },
    { t: '适配冲突', msg: '适配规则 AD-311 与 AD-318 存在参数冲突，待人工裁定', time: ago(40) },
    { t: '回款', msg: '渠道订单 OD-80107 已逾期 3 天未回款', time: ago(75) },
    { t: '智能体', msg: '适配校验智能体：6 条低置信度规则等待复核', time: ago(110) },
    { t: '工单', msg: '支持工单 TK-1201 已超过响应时限，已升级', time: ago(150) },
    { t: '数据服务', msg: 'API 密钥 cp_live_9f2a 本月调用量已达配额 82%', time: ago(200) },
    { t: '发布', msg: '促销活动「制动保养季」已发布至 CP 商城', time: ago(260) },
    { t: '报告', msg: '报告生成智能体：本月经营报告草稿已就绪', time: ago(330) }
  ];

  /* ---------- 数据服务 API 密钥 ---------- */
  function callsSeries(base, n) {
    var pts = [];
    for (var i = 0; i < n; i++) pts.push(base + Math.floor(Math.random() * base * 0.4));
    return pts;
  }
  var API_KEYS = [
    { id: 'K-01', name: '渠道 A 数据接入', key: 'cp_live_8f3a2c71', scope: '找件查询 / VIN 解析', status: '启用', quota: 100000, used: 45230, created: ago(180 * 24 * 60), calls: callsSeries(3800, 12) },
    { id: 'K-02', name: '渠道 B 数据接入', key: 'cp_live_5b91de04', scope: 'OE 检索 / 适配校验', status: '启用', quota: 200000, used: 120340, created: ago(120 * 24 * 60), calls: callsSeries(10000, 12) },
    { id: 'K-03', name: '内部测试接入', key: 'cp_live_0e27ab99', scope: '全量接口', status: '停用', quota: 50000, used: 8200, created: ago(60 * 24 * 60), calls: callsSeries(680, 12) },
    { id: 'K-04', name: '连锁分销接入', key: 'cp_live_77c4fe12', scope: '找件查询', status: '启用', quota: 150000, used: 98760, created: ago(90 * 24 * 60), calls: callsSeries(8200, 12) }
  ];

  /* ---------- 营销：促销活动 ---------- */
  var PROMOTIONS = [
    { id: 'PM-01', name: '制动保养季', type: '满减', range: '制动系统全品类', status: '开启', start: ago(-10 * 24 * 60), end: ago(-40 * 24 * 60), budget: 50000, used: 18200, slot: '次页次焦' },
    { id: 'PM-02', name: '悬挂焕新周', type: '折扣', range: '悬挂系统', status: '开启', start: ago(-3 * 24 * 60), end: ago(-17 * 24 * 60), budget: 30000, used: 9100, slot: '类目页横幅' },
    { id: 'PM-03', name: '电气安全月', type: '赠品', range: '电气系统', status: '关闭', start: ago(20 * 24 * 60), end: ago(2 * 24 * 60), budget: 40000, used: 0, slot: '搜索页侧栏' },
    { id: 'PM-04', name: '发动机养护套餐', type: '满减', range: '发动机系统', status: '开启', start: ago(-6 * 24 * 60), end: ago(-22 * 24 * 60), budget: 60000, used: 25000, slot: '次页次焦' }
  ];

  /* ---------- 营销：推荐位 ---------- */
  var RECOMMEND_SLOTS = [
    { id: 'SL-01', name: '次页次焦', part: '前制动片', cat: '制动系统', status: '已发布', clicks: 4820, oe: 'CP-OE-BR-1002' },
    { id: 'SL-02', name: '类目页横幅', part: '前减震器', cat: '悬挂系统', status: '已发布', clicks: 2310, oe: 'CP-OE-SU-1021' },
    { id: 'SL-03', name: '搜索页侧栏', part: '火花塞', cat: '发动机系统', status: '草稿', clicks: 0, oe: 'CP-OE-EN-1035' },
    { id: 'SL-04', name: '找件结果页', part: '大灯总成', cat: '电气系统', status: '已发布', clicks: 1580, oe: 'CP-OE-EL-1048' }
  ];

  /* ---------- 培训：操作手册 ---------- */
  var MANUALS = [
    { id: 'MA-01', cat: '入门', title: '平台账号与权限说明', tags: ['账号', '权限'], content: '通过平台统一认证后进入找件工作台，账号权限由运营主管分配。普过运营人员拥有找件、VIN 解析、OE 检索权限；管理员额外拥有适配规则维护、客户续费与数据服务密钥管理权限。所有关键操作将自动写入审计日志，便于追溯。' },
    { id: 'MA-02', cat: '找件', title: '找件工具操作指引', tags: ['找件', '询价'], content: '在找件工具中选择目标车型并输入配件关键词，点击搜索后系统按匹配度、价格与库存返回结果卡。点击结果卡查看详情，点击询价按钮将自动生成渠道订单，并进入渠道订单模块跟踪回款与对账状态。' },
    { id: 'MA-03', cat: 'VIN', title: 'VIN 解析与车型识别', tags: ['VIN', '车型'], content: '输入 17 位车辆识别码后点击解析，系统将还原车型档案并输出适配件清单。解析历史会保留最近记录，可一键重新解析或直接将适配件加入找件队列。' },
    { id: 'MA-04', cat: '数据服务', title: 'API 接入与配额管理', tags: ['API', '配额'], content: '数据服务模块提供找件查询、VIN 解析、OE 检索等接口。每个密钥可独立设置调用配额与开关状态，调用量以迷你图展示，配额告警会在达到 80% 时推送过知。' },
    { id: 'MA-05', cat: '适配', title: '适配规则维护规范', tags: ['适配', '规则'], content: '适配规则用于约束车型与配件的匹配关系。编辑规则后，找件匹配度将自动重算。存在冲突的规则需人工裁定后才能重新生效，校验中规则由适配校验智能体复核。' },
    { id: 'MA-06', cat: '营销', title: '促销活动配置与发布', tags: ['营销', '促销'], content: '营销工具支持满减、折扣、赠品三类活动，可配置预算、推荐位与生效周期。海报生成支持多配色方案，发布后活动将同步至渠道前端并写入审计。' },
    { id: 'MA-07', cat: '入门', title: '客户运营与续费流程', tags: ['客户', '续费'], content: '客户运营模块展示订阅状态与到期日。到期前 7 天会高亮提醒，点击续费后选择续费时长，订阅到期日将自动延长并写入审计日志。' },
    { id: 'MA-08', cat: '找件', title: '询价与渠道下单流程', tags: ['询价', '订单'], content: '询价生成的订单默认进入待付款状态，依次流转为待发货、已发货、待回款，最终完成回款登记与对账。全流程状态变化均可在渠道订单模块追踪。' }
  ];

  /* ---------- 培训：视频 ---------- */
  var VIDEOS = [
    { id: 'VD-01', title: '找件工具 5 分钟上手', dur: '5:12', cat: '找件' },
    { id: 'VD-02', title: 'VIN 解析全流程', dur: '4:38', cat: 'VIN' },
    { id: 'VD-03', title: '适配规则维护', dur: '7:05', cat: '适配' },
    { id: 'VD-04', title: '数据服务 API 接入', dur: '6:22', cat: '数据服务' }
  ];

  /* ---------- 智能体（3 个） ---------- */
  var AGENTS = [
    { id: 'AG-F', name: '找件助手', scope: '全车型找件与询价', today: 1268, acc: 96.5, status: '运行中', conf: 90, icon: 'search' },
    { id: 'AG-M', name: '适配校验', scope: '适配规则库 20 条', today: 342, acc: 92.1, status: '运行中', conf: 85, icon: 'shield' },
    { id: 'AG-R', name: '报告生成', scope: '经营报告草稿', today: 18, acc: 100, status: '运行中', conf: 95, icon: 'edit' }
  ];
  var AGENT_FLOW = [];
  (function () {
    var agents = ['找件助手', '适配校验', '报告生成'];
    var tasks = [
      '完成找件 FJ-90203 匹配，命中 12 个配件',
      '校验规则 AD-305，置信度 91%，直接生效',
      '报告草稿更新，待人工复核',
      '适配校验 AD-311 置信度 78%，进入复核队列',
      '找件 FJ-90211 询价已发起',
      '校验规则 AD-307 与 AD-318 冲突，已标记'
    ];
    for (var i = 0; i < 20; i++) {
      AGENT_FLOW.push({ time: ago((i + 1) * 4), agent: agents[i % 3], task: tasks[i % 6], need: (i % 6 === 3) ? 1 : 0 });
    }
  })();
  var AGENT_REVIEW = [];
  (function () {
    for (var i = 0; i < 6; i++) {
      var r = ADAPTER_RULES[8 + i];
      AGENT_REVIEW.push({ id: 'RV-' + (60 + i), ruleId: r.id, ruleName: r.name, cat: r.cat, conf: 76 + i * 2, agent: '适配校验', time: ago((i + 1) * 9) });
    }
  })();

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    find: [680, 720, 710, 820, 900, 860, 940, 1010, 980, 1120, 1180, 1268],
    parse: [180, 210, 200, 260, 300, 290, 330, 360, 350, 400, 430, 460],
    cust: [12, 13, 14, 15, 15, 16, 17, 18, 18, 19, 19, 20],
    mismatch: [8.2, 7.8, 7.4, 7.0, 6.6, 6.2, 5.8, 5.4, 5.1, 4.8, 4.6, 4.2]
  };

  /* ---------- VIN 样例与解析历史 ---------- */
  var VIN_SAMPLES = [
    { vin: 'CPLF2500A0CJ12081', code: 'CP-SED-2500A' },
    { vin: 'CPSV1800B0CJ33042', code: 'CP-SUV-1800B' },
    { vin: 'CPMP3200C0CJ15017', code: 'CP-MPV-3200C' },
    { vin: 'CPEV2100F0CJ44088', code: 'CP-EV-2100F' }
  ];
  var VIN_PARSE_HISTORY = [];
  (function () {
    for (var i = 0; i < 6; i++) {
      var s = VIN_SAMPLES[i % 4];
      VIN_PARSE_HISTORY.push({ vin: s.vin, code: s.code, series: vehName(s.code), time: ago((i + 2) * 30), by: PEOPLE[(i + 1) % 8], fits: 8 + i * 3 });
    }
  })();

  /* ---------- 匹配度加成（跨模块联动：m05 编辑 → m02 匹配度） ---------- */
  var MATCH_BONUS = {};

  window.__FIND__ = {
    NOW: NOW, PEOPLE: PEOPLE, VEHICLES: VEHICLES, CATS: CATS, CAT_CODE: CAT_CODE,
    OE_LIBRARY: OE_LIBRARY, OE_STATS: OE_STATS,
    ADAPTER_RULES: ADAPTER_RULES, ADAPTER_MATRIX: ADAPTER_MATRIX,
    CUSTOMERS: CUSTOMERS, CHANNELS: CHANNELS, FIND_RECORDS: FIND_RECORDS,
    ORDERS: ORDERS, TICKETS: TICKETS, AUDITS: AUDITS, NOTIFS: NOTIFS,
    API_KEYS: API_KEYS, PROMOTIONS: PROMOTIONS, RECOMMEND_SLOTS: RECOMMEND_SLOTS,
    MANUALS: MANUALS, VIDEOS: VIDEOS, AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW,
    AGENT_REVIEW: AGENT_REVIEW, TRENDS: TRENDS, VIN_SAMPLES: VIN_SAMPLES,
    VIN_PARSE_HISTORY: VIN_PARSE_HISTORY, MATCH_BONUS: MATCH_BONUS
  };
})();
