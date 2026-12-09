/* ============================================================
   成均AI · 汽配智链平台 — 业务数据层
   内部编码规则：CJ-<系统>-<序号>   CJ=成均
   ============================================================ */
(function () {
  'use strict';

  var NOW = Date.now();
  var H = 3600 * 1000;
  function ago(h, m) { return new Date(NOW - h * H - (m || 0) * 60 * 1000).getTime(); }

  /* ---------- 当前用户 ---------- */
  var USER = {
    name: '王成均',
    role: '数据治理总监',
    dept: '数字化中心',
    org: '成均汽车零部件有限公司',
    empNo: 'CJ-E0827'
  };

  /* ---------- 主数据：产品 Item Master（四码合一） ---------- */
  var MASTER = [
    { id: 'G-001', pn: 'CJ-WP-0188A', name: '电子水泵总成 EA888 Gen3', cat: '冷却系统', line: '水泵', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06H 121 026 CP', mfr: '平台A' }, { code: '06K 121 011 B', mfr: '平台A' }],
      suppliers: [{ code: 'S-BOSCH-77', name: '华东精密制造' }, { code: 'S-GMB-12', name: 'GMB' }],
      sku: 'SKU-8801', confidence: 98, price: 285.0, stock: 1268, updatedBy: '王成均', updatedAt: ago(3, 24) },
    { id: 'G-002', pn: 'CJ-WP-0155B', name: '机械水泵总成 EA888 Gen2', cat: '冷却系统', line: '水泵', brand: '成均', lifecycle: '售后件', status: '在用',
      oems: [{ code: '06H 121 026 AB', mfr: '平台A' }],
      suppliers: [{ code: 'S-GMB-12', name: 'GMB' }],
      sku: 'SKU-8604', confidence: 92, price: 195.0, stock: 306, updatedBy: '李建平', updatedAt: ago(52) },
    { id: 'G-003', pn: 'CJ-WP-0231A', name: '电子水泵总成 B48 平台', cat: '冷却系统', line: '水泵', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '11 51 7 632 426', mfr: '平台C' }],
      suppliers: [{ code: 'S-SCH-21', name: '华南精工传动' }],
      sku: 'SKU-8912', confidence: 96, price: 420.0, stock: 542, updatedBy: '陈曦', updatedAt: ago(8, 10) },
    { id: 'G-004', pn: 'CJ-WP-0276A', name: '机械水泵总成 M274/M264', cat: '冷却系统', line: '水泵', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: 'A 274 200 00 15', mfr: '平台D' }],
      suppliers: [{ code: 'S-GMB-12', name: 'GMB' }, { code: 'S-AIS-33', name: '爱信' }],
      sku: 'SKU-8945', confidence: 95, price: 338.0, stock: 720, updatedBy: '陈曦', updatedAt: ago(21, 45) },
    { id: 'G-005', pn: 'CJ-WP-0312A', name: '水泵总成 1.2T/1.5T 自吸', cat: '冷却系统', line: '水泵', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '16100-0H020', mfr: '平台E' }, { code: '16100-39496', mfr: '平台E' }],
      suppliers: [{ code: 'S-AIS-33', name: '爱信' }],
      sku: 'SKU-9012', confidence: 97, price: 218.0, stock: 985, updatedBy: '王成均', updatedAt: ago(36, 12) },
    { id: 'G-006', pn: 'CJ-WP-0355A', name: '水泵总成 L15B 系列', cat: '冷却系统', line: '水泵', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '19200-RNA-A01', mfr: '平台F' }],
      suppliers: [{ code: 'S-AIS-33', name: '爱信' }],
      sku: 'SKU-9057', confidence: 94, price: 246.0, stock: 468, updatedBy: '李建平', updatedAt: ago(60, 30) },
    { id: 'G-007', pn: 'CJ-BP-1102A', name: '前制动片套装 MQB 平台', cat: '制动系统', line: '制动片', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '5Q0 698 451 B', mfr: '平台A' }, { code: '3Q0 698 451 A', mfr: '平台A' }],
      suppliers: [{ code: 'S-TMD-09', name: '天纳克' }, { code: 'S-ITT-27', name: '辉门' }],
      sku: 'SKU-7108', confidence: 99, price: 128.0, stock: 3420, updatedBy: '陈曦', updatedAt: ago(5, 8) },
    { id: 'G-008', pn: 'CJ-BP-1180A', name: '前制动片套装 TNGA 平台', cat: '制动系统', line: '制动片', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '04465-33470', mfr: '平台E' }, { code: '04465-06090', mfr: '平台E' }],
      suppliers: [{ code: 'S-ADV-42', name: '日清纺' }],
      sku: 'SKU-7166', confidence: 96, price: 118.0, stock: 2130, updatedBy: '王成均', updatedAt: ago(14, 20) },
    { id: 'G-009', pn: 'CJ-BP-1235A', name: '后制动片套装 MQB 平台', cat: '制动系统', line: '制动片', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '5Q0 698 451 E', mfr: '平台A' }, { code: '8V0 698 451 D', mfr: '平台B' }],
      suppliers: [{ code: 'S-TMD-09', name: '天纳克' }],
      sku: 'SKU-7201', confidence: 97, price: 106.0, stock: 1860, updatedBy: '陈曦', updatedAt: ago(26) },
    { id: 'G-010', pn: 'CJ-OF-2001A', name: '机油滤清器 EA888', cat: '滤清系统', line: '机油滤', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06J 115 403 C', mfr: '平台A' }, { code: '06J 115 403 Q', mfr: '平台A' }],
      suppliers: [{ code: 'S-MH-15', name: '曼胡默尔' }],
      sku: 'SKU-6102', confidence: 99, price: 26.5, stock: 12600, updatedBy: '李建平', updatedAt: ago(4, 50) },
    { id: 'G-011', pn: 'CJ-OF-2052A', name: '机油滤清器 TNGA 2.0/2.5', cat: '滤清系统', line: '机油滤', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '04152-31090', mfr: '平台E' }],
      suppliers: [{ code: 'S-DNS-19', name: '电装' }],
      sku: 'SKU-6130', confidence: 98, price: 32.0, stock: 8640, updatedBy: '王成均', updatedAt: ago(19, 15) },
    { id: 'G-012', pn: 'CJ-OF-2098A', name: '机油滤清器 B48/B58', cat: '滤清系统', line: '机油滤', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '11 42 7 566 327', mfr: '平台C' }],
      suppliers: [{ code: 'S-MH-15', name: '曼胡默尔' }],
      sku: 'SKU-6164', confidence: 95, price: 48.0, stock: 4220, updatedBy: '陈曦', updatedAt: ago(41, 40) },
    { id: 'G-013', pn: 'CJ-AF-3001A', name: '空气滤清器 MQB 1.4T/2.0T', cat: '滤清系统', line: '空气滤', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06K 129 620 A', mfr: '平台A' }],
      suppliers: [{ code: 'S-MH-15', name: '曼胡默尔' }],
      sku: 'SKU-6201', confidence: 99, price: 38.0, stock: 7150, updatedBy: '李建平', updatedAt: ago(7, 32) },
    { id: 'G-014', pn: 'CJ-AF-3050A', name: '空气滤清器 卡罗拉/雷凌', cat: '滤清系统', line: '空气滤', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '17801-31110', mfr: '平台E' }],
      suppliers: [{ code: 'S-DNS-19', name: '电装' }],
      sku: 'SKU-6235', confidence: 97, price: 35.0, stock: 5920, updatedBy: '王成均', updatedAt: ago(28, 5) },
    { id: 'G-015', pn: 'CJ-AL-4001A', name: '发电机总成 EA888', cat: '电气系统', line: '发电机', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06F 903 023 F', mfr: '平台A' }, { code: '06F 903 023 G', mfr: '平台B' }],
      suppliers: [{ code: 'S-VLO-06', name: '法雷奥' }],
      sku: 'SKU-5104', confidence: 96, price: 560.0, stock: 342, updatedBy: '陈曦', updatedAt: ago(11, 25) },
    { id: 'G-016', pn: 'CJ-AL-4072A', name: '发电机总成 2.0/2.5 混动', cat: '电气系统', line: '发电机', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '27060-0H050', mfr: '平台E' }],
      suppliers: [{ code: 'S-DNS-19', name: '电装' }],
      sku: 'SKU-5140', confidence: 94, price: 720.0, stock: 208, updatedBy: '王成均', updatedAt: ago(44, 18) },
    { id: 'G-017', pn: 'CJ-SM-4201A', name: '起动机总成 MQB 1.4T', cat: '电气系统', line: '起动机', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06B 911 023 B', mfr: '平台A' }],
      suppliers: [{ code: 'S-VLO-06', name: '法雷奥' }, { code: 'S-BOSCH-77', name: '华东精密制造' }],
      sku: 'SKU-5302', confidence: 95, price: 430.0, stock: 411, updatedBy: '李建平', updatedAt: ago(32, 40) },
    { id: 'G-018', pn: 'CJ-SM-4250A', name: '起动机总成 2.0T/2.5L', cat: '电气系统', line: '起动机', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '28100-0H060', mfr: '平台E' }],
      suppliers: [{ code: 'S-DNS-19', name: '电装' }],
      sku: 'SKU-5334', confidence: 96, price: 465.0, stock: 528, updatedBy: '陈曦', updatedAt: ago(15, 55) },
    { id: 'G-019', pn: 'CJ-SH-5001A', name: '前减震器总成 MQB', cat: '悬挂系统', line: '减震器', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '3C0 513 029 AR', mfr: '平台A' }],
      suppliers: [{ code: 'S-TNC-24', name: '天纳克' }],
      sku: 'SKU-8101', confidence: 97, price: 235.0, stock: 890, updatedBy: '王成均', updatedAt: ago(9, 12) },
    { id: 'G-020', pn: 'CJ-SH-5030A', name: '前减震器总成 TNGA', cat: '悬挂系统', line: '减震器', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '48510-09B40', mfr: '平台E' }],
      suppliers: [{ code: 'S-KYB-11', name: 'KYB' }],
      sku: 'SKU-8140', confidence: 94, price: 268.0, stock: 645, updatedBy: '陈曦', updatedAt: ago(24, 38) },
    { id: 'G-021', pn: 'CJ-TB-6001A', name: '正时链条套件 EA888 Gen3', cat: '正时系统', line: '正时套件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06H 198 119 A', mfr: '平台A' }],
      suppliers: [{ code: 'S-IWIS-31', name: '伊维氏' }],
      sku: 'SKU-9101', confidence: 98, price: 388.0, stock: 726, updatedBy: '李建平', updatedAt: ago(6, 44) },
    { id: 'G-022', pn: 'CJ-TB-6042A', name: '正时套件 A25 发动机', cat: '正时系统', line: '正时套件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '13505-0H010', mfr: '平台E' }],
      suppliers: [{ code: 'S-GTS-38', name: '盖茨' }],
      sku: 'SKU-9142', confidence: 95, price: 428.0, stock: 503, updatedBy: '陈曦', updatedAt: ago(29, 21) },
    { id: 'G-023', pn: 'CJ-FA-7001A', name: '散热风扇总成 MQB', cat: '冷却系统', line: '散热风扇', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '5Q0 959 455 C', mfr: '平台A' }],
      suppliers: [{ code: 'S-VLO-06', name: '法雷奥' }],
      sku: 'SKU-8401', confidence: 96, price: 310.0, stock: 684, updatedBy: '王成均', updatedAt: ago(17, 3) },
    { id: 'G-024', pn: 'CJ-EG-7101A', name: 'EGR 阀总成 EA288', cat: '排放系统', line: 'EGR阀', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '04L 131 501 T', mfr: '平台A' }],
      suppliers: [{ code: 'S-PBG-44', name: '皮尔博格' }],
      sku: 'SKU-8701', confidence: 93, price: 645.0, stock: 256, updatedBy: '李建平', updatedAt: ago(48, 27) },
    { id: 'G-025', pn: 'CJ-OS-7201A', name: '前氧传感器 EA888', cat: '传感器', line: '氧传感器', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '04L 906 262 A', mfr: '平台A' }],
      suppliers: [{ code: 'S-BOSCH-77', name: '华东精密制造' }],
      sku: 'SKU-8201', confidence: 98, price: 178.0, stock: 1430, updatedBy: '陈曦', updatedAt: ago(13, 41) },
    { id: 'G-026', pn: 'CJ-OS-7250A', name: '氧传感器 2.0/2.5 混动', cat: '传感器', line: '氧传感器', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '89465-0H030', mfr: '平台E' }],
      suppliers: [{ code: 'S-DNS-19', name: '电装' }],
      sku: 'SKU-8240', confidence: 95, price: 198.0, stock: 1120, updatedBy: '王成均', updatedAt: ago(38, 9) },
    { id: 'G-027', pn: 'CJ-HB-7301A', name: '前轮毂轴承总成 MQB', cat: '轮毂轴承', line: '轮毂轴承', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '8V0 498 625', mfr: '平台B' }, { code: '5Q0 498 621 A', mfr: '平台A' }],
      suppliers: [{ code: 'S-NTN-48', name: 'NTN' }],
      sku: 'SKU-8301', confidence: 97, price: 156.0, stock: 1780, updatedBy: '李建平', updatedAt: ago(10, 16) },
    { id: 'G-028', pn: 'CJ-HB-7350A', name: '后轮毂轴承总成 TNGA', cat: '轮毂轴承', line: '轮毂轴承', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '43550-0H020', mfr: '平台E' }],
      suppliers: [{ code: 'S-NSK-52', name: 'NSK' }],
      sku: 'SKU-8350', confidence: 96, price: 148.0, stock: 1315, updatedBy: '陈曦', updatedAt: ago(22, 51) },
    { id: 'G-029', pn: 'CJ-WB-7401A', name: '前雨刮片套装 26"+19"', cat: '雨刮系统', line: '雨刮', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '3C0 955 425', mfr: '平台A' }],
      suppliers: [{ code: 'S-BOSCH-77', name: '华东精密制造' }],
      sku: 'SKU-8501', confidence: 99, price: 42.0, stock: 5210, updatedBy: '王成均', updatedAt: ago(3, 47) },
    { id: 'G-030', pn: 'CJ-SP-7501A', name: '火花塞 EA888 Gen3', cat: '点火系统', line: '火花塞', brand: 'OEM代工', lifecycle: '量产', status: '在用',
      oems: [{ code: '06K 905 601 B', mfr: '平台A' }],
      suppliers: [{ code: 'S-NGK-58', name: 'NGK' }],
      sku: 'SKU-8601', confidence: 98, price: 45.0, stock: 8440, updatedBy: '陈曦', updatedAt: ago(12, 33) },
    { id: 'G-031', pn: 'CJ-SP-7550A', name: '火花塞 1.2T 8NR', cat: '点火系统', line: '火花塞', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '90919-01253', mfr: '平台E' }],
      suppliers: [{ code: 'S-DNS-19', name: '电装' }],
      sku: 'SKU-8635', confidence: 96, price: 38.0, stock: 7360, updatedBy: '李建平', updatedAt: ago(31, 26) },
    { id: 'G-032', pn: 'CJ-TS-7601A', name: '节温器总成 EA888', cat: '冷却系统', line: '节温器', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '06K 121 600 C', mfr: '平台A' }],
      suppliers: [{ code: 'S-MH-15', name: '曼胡默尔' }],
      sku: 'SKU-8806', confidence: 97, price: 68.0, stock: 2240, updatedBy: '陈曦', updatedAt: ago(16, 8) },
    { id: 'G-033', pn: 'CJ-WP-0188-IM', name: '叶轮总成（WP-0188A 子件）', cat: '冷却系统', line: '水泵子件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [], suppliers: [{ code: 'S-CJ-01', name: '自制' }],
      sku: 'SKU-8811', confidence: 90, price: 46.0, stock: 3120, updatedBy: '李建平', updatedAt: ago(27, 14) },
    { id: 'G-034', pn: 'CJ-WP-0188-BR', name: '轴连轴承（WP-0188A 子件）', cat: '冷却系统', line: '水泵子件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [], suppliers: [{ code: 'S-NSK-52', name: 'NSK' }],
      sku: 'SKU-8812', confidence: 91, price: 52.0, stock: 2680, updatedBy: '王成均', updatedAt: ago(33, 2) },
    { id: 'G-035', pn: 'CJ-WP-0188-SL', name: '机械密封（WP-0188A 子件）', cat: '冷却系统', line: '水泵子件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [], suppliers: [{ code: 'S-BRG-61', name: '博格曼' }],
      sku: 'SKU-8813', confidence: 89, price: 28.0, stock: 4210, updatedBy: '陈曦', updatedAt: ago(40, 37) },
    { id: 'G-036', pn: 'CJ-WP-0188-PL', name: '皮带轮（WP-0188A 子件）', cat: '冷却系统', line: '水泵子件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [], suppliers: [{ code: 'S-CJ-01', name: '自制' }],
      sku: 'SKU-8814', confidence: 92, price: 21.0, stock: 3540, updatedBy: '李建平', updatedAt: ago(45, 53) },
    { id: 'G-037', pn: 'CJ-WP-0188-HS', name: '泵壳总成（WP-0188A 子件）', cat: '冷却系统', line: '水泵子件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [], suppliers: [{ code: 'S-CJ-01', name: '自制' }],
      sku: 'SKU-8815', confidence: 93, price: 62.0, stock: 1980, updatedBy: '陈曦', updatedAt: ago(50, 20) },
    { id: 'G-038', pn: 'CJ-WP-0188-GS', name: '密封圈套件（WP-0188A 子件）', cat: '冷却系统', line: '水泵子件', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [], suppliers: [{ code: 'S-FRD-66', name: '弗罗伊登贝格' }],
      sku: 'SKU-8816', confidence: 94, price: 12.0, stock: 6890, updatedBy: '王成均', updatedAt: ago(55, 41) },
    { id: 'G-039', pn: 'CJ-BP-1102-R', name: '前制动片（BP-1102A 售后简装）', cat: '制动系统', line: '制动片', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '5Q0 698 451 B', mfr: '平台A' }], suppliers: [{ code: 'S-CJ-01', name: '自制' }],
      sku: 'SKU-7109', confidence: 88, price: 98.0, stock: 4560, updatedBy: '李建平', updatedAt: ago(58, 12) },
    { id: 'G-040', pn: 'CJ-AL-4001-B', name: '发电机（AL-4001A 再制造）', cat: '电气系统', line: '发电机', brand: '成均再制造', lifecycle: '量产', status: '在用',
      oems: [{ code: '06F 903 023 F', mfr: '平台A' }], suppliers: [{ code: 'S-CJ-01', name: '自制' }],
      sku: 'SKU-5105', confidence: 85, price: 340.0, stock: 186, updatedBy: '陈曦', updatedAt: ago(63, 5) },
    { id: 'G-041', pn: 'CJ-WP-0391A', name: '电子水泵 DM-i 平台', cat: '冷却系统', line: '水泵', brand: 'OEM代工', lifecycle: '试制', status: '在用',
      oems: [{ code: 'BYD472-1307010', mfr: '平台G' }],
      suppliers: [{ code: 'S-GMB-12', name: 'GMB' }],
      sku: 'SKU-9071', confidence: 76, price: 0.0, stock: 0, updatedBy: '王成均', updatedAt: ago(2, 18) },
    { id: 'G-042', pn: 'CJ-TS-7620A', name: '电子节温器 B48', cat: '冷却系统', line: '节温器', brand: '成均', lifecycle: '量产', status: '在用',
      oems: [{ code: '11 53 7 621 060', mfr: '平台C' }],
      suppliers: [{ code: 'S-MH-15', name: '曼胡默尔' }],
      sku: 'SKU-8832', confidence: 95, price: 132.0, stock: 960, updatedBy: '陈曦', updatedAt: ago(18, 29) }
  ];

  /* ---------- 车型库（VIN 解析） ---------- */
  var VEHICLES = [
    { vin: 'LFV3A23C9K3120871', brand: '平台A', series: '迈腾', full: '迈腾 B8L 380TSI 旗舰型', year: 2019, wmi: 'LFV', plant: '平台A 华北工厂',
      engine: 'EA888 Gen3 2.0T (DKX)', gearbox: '7DCT (DQ381)', drive: '前置前驱', modelKey: 'magotan' },
    { vin: 'LSVUD60T1N2056342', brand: '平台A', series: '途观L', full: '途观 L 330TSI 智享版', year: 2022, wmi: 'LSV', plant: '平台A 华东工厂',
      engine: 'EA888 Gen3 2.0T (DPL)', gearbox: '7DCT (DQ381)', drive: '前置前驱', modelKey: 'tiguanl' },
    { vin: 'LFV3A28W3M3091456', brand: '平台B', series: 'A4L', full: '平台B A4L 40TFSI 时尚动感型', year: 2021, wmi: 'LFV', plant: '平台A 华北工厂',
      engine: 'EA888 Gen3B 2.0T (DKU)', gearbox: '7DCT (DL382)', drive: '前置前驱', modelKey: 'a4l' },
    { vin: 'LVGBE40K5RG406829', brand: '平台E', series: '凯美瑞', full: '凯美瑞 2.5HG 双擎豪华版', year: 2024, wmi: 'LVG', plant: '平台E 华南工厂',
      engine: 'A25B 2.5L 混动', gearbox: 'E-CVT', drive: '前置前驱', modelKey: 'camry' },
    { vin: 'LFMAP86C3M0123768', brand: '平台E', series: '卡罗拉', full: '卡罗拉 1.2T S-CVT 精英版', year: 2021, wmi: 'LFM', plant: '平台E 华北工厂',
      engine: '8NR-FTS 1.2T', gearbox: 'CVT', drive: '前置前驱', modelKey: 'corolla' },
    { vin: 'LVHRW1823M5026183', brand: '平台F', series: 'CR-V', full: 'CR-V 240TURBO 两驱舒适版', year: 2021, wmi: 'LVH', plant: '平台F 华中工厂',
      engine: 'L15BL 1.5T', gearbox: 'CVT', drive: '前置前驱', modelKey: 'crv' },
    { vin: 'LBV6P4108MM166452', brand: '平台C', series: '3系', full: '平台C 325Li M 运动套装 (G28)', year: 2021, wmi: 'LBV', plant: '平台C 东北工厂',
      engine: 'B48B20C 2.0T', gearbox: '8AT', drive: '前置后驱', modelKey: 'bmw3' },
    { vin: 'LE4WG4CB8ML691273', brand: '平台D', series: 'C级', full: '平台D C 260 L 运动版 (W205)', year: 2021, wmi: 'LE4', plant: '平台D 华北工厂',
      engine: 'M264 1.5T+48V', gearbox: '9AT', drive: '前置后驱', modelKey: 'benzc' },
    { vin: 'LGXCE6DC5M0123456', brand: '平台G', series: '秦PLUS', full: '秦 PLUS DM-i 120KM 旗舰型', year: 2021, wmi: 'LGX', plant: '平台G 西北工厂',
      engine: 'BYD472QA 1.5L DM-i', gearbox: 'E-CVT', drive: '前置前驱', modelKey: 'qinplus' },
    { vin: 'LRW3E7EA3LC031294', brand: '平台H', series: 'Model 3', full: 'Model 3 标准续航后驱版', year: 2020, wmi: 'LRW', plant: '平台H 华东工厂',
      engine: '3D1 永磁电机', gearbox: '单速', drive: '后置后驱', modelKey: 'model3' }
  ];

  /* 车型 → 适配件（引用主数据 id） */
  var MODEL_PARTS = {
    magotan: ['G-001', 'G-007', 'G-009', 'G-010', 'G-013', 'G-019', 'G-021', 'G-023', 'G-029', 'G-032', 'G-025', 'G-015', 'G-017', 'G-027'],
    tiguanl: ['G-001', 'G-007', 'G-009', 'G-010', 'G-013', 'G-021', 'G-023', 'G-029', 'G-032', 'G-015', 'G-027', 'G-024', 'G-030'],
    a4l: ['G-001', 'G-007', 'G-009', 'G-010', 'G-013', 'G-021', 'G-023', 'G-029', 'G-032', 'G-015', 'G-027', 'G-030'],
    camry: ['G-005', 'G-008', 'G-011', 'G-016', 'G-018', 'G-020', 'G-022', 'G-026', 'G-028', 'G-031', 'G-030'],
    corolla: ['G-005', 'G-008', 'G-011', 'G-014', 'G-016', 'G-018', 'G-020', 'G-026', 'G-028', 'G-031'],
    crv: ['G-006', 'G-008', 'G-011', 'G-014', 'G-020', 'G-028', 'G-030', 'G-031'],
    bmw3: ['G-003', 'G-012', 'G-042', 'G-030', 'G-031'],
    benzc: ['G-004', 'G-012', 'G-042', 'G-030'],
    qinplus: ['G-041', 'G-011', 'G-020', 'G-028', 'G-030'],
    model3: ['G-003', 'G-012', 'G-020', 'G-028', 'G-030']
  };

  var FIT_LEVEL = { 'G-001': '核心适配', 'G-003': '核心适配', 'G-004': '核心适配', 'G-005': '核心适配', 'G-006': '核心适配', 'G-041': '核心适配' };
  function fitLevel(id) { return FIT_LEVEL[id] || '易损关联'; }

  /* ---------- 内部关系图谱 ---------- */
  var GRAPH = {
    center: 'G-001',
    nodes: [
      { id: 'G-001', label: 'WP-0188A', name: '电子水泵总成 EA888 Gen3', code: 'CJ-WP-0188A', type: 'center', brand: '成均', stock: 1268, price: 285, status: '量产' },
      { id: 'G-002', label: 'WP-0155B', name: '机械水泵总成 EA888 Gen2', code: 'CJ-WP-0155B', type: 'replace', brand: '成均', stock: 306, price: 195, status: '售后件' },
      { id: 'X-INA', label: 'INA', name: '水泵总成 538 0214 10', code: '538 0214 10', type: 'inter', brand: '华南精工 INA', stock: 0, price: 305, status: '市场互换' },
      { id: 'X-GMB', label: 'GMB', name: '水泵总成 150-2160', code: '150-2160', type: 'inter', brand: 'GMB', stock: 0, price: 268, status: '市场互换' },
      { id: 'X-AIR', label: 'Airtex', name: '水泵总成 AW9416', code: 'AW9416', type: 'inter', brand: 'Airtex', stock: 0, price: 292, status: '市场互换' },
      { id: 'X-BCH', label: '华东精密制造', name: '水泵总成 1 987 303 088', code: '1 987 303 088', type: 'inter', brand: '华东精密制造', stock: 0, price: 318, status: '市场互换' },
      { id: 'G-033', label: '叶轮', name: '叶轮总成', code: 'CJ-WP-0188-IM', type: 'child', brand: '成均自制', stock: 3120, price: 46, status: '在制' },
      { id: 'G-034', label: '轴承', name: '轴连轴承', code: 'CJ-WP-0188-BR', type: 'child', brand: 'NSK', stock: 2680, price: 52, status: '在制' },
      { id: 'G-035', label: '密封', name: '机械密封', code: 'CJ-WP-0188-SL', type: 'child', brand: '博格曼', stock: 4210, price: 28, status: '在制' },
      { id: 'G-036', label: '皮带轮', name: '皮带轮', code: 'CJ-WP-0188-PL', type: 'child', brand: '成均自制', stock: 3540, price: 21, status: '在制' },
      { id: 'G-037', label: '泵壳', name: '泵壳总成', code: 'CJ-WP-0188-HS', type: 'child', brand: '成均自制', stock: 1980, price: 62, status: '在制' },
      { id: 'G-038', label: '密封圈', name: '密封圈套件', code: 'CJ-WP-0188-GS', type: 'child', brand: '弗罗伊登贝格', stock: 6890, price: 12, status: '在制' },
      { id: 'G-021', label: '正时套件', name: '正时链条套件 EA888 Gen3', code: 'CJ-TB-6001A', type: 'kit', brand: '成均', stock: 726, price: 388, status: '配套' },
      { id: 'G-032', label: '节温器', name: '节温器总成 EA888', code: 'CJ-TS-7601A', type: 'kit', brand: '成均', stock: 2240, price: 68, status: '配套' },
      { id: 'X-G13', label: '冷却液 G13', name: '冷却液 G13 原液', code: 'G 013 A8J M1', type: 'kit', brand: '平台A原厂', stock: 0, price: 95, status: '外购配套' },
      { id: 'X-BELT', label: '皮带 6PK', name: '附件皮带 6PK 1180', code: '6PK 1180', type: 'kit', brand: '盖茨', stock: 0, price: 65, status: '外购配套' },
      { id: 'V-MGT', label: '迈腾 B8L', name: '迈腾 B8L (2016-2024)', code: 'EA888 Gen3', type: 'app', brand: '平台A', stock: 0, price: 0, status: '适用' },
      { id: 'V-PST', label: '帕萨特 B8', name: '帕萨特 B8 (2016-2023)', code: 'EA888 Gen3', type: 'app', brand: '平台A', stock: 0, price: 0, status: '适用' },
      { id: 'V-TGL', label: '途观 L', name: '途观 L (2017-2024)', code: 'EA888 Gen3', type: 'app', brand: '平台A', stock: 0, price: 0, status: '适用' },
      { id: 'V-A4L', label: '平台B A4L', name: '平台B A4L B9 (2017-2024)', code: 'EA888 Gen3B', type: 'app', brand: '平台A', stock: 0, price: 0, status: '适用' },
      { id: 'V-Q5L', label: '平台B Q5L', name: '平台B Q5L (2018-2024)', code: 'EA888 Gen3B', type: 'app', brand: '平台A', stock: 0, price: 0, status: '适用' },
      { id: 'V-SPB', label: '速派', name: '斯柯达速派 (2015-2023)', code: 'EA888 Gen3', type: 'app', brand: '上汽斯柯达', stock: 0, price: 0, status: '适用' },
      { id: 'V-KDQ', label: '柯迪亚克', name: '柯迪亚克 (2017-2024)', code: 'EA888 Gen3', type: 'app', brand: '上汽斯柯达', stock: 0, price: 0, status: '适用' }
    ],
    edges: [
      { s: 'G-001', t: 'G-002', type: 'replace', note: '技术替代 · ECN-2023-0417 生效' },
      { s: 'G-001', t: 'X-INA', type: 'inter', note: '市场互换 · 双向' },
      { s: 'G-001', t: 'X-GMB', type: 'inter', note: '市场互换 · 双向' },
      { s: 'G-001', t: 'X-AIR', type: 'inter', note: '市场互换 · 双向' },
      { s: 'G-001', t: 'X-BCH', type: 'inter', note: '市场互换 · 双向' },
      { s: 'G-001', t: 'G-033', type: 'child', note: 'BOM 从属 · 用量 1' },
      { s: 'G-001', t: 'G-034', type: 'child', note: 'BOM 从属 · 用量 1' },
      { s: 'G-001', t: 'G-035', type: 'child', note: 'BOM 从属 · 用量 1' },
      { s: 'G-001', t: 'G-036', type: 'child', note: 'BOM 从属 · 用量 1' },
      { s: 'G-001', t: 'G-037', type: 'child', note: 'BOM 从属 · 用量 1' },
      { s: 'G-001', t: 'G-038', type: 'child', note: 'BOM 从属 · 用量 1' },
      { s: 'G-001', t: 'G-021', type: 'kit', note: '同换推荐 · 正时套件' },
      { s: 'G-001', t: 'G-032', type: 'kit', note: '同换推荐 · 节温器' },
      { s: 'G-001', t: 'X-G13', type: 'kit', note: '同换推荐 · 冷却液' },
      { s: 'G-001', t: 'X-BELT', type: 'kit', note: '同换推荐 · 附件皮带' },
      { s: 'G-001', t: 'V-MGT', type: 'app', note: '1.8T/2.0T 全系' },
      { s: 'G-001', t: 'V-PST', type: 'app', note: '1.8T/2.0T 全系' },
      { s: 'G-001', t: 'V-TGL', type: 'app', note: '1.8T/2.0T 全系' },
      { s: 'G-001', t: 'V-A4L', type: 'app', note: '40TFSI/45TFSI' },
      { s: 'G-001', t: 'V-Q5L', type: 'app', note: '40TFSI/45TFSI' },
      { s: 'G-001', t: 'V-SPB', type: 'app', note: '1.8T/2.0T 全系' },
      { s: 'G-001', t: 'V-KDQ', type: 'app', note: '2.0T 全系' },
      { s: 'G-002', t: 'V-MGT', type: 'app', note: '2016 款前' }
    ]
  };

  /* ---------- 目录发布任务 ---------- */
  var PUBLISH = [
    { id: 'PB-2026-1204-A', channel: 'TecDoc 目录', batch: '2026年12月·第1批', sku: 128, pass: 124, warn: 3, err: 1, status: '校验中', progress: 62, owner: '陈曦', time: ago(0, 35), note: '含 WP-0188A 映射更新' },
    { id: 'PB-2026-1203-C', channel: 'ACES（北美）', batch: '2026年12月·第1批', sku: 64, pass: 63, warn: 1, err: 0, status: '待审核', progress: 100, owner: '王成均', time: ago(4, 12), note: 'A4L/Q5L 适配补充' },
    { id: 'PB-2026-1203-B', channel: 'PIES（北美）', batch: '2026年12月·第1批', sku: 64, pass: 62, warn: 2, err: 0, status: '待审核', progress: 100, owner: '王成均', time: ago(4, 40), note: '与 ACES 同批发布' },
    { id: 'PB-2026-1202-D', channel: 'GB/T 32007 溯源码', batch: '2026年12月·第1批', sku: 240, pass: 240, warn: 0, err: 0, status: '已发布', progress: 100, owner: '李建平', time: ago(26, 8), note: '溯源码批次 D-2412' },
    { id: 'PB-2026-1202-A', channel: 'TecDoc 目录', batch: '2026年12月·第1批', sku: 96, pass: 96, warn: 0, err: 0, status: '已发布', progress: 100, owner: '陈曦', time: ago(27, 44), note: '12月常规批次' },
    { id: 'PB-2026-1201-F', channel: '1688 电商店铺', batch: '2026年12月·第1批', sku: 180, pass: 178, warn: 2, err: 0, status: '已发布', progress: 100, owner: '王成均', time: ago(51, 30), note: '店铺详情页适配更新' },
    { id: 'PB-2026-1129-E', channel: '企业官网配件目录', batch: '2026年11月·第2批', sku: 300, pass: 297, warn: 3, err: 0, status: '已发布', progress: 100, owner: '李建平', time: ago(96, 20), note: '全系目录刷新' },
    { id: 'PB-2026-1128-C', channel: 'ACES（北美）', batch: '2026年11月·第2批', sku: 40, pass: 38, warn: 0, err: 2, status: '校验失败', progress: 100, owner: '陈曦', time: ago(120, 5), note: '两条适配与 VIN 库冲突' },
    { id: 'PB-2026-1127-A', channel: 'TecDoc 目录', batch: '2026年11月·第2批', sku: 88, pass: 88, warn: 0, err: 0, status: '已发布', progress: 100, owner: '王成均', time: ago(146, 52), note: '常规批次' },
    { id: 'PB-2026-1125-B', channel: 'PIES（北美）', batch: '2026年11月·第2批', sku: 40, pass: 40, warn: 0, err: 0, status: '已发布', progress: 100, owner: '李建平', time: ago(194, 15), note: '产品信息更新' },
    { id: 'PB-2026-1122-G', channel: 'GB/T 32007 溯源码', batch: '2026年11月·第1批', sku: 210, pass: 210, warn: 0, err: 0, status: '已发布', progress: 100, owner: '陈曦', time: ago(268, 41), note: '溯源码批次 D-2411' },
    { id: 'PB-2026-1118-A', channel: 'TecDoc 目录', batch: '2026年11月·第1批', sku: 76, pass: 76, warn: 0, err: 0, status: '已发布', progress: 100, owner: '王成均', time: ago(362, 9), note: '常规批次' }
  ];

  /* ---------- 数据治理异常单 ---------- */
  var ISSUES = [
    { id: 'QC-2601', type: 'OE 码缺失', item: 'CJ-WP-0391A 电子水泵 DM-i 平台', detail: '平台G OE 码缺少官方 EPC 佐证，当前为供应商口述记录', pri: '高', status: '待处理', by: '陈曦', time: ago(2, 50), src: 'NPI 资料核对' },
    { id: 'QC-2602', type: '映射无来源证明', item: 'CJ-BP-1102-R 前制动片简装', detail: '售后 SKU-7109 与 OE 5Q0 698 451 B 的映射无图纸或变更单佐证', pri: '高', status: '待处理', by: '李建平', time: ago(5, 22), src: '月度映射审计' },
    { id: 'QC-2603', type: 'OE 码冲突', item: 'CJ-AL-4001A 发电机总成', detail: '06F 903 023 G 同时映射到旧款 CJ-AL-4000B（已停用），需确认归属', pri: '高', status: '待处理', by: '王成均', time: ago(9, 41), src: 'TecDoc 校验回写' },
    { id: 'QC-2604', type: '参数与图纸不一致', item: 'CJ-WP-0231A 电子水泵 B48', detail: '主数据额定电压 13.5V 与最新图纸 14.2V 不一致', pri: '中', status: '待处理', by: '陈曦', time: ago(14, 8), src: 'NPI 资料核对' },
    { id: 'QC-2605', type: '适配信息缺失', item: 'CJ-TS-7620A 电子节温器 B48', detail: '缺少 2018 款前 320Li (F35) 的适配记录，北美 ACES 报错', pri: '中', status: '处理中', by: '王成均', time: ago(21, 36), src: 'ACES 校验回写' },
    { id: 'QC-2606', type: '图片缺失', item: 'CJ-EG-7101A EGR 阀总成', detail: '缺少 45° 与安装面两张标准图，TecDoc 发布被拦截', pri: '低', status: '处理中', by: '李建平', time: ago(27, 14), src: 'TecDoc 校验回写' },
    { id: 'QC-2607', type: 'SKU 疑似重复', item: 'CJ-AF-3050A 空气滤清器', detail: 'SKU-6235 与历史 SKU-6234 参数完全一致，疑似重复建档', pri: '中', status: '待处理', by: '陈曦', time: ago(33, 3), src: '月度映射审计' },
    { id: 'QC-2608', type: '供应商码过期', item: 'CJ-OF-2001A 机油滤清器', detail: 'S-MH-15 供应商内部码 2026-11 起启用新码，旧码已停止收货', pri: '低', status: '待处理', by: '王成均', time: ago(40, 57), src: 'SRM 同步' },
    { id: 'QC-2609', type: '适配信息缺失', item: 'CJ-WP-0188A 电子水泵', detail: '缺少柯迪亚克 2024 款（EA888 Evo4）适配结论，待试验部门确认', pri: '中', status: '已采纳', by: '陈曦', time: ago(52, 18), src: '销售反馈' },
    { id: 'QC-2610', type: '映射无来源证明', item: 'CJ-SP-7550A 火花塞', detail: '电装供应商码映射已补充 Denso 供货证明，采纳并入主数据', pri: '中', status: '已采纳', by: '李建平', time: ago(66, 44), src: '月度映射审计' },
    { id: 'QC-2611', type: 'OE 码冲突', item: 'CJ-BP-1235A 后制动片', detail: '8V0 698 451 D 经 EPC 比对确认归属 A3，与本件无关，驳回', pri: '高', status: '已驳回', by: '王成均', time: ago(74, 29), src: 'TecDoc 校验回写' }
  ];

  /* ---------- AI 工作台会话 ---------- */
  var SESSIONS = [
    { id: 'S-1042', title: 'OE 码识别 · 06H 121 026 CP', agent: 'OE 识别 Agent', time: ago(0, 12),
      msgs: [
        { role: 'user', text: '识别这个 OE 码：06H 121 026 CP，客户发了张标签照片过来，尽快确认是什么件。', time: ago(0, 12) },
        { role: 'bot', text: '已识别。该 OE 码归属于平台A集团冷却系统，对应我方在产总成，主数据置信度 98%，可直接进入报价流程。', time: ago(0, 11),
          rich: 'g001' }
      ] },
    { id: 'S-1041', title: '互换件推荐 · 迈腾水泵缺货', agent: '互换推荐 Agent', time: ago(1, 6),
      msgs: [
        { role: 'user', text: '华北仓的 CJ-WP-0188A 只剩下 12 件，客户明天要 200 件。有没有可替换的方案？', time: ago(1, 6) },
        { role: 'bot', text: '已检索关系图谱，找到 4 个可互换方案。其中 GMB 150-2160 与 Airtex AW9416 为双向互换、库存可调度；已附带置信度与渠道价，建议优先推荐前两项，并同步生成替代销售方案。', time: ago(1, 4),
          rich: 'swap' }
      ] },
    { id: 'S-1038', title: '目录发布 · 12 月 TecDoc 批次', agent: '目录发布 Agent', time: ago(3, 58),
      msgs: [
        { role: 'user', text: '12 月 TecDoc 第一批的校验结果怎么样？能不能发布？', time: ago(3, 58) },
        { role: 'bot', text: '批次 PB-2026-1204-A 校验中：124 项通过、3 项警告、1 项错误。错误项为 CJ-EG-7101A 缺少标准图片，其余警告不影响发布。可以先生成审核清单，错误项整改后一键发布。', time: ago(3, 55),
          rich: 'publish' }
      ] },
    { id: 'S-1035', title: '车型适配 · 途观 L 2022', agent: '车型解析 Agent', time: ago(22, 40),
      msgs: [
        { role: 'user', text: 'LSVUD60T1N2056342 这台车，把适配的易损件列一下，客户要全套养护。', time: ago(22, 40) },
        { role: 'bot', text: '已解析 VIN：途观 L 330TSI（2022 款，EA888 Gen3 2.0T，DQ381）。共匹配到我方 13 个适配件，其中核心适配 1 项、易损关联 12 项，已按更换频次排序。', time: ago(22, 37),
          rich: 'fitment:tiguanl' }
      ] }
  ];

  /* ---------- 通知 / 活动 ---------- */
  var NOTIFS = [
    { id: 'N-1', type: 'warn', text: '批次 PB-2026-1204-A 校验发现 1 项错误（CJ-EG-7101A 缺图），等待处理', time: ago(0, 35) },
    { id: 'N-2', type: 'info', text: 'ACES 批次 PB-2026-1203-C 已就绪，等待您审核', time: ago(4, 12) },
    { id: 'N-3', type: 'info', text: 'PIES 批次 PB-2026-1203-B 已就绪，等待您审核', time: ago(4, 40) },
    { id: 'N-4', type: 'warn', text: '数据治理新增 4 张高优先级异常单，请安排处理', time: ago(5, 22) },
    { id: 'N-5', type: 'ok', text: 'GB/T 32007 溯源码批次 D-2412 发布完成，覆盖 240 个 SKU', time: ago(26, 8) }
  ];

  var ACTIVITIES = [
    { who: '王成均', act: '采纳异常单 QC-2609，柯迪亚克 2024 款适配结论并入主数据', time: ago(1, 20) },
    { who: '陈曦', act: '提交 TecDoc 批次 PB-2026-1204-A，128 个 SKU 进入校验', time: ago(0, 35) },
    { who: '李建平', act: '驳回异常单 QC-2611：8V0 698 451 D 经 EPC 比对归属 A3', time: ago(2, 12) },
    { who: '王成均', act: '更新 G-001 映射：新增 06K 121 011 B（来源：ECN-2026-1188）', time: ago(3, 24) },
    { who: '陈曦', act: '完成北美 12 月批次适配校验，2 条 VIN 冲突已修正', time: ago(6, 51) },
    { who: '系统', act: 'TecDoc IDP 同步完成，接收上游车型库更新 1,204 条', time: ago(9, 2) },
    { who: '李建平', act: 'SRM 供应商码同步：曼胡默尔 6 条、电装 4 条', time: ago(12, 47) },
    { who: '王成均', act: '新建产品 G-041（DM-i 平台电子水泵），状态：试制', time: ago(26, 18) }
  ];

  /* ---------- 工作台指标 ---------- */
  var STATS = {
    masterTotal: 42,
    mapCoverage: 96.7,
    confAvg: 94.2,
    publishWeek: 128,
    issueOpen: 6,
    agentSessions: 342,
    trend: [91.2, 92.4, 93.1, 93.8, 94.5, 95.2, 95.9, 96.7],
    trendDays: ['12-01', '12-02', '12-03', '12-04', '12-05', '12-06', '12-07', '12-08'],
    catDist: [
      { k: '冷却系统', v: 10 }, { k: '制动系统', v: 4 }, { k: '滤清系统', v: 5 }, { k: '电气系统', v: 5 },
      { k: '悬挂系统', v: 2 }, { k: '正时系统', v: 2 }, { k: '排放系统', v: 1 }, { k: '传感器', v: 2 },
      { k: '轮毂轴承', v: 2 }, { k: '其他', v: 9 }
    ],
    channelDist: [
      { k: 'TecDoc', v: 128 }, { k: 'ACES', v: 64 }, { k: 'PIES', v: 64 }, { k: 'GB/T 32007', v: 240 }, { k: '电商/官网', v: 480 }
    ]
  };

  /* ---------- 当前用户 ---------- */
  window.__CJ__ = {
    USER: USER,
    MASTER: MASTER,
    VEHICLES: VEHICLES,
    MODEL_PARTS: MODEL_PARTS,
    FIT_LEVEL: FIT_LEVEL,
    GRAPH: GRAPH,
    PUBLISH: PUBLISH,
    ISSUES: ISSUES,
    SESSIONS: SESSIONS,
    NOTIFS: NOTIFS,
    ACTIVITIES: ACTIVITIES,
    STATS: STATS,
    fitLevel: fitLevel,
    now: NOW
  };
})();
