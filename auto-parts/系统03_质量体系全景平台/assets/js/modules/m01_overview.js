/* 成均AI · 质量体系全景平台 — M01 体系全景台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;
  var st = { honorLevel: '全部', healthOpen: false };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function healthRing(pct) {
    var size = 150, r = (size - 16) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<div class="ring-wrap" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#2a2216" stroke-width="11"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#f5b03c" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg><div class="ring-center"><div class="pv health-score" data-hs>' + pct.toFixed(1) + '</div><div class="pk">体系健康评分</div></div></div>';
  }

  function certCard(c) {
    var dl = E.daysLeft(c.valid);
    var cls = dl < 90 ? 'count-err' : dl < 180 ? 'count-warn' : 'count-ok';
    return '<div class="cert-card" data-cert="' + c.id + '">' +
      '<div class="cert-ribbon">' + (dl < 90 ? '临近换证' : '有效') + '</div>' +
      '<div style="display:flex;align-items:center"><div class="cert-seal">' + UI.icon('shield', 18) + '</div>' +
      '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(c.name) + '</div>' +
      '<div class="cert-no">' + UI.esc(c.no) + '</div></div></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">' +
      '<span class="sub" style="font-size:10.5px;color:var(--text3)">剩余有效期</span>' +
      '<span class="count-chip ' + cls + '">' + dl + ' 天</span></div></div>';
  }

  function honorCard(h) {
    return '<div class="honor-card" data-honor="' + h.id + '">' +
      '<div style="display:flex;align-items:center;gap:12px"><div class="hc-medal">' + (h.level === '国家级' ? '国' : '省') + '</div>' +
      '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(h.name) + '</div>' +
      '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(h.cat) + ' · ' + h.year + ' · ' + UI.esc(h.org) + '</div></div></div></div>';
  }

  page('m01', function (root) {
    var activeCerts = D.CERTS.filter(function (c) { return E.daysLeft(c.valid) > 0; }).length;
    var html = '<div class="page-head"><div><div class="page-title">体系全景台<span class="tag">PANORAMA</span></div>' +
      '<div class="page-desc">荣誉墙 / 认证证书卡 / 体系健康评分 / 里程碑 · 全生命周期质量数据链驱动的体系全景</div></div>' +
      '<div class="page-actions">' +
      ['全部', '国家级', '省级'].map(function (l) {
        return '<button class="filter-chip ' + (st.honorLevel === l ? 'on' : '') + '" data-level="' + l + '">' + l + '</button>';
      }).join('') +
      '<span class="badge green" style="margin-left:8px"><i class="dot"></i>体系引擎运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">体系健康评分</div><div class="v" id="k-health">' + E.live.healthScore.toFixed(1) + ' <small>/100</small></div><div class="d">实时评估 · 点击查看构成</div></div>' +
      '<div class="kpi"><div class="k">国家级荣誉</div><div class="v">' + D.HONORS.filter(function (h) { return h.level === '国家级'; }).length + ' <small>项</small></div><div class="d">累计荣誉 ' + D.HONORS.length + ' 项</div></div>' +
      '<div class="kpi"><div class="k">有效证书</div><div class="v">' + activeCerts + ' <small>张</small></div><div class="d">共 ' + D.CERTS.length + ' 张 · 自动倒计时</div></div>' +
      '<div class="kpi"><div class="k">0km 投诉率（近 12 月）</div><div class="v">0.6 <small>ppm</small></div><div class="d"><span class="up">▼ 0.2ppm</span> 目标 1.0</div></div></div>';

    /* 荣誉墙 + 健康评分 */
    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 质量荣誉墙 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击荣誉查看档案）</span></div>' +
      '<div id="honor-wall" style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px"></div></div>';
    html += '<div class="card" id="health-card" style="cursor:pointer"><div class="card-title">' + UI.icon('graph', 14) + ' 体系健康评分 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击查看构成）</span></div>' +
      '<div class="health-gauge">' + healthRing(E.live.healthScore) +
      '<div style="flex:1"><div class="metric-row"><span class="mk">过程合格率</span><span class="mbar"><i style="width:99%;background:#34d399"></i></span><span class="mv">99.2%</span></div>' +
      '<div class="metric-row"><span class="mk">供方批次合格</span><span class="mbar"><i style="width:97%;background:#60a5fa"></i></span><span class="mv">98.6%</span></div>' +
      '<div class="metric-row"><span class="mk">CAPA 关闭率</span><span class="mbar"><i style="width:91%;background:#f5b03c"></i></span><span class="mv">91%</span></div>' +
      '<div class="metric-row"><span class="mk">证书有效期</span><span class="mbar"><i style="width:100%;background:#f5b03c"></i></span><span class="mv">8 张</span></div></div></div></div>';
    html += '</div>';

    /* 认证证书卡 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('cal', 14) + ' 认证证书卡 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击查看有效期与复审计划）</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">' + D.CERTS.map(certCard).join('') + '</div></div>';

    /* 里程碑 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 体系发展里程碑</div>' +
      '<div id="mile-list" style="column-count:2;column-gap:26px">' +
      D.MILESTONES.map(function (m) {
        return '<div class="mile-item" data-mile="' + m.y + '"><div class="mt">' + m.y + ' · ' + UI.esc(m.t) + '</div><div class="md">' + UI.esc(m.d) + '</div></div>';
      }).join('') + '</div></div>';

    root.innerHTML = html;
    renderHonorWall(root);

    root.querySelectorAll('[data-level]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.honorLevel = c.getAttribute('data-level');
        window.QMS_MODS.m01.render(document.getElementById('content'));
      });
    });

    root.querySelectorAll('[data-honor]').forEach(function (el) {
      el.addEventListener('click', function () { openHonor(el.getAttribute('data-honor')); });
    });
    root.querySelectorAll('[data-cert]').forEach(function (el) {
      el.addEventListener('click', function () { openCert(el.getAttribute('data-cert')); });
    });
    root.querySelectorAll('[data-mile]').forEach(function (el) {
      el.addEventListener('click', function () { UI.toast('里程碑 ' + el.getAttribute('data-mile') + ' 已归档'); });
    });
    document.getElementById('health-card').addEventListener('click', openHealth);

    E.on('health', function () {
      var k = root.querySelector('#k-health');
      var hs = root.querySelector('[data-hs]');
      if (k) k.innerHTML = E.live.healthScore.toFixed(1) + ' <small>/100</small>';
      if (hs) hs.textContent = E.live.healthScore.toFixed(1);
    });
  });

  function renderHonorWall(root) {
    var list = D.HONORS.filter(function (h) { return st.honorLevel === '全部' || h.level === st.honorLevel; });
    root.querySelector('#honor-wall').innerHTML = list.map(honorCard).join('');
    root.querySelectorAll('[data-honor]').forEach(function (el) {
      el.addEventListener('click', function () { openHonor(el.getAttribute('data-honor')); });
    });
  }

  function openHonor(id) {
    var h = D.HONORS.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var body = '<div class="kv"><div class="kk">荣誉名称</div><div class="kv-v">' + UI.esc(h.name) + '</div>' +
      '<div class="kk">等级 / 类别</div><div class="kv-v">' + UI.esc(h.level) + ' · ' + UI.esc(h.cat) + '</div>' +
      '<div class="kk">获评年份</div><div class="kv-v num">' + h.year + '</div>' +
      '<div class="kk">授予机构</div><div class="kv-v">' + UI.esc(h.org) + '</div>' +
      '<div class="kk">档案编号</div><div class="kv-v mono">' + UI.esc(h.evid) + '</div>' +
      '<div class="kk">评述</div><div class="kv-v">' + UI.esc(h.desc) + '</div></div>';
    UI.drawer(h.name, body, '<button class="btn primary" data-f="arc">归档记录</button><button class="btn" data-f="c">关闭</button>', 540);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="arc"]').addEventListener('click', function () {
      window.QMS_LOG('体系', '归档荣誉档案', h.id);
      UI.toast(h.id + ' 荣誉档案已归档');
    });
  }

  function openCert(id) {
    var c = D.CERTS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var rp = D.REVIEW_PLANS.filter(function (r) { return r.certId === id; })[0];
    var body = '<div class="kv"><div class="kk">证书名称</div><div class="kv-v">' + UI.esc(c.name) + '</div>' +
      '<div class="kk">证书编号</div><div class="kv-v mono">' + UI.esc(c.no) + '</div>' +
      '<div class="kk">发证机构</div><div class="kv-v">' + UI.esc(c.body) + '</div>' +
      '<div class="kk">有效期剩余</div><div class="kv-v"><span class="count-chip count-warn" data-cd>' + E.daysLeft(c.valid) + ' 天</span></div>' +
      '<div class="kk">距监督审核</div><div class="kv-v mono" data-hms></div>' +
      '<div class="kk">复审计划</div><div class="kv-v">' + (rp ? UI.esc(rp.type) + ' · ' + UI.esc(rp.status) + ' · ' + UI.esc(rp.owner) : '—') + '</div></div>';
    UI.drawer(c.name + ' · 证书详情', body, '<button class="btn" data-f="c">关闭</button>', 520);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    function upd() {
      var cd = d.querySelector('[data-cd]');
      var hm = d.querySelector('[data-hms]');
      if (!cd) return;
      cd.textContent = E.daysLeft(c.valid) + ' 天';
      var t = E.countdownHMS(c.auditNext);
      hm.textContent = t.d + ' 天 ' + String(t.h).padStart(2, '0') + ':' + String(t.m).padStart(2, '0') + ':' + String(t.s).padStart(2, '0');
    }
    E.on('sec', upd);
    upd();
  }

  function openHealth() {
    var b = '<div class="kv">' +
      '<div class="kk">过程合格率</div><div class="kv-v">99.2% · 权重 35</div>' +
      '<div class="kk">供方批次合格率</div><div class="kv-v">98.6% · 权重 25</div>' +
      '<div class="kk">CAPA 关闭率</div><div class="kv-v">91% · 权重 20</div>' +
      '<div class="kk">证书有效性</div><div class="kv-v">8/8 张有效 · 权重 10</div>' +
      '<div class="kk">审核不符合闭环</div><div class="kv-v">5/8 关闭 · 权重 10</div>' +
      '<div class="kk">综合评分</div><div class="kv-v"><span class="count-chip count-ok">' + E.live.healthScore.toFixed(1) + ' / 100</span></div></div>';
    UI.drawer('体系健康评分 · 构成', b, '<button class="btn primary" data-f="rep">生成评估报告</button><button class="btn" data-f="c">关闭</button>', 520);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="rep"]').addEventListener('click', function () {
      window.QMS_LOG('体系', '生成体系健康评估报告', 'HEALTH');
      UI.toast('体系健康评估报告已生成，见「数据与洞察」');
    });
  }
})();
