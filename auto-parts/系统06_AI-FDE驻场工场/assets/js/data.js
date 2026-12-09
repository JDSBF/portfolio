/* ============================================================
   成均AI · AI-FDE 驻场工场 — 业务数据层
   项目 10 · 任务 20 · 交付物 30 · 日志 15 · 客户 8 · 合同 8 · 审计 20 · 工单 64
   ============================================================ */
(function () {
  'use strict';
  var NOW = Date.now();
  var MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
  function ago(m) { return new Date(NOW - m * MIN).getTime(); }

  var PEOPLE = ['王成均', '陈曦', '李建平', '孙倩', '赵海', '林晓芸', '周凯', '吴敏'];

  /* ---------- 四阶阶段 ---------- */
  var STAGES = ['需求拆解', '场景验证', '数据治理', '交付验收'];

  /* ---------- 九式作业法 ---------- */
  var METHODS = [
    { no: '壹', name: '需求拆解', desc: '把业务诉求拆成可验证的效果目标与边界', tools: ['需求访谈模板', '效果指标定义表'], deliver: '《需求拆解书》' },
    { no: '贰', name: '场景验证', desc: '选取真实产线场景做可行性验证', tools: ['场景清单', '验证数据集'], deliver: '《场景验证报告》' },
    { no: '叁', name: '数据治理', desc: '四码盘点、映射与质量评估', tools: ['四码盘点表', '映射覆盖率看板'], deliver: '《数据治理基线》' },
    { no: '肆', name: '智能体编排', desc: '把智能体编排进产线业务流程', tools: ['编排画布', 'Agent 配置'], deliver: '《编排方案》' },
    { no: '伍', name: '驻场作业', desc: '驻场工程师按作业流执行与交付', tools: ['作业台', '交付物清单'], deliver: '交付物台账' },
    { no: '陆', name: '效果评估', desc: '交付前后指标对比与收益核算', tools: ['指标对比表', '收益计算器'], deliver: '《效果评估报告》' },
    { no: '柒', name: '知识沉淀', desc: '沉淀驻场案例与可复用资产', tools: ['案例库', '资产目录'], deliver: '知识资产' },
    { no: '捌', name: '客户协同', desc: '里程碑确认与收款闭环', tools: ['里程碑看板', '确认单'], deliver: '客户确认记录' },
    { no: '玖', name: '风险管控', desc: '识别风险并给出预案', tools: ['风险清单', '预警规则'], deliver: '《风险提示》' }
  ];

  /* ---------- 客户（8 家） ---------- */
  var CUSTOMERS = [
    { id: 'CUST-01', name: '华东基地客户 A', industry: '汽车水泵总成', contacts: '叶工', projects: 2, score: 4.8 },
    { id: 'CUST-02', name: '华北基地客户 B', industry: '制动系统', contacts: '曲工', projects: 1, score: 4.6 },
    { id: 'CUST-03', name: '海外客户 C 区', industry: '发电机再制造', contacts: '陈工', projects: 2, score: 4.9 },
    { id: 'CUST-04', name: '华南基地客户 D', industry: '正时套件', contacts: '苏工', projects: 1, score: 4.5 },
    { id: 'CUST-05', name: '西南基地客户 E', industry: '火花塞', contacts: '梁工', projects: 1, score: 4.7 },
    { id: 'CUST-06', name: '华中基地客户 F', industry: '变速箱总成', contacts: '冯工', projects: 1, score: 4.4 },
    { id: 'CUST-07', name: '东北基地客户 G', industry: '转向系统', contacts: '许工', projects: 1, score: 4.6 },
    { id: 'CUST-08', name: '西北基地客户 H', industry: '热管理系统', contacts: '崔工', projects: 1, score: 4.7 }
  ];

  /* ---------- 驻场项目（10 个） ---------- */
  var PROJECTS = [];
  (function () {
    var pj = [
      ['电子水泵 AI 视觉缺陷消除', 'CUST-01', 'AI 视觉全检落地，0km 缺陷率下降 40%'],
      ['制动片热压过程优化', 'CUST-02', '热压参数寻优，厚度超差下降 55%'],
      ['发电机再制造数据治理', 'CUST-03', '四码盘点与映射，数据可用性提升'],
      ['正时套件市场反馈闭环', 'CUST-04', '市场异响反馈根因定位与防再发'],
      ['火花塞电极间隙控制', 'CUST-05', '电极间隙在线全检与控制限加严'],
      ['变速箱装配智能体驻场', 'CUST-06', '装配缺陷初判智能体编排'],
      ['转向系统 0km 缺陷处置', 'CUST-07', '0km 缺陷快速响应与整改'],
      ['热管理质量成本优化', 'CUST-08', '质量成本拆解与损失降低'],
      ['水泵来料防混批升级', 'CUST-01', '来料扫码防混批规则升级'],
      ['发电机绕组质量预测', 'CUST-03', '绕组电阻异常预测模型驻场']
    ];
    var stageIdx = [0, 0, 1, 1, 2, 2, 3, 3, 1, 2];
    for (var i = 0; i < 10; i++) {
      PROJECTS.push({
        id: 'PJ-' + String(2401 + i), name: pj[i][0], customer: pj[i][1], goal: pj[i][2],
        stage: STAGES[stageIdx[i]], stageIdx: stageIdx[i], progress: stageIdx[i] * 25 + (i * 7) % 25,
        owner: PEOPLE[i % 8], start: ago((i + 3) * 9 * 24 * 60), due: NOW + ((i % 5) + 3) * 18 * DAY,
        score: 4.4 + (i % 5) * 0.1, benefit: 12 + i * 9,
        methods: METHODS.map(function (m, mi) { return (mi * 5 + i) % 10 >= 4; })
      });
    }
  })();

  /* ---------- 作业任务（20 条） ---------- */
  var TASKS = [];
  (function () {
    var names = ['完成需求访谈', '定义效果指标', '采集验证数据', '场景验证测试', '四码盘点', '映射关系梳理', '数据质量评估', '编排方案设计', 'Agent 配置', '运行联调', '交付物编制', '效果指标采集', '收益核算', '客户确认', '知识案例归档', '资产复用登记', '风险识别', '预警规则配置', '里程碑确认', '收款跟进'];
    var sts = ['待处理', '待处理', '进行中', '进行中', '进行中', '进行中', '待处理', '进行中', '进行中', '进行中', '待处理', '进行中', '进行中', '待处理', '已完成', '已完成', '已完成', '已完成', '已完成', '待处理'];
    for (var i = 0; i < 20; i++) {
      TASKS.push({
        id: 'TK-' + String(401 + i), project: PROJECTS[i % 10].id, name: names[i],
        status: sts[i], owner: PEOPLE[(i + 1) % 8], due: NOW + ((i % 6) + 1) * 2 * DAY, method: METHODS[i % 9].name
      });
    }
  })();

  /* ---------- 交付物（30 项） ---------- */
  var DELIVERABLES = [];
  (function () {
    var names = ['需求拆解书', '效果指标定义表', '场景验证报告', '验证数据集', '数据治理基线', '四码盘点表', '映射覆盖率看板', '数据质量评估报告', '编排方案', 'Agent 配置文档', '运行联调记录', '交付物台账', '效果评估报告', '收益计算表', '客户确认单', '知识案例', '可复用资产包', '风险提示', '预警规则', '里程碑确认单', '驻场日志汇总', '工单记录', '项目交付说明', '培训材料', '数据字典', '模型评估报告', '上线检查单', '回访记录', '复盘报告', '验收总结'];
    var types = ['方案', '方案', '报告', '数据', '数据', '数据', '数据', '报告', '方案', '模型', '模型', '报告', '报告', '报告', '报告', '资产', '资产', '报告', '模型', '报告', '报告', '报告', '报告', '资产', '数据', '报告', '报告', '报告', '报告', '报告'];
    var sts = ['待验收', '待验收', '待验收', '已验收', '已验收', '已验收', '已验收', '已验收', '待验收', '待验收', '进行中', '进行中', '待验收', '待验收', '已验收', '已验收', '已验收', '已验收', '已验收', '已验收', '已验收', '已验收', '待验收', '已验收', '已验收', '已验收', '进行中', '已验收', '已验收', '已验收'];
    for (var i = 0; i < 30; i++) {
      DELIVERABLES.push({
        id: 'DV-' + String(501 + i), project: PROJECTS[i % 10].id, name: names[i],
        type: types[i], status: sts[i], owner: PEOPLE[(i + 2) % 8], time: ago((i + 1) * 11 * 60), method: METHODS[i % 9].name
      });
    }
  })();

  /* ---------- 驻场日志（15 条） ---------- */
  var LOGS = [];
  (function () {
    var sites = ['一车间', '二车间', '三车间', '检测中心', '装配线'];
    var notes = ['完成四码盘点，映射覆盖率达 92%', '场景验证数据采集完成', '智能体编排联调通过', '交付物提交客户验收', '0km 缺陷处置闭环', '市场反馈根因定位完成', '数据质量异常 2 项已整改', '驻场交接：遗留 1 项风险', '完成收益核算并客户确认', '知识案例已归档', 'Agent 配置更新并回滚预案就绪', '里程碑确认并推进收款', '培训产线操作员', '回访客户确认效果', '复盘并沉淀可复用资产'];
    for (var i = 0; i < 15; i++) {
      LOGS.push({
        id: 'LG-' + String(901 + i), engineer: PEOPLE[i % 8], project: PROJECTS[i % 10].id,
        content: notes[i], site: sites[i % 5], time: ago((i + 1) * 13 * 60)
      });
    }
  })();

  /* ---------- 合同（8 份） ---------- */
  var CONTRACTS = [];
  (function () {
    var miles = [['首付款', '场景验证', '交付验收'], ['首付款', '数据治理', '交付验收'], ['首付款', '编排上线', '交付验收']];
    for (var i = 0; i < 8; i++) {
      CONTRACTS.push({
        id: 'HT-' + String(20240 + i), customer: CUSTOMERS[i].id, project: PROJECTS[i].id,
        amount: (28 + i * 6) * 10000, paid: Math.floor((i % 4 + 1) / 3 * 100),
        milestones: miles[i % 3], status: i < 5 ? '履约中' : '已交付',
        due: NOW + ((i % 4) + 2) * 20 * DAY
      });
    }
  })();

  /* ---------- 驻场工单记录（64 条，分页展示） ---------- */
  var WORKLOGS = [];
  (function () {
    var types = ['驻场', '数据治理', '智能体编排', '交付验收'];
    for (var i = 0; i < 64; i++) {
      WORKLOGS.push({
        id: 'WO-' + String(8001 + i), project: PROJECTS[i % 10].id,
        engineer: PEOPLE[i % 8], type: types[i % 4], hours: 4 + (i * 3) % 8, time: ago((i + 1) * 9 * 60)
      });
    }
  })();

  /* ---------- 智能体 ---------- */
  var AGENTS = [
    { id: 'AG-REVIEW', name: '作业审查智能体', scope: '驻场作业质量与合规审查', status: '运行中', today: 18, acc: 96 },
    { id: 'AG-RISK', name: '风险提示智能体', scope: '项目风险识别与预警', status: '运行中', today: 9, acc: 94 },
    { id: 'AG-REPORT', name: '报告生成智能体', scope: '效果评估与复盘报告', status: '运行中', today: 6, acc: 100 }
  ];
  var AGENT_FLOW = [];
  (function () {
    for (var i = 0; i < 12; i++) {
      AGENT_FLOW.push({
        time: ago((i + 1) * 6), agent: ['作业审查智能体', '风险提示智能体', '报告生成智能体'][i % 3],
        task: ['审查 1 份交付物合规性', '识别 1 项里程碑风险', '生成 1 份效果评估报告', '提示数据映射覆盖率偏低'][i % 4],
        need: i % 4 === 1 ? 1 : 0
      });
    }
  })();

  /* ---------- 审计日志（20 条） ---------- */
  var AUDITS = [];
  (function () {
    var acts = ['推进项目阶段', '提交交付物验收', '执行四码盘点', '更新编排配置', '确认效果指标', '登记驻场日志', '确认里程碑收款', '归档知识资产', '配置预警规则', '导出工单台账', '启动智能体运行', '生成复盘报告'];
    for (var i = 0; i < 20; i++) {
      AUDITS.push({
        time: ago((i + 1) * 15 * 60), who: PEOPLE[i % 8],
        mod: ['驻场项目', '驻场作业台', '数据治理', '智能体编排', '效果评估', '驻场工程师', '客户与合同', '知识沉淀', '智能体协同', '驻场作业台', '智能体编排', '数据洞察'][i % 12],
        act: acts[i % acts.length], obj: ['PJ-2401', 'DV-502', 'PJ-2404', 'AG-REVIEW', 'PJ-2406', 'LG-903', 'HT-20241', 'KC-310', 'PJ-2402', 'WO-8003', 'AG-RISK', 'M12'][i % 12]
      });
    }
  })();

  /* ---------- 通知 ---------- */
  var NOTIFS = [
    { t: '风险', msg: '项目 PJ-2406 交付周期剩余 18 天，里程碑存在延期风险', time: ago(15) },
    { t: '待验收', msg: '3 项交付物等待客户验收', time: ago(42) },
    { t: '收款', msg: '合同 HT-20241 交付验收里程碑待确认', time: ago(70) },
    { t: '智能体', msg: '风险提示智能体：数据映射覆盖率低于目标', time: ago(110) },
    { t: '驻场', msg: '工程师 周凯 今日驻场日志待填写', time: ago(150) },
    { t: '报告', msg: '报告生成智能体：PJ-2405 效果评估报告草稿就绪', time: ago(200) },
    { t: '审查', msg: '2 份交付物审查未通过，需整改', time: ago(260) },
    { t: '闭环', msg: '项目 PJ-2407 已完成交付验收并归档', time: ago(320) }
  ];

  /* ---------- 趋势 ---------- */
  var TRENDS = {
    projects: [2, 3, 4, 5, 6, 6, 7, 8, 9, 9, 10, 10],
    benefit: [28, 45, 62, 84, 110, 138, 166, 198, 232, 268, 306, 348],
    score: [4.2, 4.3, 4.3, 4.4, 4.5, 4.5, 4.6, 4.6, 4.7, 4.7, 4.8, 4.8],
    cycle: [86, 82, 78, 75, 72, 69, 66, 63, 60, 57, 55, 52]
  };

  /* ---------- 关联矩阵（项目 × 九式 覆盖，90 格） ---------- */
  var MATRIX = [];
  (function () {
    for (var i = 0; i < 10; i++) {
      var row = [];
      for (var j = 0; j < 9; j++) row.push(PROJECTS[i].methods[j] ? 1 : 0);
      MATRIX.push(row);
    }
  })();

  /* ---------- 驻场动态（实时滚动） ---------- */
  var STREAMS = [];
  (function () {
    var texts = ['提交 1 项交付物待验收', '完成四码盘点更新', '智能体编排联调通过', '登记驻场日志', '推进项目到下一阶段', '确认 1 个里程碑', '归档 1 份知识资产', '识别 1 项风险'];
    for (var i = 0; i < 20; i++) {
      STREAMS.push({
        who: PEOPLE[i % 8], project: PROJECTS[i % 10].name, act: texts[i % 8], time: ago((i + 1) * 5)
      });
    }
  })();

  window.__WKS__ = {
    NOW: NOW, PEOPLE: PEOPLE, STAGES: STAGES, METHODS: METHODS,
    CUSTOMERS: CUSTOMERS, PROJECTS: PROJECTS, TASKS: TASKS, DELIVERABLES: DELIVERABLES,
    LOGS: LOGS, CONTRACTS: CONTRACTS, WORKLOGS: WORKLOGS,
    AGENTS: AGENTS, AGENT_FLOW: AGENT_FLOW, AUDITS: AUDITS, NOTIFS: NOTIFS,
    TRENDS: TRENDS, MATRIX: MATRIX, STREAMS: STREAMS
  };
})();
