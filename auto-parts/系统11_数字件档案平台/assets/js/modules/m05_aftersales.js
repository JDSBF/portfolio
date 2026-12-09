/* 成均AI · 数字件档案平台 — M05 售后链路 */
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
    var sel = window.DPA_SEL();
    var found = D.ARCHIVES.filter(function (x) { return x.id === sel; })[0];
    return found || D.ARCHIVES[0];
  }

  page('m05', function (root) {
    var a = cur();
    st.id = a.id;
    var af = D.AFTERSALES[a.id];
    var html = '<div class="page-head"><div><div class="page-title">售后链路<span class="tag">AFTERSALES CHAIN</span></div>' +
      '<div class="page-desc">适配车型 · 替换关系 · 维修记录 · 全链路追溯</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-exp">' + UI.icon('copy', 13) + ' 导出维修记录</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    /* 适配车型 */
    html += '<div class="card"><div class="card-title">' + UI.icon('car', 14) + ' 适配车型（' + af.vehicles.length + '）</div>' +
      '<div class="oem-tags" style="flex-direction:column;align-items:stretch">' + af.vehicles.map(function (v) {
        return '<div class="vin-chip" style="margin-bottom:6px;display:flex;justify-content:space-between" data-veh="' + UI.esc(v) + '">' + UI.esc(v) + '<span style="color:var(--accent)">' + UI.icon('chev', 12) + '</span></div>';
      }).join('') + '</div></div>';
    /* 替换关系 */
    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 替换关系</div>' +
      (af.replace.length ? '<div class="oem-tags">' + af.replace.map(function (r) {
        return '<span class="oem-tag" style="cursor:pointer" data-rep="' + UI.esc(r) + '">' + UI.esc(r) + ' ↑</span>';
      }).join('') + '</div><div class="sec-title">替换说明</div><p style="font-size:12px;color:var(--text2)">' + UI.esc(a.name) + ' 与上述 OE 码互为新旧替代，替代方向为向后兼容，旧件可被新件直接替换。</p>' : UI.empty('当前无替换关系')) + '</div>';
    /* 维修记录 */
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 维修记录（' + af.repairs.length + '）</div>' +
      '<div id="rep-list">' + af.repairs.map(function (r) {
        return '<div class="issue-row" data-rep="' + r.id + '" style="cursor:pointer">' +
          '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(r.item) + '</div>' +
          '<div class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(r.id) + ' · ' + UI.esc(r.vehicle) + '</div></div>' +
          '<div style="text-align:right"><div class="mono" style="font-size:11px">' + UI.fmtMoney(r.cost) + '</div>' +
          '<div style="font-size:10px;color:var(--text3)">' + UI.relTime(r.at) + '</div></div></div>';
      }).join('') + '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelector('#btn-exp').addEventListener('click', function () {
      UI.exportCSV('维修记录_' + a.id + '.csv', ['维修单号', '服务站', '车型', '项目', '时间', '费用'], af.repairs.map(function (r) {
        return [r.id, r.shop, r.vehicle, r.item, UI.fmtDT(r.at), r.cost];
      }));
      UI.toast('维修记录已导出');
    });
    root.querySelectorAll('[data-veh]').forEach(function (el) {
      el.addEventListener('click', function () { UI.toast('适配车型：' + el.getAttribute('data-veh') + ' · 适配关系已确认'); });
    });
    root.querySelectorAll('[data-rep]').forEach(function (el) {
      el.addEventListener('click', function () { UI.toast('替换关系：' + el.getAttribute('data-rep')); });
    });
    root.querySelectorAll('#rep-list [data-rep]').forEach(function (el) {
      el.addEventListener('click', function () {
        var r = af.repairs.filter(function (x) { return x.id === el.getAttribute('data-rep'); })[0];
        if (!r) return;
        UI.modal('维修记录 · ' + r.id,
          '<div class="kv"><div class="kk">服务站</div><div class="kv-v">' + UI.esc(r.shop) + '</div>' +
          '<div class="kk">车型</div><div class="kv-v">' + UI.esc(r.vehicle) + '</div>' +
          '<div class="kk">项目</div><div class="kv-v">' + UI.esc(r.item) + '</div>' +
          '<div class="kk">时间</div><div class="kv-v">' + UI.fmtDT(r.at) + '</div>' +
          '<div class="kk">费用</div><div class="kv-v">' + UI.fmtMoney(r.cost) + '</div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
  });
})();
