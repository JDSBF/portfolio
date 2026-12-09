/* 成均AI · 数字件档案平台 — M03 档案详情 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { id: null };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  function cur() {
    if (st.id) {
      var a = D.ARCHIVES.filter(function (x) { return x.id === st.id; })[0];
      if (a) return a;
    }
    var sel = window.DPA_SEL();
    var found = D.ARCHIVES.filter(function (x) { return x.id === sel; })[0];
    if (found) return found;
    return D.ARCHIVES[0];
  }

  page('m03', function (root) {
    var a = cur();
    st.id = a.id;
    var spec = a.spec;
    var html = '<div class="page-head"><div><div class="page-title">档案详情<span class="tag">ARCHIVE DETAIL</span></div>' +
      '<div class="page-desc">工艺参数卡 · 规格限 · 设计来源 · 一件一档全字段</div></div>' +
      '<div class="page-actions">' +
      '<button class="btn sm" id="btn-prev">' + UI.icon('chevL', 13) + ' 上一件</button>' +
      '<button class="btn sm" id="btn-next">下一件 ' + UI.icon('chev', 13) + '</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';
    /* 左：基本信息 + 工艺参数卡 */
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' ' + UI.esc(a.name) + ' <span class="mono" style="color:var(--cyan);font-size:11px">' + UI.esc(a.oe) + '</span></div>' +
      '<div class="kv">' +
      '<div class="kk">档案号</div><div class="kv-v mono">' + UI.esc(a.id) + '</div>' +
      '<div class="kk">OE 码</div><div class="kv-v mono" style="display:flex;align-items:center;gap:8px">' + UI.esc(a.oe) + '<button class="btn sm ghost" id="btn-copy">' + UI.icon('copy', 12) + '</button></div>' +
      '<div class="kk">类别 / 版本</div><div class="kv-v">' + UI.esc(a.cat) + ' · 工艺 ' + UI.esc(a.ver) + '</div>' +
      '<div class="kk">供应商</div><div class="kv-v">' + UI.esc(a.supplier) + '</div>' +
      '<div class="kk">批次 / 序列</div><div class="kv-v mono">' + UI.esc(a.batch) + ' / ' + UI.esc(a.serial) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(a.status) + ' · 完整度 ' + a.complete + '%</div>' +
      '<div class="kk">上云时间</div><div class="kv-v">' + UI.relTime(a.cloud) + '（' + UI.fmtDT(a.cloud) + '）</div></div>' +
      '<div class="sec-title">工艺参数卡</div>' +
      '<div class="proc-grid" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="proc-cell"><div class="pc-k">' + UI.esc(spec.key) + '</div><div class="pc-v">' + spec.val + ' <small>' + UI.esc(spec.unit) + '</small></div><div class="pc-l">规格限 ' + spec.lo + ' ~ ' + spec.hi + ' ' + UI.esc(spec.unit) + '</div></div>' +
      '<div class="proc-cell"><div class="pc-k">设计来源</div><div class="pc-v" style="font-size:13px">PLM 数模</div><div class="pc-l">图号 ' + UI.esc(a.serial) + '-DWG</div></div></div>' +
      '<div class="sec-title">规格限（SPEC LIMIT）</div>' +
      '<div class="metric-row"><div class="mk">' + UI.esc(spec.key) + '</div><div class="mbar"><i style="width:' + Math.min(100, (spec.val / spec.hi) * 100) + '%;background:linear-gradient(90deg,#64748b,#cbd5e1)"></i></div><div class="mv">' + spec.lo + ' ~ ' + spec.hi + ' ' + UI.esc(spec.unit) + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<button class="btn sm" data-go="m04">' + UI.icon('history', 12) + ' 质量履历</button>' +
      '<button class="btn sm" data-go="m05">' + UI.icon('car', 12) + ' 售后链路</button>' +
      '<button class="btn sm" data-go="m10">' + UI.icon('link', 12) + ' 关联图谱</button></div></div>';

    /* 右：完整度印章 + 数字员工 + 质量履历摘要 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 档案完整度</div>' +
      '<div style="display:flex;align-items:center;gap:18px">' +
      '<div class="stamp ' + (a.complete >= 90 ? 'ok' : a.complete >= 70 ? 'mid' : 'low') + '" style="position:static;transform:rotate(-8deg);opacity:1"><b>' + a.complete + '</b>完整度</div>' +
      '<div style="flex:1"><div class="metric-row"><div class="mk">工艺字段</div><div class="mbar"><i style="width:92%;background:linear-gradient(90deg,#64748b,#cbd5e1)"></i></div><div class="mv">92%</div></div>' +
      '<div class="metric-row"><div class="mk">质量字段</div><div class="mbar"><i style="width:' + a.complete + '%;background:linear-gradient(90deg,#64748b,#cbd5e1)"></i></div><div class="mv">' + a.complete + '%</div></div>' +
      '<div class="metric-row"><div class="mk">售后字段</div><div class="mbar"><i style="width:88%;background:linear-gradient(90deg,#64748b,#cbd5e1)"></i></div><div class="mv">88%</div></div></div></div></div>';

    var tl = D.ARCH_TIMELINE[a.id] || [];
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 质量履历摘要 <span class="more" data-go="m04">完整时间线 →</span></div>' +
      '<div class="tl">' + tl.slice(0, 3).map(function (n, i) {
        return '<div class="tl-node ' + (i === 0 ? 'act' : '') + '"><div class="dot"></div>' +
          '<div class="tt">' + UI.esc(n.kind) + '<span class="tm">' + UI.relTime(n.at) + '</span></div>' +
          '<div class="td">' + UI.esc(n.by) + ' · ' + UI.esc(n.note) + '</div></div>';
      }).join('') + '</div></div>';

    var af = D.AFTERSALES[a.id];
    html += '<div class="card"><div class="card-title">' + UI.icon('car', 14) + ' 适配车型</div>' +
      '<div class="oem-tags">' + (af.vehicles.map(function (v) { return '<span class="oem-tag">' + UI.esc(v) + '</span>'; }).join('')) + '</div>' +
      (af.replace.length ? '<div class="sec-title">替换关系</div><div class="oem-tags">' + af.replace.map(function (r) { return '<span class="oem-tag" style="border-color:rgba(245,176,60,.3);color:var(--amber)">' + UI.esc(r) + '</span>'; }).join('') + '</div>' : '') +
      '</div></div>';

    html += '</div>';

    root.innerHTML = html;

    root.querySelector('#btn-copy').addEventListener('click', function () {
      window.DPA_LOG('详情', '复制 OE 码', a.oe);
      UI.toast('OE 码已复制：' + a.oe);
    });
    root.querySelector('#btn-prev').addEventListener('click', function () {
      var idx = D.ARCHIVES.map(function (x) { return x.id; }).indexOf(a.id);
      var prev = D.ARCHIVES[(idx - 1 + D.ARCHIVES.length) % D.ARCHIVES.length];
      st.id = prev.id; window.DPA_SEL(prev.id);
      window.DPA_MODS.m03.render(document.getElementById('content'));
    });
    root.querySelector('#btn-next').addEventListener('click', function () {
      var idx = D.ARCHIVES.map(function (x) { return x.id; }).indexOf(a.id);
      var next = D.ARCHIVES[(idx + 1) % D.ARCHIVES.length];
      st.id = next.id; window.DPA_SEL(next.id);
      window.DPA_MODS.m03.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
  });
})();
