/* ============================================================
   成均AI · NPI 质量同步导入平台 — 业务数据层
   8 项目 · 42 检测项 · 30 试验 · 40 试产缺陷 · 10 供应商×18 要素 · 20 FMEA · 25 问题
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, H = 3600e3, DAY = 24 * H;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }
  function ahead(d, h) { return new Date(NOW + d * DAY + (h || 0) * H); }

  /* ---------- 人员 ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 项目 ---------- */
  var PROJECTS = [
    { id: 'NPI-2609', name: '电池管理控制器 BMS 三代', line: 'BMS', site: '长春', gate: 4, gm: 'G4 试产', progress: 78,
      pm: '王成均', sop: ahead(24), risk: '中', status: '进行中', ms: { name: '试产批 PP3 完成', at: ahead(3, 6) },
      dims: { detect: 86, proc: 82, supp: 74, site: 92 }, team: ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸'] },
    { id: 'NPI-2608', name: '电子水泵 DM-i 平台', line: '水泵', site: '天津', gate: 3, gm: 'G3 过程验证', progress: 55,
      pm: '陈曦', sop: ahead(48), risk: '高', status: '进行中', ms: { name: 'Ppk 初测完成', at: ahead(5, 12) },
      dims: { detect: 64, proc: 58, supp: 61, site: 0 }, team: ['陈曦', '李建平', '孙倩', '周凯', '吴敏'] },
    { id: 'NPI-2607', name: '电子节温器 48V', line: '热管理', site: '芜湖', gate: 2, gm: 'G2 设计验证', progress: 32,
      pm: '李建平', sop: ahead(76), risk: '中', status: '进行中', ms: { name: 'DV 试验完成', at: ahead(12) },
      dims: { detect: 38, proc: 30, supp: 28, site: 0 }, team: ['李建平', '赵海', '林晓芸', '吴敏'] },
    { id: 'NPI-2606', name: '高压连接器 400A', line: '高压件', site: '长春', gate: 5, gm: 'G5 量产放行', progress: 93,
      pm: '孙倩', sop: ahead(9), risk: '低', status: '评审中', ms: { name: 'G5 评审会', at: ahead(2, 9) },
      dims: { detect: 100, proc: 96, supp: 95, site: 100 }, team: ['孙倩', '王成均', '周凯', '陈曦'] },
    { id: 'NPI-2605', name: '电机控制器 MCU 二合一', line: '电控', site: '天津', gate: 5, gm: 'G5 已放行', progress: 100,
      pm: '王成均', sop: ago(18 * 24 * 60), risk: '低', status: '已量产', ms: { name: 'SOP 达成', at: ago(18 * 24 * 60) },
      dims: { detect: 100, proc: 100, supp: 100, site: 100 }, team: ['王成均', '陈曦', '孙倩', '周凯'] },
    { id: 'NPI-2604', name: '车载充电机 OBC 11kW', line: '电控', site: '芜湖', gate: 1, gm: 'G1 立项', progress: 12,
      pm: '赵海', sop: ahead(120), risk: '中', status: '进行中', ms: { name: 'G1 立项评审', at: ahead(7) },
      dims: { detect: 0, proc: 0, supp: 0, site: 0 }, team: ['赵海', '林晓芸', '吴敏', '王成均'] },
    { id: 'NPI-2603', name: '电子油泵 24V', line: '水泵', site: '长春', gate: 4, gm: 'G4 试产', progress: 71,
      pm: '林晓芸', sop: ahead(35), risk: '中', status: '进行中', ms: { name: 'PP2 试产批复', at: ahead(4, 18) },
      dims: { detect: 82, proc: 75, supp: 80, site: 88 }, team: ['林晓芸', '李建平', '周凯', '孙倩'] },
    { id: 'NPI-2602', name: '电池管理控制器 BMS 二代', line: 'BMS', site: '天津', gate: 5, gm: 'G5 已放行', progress: 100,
      pm: '陈曦', sop: ago(62 * 24 * 60), risk: '低', status: '已量产', ms: { name: 'SOP 达成', at: ago(62 * 24 * 60) },
      dims: { detect: 100, proc: 100, supp: 100, site: 100 }, team: ['陈曦', '王成均', '吴敏', '赵海'] }
  ];

  /* ---------- 阶段门 ---------- */
  var GATES = [
    { no: 'G1', name: '立项', desc: '需求与可行性确认' },
    { no: 'G2', name: '设计验证', desc: '设计冻结与 DV 完成' },
    { no: 'G3', name: '过程验证', desc: '产线与过程能力就绪' },
    { no: 'G4', name: '试产', desc: '试产验证与供应商就绪' },
    { no: 'G5', name: '量产放行', desc: '量产条件放行' }
  ];
  var GATE_ITEMS = {
    G1: ['客户需求书签署', '产品规格书发布', '初始 BOM 发布', '初始流程图', '项目团队任命', '预算与排期批准', '专利检索完成', '法规清单确认', '供应商长名单', '初始 DFMEA 启动', '质量目标签署', '立项评审会纪要'],
    G2: ['设计冻结（图纸 Rev.B）', 'DFMEA 完成并评审', 'DV 试验 100% 通过', '模具与工装定点', '样件尺寸全合格', '材料试验通过', 'EMC 预测试通过', '供应商短名单确定', '控制计划初版', '量检具清单发布', '设计评审纪要归档', '工程变更闭环'],
    G3: ['产线布局冻结', 'PFMEA 完成并评审', '控制计划批准版', 'MSA（GR&R）全部合格', '初始过程能力 Ppk ≥ 1.67', '在线检测方案同步完成', '上游过程控制同步完成', '作业指导书发布', '人员培训与资质', '首件验证通过', '试产计划批准', 'G3 评审会纪要'],
    G4: ['试产 PP1 通过（合格率 ≥ 98%）', '试产 PP2 通过', '试产缺陷关闭率 100%', '供应商 PPAP 全部批准', '客户样件批准（PSW 提交）', '包装与物流验证', '产能爬坡计划', '过程能力复测达标', '防错清单确认', '量产后备方案', '客户现场审核通过', 'G4 评审会纪要'],
    G5: ['量产条件全部确认', '客户量产批准', '供应链量产能力确认', '量产质量目标签署', '早期遏制计划', '量产监控计划', '变更管理交接', '项目复盘会', '量产放行签批', '文档全部归档', 'SOP 启动会', 'G5 评审会纪要']
  };

  /* ---------- 检测方案项（在线 24 + 上游 18） ---------- */
  var METHODS = ['AI 视觉', '防错互锁', 'SPC 监控', '台架全检', '气密检测', '参数互锁', '首件确认', '人工抽检'];
  var SYNC_ITEMS = [];
  (function () {
    var online = [
      ['BMS 输出电压检测', '下线测试台', '台架全检', '13.8~14.6V'],
      ['BMS 绝缘耐压检测', '安规测试台', '台架全检', '≥500MΩ'],
      ['壳体密封性检测', '气密工位', '气密检测', '≤8 Pa/s'],
      ['端子位置度检测', '视觉工位', 'AI 视觉', '±0.15mm'],
      ['CAN 通讯测试', 'EOL 台', '台架全检', '100% 帧通过'],
      ['水泵流量测试', '测试台', '台架全检', '50.5~53.5 L/min'],
      ['水泵密封泄漏', '气密工位', '气密检测', '≤8 Pa/s'],
      ['节温器开度检测', '台架', '台架全检', '8±0.5mm'],
      ['高压件插拔力', '测力台', '台架全检', '45~75N'],
      ['MCU 旋变精度', 'EOL 台', '台架全检', '≤0.5°'],
      ['OBC 输出功率', '台架', '台架全检', '10.8~11.4kW'],
      ['油泵压力检测', '台架', '台架全检', '3.2~3.8bar']
    ];
    var upstream = [
      ['来料批次扫码', '上线工位', '参数互锁', '—'],
      ['压铸压力监控', '压铸', 'SPC 监控', '84~92MPa'],
      ['密封圈压装位移', '装配', '防错互锁', '12.25~12.85mm'],
      ['拧紧扭矩监控', '拧紧', 'SPC 监控', '21.5~24.5N·m'],
      ['焊接电流监控', '焊接', 'SPC 监控', '8.2~9.6kA'],
      ['首件确认', '换型后', '首件确认', '—'],
      ['配方扫码防错料', '配料', '参数互锁', '—'],
      ['热压曲线监控', '热压', 'SPC 监控', '26~32MPa'],
      ['清洗温度监控', '清洗', 'SPC 监控', '62~74℃']
    ];
    var sts = ['设计中', '已评审', '已验证', '已同步'];
    for (var i = 0; i < 12; i++) {
      [online, upstream].forEach(function (side, si) {
        var it = side[i % side.length];
        var proj = PROJECTS[i % PROJECTS.length];
        SYNC_ITEMS.push({
          id: 'SY-' + (100 + i * 2 + si), proj: proj.id, side: si === 0 ? '在线检测' : '上游过程控制',
          name: it[0], st: it[1], method: it[2], spec: it[3],
          status: sts[(i + si) % 4], basis: ['图纸 Rev.B', 'DFMEA 要求', '客户规范', '控制计划'][i % 4]
        });
      });
    }
  })();

  /* ---------- 试验矩阵 ---------- */
  var TESTS = [];
  (function () {
    var names = [
      ['DV-01', '高温耐久 1000h', 'dv'], ['DV-02', '低温耐久 500h', 'dv'], ['DV-03', '温度循环 2000cyc', 'dv'],
      ['DV-04', '振动试验 24h', 'dv'], ['DV-05', '盐雾试验 96h', 'dv'], ['DV-06', 'EMC 辐射发射', 'dv'],
      ['DV-07', 'EMC 传导发射', 'dv'], ['DV-08', '防护等级 IP67', 'dv'], ['DV-09', '机械冲击', 'dv'],
      ['DV-10', '功能安全等级验证', 'dv'], ['PV-01', '批量尺寸验证', 'pv'], ['PV-02', '批量性能验证', 'pv'],
      ['PV-03', '客户装车验证', 'pv'], ['PV-04', '包装运输试验', 'pv'], ['PV-05', '量产一致性验证', 'pv']
    ];
    var sts = ['未开始', '进行中', '通过', '失败'];
    for (var i = 0; i < 30; i++) {
      var n = names[i % names.length];
      var proj = PROJECTS[i % PROJECTS.length];
      TESTS.push({
        id: n[0] + '-' + String(i + 1).padStart(2, '0'), name: n[1], kind: n[2], proj: proj.id,
        status: sts[i % 4], owner: PEOPLE[i % 8], due: ahead((i % 10) + 2)
      });
    }
  })();

  /* ---------- 试产批次与缺陷 ---------- */
  var PILOT_BATCHES = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      var proj = PROJECTS[i % PROJECTS.length];
      var pass = 95.5 + (i % 4);
      var defN = (i % 5);
      PILOT_BATCHES.push({
        id: 'PP-' + String(1 + (i % 3)) + '-' + String(101 + i), proj: proj.id, qty: 50 + i * 10,
        pass: +pass.toFixed(1), def: defN, close: defN === 0 ? 100 : Math.round((defN - (i % 2)) / defN * 100),
        status: i < 6 ? '进行中' : '已完成', date: ago((20 - i) * 24 * 60)
      });
    }
  })();
  var PILOT_DEFECTS = [];
  (function () {
    var types = ['端子位置偏移', '密封圈压装偏位', 'CAN 帧偶发丢失', '绝缘电阻偏低', '外壳划伤', '扭矩离散', '焊接飞溅', '标签错贴'];
    var sts = ['打开', '分析中', '改进中', '再验证', '关闭'];
    for (var i = 0; i < 40; i++) {
      var proj = PROJECTS[i % PROJECTS.length];
      PILOT_DEFECTS.push({
        id: 'PD-' + String(200 + i), proj: proj.id, type: types[i % types.length],
        st: '试产 ' + ['ST-03', 'ST-05', 'ST-07', 'EOL', 'ST-02', 'ST-04'][i % 6],
        batch: PILOT_BATCHES[i % PILOT_BATCHES.length].id,
        status: sts[i % sts.length], sev: i % 4 === 0 ? '高' : '中', owner: PEOPLE[(i + 1) % 8], time: ago((i + 1) * 7)
      });
    }
  })();

  /* ---------- 过程能力 ---------- */
  var PPKS = [];
  (function () {
    var items = [
      ['BMS 输出电压', '14.2V', 2.1], ['端子位置度', '±0.15mm', 1.72], ['密封圈压装位移', '12.55mm', 1.84],
      ['拧紧扭矩', '23N·m', 1.66], ['焊接电流', '8.9kA', 1.42], ['水泵流量', '52L/min', 1.58],
      ['节温器开度', '8mm', 1.9], ['插拔力', '60N', 1.75], ['旋变精度', '0.3°', 1.51], ['OBC 功率', '11.1kW', 1.63],
      ['油泵压力', '3.5bar', 1.78], ['壳体平面度', '0.05mm', 1.35]
    ];
    items.forEach(function (it, i) {
      PPKS.push({
        id: 'PK-' + String(60 + i), proj: PROJECTS[i % PROJECTS.length].id, name: it[0], spec: it[1],
        ppk: it[2], target: 1.67, pts: (function () {
          var pts = [];
          for (var j = 0; j < 50; j++) pts.push(+(1 + (Math.random() - 0.5) * 0.2).toFixed(3));
          return pts;
        })()
      });
    });
  })();
  var MSAS = [];
  (function () {
    for (var i = 0; i < 8; i++) {
      var grr = 6 + (i * 2.3) % 24;
      MSAS.push({
        id: 'GA-' + String(30 + i), name: ['扭矩扳手', '气密测试台', '三坐标', 'EOL 测试台', '激光测厚仪', '插拔力计', '流量计', '安规测试台'][i],
        proj: PROJECTS[i % PROJECTS.length].id, grr: +grr.toFixed(1), pass: grr <= 10, status: grr <= 10 ? '合格' : '不合格', owner: PEOPLE[i]
      });
    }
  })();

  /* ---------- 供应商 PPAP ---------- */
  var PPAP_ELEMENTS = ['设计记录', '工程变更', 'DFMEA', '过程流程图', 'PFMEA', '控制计划', 'MSA', '尺寸结果', '材料试验', '性能试验', '初始过程研究', '合格实验室', '外观批准', '样品', '标准样品', '检查辅具', '符合记录', 'PSW'];
  var SUPPLIERS = [];
  (function () {
    var names = [
      ['SUP-01', '曼特精工', '壳体压铸件'], ['SUP-02', '海德密封', '密封件'], ['SUP-03', '东川铸造', '铝壳体'],
      ['SUP-04', '启元电子', 'PCBA'], ['SUP-05', '恒达轴承', '轴连轴承'], ['SUP-06', '芯联半导体', '功率模块'],
      ['SUP-07', '华宇线束', '线束总成'], ['SUP-08', '精工模具', '注塑件'], ['SUP-09', '汇能电气', '磁性元件'],
      ['SUP-10', '安联传感', '传感器']
    ];
    names.forEach(function (n, i) {
      var proj = PROJECTS[i % PROJECTS.length];
      var m = PPAP_ELEMENTS.map(function (_, j) {
        var r = (i * 3 + j) % 10;
        return r < 3 ? 's1' : r < 5 ? 's2' : r < 7 ? 's3' : 's4';
      });
      SUPPLIERS.push({
        id: n[0], name: n[1], items: n[2], proj: proj.id, sqe: PEOPLE[i % 8],
        status: i % 3 === 0 ? 'PPAP 进行中' : i % 3 === 1 ? 'PPAP 待批准' : 'PPAP 已批准',
        risk: i % 4 === 0 ? '高' : '中', m: m, psw: i % 3 === 2
      });
    });
  })();

  /* ---------- 基地移植清单 ---------- */
  var SITES = [
    { id: '长春', role: '原型基地', items: null, progress: 100 },
    { id: '天津', role: '复制基地', items: ['设备规格确认', '检测程序移植', '防错配置移植', 'SPC 参数移植', '工艺参数移植', '人员资质认证', '供应商切换验证', '物流方案验证', '首件验证', '过程能力复测', '客户批准', '量产放行'], progress: 58 },
    { id: '芜湖', role: '复制基地', items: ['设备规格确认', '检测程序移植', '防错配置移植', 'SPC 参数移植', '工艺参数移植', '人员资质认证', '供应商切换验证', '物流方案验证', '首件验证', '过程能力复测', '客户批准', '量产放行'], progress: 25 }
  ];
  SITES.forEach(function (s) {
    if (!s.items) return;
    s.states = s.items.map(function (_, i) {
      var done = s.progress / 100 * 12;
      if (i < done) return '完成';
      if (i < done + 1) return '移植中';
      return '未开始';
    });
  });

  /* ---------- FMEA 与问题 ---------- */
  var FMEAS = [];
  (function () {
    var modes = [
      ['密封圈压装偏位', '泄漏', 7, 5, 3], ['端子退位', '电气失效', 8, 4, 3], ['焊接虚焊', '开路', 7, 6, 2],
      ['CAN 帧丢失', '通讯中断', 6, 5, 4], ['壳体气孔', '强度不足', 7, 5, 3], ['扭矩衰减', '松脱', 6, 5, 3],
      ['绝缘击穿', '安全风险', 9, 4, 2], ['程序刷写失败', '功能缺失', 5, 5, 4]
    ];
    for (var i = 0; i < 20; i++) {
      var mo = modes[i % modes.length];
      var proj = PROJECTS[i % PROJECTS.length];
      FMEAS.push({
        id: 'FM-' + String(80 + i), proj: proj.id, mode: mo[0], effect: mo[1],
        s: mo[2], o: mo[3] + (i % 2), d: mo[4],
        rpn: mo[2] * (mo[3] + (i % 2)) * mo[4], kind: i % 2 ? 'DFMEA' : 'PFMEA',
        act: rpn(mo[2], mo[3] + (i % 2), mo[4]) >= 100 ? '待制定措施' : '已接受',
        owner: PEOPLE[i % 8]
      });
    }
    function rpn(s, o, d) { return s * o * d; }
  })();
  var ISSUES = [];
  (function () {
    var titles = ['PP 批尺寸超差', 'DV 振动试验失败', '客户样件反馈异响', 'PPAP 控制计划缺失', 'GR&R 不达标', 'Ppk 低于目标', '试产产能不达标', '供应商切换延迟'];
    var sts = ['打开', '分析中', '措施中', '验证中', '关闭'];
    for (var i = 0; i < 25; i++) {
      var proj = PROJECTS[i % PROJECTS.length];
      ISSUES.push({
        id: 'ISS-' + String(150 + i), proj: proj.id, title: titles[i % titles.length],
        src: ['试产', '试验', '客户', '评审'][i % 4], status: sts[i % sts.length], sev: i % 3 === 0 ? '高' : '中',
        owner: PEOPLE[(i + 2) % 8], due: ahead((i % 6) + 1), time: ago((i + 1) * 11)
      });
    }
  })();

  /* ---------- 同步任务板 ---------- */
  var TASKS = [];
  (function () {
    var cols = ['待分配', '进行中', '待确认', '完成'];
    var names = ['检测项设计：端子位置度', '门清单证据整理', 'PPAP 跟踪：芯联半导体', '试产跟进：PP3 批复', 'Ppk 复测计划', '控制计划更新', '供应商审核安排', '移植清单首件验证'];
    for (var i = 0; i < 16; i++) {
      var proj = PROJECTS[i % PROJECTS.length];
      TASKS.push({
        id: 'TSK-' + String(40 + i), proj: proj.id, name: names[i % names.length],
        col: i % 4, owner: PEOPLE[i % 8], due: ahead((i % 5) + 1), note: '来自阶段门 / 同步设计器'
      });
    }
  })();

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-G', name: '检查表审查智能体', scope: '阶段门清单证据核对', today: 132, acc: 97.4 },
    { id: 'AG-R', name: '风险提示智能体', scope: 'FMEA 与问题表扫描', today: 46, acc: 92.1 },
    { id: 'AG-W', name: '导入报告生成智能体', scope: '评审报告 / 放行报告草稿', today: 9, acc: 100 }
  ];
  var AGENT_FLOW = [];
  (function () {
    for (var i = 0; i < 15; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 5), agent: AGENTS[i % 3].name,
        task: ['G4 清单发现 2 项证据缺失，已标记', 'FMEA-84 RPN 超限，建议制定措施', 'NPI-2606 放行报告草稿已生成', 'PPAP 要素「控制计划」待确认，已提醒 SQE'][i % 4],
        need: i % 4 === 0
      });
    }
  })();
  var AGENT_REVIEW = [];
  (function () {
    for (var i = 0; i < 6; i++) {
      AGENT_REVIEW.push({
        id: 'RV-' + (20 + i), proj: PROJECTS[i % PROJECTS.length].id, text: ['G3 清单缺少 MSA 记录证据', 'FMEA-83 措施未关闭', 'G4 清单防错项无佐证'][i % 3],
        conf: 82 + i * 2, time: ago((i + 1) * 9)
      });
    }
  })();

  /* ---------- 审计与通知 ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['新建 NPI 项目', '检测项同步至产线配置', 'G3 评审附条件放行', 'PPAP 要素确认', 'PSW 批准', 'Ppk 复测完成', '试产缺陷登记', '移植清单项确认', '任务分派', '生成导入报告'];
    for (var i = 0; i < 25; i++) {
      AUDITS.push({
        time: ago((i + 1) * 16), who: PEOPLE[i % 8], mod: ['项目', '同步设计', '阶段门', 'PPAP', 'PPAP', '能力', '试产', '基地', '任务', '报告'][i % 10],
        act: acts[i % acts.length], obj: ['NPI-2609', 'SY-105', 'G3', 'SUP-04', 'PSW-06', 'PK-62', 'PD-205', '天津', 'TSK-41', 'NPI-2606'][i % 10]
      });
    }
  })();
  var NOTIFS = [
    { t: '评审', msg: 'NPI-2606 高压连接器 G5 评审会 2 天后召开，请准备放行材料', time: ago(40) },
    { t: '里程碑', msg: 'NPI-2609 BMS 三代：试产批 PP3 完成节点剩余 3 天', time: ago(90) },
    { t: 'PPAP', msg: '芯联半导体 18 要素中 3 项待确认，PSW 提交在即', time: ago(160) },
    { t: '能力', msg: '壳体平面度 Ppk 1.35 低于目标 1.67，已列入改进', time: ago(240) },
    { t: '智能体', msg: '检查表审查智能体：本周共标记 12 项证据缺失', time: ago(320) },
    { t: '基地', msg: '芜湖基地移植清单进度 25%，首件验证计划 7 天后', time: ago(400) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    cycle: [72, 68, 64, 61, 55, 51, 47, 43],
    pass: [62, 66, 71, 75, 80, 84, 88, 91],
    defectClose: [88, 90, 91, 93, 94, 95, 96, 96.4]
  };

  window.__NPI__ = {
    NOW: NOW, PEOPLE: PEOPLE, PROJECTS: PROJECTS, GATES: GATES, GATE_ITEMS: GATE_ITEMS,
    SYNC_ITEMS: SYNC_ITEMS, METHODS: METHODS, TESTS: TESTS,
    PILOT_BATCHES: PILOT_BATCHES, PILOT_DEFECTS: PILOT_DEFECTS,
    PPKS: PPKS, MSAS: MSAS, SUPPLIERS: SUPPLIERS, PPAP_ELEMENTS: PPAP_ELEMENTS,
    SITES: SITES, FMEAS: FMEAS, ISSUES: ISSUES, TASKS: TASKS,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, AGENT_REVIEW: AGENT_REVIEW,
    AUDITS: AUDITS, NOTIFS: NOTIFS, TRENDS: TRENDS
  };
})();
