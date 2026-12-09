/* ============================================================
   成均AI · 质量体系全景平台 — 业务数据层
   荣誉 6 · 证书 8 · 供应商 10 · 投诉 20 · 审核 12 · CAPA 16 · 文件 64 · 审计 25
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }
  function agoH(h) { return new Date(NOW - h * HOUR).getTime(); }
  function inDays(d) { return new Date(NOW + d * DAY).getTime(); }

  /* ---------- 人员（8） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 荣誉（6） ---------- */
  var HONORS = [
    { id: 'HN-2016', name: '国家级质量最高荣誉（制造业）', level: '国家级', cat: '综合质量', year: '2016', org: '国家质量荣誉评审机构', desc: '以全生命周期质量数据链与供应商质量前置实践获评，成为该荣誉设立以来首家获评的外资零部件企业。', evid: 'QMS-HN-2016-001' },
    { id: 'HN-2018', name: '国家级质量标杆（制造业）', level: '国家级', cat: '标杆示范', year: '2018', org: '国家质量标杆评选机构', desc: '质量前置（FDE）与供应商驻场 SQE 模式被列为行业典型经验。', evid: 'QMS-HN-2018-002' },
    { id: 'HN-2019', name: '省级政府质量荣誉', level: '省级', cat: '综合质量', year: '2019', org: '省级质量评审机构', desc: '连续三年 0km 投诉率低于 0.8ppm，市场投诉率持续下降获评。', evid: 'QMS-HN-2019-003' },
    { id: 'HN-2020', name: '全国质量信得过班组', level: '国家级', cat: '班组建设', year: '2020', org: '行业质量协会', desc: '装配一车间质量班组以分层审核与防错改善获评。', evid: 'QMS-HN-2020-004' },
    { id: 'HN-2021', name: '国家级质量创新成果奖', level: '国家级', cat: '技术创新', year: '2021', org: '质量创新评选机构', desc: 'AI 视觉全检与质量数据中台的分钟级异常发现能力获评。', evid: 'QMS-HN-2021-005' },
    { id: 'HN-2023', name: '出口质量示范企业', level: '国家级', cat: '出口质量', year: '2023', org: '出口质量促进机构', desc: '海外市场连续 36 个月零重大质量事故，获评出口质量示范。', evid: 'QMS-HN-2023-006' }
  ];

  /* ---------- 证书（8）· 有效期倒计时 ---------- */
  var CERTS = [
    { id: 'CT-9001', name: 'IATF 16949 汽车行业质量管理体系认证', type: '体系认证', body: '第三方认证机构', no: 'CERT-IA-2016-0331', valid: inDays(486), issued: agoH(210 * 24), auditNext: inDays(120) },
    { id: 'CT-14001', name: 'ISO 14001 环境管理体系认证', type: '体系认证', body: '第三方认证机构', no: 'CERT-EM-2018-1102', valid: inDays(265), issued: agoH(180 * 24), auditNext: inDays(45) },
    { id: 'CT-45001', name: 'ISO 45001 职业健康安全管理体系认证', type: '体系认证', body: '第三方认证机构', no: 'CERT-OH-2019-0421', valid: inDays(198), issued: agoH(150 * 24), auditNext: inDays(60) },
    { id: 'CT-9001q', name: 'ISO 9001 质量管理体系认证', type: '体系认证', body: '第三方认证机构', no: 'CERT-QM-2015-0712', valid: inDays(92), issued: agoH(120 * 24), auditNext: inDays(30) },
    { id: 'CT-17025', name: 'ISO/IEC 17025 实验室认可', type: '实验室认可', body: '国家认可机构', no: 'CERT-LAB-2017-2201', valid: inDays(540), issued: agoH(240 * 24), auditNext: inDays(150) },
    { id: 'CT-P6', name: 'P6.3 过程审核能力认证', type: '过程审核', body: '行业审核机构', no: 'CERT-P6-2020-1180', valid: inDays(74), issued: agoH(90 * 24), auditNext: inDays(18) },
    { id: 'CT-CQI', name: 'CQI-9 热处理特殊过程评估', type: '特殊过程', body: '行业评估机构', no: 'CERT-CQI-2022-0820', valid: inDays(320), issued: agoH(100 * 24), auditNext: inDays(75) },
    { id: 'CT-MET', name: '计量校准实验室能力认可', type: '计量认可', body: '计量认可机构', no: 'CERT-MET-2021-0305', valid: inDays(410), issued: agoH(200 * 24), auditNext: inDays(95) }
  ];

  /* ---------- 供应商（10）· 评分矩阵 10×6=60 格 ---------- */
  var SUP_DIM = ['质量', '交付', '成本', '技术', '响应', '体系'];
  var SUPPLIERS = [
    { id: 'SU-001', name: '华东精密压铸供方 A', cat: '压铸件', resident: true, sqe: '陈曦', dims: [92, 88, 85, 90, 91, 95], score: 90, grade: 'A', batch: 'LB-2601', batchOk: 99.2, risk: '低', rect: 0 },
    { id: 'SU-002', name: '华北粉末冶金供方 B', cat: '粉末冶金', resident: true, sqe: '李建平', dims: [85, 82, 88, 84, 86, 88], score: 85, grade: 'A', batch: 'LB-2602', batchOk: 98.4, risk: '低', rect: 1 },
    { id: 'SU-003', name: '华南冲压件供方 C', cat: '冲压件', resident: false, sqe: '孙倩', dims: [78, 80, 82, 76, 79, 80], score: 79, grade: 'B', batch: 'LB-2603', batchOk: 96.8, risk: '中', rect: 2 },
    { id: 'SU-004', name: '西南橡塑件供方 D', cat: '橡塑件', resident: true, sqe: '赵海', dims: [88, 86, 84, 85, 87, 90], score: 87, grade: 'A', batch: 'LB-2604', batchOk: 99.0, risk: '低', rect: 0 },
    { id: 'SU-005', name: '华中电子元件供方 E', cat: '电子件', resident: false, sqe: '林晓芸', dims: [74, 76, 79, 72, 75, 76], score: 75, grade: 'B', batch: 'LB-2605', batchOk: 95.9, risk: '中', rect: 3 },
    { id: 'SU-006', name: '华东轴承供方 F', cat: '轴承', resident: true, sqe: '周凯', dims: [90, 89, 83, 88, 90, 92], score: 89, grade: 'A', batch: 'LB-2606', batchOk: 99.5, risk: '低', rect: 0 },
    { id: 'SU-007', name: '华北密封件供方 G', cat: '密封件', resident: false, sqe: '吴敏', dims: [71, 74, 78, 70, 72, 74], score: 73, grade: 'C', batch: 'LB-2607', batchOk: 94.1, risk: '高', rect: 5 },
    { id: 'SU-008', name: '华南机加工供方 H', cat: '机加工', resident: true, sqe: '陈曦', dims: [86, 88, 86, 84, 88, 89], score: 87, grade: 'A', batch: 'LB-2608', batchOk: 98.9, risk: '低', rect: 0 },
    { id: 'SU-009', name: '西南标准件供方 I', cat: '标准件', resident: false, sqe: '孙倩', dims: [80, 84, 86, 78, 81, 82], score: 82, grade: 'B', batch: 'LB-2609', batchOk: 97.6, risk: '中', rect: 1 },
    { id: 'SU-010', name: '华中磁材供方 J', cat: '磁材', resident: true, sqe: '赵海', dims: [89, 87, 82, 86, 89, 91], score: 87, grade: 'A', batch: 'LB-2610', batchOk: 99.1, risk: '低', rect: 0 }
  ];

  /* ---------- 投诉（20）· 0km 与市场 ---------- */
  var COMP_CUSTS = ['华东基地客户 A', '华北基地客户 B', '海外客户 C 区', '华南基地客户 D', '西南基地客户 E'];
  var COMP_PRODS = ['CJ-WP-0188A 电子水泵', 'CJ-BP-1102A 前制动片', 'CJ-AL-4001A 发电机', 'CJ-TB-6001A 正时套件', 'CJ-SP-7501A 火花塞'];
  var COMP_PHENS = ['异响', '渗漏', '扭矩衰减', '电气功能异常', '外观缺陷'];
  var COMPLAINTS = [];
  (function () {
    for (var i = 0; i < 20; i++) {
      var src = i % 4 === 0 ? '0km' : '市场';
      COMPLAINTS.push({
        id: 'CC-' + (3100 + i), src: src, cust: COMP_CUSTS[i % 5], prod: COMP_PRODS[i % 5],
        batch: 'WP-' + (2601 + i), phen: COMP_PHENS[i % 5], ppm: +((src === '0km' ? 0.6 : 2.1) + (i % 3) * 0.3).toFixed(1),
        qty: 1 + (i % 4), amt: (1 + (i % 4)) * 285,
        status: i < 6 ? '处理中' : '已关闭', d8: i % 6 === 0 ? 8 : (i % 8), owner: PEOPLE[i % 8],
        due: agoH((i + 1) * 6), opened: agoH((i + 2) * 20),
        capaId: i < 6 ? ('CA-' + (1200 + i)) : null
      });
    }
  })();

  /* ---------- 审核（12） ---------- */
  var AUDITS = [
    { id: 'AU-2601', type: '内审', scope: '质量管理体系覆盖过程', auditor: '王成均', date: inDays(12), status: '待审核', findings: 0, major: 0, minor: 0, owner: '王成均' },
    { id: 'AU-2602', type: '外审', scope: 'IATF 16949 监督审核', auditor: '第三方机构', date: inDays(30), status: '待审核', findings: 0, major: 0, minor: 0, owner: '李建平' },
    { id: 'AU-2603', type: '客户审核', scope: '华东基地客户 A 二方审核', auditor: '客户审核组', date: inDays(8), status: '待审核', findings: 0, major: 0, minor: 0, owner: '孙倩' },
    { id: 'AU-2589', type: '内审', scope: '生产过程与产品监视', auditor: '陈曦', date: agoH(20), status: '已关闭', findings: 6, major: 1, minor: 3, owner: '陈曦' },
    { id: 'AU-2588', type: '过程审核', scope: 'P6.3 过程审核', auditor: '赵海', date: agoH(48), status: '已关闭', findings: 9, major: 0, minor: 5, owner: '赵海' },
    { id: 'AU-2587', type: '客户审核', scope: '海外客户 C 区年度审核', auditor: '客户审核组', date: agoH(96), status: '已关闭', findings: 4, major: 0, minor: 2, owner: '林晓芸' },
    { id: 'AU-2586', type: '内审', scope: '文件与记录控制', auditor: '周凯', date: agoH(160), status: '已关闭', findings: 3, major: 0, minor: 2, owner: '周凯' },
    { id: 'AU-2585', type: '外审', scope: 'ISO 14001 监督审核', auditor: '第三方机构', date: agoH(220), status: '已关闭', findings: 2, major: 0, minor: 1, owner: '吴敏' },
    { id: 'AU-2584', type: '管理评审', scope: '年度管理评审', auditor: '管理者代表', date: agoH(300), status: '已关闭', findings: 7, major: 0, minor: 3, owner: '王成均' },
    { id: 'AU-2583', type: '过程审核', scope: 'CQI-9 热处理过程评估', auditor: '孙倩', date: agoH(400), status: '已关闭', findings: 5, major: 0, minor: 2, owner: '孙倩' },
    { id: 'AU-2582', type: '客户审核', scope: '华北基地客户 B 过程审核', auditor: '客户审核组', date: agoH(520), status: '已关闭', findings: 8, major: 1, minor: 4, owner: '赵海' },
    { id: 'AU-2581', type: '内审', scope: '供应商管理过程', auditor: '李建平', date: agoH(640), status: '已关闭', findings: 5, major: 0, minor: 2, owner: '李建平' }
  ];

  /* ---------- 不符合项（NCR） ---------- */
  var NCRS = [
    { id: 'NC-5201', auditId: 'AU-2589', clause: '8.5.1', content: 'A03 工位定位销点检未纳入设备点检清单', grade: '严重', status: '整改中', capaId: 'CA-1201', owner: '陈曦', due: agoH(-24) },
    { id: 'NC-5202', auditId: 'AU-2589', clause: '8.6', content: '成品检验记录存在涂改未签注', grade: '一般', status: '待整改', capaId: null, owner: '李建平', due: agoH(-48) },
    { id: 'NC-5203', auditId: 'AU-2588', clause: '6.3', content: 'SPC 控制限更新未履行变更审批', grade: '一般', status: '待验证', capaId: 'CA-1203', owner: '孙倩', due: agoH(-60) },
    { id: 'NC-5204', auditId: 'AU-2588', clause: '8.4', content: '供应商来料检验抽样方案未动态调整', grade: '一般', status: '整改中', capaId: 'CA-1204', owner: '赵海', due: agoH(-72) },
    { id: 'NC-5205', auditId: 'AU-2587', clause: '7.1.5', content: '实验室部分量具校准周期超期', grade: '一般', status: '待整改', capaId: null, owner: '林晓芸', due: agoH(-90) },
    { id: 'NC-5206', auditId: 'AU-2586', clause: '7.5', content: '受控文件现场版本与发行版本不一致', grade: '一般', status: '已关闭', capaId: 'CA-1206', owner: '周凯', due: agoH(-120) },
    { id: 'NC-5207', auditId: 'AU-2582', clause: '8.5.1', content: 'B 线热压曲线监控未覆盖全批次', grade: '严重', status: '已关闭', capaId: 'CA-1207', owner: '吴敏', due: agoH(-200) },
    { id: 'NC-5208', auditId: 'AU-2585', clause: '9.1.1', content: '环境监测数据记录不完整', grade: '一般', status: '已关闭', capaId: 'CA-1208', owner: '王成均', due: agoH(-260) }
  ];

  /* ---------- CAPA（16） ---------- */
  var CAPA_STEPS = ['待分析', '原因分析', '措施制定', '实施中', '验证中', '已关闭'];
  var CAPAS = [];
  (function () {
    var srcs = ['NC-5201', 'NC-5203', 'NC-5204', 'NC-5206', 'NC-5207', 'NC-5208', 'CC-3100', 'CC-3101', 'CC-3102', 'CC-3103', 'CC-3104', 'CC-3105', 'SU-007', 'SU-005', 'SU-003', 'SU-002'];
    var contents = [
      '更换 A03 工位定位销并纳入设备周点检清单', '恢复受控记录签注规范并培训质检员',
      '完善 SPC 控制限变更审批流程并补签', '供应商来料抽样方案按风险动态调整',
      '实验室量具校准周期纳入月度滚动计划', '统一受控文件发行与现场版本并回收旧版',
      'B 线热压曲线监控扩展至全批次并留存', '环境监测数据记录模板规范化',
      '0km 异响：锁定压装间隙并加严在线检测', '市场渗漏：更换密封圈材质并验证',
      '扭矩衰减：优化紧固工艺并增加耐久抽检', '电气异常：绕组测试上下限互锁',
      '外观缺陷：AI 视觉阈值调优', '渗漏：密封测试参数复核并封样',
      '供方 G 密封件：驻场辅导并升级来料抽检', '供方 E 电子件：增加 IQC 老化抽检'
    ];
    for (var i = 0; i < 16; i++) {
      var step = i < 4 ? (i % 4) : (i % 5 + 1);
      CAPAS.push({
        id: 'CA-' + (1200 + i), src: srcs[i % srcs.length], srcType: srcs[i % srcs.length].indexOf('NC') === 0 ? '审核不符合' : srcs[i % srcs.length].indexOf('CC') === 0 ? '客户投诉' : '供应商整改',
        content: contents[i % contents.length], step: i < 3 ? i : step,
        status: i < 3 ? ['待分析', '原因分析', '措施制定'][i] : ['实施中', '验证中', '已关闭'][i % 3],
        owner: PEOPLE[(i + 1) % 8], due: agoH(-(i + 2) * 8),
        why: ['设备定位精度漂移', '来料批次波动叠加', '检测基准偏移', '操作防错失效'][i % 4],
        verify: i >= 12 ? '验证通过，效果维持' : ''
      });
    }
  })();

  /* ---------- 文件（64） ---------- */
  var DOC_POOL_L1 = ['质量手册', '质量方针与目标', '环境管理手册', '职业健康安全手册'];
  var DOC_POOL_L2 = ['文件控制程序', '记录控制程序', '内部审核程序', '管理评审程序', '不合格品控制程序', '纠正措施程序', '预防措施程序', '供应商管理程序', '培训管理程序', '设备管理程序', '采购控制程序', '生产过程控制程序', '产品标识与追溯程序', '客户投诉处理程序', '数据分析程序', '持续改进程序', '风险与机遇管理程序', '变更管理程序', '量具管理程序', '监视测量设备控制程序'];
  var DOC_POOL_L3 = ['来料检验作业指导书', '过程巡检作业指导书', '成品检验作业指导书', '分层审核作业指导书', 'SPC 应用作业指导书', '8D 报告编制作业指导书', 'PPAP 提交作业指导书', '量具点检作业指导书', '包装作业指导书', '实验室检测作业指导书', '设备点检作业指导书', '不合格品处置作业指导书'];
  var DOC_POOL_L4 = ['来料检验记录', '过程巡检记录', '成品检验记录', '设备点检记录', '量具校准记录', '培训记录', '内审检查表', '管理评审报告', '不符合项报告', '纠正措施单', '预防措施单', '供应商评价表', '客户投诉登记表', '产品追溯记录'];
  var FILES = [];
  (function () {
    var pools = [DOC_POOL_L1, DOC_POOL_L2, DOC_POOL_L3, DOC_POOL_L4];
    var lv = ['一阶', '二阶', '三阶', '四阶'];
    var n = 0;
    for (var l = 0; l < 4; l++) {
      var pool = pools[l];
      for (var k = 0; k < 16; k++) {
        n++;
        FILES.push({
          id: 'DOC-' + (800 + n), name: pool[k % pool.length] + (pool.length > 4 && k >= pool.length ? '（' + (k + 1) + '）' : ''),
          level: lv[l], cat: l === 0 ? '手册' : l === 1 ? '程序' : l === 2 ? '作业指导' : '记录表单',
          ver: 'V' + (1 + (n % 4)) + '.' + (n % 10), status: n % 11 === 0 ? '待更新' : n % 17 === 0 ? '作废' : '受控',
          owner: PEOPLE[n % 8], updated: agoH((n % 30 + 1) * 24), pages: 2 + (n % 20)
        });
      }
    }
  })();

  /* ---------- 生命周期数据链（5 节点） ---------- */
  var LIFE_CHAIN = [
    { id: 'LC-DEV', name: '研发设计', icon: 'edit', kpi: 'APQP 里程碑达成率', val: 96, unit: '%', sub: 'DFMEA / PPAP 一次通过 94%', nodes: 6, records: 128, items: ['DFMEA 风险项 214 项已关闭', 'PPAP 一次提交通过 94%', '样件验证 8 轮全通过'] },
    { id: 'LC-IN', name: '来料检验', icon: 'boxes', kpi: '来料批次合格率', val: 98.6, unit: '%', sub: 'IQC 抽样 · 供方评分联动', nodes: 10, records: 1520, items: ['本月来料 1280 批', '不合格 18 批已闭环', '驻场 SQE 覆盖 6 家供方'] },
    { id: 'LC-PROC', name: '过程控制', icon: 'scan', kpi: '关键过程合格率', val: 99.2, unit: '%', sub: 'SPC / 分层审核 / 防错', nodes: 30, records: 8600, items: ['30 工位实时监控', '分层审核 128 次/月', '防错拦截 4212 次'] },
    { id: 'LC-DELIV', name: '交付质量', icon: 'car', kpi: '交付一次合格率', val: 99.7, unit: '%', sub: '出货检验 / 追溯', nodes: 4, records: 640, items: ['出货抽检 100%', '追溯批次 100% 覆盖', '0km 投诉 0.6ppm'] },
    { id: 'LC-AFTER', name: '售后服务', icon: 'bell', kpi: '市场投诉率', val: 2.1, unit: 'ppm', sub: '8D 闭环 · 客户考核', nodes: 5, records: 210, items: ['市场投诉 20 条台账', '8D 平均闭环 9 天', '客户考核 A 级'] }
  ];

  /* ---------- 关键过程合格率（m06） ---------- */
  var PROCESSES = [
    { id: 'PR-A02', name: '压铸', unit: '%', cl: 99.4, ucl: 100, lcl: 98.6, cur: 99.4, trend: [99.1, 99.2, 99.0, 99.3, 99.4, 99.4] },
    { id: 'PR-A03', name: '密封圈压装', unit: '%', cl: 99.2, ucl: 100, lcl: 98.4, cur: 99.2, trend: [99.0, 99.1, 99.2, 99.2, 99.1, 99.2] },
    { id: 'PR-A06', name: '紧固', unit: '%', cl: 99.6, ucl: 100, lcl: 98.8, cur: 99.6, trend: [99.5, 99.6, 99.6, 99.5, 99.6, 99.6] },
    { id: 'PR-B03', name: '热压', unit: '%', cl: 98.9, ucl: 100, lcl: 98.0, cur: 98.9, trend: [98.7, 98.8, 98.9, 98.9, 98.8, 98.9] },
    { id: 'PR-B05', name: '厚度检测', unit: '%', cl: 99.3, ucl: 100, lcl: 98.5, cur: 99.3, trend: [99.2, 99.3, 99.3, 99.2, 99.3, 99.3] },
    { id: 'PR-C07', name: '性能测试', unit: '%', cl: 99.0, ucl: 100, lcl: 98.2, cur: 99.0, trend: [98.9, 99.0, 99.0, 98.9, 99.0, 99.0] }
  ];

  /* ---------- 分层审核 LPA ---------- */
  var LPA_LEVELS = ['一线班长', '车间主任', '部门经理', '管理者代表'];
  var LPA_TASKS = [];
  (function () {
    var items = ['首件确认', 'SPC 控制图查看', '防错装置有效性点检', '不合格品隔离', '5S 与定置', '工艺参数符合性', '量具状态', '人员资格'];
    for (var i = 0; i < 24; i++) {
      LPA_TASKS.push({
        id: 'LPA-' + (900 + i), level: LPA_LEVELS[i % 4], item: items[i % 8], line: ['A', 'B', 'C'][i % 3],
        done: i % 5 !== 0, who: PEOPLE[i % 8], at: agoH((i + 1) * 2), finding: i % 5 === 0 ? '发现轻微偏离，已现场纠正' : ''
      });
    }
  })();

  /* ---------- 质量成本（四象限） ---------- */
  var COST = {
    prevent: { name: '预防成本', val: 128.6, ratio: 26, trend: [120, 122, 124, 125, 126, 128.6], items: ['质量策划 34.2', '培训教育 41.5', '防错改善 52.9'] },
    appraise: { name: '鉴定成本', val: 96.4, ratio: 19, trend: [98, 97, 97, 96, 96, 96.4], items: ['来料检验 30.1', '过程检验 42.8', '实验室 23.5'] },
    inner: { name: '内部损失', val: 58.2, ratio: 12, trend: [66, 63, 61, 60, 59, 58.2], items: ['报废 28.6', '返工 21.4', '降级 8.2'] },
    external: { name: '外部损失', val: 214.9, ratio: 43, trend: [230, 226, 222, 219, 216, 214.9], items: ['0km 索赔 86.2', '市场索赔 98.7', '退货处理 30.0'] }
  };
  var COST_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  var COST_TREND = [512, 506, 501, 496, 492, 488, 485, 481, 478, 475, 472, 469];

  /* ---------- 复审计划 ---------- */
  var REVIEW_PLANS = [
    { id: 'RP-001', certId: 'CT-9001q', cert: 'ISO 9001 质量管理体系认证', type: '监督审核', plan: inDays(30), owner: '王成均', status: '已排期' },
    { id: 'RP-002', certId: 'CT-14001', cert: 'ISO 14001 环境管理体系认证', type: '监督审核', plan: inDays(45), owner: '李建平', status: '已排期' },
    { id: 'RP-003', certId: 'CT-P6', cert: 'P6.3 过程审核能力认证', type: '换证审核', plan: inDays(18), owner: '孙倩', status: '待确认' },
    { id: 'RP-004', certId: 'CT-9001', cert: 'IATF 16949 汽车行业质量管理体系认证', type: '换证审核', plan: inDays(120), owner: '赵海', status: '准备中' }
  ];

  /* ---------- 智能体（3） ---------- */
  var AGENTS = [
    { id: 'AG-AUDIT', name: '体系审查智能体', scope: '体系条款符合性', today: 128, conf: 94, status: '运行中' },
    { id: 'AG-DIFF', name: '文件比对智能体', scope: '受控文件版本比对', today: 46, conf: 98, status: '运行中' },
    { id: 'AG-REPORT', name: '报告生成智能体', scope: '管理评审/审核报告草稿', today: 12, conf: 100, status: '运行中' }
  ];
  var AGENT_FLOW = [];
  (function () {
    var tasks = ['完成 IATF 8.5.1 条款符合性核查（发现 1 处偏离）', '比对 DOC-812 现场版本与发行版本（一致）', '生成 IATF 监督审核准备清单草稿', '识别 3 份待更新受控文件', '供应商评分模型月度复核完成', '管理评审报告草稿已更新'];
    for (var i = 0; i < 18; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 4), agent: ['体系审查智能体', '文件比对智能体', '报告生成智能体'][i % 3],
        task: tasks[i % 6], need: i % 5 === 0 ? 1 : 0
      });
    }
  })();
  var AGENT_REVIEW = [];
  (function () {
    for (var i = 0; i < 5; i++) {
      AGENT_REVIEW.push({ id: 'AR-' + (30 + i), item: '条款偏离 NC-520' + (i + 1), conf: 80 + i * 4, agent: '体系审查智能体', time: ago((i + 1) * 9) });
    }
  })();

  /* ---------- 管理评审报告 ---------- */
  var MGMT_REVIEWS = [
    { id: 'MR-2601', title: '2026 年度第一次管理评审报告', date: agoH(40), owner: '王成均', status: '已发布', conclusions: 7 },
    { id: 'MR-2599', title: '2025 年度管理评审报告', date: agoH(400), owner: '王成均', status: '已发布', conclusions: 5 },
    { id: 'MR-2595', title: '2025 年半年度管理评审报告', date: agoH(3000), owner: '李建平', status: '已发布', conclusions: 4 }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    ppm0: [1.4, 1.3, 1.2, 1.1, 1.0, 0.9, 0.9, 0.8, 0.8, 0.7, 0.7, 0.6],
    ppmMkt: [3.6, 3.5, 3.3, 3.1, 2.9, 2.8, 2.6, 2.5, 2.3, 2.2, 2.2, 2.1],
    qualify: [97.2, 97.6, 98.0, 98.3, 98.5, 98.7, 98.9, 99.0, 99.1, 99.2, 99.2, 99.2],
    cost: COST_TREND,
    supply: [94.5, 95.2, 95.8, 96.4, 97.0, 97.6, 98.1, 98.4, 98.6, 98.8, 98.9, 99.0]
  };

  /* ---------- 审计日志（25） ---------- */
  var AUDIT_LOGS = [];
  (function () {
    var acts = ['发布受控文件', '更新证书复审计划', '关闭审核不符合项', '推进 CAPA 状态', '关闭客户投诉', '更新供方评分', '新增驻场 SQE 记录', '生成管理评审报告', '调整体系健康评分权重', '导出质量成本报表', '确认智能体审查发现', '执行分层审核'];
    for (var i = 0; i < 25; i++) {
      AUDIT_LOGS.push({
        time: ago((i + 1) * 22), who: PEOPLE[i % 8], mod: ['文件', '认证', '审核', 'CAPA', '投诉', '供应商', '供应商', '洞察', '体系', '成本', '智能体', '过程'][i % 12],
        act: acts[i % acts.length], obj: ['DOC-8' + (10 + i), 'CT-9001', 'NC-5201', 'CA-1201', 'CC-3100', 'SU-007', 'SU-002', 'MR-2601', 'HEALTH', 'COST', 'AR-30', 'LPA-900'][i % 12]
      });
    }
  })();

  /* ---------- 通知（8） ---------- */
  var NOTIFS = [
    { t: '认证', msg: 'ISO 9001 证书距监督审核不足 30 天，请确认审核计划', time: ago(20) },
    { t: '审核', msg: '客户审核 AU-2603 将于 8 天后进行，请准备', time: ago(40) },
    { t: 'CAPA', msg: 'CA-1201 严重不符合项整改即将到期', time: ago(60) },
    { t: '证书', msg: 'P6.3 证书距到期不足 75 天，启动换证', time: ago(90) },
    { t: '供应商', msg: '供方 G 密封件来料合格率降至 94.1%，触发风险预警', time: ago(130) },
    { t: '投诉', msg: '市场投诉 CC-3101 8D 已推进至 D6', time: ago(180) },
    { t: '智能体', msg: '体系审查智能体识别到 1 处条款偏离待人工复核', time: ago(220) },
    { t: '文件', msg: '3 份受控文件版本过期，待更新', time: ago(280) }
  ];

  /* ---------- 里程碑 ---------- */
  var MILESTONES = [
    { y: '2012', t: '建立 IATF 16949 质量管理体系', d: '通过首次体系认证' },
    { y: '2014', t: '启动供应商质量前置（SQE 驻供方）', d: '首批 3 家供方驻场' },
    { y: '2016', t: '获评国家级质量最高荣誉', d: '外企零部件企业首次' },
    { y: '2018', t: '质量数据中台上线', d: '异常发现从天级到分钟级' },
    { y: '2021', t: 'AI 视觉全检全面部署', d: '检出率提升至 99%+' },
    { y: '2024', t: '0km 投诉率稳定 < 0.8ppm', d: '市场投诉率连续下降' }
  ];

  /* ---------- 关联矩阵（供应商 10 × 维度 6 = 60 格） ---------- */
  var REL_MATRIX = { rows: SUPPLIERS.map(function (s) { return s.name; }), cols: SUP_DIM, cells: SUPPLIERS.map(function (s) { return s.dims; }) };

  window.__QMS__ = {
    NOW: NOW, PEOPLE: PEOPLE, HONORS: HONORS, CERTS: CERTS, SUPPLIERS: SUPPLIERS, SUP_DIM: SUP_DIM,
    COMPLAINTS: COMPLAINTS, AUDITS: AUDITS, NCRS: NCRS, CAPAS: CAPAS, CAPA_STEPS: CAPA_STEPS, FILES: FILES,
    LIFE_CHAIN: LIFE_CHAIN, PROCESSES: PROCESSES, LPA_LEVELS: LPA_LEVELS, LPA_TASKS: LPA_TASKS,
    COST: COST, COST_MONTHS: COST_MONTHS, COST_TREND: COST_TREND, REVIEW_PLANS: REVIEW_PLANS,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, AGENT_REVIEW: AGENT_REVIEW, MGMT_REVIEWS: MGMT_REVIEWS,
    TRENDS: TRENDS, AUDIT_LOGS: AUDIT_LOGS, NOTIFS: NOTIFS, MILESTONES: MILESTONES, REL_MATRIX: REL_MATRIX
  };
})();
