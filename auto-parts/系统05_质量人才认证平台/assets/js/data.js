/* ============================================================
   成均AI · 质量人才认证平台 — 业务数据层
   学员 20 · 课程 16 · 认证 3 级 · 考题 15 · 案例 12 · 培训班 6 · 审计 20 · 记录 64
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  /* ---------- 人员（8 名真实感中文人名） ---------- */
  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 认证体系（3 级） ---------- */
  var CERTS = [
    { id: 'FQE', name: '现场质量工程师', en: 'FIELD QUALITY ENGINEER', level: 1, color: '#c084fc',
      desc: '面向现场质量分析、过程控制与基础问题解决的一线工程师认证。',
      outline: ['现场质量分析基础', 'SPC 统计过程控制', '8D 问题解决法', '防错技术 Poka-Yoke', '质量审核与分层'],
      holders: 128, passRate: 82, validDays: 730, prereq: '无前置条件',
      abilities: ['现场分析', '过程控制', '基础工具'] },
    { id: 'FDE', name: '现场缺陷消除工程师', en: 'FIELD DEFECT ELIMINATION', level: 2, color: '#a78bfa',
      desc: '面向 0km 缺陷处置、市场反馈闭环与跨职能整改的高级认证。',
      outline: ['0km 缺陷处置流程', '市场反馈闭环管理', 'FMEA 失效模式分析', 'MSA 测量系统分析', '控制计划编制'],
      holders: 64, passRate: 71, validDays: 1095, prereq: 'FQE 认证满 1 年',
      abilities: ['缺陷处置', '闭环管理', '跨职能协同'] },
    { id: 'AI-FDE', name: 'AI 驻场缺陷消除工程师', en: 'AI FIELD DEFECT ELIMINATION', level: 3, color: '#e879f9',
      desc: '面向 AI 驻场、数据治理与智能体编排的专家级认证。',
      outline: ['AI 视觉检测原理', '数据治理与四码盘点', '智能体编排入门', '驻场效果评估', '知识沉淀与复用'],
      holders: 28, passRate: 58, validDays: 1460, prereq: 'FDE 认证满 1 年',
      abilities: ['AI 应用', '数据治理', '智能体编排'] }
  ];

  /* ---------- 学员（20 名） ---------- */
  var EXTRA_NAMES = ['徐磊', '郑楠', '何静', '罗涛', '梁宇', '冯雪', '许峰', '崔健', '邓丽', '蔡明', '蒋雯', '袁凯'];
  var STUDENTS = [];
  (function () {
    var names = PEOPLE.concat(EXTRA_NAMES);
    var depts = ['一车间质量组', '二车间质量组', '三车间质量组', '质量工程部', '顾客质量部', '数据质量部'];
    for (var i = 0; i < 20; i++) {
      var lv = i < 6 ? 'FQE' : (i < 14 ? 'FDE' : 'AI-FDE');
      var nearExpire = i % 5 === 0;
      var status = nearExpire ? '待续证' : (i % 7 === 0 ? '备考中' : '在册');
      STUDENTS.push({
        id: 'CJ-E' + String(800 + i), name: names[i], dept: depts[i % 6], level: lv,
        certNo: lv + '-' + String(20240 + i), credit: (i * 7 + 4) % 64, score: 62 + (i * 17) % 36,
        status: status,
        expire: nearExpire ? NOW + (8 + i) * DAY : NOW + ((i % 8) + 2) * 90 * DAY,
        enrollCourse: i % 16,
        radar: { d1: 52 + (i * 7) % 46, d2: 52 + (i * 5) % 46, d3: 52 + (i * 11) % 46, d4: 52 + (i * 13) % 46, d5: 52 + (i * 3) % 46, d6: 52 + (i * 9) % 46 }
      });
    }
  })();

  /* ---------- 课程（16 门） ---------- */
  var COURSE_TITLES = [
    '现场质量分析基础', '0km 缺陷处置流程', '市场反馈闭环管理', '8D 问题解决法',
    'SPC 统计过程控制', '测量系统分析 MSA', '防错技术 Poka-Yoke', 'FMEA 失效模式分析',
    '控制计划编制', '质量审核与分层', 'AI 视觉检测原理', '数据治理与四码盘点',
    '智能体编排入门', '质量成本分析', '顾客特殊要求 CSR', '质量领导力与沟通'
  ];
  var COURSES = [];
  (function () {
    var cates = ['必修', '必修', '必修', '必修', '必修', '必修', '选修', '必修', '必修', '选修', '必修', '选修', '选修', '选修', '必修', '选修'];
    var chapters = [8, 10, 9, 12, 11, 9, 7, 10, 8, 6, 9, 8, 7, 6, 8, 5];
    for (var i = 0; i < 16; i++) {
      COURSES.push({
        id: 'CUR-' + String(101 + i), name: COURSE_TITLES[i], cat: cates[i],
        credit: i % 3 === 0 ? 3 : 2, hours: chapters[i] * 1.5,
        progress: (i * 11 + 6) % 100, chapters: chapters[i], enrolled: 8 + (i * 5) % 18,
        level: ['FQE', 'FQE', 'FDE', 'FDE', 'FDE', 'FDE', 'FQE', 'FDE', 'FDE', 'FQE', 'AI-FDE', 'AI-FDE', 'AI-FDE', 'FDE', 'FDE', 'FQE'][i],
        desc: '围绕' + COURSE_TITLES[i] + '的体系化课程，含知识讲解、案例拆解与随堂练习。'
      });
    }
  })();

  /* ---------- 考题（15 道，可答题） ---------- */
  var QUESTIONS = [
    { id: 'Q-01', topic: '现场质量分析', diff: '基础', pts: 10, stem: '现场质量分析的首要步骤是？', opts: ['直接采取纠正措施', '确认现象并界定问题范围', '立即停线并上报', '更换操作人员'], ans: 1, course: 0 },
    { id: 'Q-02', topic: '0km 缺陷', diff: '基础', pts: 10, stem: '0km 缺陷是指发生在哪一环节的缺陷？', opts: ['整车下线前', '整车交付后 0~1000 公里内', '售后维修站', '供应商来料'], ans: 1, course: 1 },
    { id: 'Q-03', topic: '市场反馈', diff: '进阶', pts: 15, stem: '市场反馈闭环管理的核心目标是？', opts: ['快速安抚客户', '降低索赔金额', '从反馈中定位根因并防再发', '缩短交付周期'], ans: 2, course: 2 },
    { id: 'Q-04', topic: '8D', diff: '进阶', pts: 15, stem: '8D 方法中 D4 阶段的工作是？', opts: ['成立团队', '根因分析与验证', '临时遏制措施', '永久纠正措施'], ans: 1, course: 3 },
    { id: 'Q-05', topic: 'SPC', diff: '基础', pts: 10, stem: '过程能力指数 CPK 的最低合格基准通常为？', opts: ['0.67', '1.00', '1.33', '2.00'], ans: 2, course: 4 },
    { id: 'Q-06', topic: 'MSA', diff: '进阶', pts: 15, stem: '测量系统分析主要评价的是？', opts: ['设备利用率', '测量的重复性与再现性', '产线节拍', '材料强度'], ans: 1, course: 5 },
    { id: 'Q-07', topic: '防错', diff: '基础', pts: 10, stem: '防错装置（Poka-Yoke）的首要特征是？', opts: ['提高生产效率', '让错误发生即被发现或无法继续', '减少人工成本', '提升设备转速'], ans: 1, course: 6 },
    { id: 'Q-08', topic: 'FMEA', diff: '进阶', pts: 15, stem: 'FMEA 中 RPN 值的含义是？', opts: ['风险优先数，综合严重度/频度/探测度', '过程能力指数', '一次合格率', '交付准确率'], ans: 0, course: 7 },
    { id: 'Q-09', topic: '控制计划', diff: '基础', pts: 10, stem: '控制计划中应明确的最小要素是？', opts: ['仅设备参数', '特性、规格、方法、频次与反应计划', '仅检验频次', '仅责任人'], ans: 1, course: 8 },
    { id: 'Q-10', topic: '质量审核', diff: '基础', pts: 10, stem: '分层审核（LPA）的主要目的是？', opts: ['替代体系审核', '多层级验证现场标准执行一致性', '减少审核记录', '提升产品价格'], ans: 1, course: 9 },
    { id: 'Q-11', topic: 'AI 视觉', diff: '进阶', pts: 15, stem: 'AI 视觉检测相对规则视觉的优势是？', opts: ['无需训练数据', '可学习复杂缺陷特征并持续迭代', '永不误报', '无需标注'], ans: 1, course: 10 },
    { id: 'Q-12', topic: '数据治理', diff: '进阶', pts: 15, stem: '“四码盘点”中的四码通常不包括？', opts: ['物料码', '工位码', '参数码', '财务科目码'], ans: 3, course: 11 },
    { id: 'Q-13', topic: '智能体编排', diff: '进阶', pts: 15, stem: '智能体编排的核心交付逻辑是？', opts: ['按系统功能数量交付', '按业务效果交付', '按代码行数交付', '按部署台数交付'], ans: 1, course: 12 },
    { id: 'Q-14', topic: '质量成本', diff: '基础', pts: 10, stem: '预防成本属于哪一类质量成本？', opts: ['内部损失成本', '外部损失成本', '预防成本，属可控成本', '鉴定成本'], ans: 2, course: 13 },
    { id: 'Q-15', topic: 'CSR', diff: '进阶', pts: 15, stem: '顾客特殊要求（CSR）应优先纳入哪份文件？', opts: ['控制计划与作业指导书', '员工考勤表', '设备台账', '差旅报销单'], ans: 0, course: 14 }
  ];

  /* ---------- 实战案例（12 个：0km 6 + 市场 6） ---------- */
  var CASES = [];
  (function () {
    var km = [
      { t: '0km · 密封圈压装偏位', prod: 'CJ-WP-0188A 电子水泵', phen: '装配线终检发现密封圈偏位，0km 抽检 3 件渗漏', root: '定位销磨损导致压装基准偏移', fix: '更换定位销并纳入周点检，压装位移加严互锁', closed: true },
      { t: '0km · 扭矩离散超限', prod: 'CJ-WP-0188A 电子水泵', phen: '拧紧扭矩过程能力 CPK 降至 1.05', root: '拧紧轴补偿参数漂移', fix: '校准拧紧轴，增加扭矩自动补偿监控', closed: true },
      { t: '0km · 壳体气孔', prod: 'CJ-WP-0188A 电子水泵', phen: '压铸壳体气孔检出率上升', root: '模具排气槽堵塞', fix: '清洁排气槽并固化点检，气孔超声全检', closed: false },
      { t: '0km · 来料批次混批', prod: 'CJ-BP-1102A 前制动片', phen: '配料扫码提示来料批次不一致', root: '供应商标签打印错位', fix: '升级来料扫码防混批规则并封样复核', closed: true },
      { t: '0km · 热压厚度超差', prod: 'CJ-BP-1102A 前制动片', phen: '成品厚度超上限，批量隔离', root: '热压保压时间异常', fix: '修正保压参数并增加曲线监控', closed: false },
      { t: '0km · 装箱扫码漏扫', prod: 'CJ-AL-4001A 发电机', phen: '包装线漏扫率异常升高', root: '扫码枪焦距漂移', fix: '调整扫码工装，装箱称重防漏装', closed: true }
    ];
    var mk = [
      { t: '市场 · 异响反馈', prod: 'CJ-WP-0188A 电子水泵', phen: '客户反馈怠速异响，索赔 12 单', root: '轴承压入位移上限运行', fix: '轴承压入位移互锁并加严验收', closed: true },
      { t: '市场 · 渗漏反馈', prod: 'CJ-WP-0188A 电子水泵', phen: '使用 6 个月后渗漏投诉集中', root: '密封圈材料耐温裕度不足', fix: '更换耐温密封圈材料并回归验证', closed: false },
      { t: '市场 · 扭矩衰减', prod: 'CJ-BP-1102A 前制动片', phen: '行驶 1 万公里扭矩衰减', root: '摩擦材料固化不充分', fix: '调整固化曲线并加严来料抽检', closed: true },
      { t: '市场 · 电气故障', prod: 'CJ-AL-4001A 发电机', phen: '输出电压漂移导致充电异常', root: '稳压模块老化', fix: '升级稳压模块并台架全检', closed: false },
      { t: '市场 · 外观缺陷', prod: 'CJ-TB-6001A 正时套件', phen: '壳体外观划伤投诉', root: '流转工装摩擦', fix: '流转工装包胶并外观全检', closed: true },
      { t: '市场 · 噪音超标', prod: 'CJ-SP-7501A 火花塞', phen: '发动机怠速噪音超标', root: '电极间隙离散', fix: '电极间隙在线全检并加严控制限', closed: true }
    ];
    km.concat(mk).forEach(function (c, i) {
      CASES.push({
        id: 'CS-' + String(301 + i), type: i < 6 ? '0km' : '市场', title: c.t, prod: c.prod,
        phen: c.phen, root: c.root, fix: c.fix, closed: c.closed,
        steps: ['问题界定', '临时遏制', '根因分析', '纠正措施', '效果验证', '横向展开'],
        stepDone: c.closed ? 6 : 3 + (i % 3),
        owner: PEOPLE[i % 8], when: ago((i + 2) * 26 * 60), course: i % 16
      });
    });
  })();

  /* ---------- 培训班（6 期） ---------- */
  var TRAININGS = [
    { id: 'TR-2401', name: 'FQE 认证集训 · 第 1 期', cert: 'FQE', trainer: '王成均', start: NOW + 6 * DAY, days: 5, quota: 20, enrolled: 14, status: '报名中', loc: '一号培训教室' },
    { id: 'TR-2402', name: 'FQE 认证集训 · 第 2 期', cert: 'FQE', trainer: '陈曦', start: NOW + 20 * DAY, days: 5, quota: 20, enrolled: 6, status: '报名中', loc: '一号培训教室' },
    { id: 'TR-2403', name: 'FDE 进阶班 · 0km 缺陷专题', cert: 'FDE', trainer: '李建平', start: NOW + 12 * DAY, days: 8, quota: 16, enrolled: 12, status: '报名中', loc: '二号培训教室' },
    { id: 'TR-2404', name: 'FDE 进阶班 · 市场反馈闭环', cert: 'FDE', trainer: '孙倩', start: NOW + 30 * DAY, days: 8, quota: 16, enrolled: 4, status: '报名中', loc: '二号培训教室' },
    { id: 'TR-2405', name: 'AI-FDE 专家班 · 智能体编排', cert: 'AI-FDE', trainer: '赵海', start: NOW + 15 * DAY, days: 10, quota: 12, enrolled: 10, status: '报名中', loc: '三号培训教室' },
    { id: 'TR-2406', name: '质量工具精修班 · SPC/MSA', cert: 'FDE', trainer: '林晓芸', start: NOW - 5 * DAY, days: 6, quota: 18, enrolled: 18, status: '已结业', loc: '一号培训教室' }
  ];

  /* ---------- 学习/考核记录（64 条，分页展示） ---------- */
  var RECORDS = [];
  (function () {
    var types = ['学习', '学习', '考核', '考核', '认证', '学习'];
    for (var i = 0; i < 64; i++) {
      var ty = types[i % types.length];
      RECORDS.push({
        id: 'RC-' + String(6001 + i),
        student: STUDENTS[i % 20].name, course: COURSES[(i * 3 + 1) % 16].name,
        type: ty, score: ty === '学习' ? 0 : (58 + (i * 13) % 42),
        credit: ty === '学习' ? COURSES[(i * 3 + 1) % 16].credit : 0,
        time: ago((i + 1) * 7 * 60)
      });
    }
  })();

  /* ---------- 学习动态（实时流滚动） ---------- */
  var ACTIVITIES = [];
  (function () {
    var texts = [
      '完成了「现场质量分析基础」第 3 章学习', '通过了「SPC 统计过程控制」随堂练习', '报名了 FQE 认证集训',
      '完成了「0km 缺陷处置流程」案例拆解', '提交了 AI-FDE 认证申请', '获得了 2 个课程学分',
      '完成了「8D 问题解决法」章节练习', '续证申请已进入审查队列', '在「数据治理与四码盘点」获得满分练习'
    ];
    for (var i = 0; i < 24; i++) {
      ACTIVITIES.push({
        who: STUDENTS[i % 20].name, act: texts[i % texts.length], time: ago((i + 1) * 4)
      });
    }
  })();

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-TUTOR', name: '学习辅导智能体', scope: '课程答疑与知识点讲解', status: '运行中', today: 86, acc: 97 },
    { id: 'AG-QUIZ', name: '考题生成智能体', scope: '按知识点自动组卷', status: '运行中', today: 34, acc: 100 },
    { id: 'AG-AUDIT', name: '认证审查智能体', scope: '申请材料完整性审查', status: '运行中', today: 12, acc: 99 }
  ];
  var AGENT_FLOW = [];
  (function () {
    for (var i = 0; i < 12; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 5), agent: ['学习辅导智能体', '考题生成智能体', '认证审查智能体'][i % 3],
        task: ['解答「控制计划编制」1 个疑问', '生成 3 道 FDE 进阶考题', '完成 1 份续证申请审查', '生成 5 道 AI-FDE 考题'][i % 4],
        need: i % 4 === 2 ? 1 : 0
      });
    }
  })();

  /* ---------- 审计日志（20 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['完成课程学习', '通过在线考核', '提交认证申请', '审批通过续证', '创建培训班级', '生成练习考卷', '导出学员台账', '调整课程学分', '审查认证材料', '发布培训排期', '编辑能力画像', '更新认证通过率看板'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: ago((i + 1) * 16 * 60), who: PEOPLE[i % 8],
        mod: ['课程中心', '考核中心', '认证体系', '认证档案', '培训计划', '智能体协同', '学员管理', '课程中心', '认证体系', '培训计划', '能力画像', '数据洞察'][i % 12],
        act: acts[i % acts.length], obj: ['CUR-102', 'Q-05', 'FDE-20241', 'FQE-20240', 'TR-2403', 'EX-88', 'CJ-E801', 'CUR-109', 'FDE-20245', 'TR-2405', 'CJ-E807', 'M12'][i % 12]
      });
    }
  })();

  /* ---------- 通知 ---------- */
  var NOTIFS = [
    { t: '待续证', msg: '学员 吴敏 的 FDE 认证即将到期，请提醒续证', time: ago(18) },
    { t: '待审查', msg: '3 份 AI-FDE 认证申请等待审查', time: ago(46) },
    { t: '报名', msg: 'TR-2405 AI-FDE 专家班仅剩 2 个名额', time: ago(75) },
    { t: '智能体', msg: '考题生成智能体：FDE 进阶卷已生成 15 题', time: ago(120) },
    { t: '培训', msg: 'TR-2406 质量工具精修班已结业，待归档', time: ago(180) },
    { t: '考核', msg: '本周在线考核通过率 74%，低于目标 80%', time: ago(240) },
    { t: '续证', msg: '续证申请 FQE-20244 已审批通过', time: ago(300) },
    { t: '学分', msg: '学员 陈曦 累计学分已达 AI-FDE 申请门槛', time: ago(360) }
  ];

  /* ---------- 趋势数据 ---------- */
  var TRENDS = {
    passRate: [62, 65, 66, 68, 71, 72, 74, 76, 78, 79, 80, 82],
    holders: [168, 172, 176, 181, 186, 190, 196, 202, 208, 214, 218, 220],
    certDist: [128, 64, 28],
    examScores: [58, 66, 62, 74, 70, 78, 82, 76, 84, 88, 81, 86]
  };

  /* ---------- 关联矩阵（学员 × 课程 完成度热力） ---------- */
  var MATRIX_ROWS = STUDENTS.slice(0, 10).map(function (s) { return s.name; });
  var MATRIX_COLS = COURSES.slice(0, 8).map(function (c) { return c.name.replace(' ', ''); });
  var MATRIX = [];
  (function () {
    for (var i = 0; i < 10; i++) {
      var row = [];
      for (var j = 0; j < 8; j++) row.push((i * 7 + j * 11 + 30) % 100);
      MATRIX.push(row);
    }
  })();

  window.__CERT__ = {
    NOW: NOW, PEOPLE: PEOPLE, CERTS: CERTS, STUDENTS: STUDENTS, COURSES: COURSES,
    QUESTIONS: QUESTIONS, CASES: CASES, TRAININGS: TRAININGS, RECORDS: RECORDS,
    ACTIVITIES: ACTIVITIES, AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW,
    AUDITS: AUDITS, NOTIFS: NOTIFS, TRENDS: TRENDS,
    MATRIX_ROWS: MATRIX_ROWS, MATRIX_COLS: MATRIX_COLS, MATRIX: MATRIX
  };
})();
