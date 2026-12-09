/* 成均AI · AI-FDE 驻场工场 — M10 客户与合同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">客户与合同<span class="tag">CUSTOMER</span></div>' +
      '<div class="page-desc">' + D.CUSTOMERS.length + ' 家客户 · ' + D.CONTRACTS.length + ' 份合同 · 里程碑收款</div></div></div>';

    /* 客户 */
    html += '<div class="card"><div class="card-title">' + UI.icon('car', 14) + ' 客户台账</div>' +
      '<table class="tbl"><thead><tr><th>客户</th><th>行业</th><th>对接人</th><th>驻场项目</th><th>评分</th></tr></thead><tbody>' +
      D.CUSTOMERS.map(function (c) {
        return '<tr data-cust="' + c.id + '"><td class="mono" style="color:#fdba74">' + UI.esc(c.id) + '</td><td>' + UI.esc(c.name) + ' · ' + UI.esc(c.industry) + '</td>' +
        '<td class="sub">' + UI.esc(c.contacts) + '</td><td class="num">' + c.projects + ' 个</td>' +
        '<td><span class="badge ' + (c.score >= 4.6 ? 'green' : 'amber') + '">' + c.score + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';

    /* 合同 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('link', 14) + ' 合同与里程碑收款</div>' +
      '<div class="grid" style="grid-template-columns:repeat(2,1fr)">' +
      D.CONTRACTS.map(function (ct) {
        var cust = D.CUSTOMERS.filter(function (c) { return c.id === ct.customer; })[0];
        var paidPct = Math.round(ct.paid / 100 * 100);
        return '<div class="method-card" data-ct="' + ct.id + '">' +
          '<div class="m-no">' + UI.esc(ct.id) + ' · ' + UI.esc(ct.status) + '</div>' +
          '<div class="m-t">' + UI.esc(cust.name) + '</div>' +
          '<div class="m-d">' + UI.esc(ct.project) + '</div>' +
          '<div style="font-size:16px;font-weight:700;color:#fb923c;margin-top:6px" class="num">' + UI.fmtMoney(ct.amount) + '</div>' +
          '<div class="m-tags" style="margin-top:6px">' + ct.milestones.map(function (m, mi) {
            return '<span class="m-tag" style="' + (mi === 0 ? '' : 'opacity:.55') + '">' + UI.esc(m) + (mi === 0 ? ' ✓' : '') + '</span>';
          }).join('') + '</div>' +
          '<div style="margin-top:8px"><div class="progress"><i style="width:' + paidPct + '%"></i></div><div style="font-size:10px;color:var(--text3);margin-top:3px">回款进度 ' + paidPct + '%</div></div>' +
          '<div style="margin-top:8px"><button class="btn sm primary" data-pay="' + ct.id + '" style="width:100%">' + UI.icon('check', 12) + ' 确认里程碑收款</button></div></div>';
      }).join('') + '</div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-cust]').forEach(function (el) {
      el.addEventListener('click', function () {
        var c = D.CUSTOMERS.filter(function (x) { return x.id === el.getAttribute('data-cust'); })[0];
        UI.toast(c.name + ' · 驻场项目 ' + c.projects + ' 个 · 评分 ' + c.score);
      });
    });
    root.querySelectorAll('[data-ct]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openContract(el.getAttribute('data-ct')); });
    });
    root.querySelectorAll('[data-pay]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); confirmPay(b.getAttribute('data-pay')); });
    });
  });

  function openContract(id) {
    var ct = D.CONTRACTS.filter(function (x) { return x.id === id; })[0];
    var cust = D.CUSTOMERS.filter(function (c) { return c.id === ct.customer; })[0];
    var body = '<div class="kv"><div class="kk">合同编号</div><div class="kv-v mono">' + UI.esc(ct.id) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(cust.name) + '</div>' +
      '<div class="kk">项目</div><div class="kv-v">' + UI.esc(ct.project) + '</div>' +
      '<div class="kk">合同金额</div><div class="kv-v num" style="color:#fb923c;font-weight:700">' + UI.fmtMoney(ct.amount) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.esc(ct.status) + '</div></div>' +
      '<div class="sec-title">里程碑</div>' +
      ct.milestones.map(function (m, i) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:6px"><span class="mono num" style="color:var(--text3)">0' + (i + 1) + '</span><span>' + UI.esc(m) + '</span><span class="ic" style="' + (i === 0 ? 'color:var(--green)' : 'color:var(--text3)') + '">' + UI.icon(i === 0 ? 'check' : 'chev', 14) + '</span></div>';
      }).join('');
    UI.drawer('合同详情 · ' + ct.id, body, '<button class="btn" data-c="1">关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }

  function confirmPay(id) {
    var ct = D.CONTRACTS.filter(function (x) { return x.id === id; })[0];
    if (ct.paid < 100) {
      ct.paid = Math.min(100, ct.paid + 33);
      D.NOTIFS.unshift({ t: '收款', msg: '合同 ' + ct.id + ' 里程碑收款确认，回款进度 ' + ct.paid + '%', time: Date.now() });
      window.WKS_LOG('客户与合同', '确认里程碑收款', ct.id);
      UI.toast('里程碑收款已确认，回款进度 ' + ct.paid + '%');
      window.WKS_MODS.m10.render(document.getElementById('content'));
    }
  }
})();
