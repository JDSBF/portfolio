/* 成均AI · 匹配关系数据中心 — M09 平台生态 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { level: '全部' };

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var list = D.PARTNERS.filter(function (p) { return st.level === '全部' || p.level === st.level; });
    var unsigned = D.PARTNERS.filter(function (p) { return p.agreement === '未签署'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">平台生态<span class="tag">ECOSYSTEM</span></div>' +
      '<div class="page-desc">' + D.PARTNERS.length + ' 家合作伙伴 · 待签署协议 ' + unsigned + ' 家 · 评级筛选 / 协议签署流转</div></div>' +
      '<div class="page-actions"><span class="badge amber"><i class="dot"></i>待签署 ' + unsigned + '</span></div></div>';

    html += '<div class="toolbar">' +
      ['全部', 'A', 'B', 'C'].map(function (l) {
        return '<button class="filter-chip ' + (st.level === l ? 'on' : '') + '" data-lv="' + l + '">' + (l === '全部' ? '全部级别' : l + ' 级') + '</button>';
      }).join('') + '</div>';

    html += '<div class="card" style="padding:0"><div style="overflow-x:auto"><table class="tbl"><thead><tr>' +
      '<th>伙伴号</th><th>伙伴名称</th><th>级别</th><th>合作类型</th><th>数据流入</th><th>数据流出</th><th>协议状态</th><th>负责人</th><th>操作</th></tr></thead><tbody>';
    list.forEach(function (p) {
      var lv = p.level === 'A' ? '<span class="badge violet">A 级</span>' : p.level === 'B' ? '<span class="badge blue">B 级</span>' : '<span class="badge gray">C 级</span>';
      var ag = p.agreement === '已签署' ? '<span class="badge green"><i class="dot"></i>已签署</span>' : '<span class="badge amber"><i class="dot"></i>未签署</span>';
      html += '<tr data-row="' + p.id + '">' +
        '<td class="mono">' + UI.esc(p.id) + '</td>' +
        '<td>' + UI.esc(p.name) + '</td>' +
        '<td>' + lv + '</td>' +
        '<td class="sub">' + UI.esc(p.type) + '</td>' +
        '<td class="num">' + UI.fmtNum(p.dataIn) + '</td>' +
        '<td class="num">' + UI.fmtNum(p.dataOut) + '</td>' +
        '<td>' + ag + '</td>' +
        '<td class="sub">' + UI.esc(p.owner) + '</td>' +
        '<td><button class="btn sm" data-detail="' + p.id + '">' + UI.icon('eye', 11) + ' 详情</button>' +
        (p.agreement === '未签署' ? ' <button class="btn sm primary" data-sign="' + p.id + '">' + UI.icon('check', 11) + ' 签署</button>' : '') + '</td></tr>';
    });
    html += '</tbody></table></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-lv]').forEach(function (c) {
      c.addEventListener('click', function () { st.level = c.getAttribute('data-lv'); rerender(); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); detail(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-sign]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); sign(b.getAttribute('data-sign')); });
    });
    root.querySelectorAll('[data-row]').forEach(function (r) {
      r.addEventListener('click', function () { detail(r.getAttribute('data-row')); });
    });

    function rerender() { window.REL_MODS.m09.render(document.getElementById('content')); }
  });

  function detail(id) {
    var p = D.PARTNERS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">伙伴号</div><div class="kv-v mono">' + UI.esc(p.id) + '</div>' +
      '<div class="kk">伙伴名称</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">合作级别</div><div class="kv-v">' + p.level + ' 级</div>' +
      '<div class="kk">合作类型</div><div class="kv-v">' + UI.esc(p.type) + '</div>' +
      '<div class="kk">数据流入</div><div class="kv-v num">' + UI.fmtNum(p.dataIn) + ' 条</div>' +
      '<div class="kk">数据流出</div><div class="kv-v num">' + UI.fmtNum(p.dataOut) + ' 条</div>' +
      '<div class="kk">协议状态</div><div class="kv-v">' + UI.esc(p.agreement) + '</div>' +
      '<div class="kk">交换范围</div><div class="kv-v">' + UI.esc(p.scope) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(p.owner) + '</div>' +
      '<div class="kk">接入时间</div><div class="kv-v">' + UI.relTime(p.time) + '</div></div>';
    body += '<div class="sec-title">数据交换协议摘要</div><div style="font-size:12.5px;line-height:1.9;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:12px;color:var(--text2)">' +
      '1. 双方在协议范围内交换关系数据，脱敏后使用；<br>2. 数据仅用于目录匹配与交易撮合场景；<br>3. 交换频次与配额按级别约定执行；<br>4. 变更须双方书面确认并留痕审计。</div>';
    var foot = '<button class="btn" data-f="c">关闭</button>';
    if (p.agreement === '未签署') foot += '<button class="btn primary" data-f="sign">' + UI.icon('check', 13) + ' 签署协议</button>';
    var d = UI.drawer('合作伙伴 · ' + p.id, body, foot, 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    if (d.querySelector('[data-f="sign"]')) d.querySelector('[data-f="sign"]').addEventListener('click', function () { UI.closeDrawer(); sign(id); });
  }

  function sign(id) {
    var p = D.PARTNERS.filter(function (x) { return x.id === id; })[0];
    var body = '<div style="font-size:12.5px;line-height:1.9;color:var(--text2)">确认与 <b style="color:var(--text)">' + UI.esc(p.name) + '</b>（' + UI.esc(p.id) + '）签署数据交换协议：<br><br>' +
      '· 交换范围：' + UI.esc(p.scope) + '<br>· 合作类型：' + UI.esc(p.type) + '<br>· 签署后协议即时生效并写入审计。</div>';
    var md = UI.modal('协议签署确认', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 确认签署</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      p.agreement = '已签署';
      window.REL_LOG('生态', '签署伙伴数据交换协议', p.id);
      UI.closeModal();
      UI.toast(p.id + ' 数据交换协议已签署');
      window.REL_REFRESH_BADGES();
      window.REL_MODS.m09.render(document.getElementById('content'));
    });
  }
})();
