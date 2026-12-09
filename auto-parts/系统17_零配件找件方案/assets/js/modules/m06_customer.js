/* 成均AI · 零配件找件方案 — M06 客户运营 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { kw: '', fs: '全部', page: 1 };
  var PER = 8;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  function expiring(c) {
    var now = Date.now();
    return c.sub === '到期' || (c.sub === '试用' && c.exp - now < 15 * 86400e3);
  }

  page('m06', function (root) {
    var list = D.CUSTOMERS.filter(function (c) {
      if (st.fs !== '全部' && c.sub !== st.fs) return false;
      var q = st.kw.trim().toLowerCase();
      if (q && c.id.toLowerCase().indexOf(q) < 0 && c.name.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">客户运营<span class="tag">CUSTOMER OPS</span></div>' +
      '<div class="page-desc">客户 20 家 · 订阅状态 / 详情 / 续费 · 到期高亮提醒 · 活跃度</div></div></div>';

    html += '<div class="toolbar">' +
      '<input class="input" id="cu-kw" style="max-width:260px" placeholder="搜索客户编号 / 名称" value="' + UI.esc(st.kw) + '">' +
      '<span class="label" style="margin:0">订阅状态：</span>' +
      ['全部', '在服', '试用', '到期', '停用'].map(function (s) {
        return '<button class="filter-chip ' + (st.fs === s ? 'on' : '') + '" data-fs="' + s + '">' + s + '</button>';
      }).join('') + '</div>';

    html += '<div class="card"><table class="tbl"><thead><tr><th>客户</th><th>等级</th><th>订阅状态</th><th>订阅到期</th><th>月找件量</th><th>活跃度</th><th>联系人</th><th></th></tr></thead><tbody>';
    rows.forEach(function (c) {
      var tierCls = c.tier === '金牌' ? 'tier-gold' : c.tier === '银牌' ? 'tier-silver' : 'tier-bronze';
      var warn = expiring(c);
      html += '<tr data-cu="' + c.id + '" style="' + (warn ? 'background:rgba(248,113,113,.05)' : '') + '">' +
        '<td><div>' + UI.esc(c.name) + '</div><div class="mono sub">' + UI.esc(c.id) + '</div></td>' +
        '<td><span class="sub-badge ' + tierCls + '">' + c.tier + '</span></td>' +
        '<td>' + window.FIND_BADGE(c.sub) + (warn ? ' <span class="badge red">续费提醒</span>' : '') + '</td>' +
        '<td class="num">' + UI.fmtDT(c.exp).slice(0, 10) + '</td>' +
        '<td class="num">' + c.monthFind + '</td>' +
        '<td><div class="conf-bar"><div class="bar"><i style="width:' + c.active + '%;background:' + (c.active >= 80 ? 'var(--green)' : c.active >= 60 ? 'var(--amber)' : 'var(--red)') + '"></i></div><span class="num">' + c.active + '%</span></div></td>' +
        '<td>' + UI.esc(c.contact) + '</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
        '<button class="btn sm" data-detail="' + c.id + '">详情</button> ' +
        '<button class="btn sm primary" data-renew="' + c.id + '">' + UI.icon('refresh', 12) + ' 续费</button></td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 家</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelector('#cu-kw').addEventListener('input', function () {
      st.kw = this.value; st.page = 1;
      window.FIND_MODS.m06.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.fs = c.getAttribute('data-fs'); st.page = 1;
        window.FIND_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page = parseInt(b.getAttribute('data-pg'), 10);
        window.FIND_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        openDetail(b.getAttribute('data-detail'));
      });
    });
    root.querySelectorAll('[data-renew]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        openRenew(b.getAttribute('data-renew'));
      });
    });
    root.querySelectorAll('[data-cu]').forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openDetail(r.getAttribute('data-cu'));
      });
    });
  });

  function openDetail(id) {
    var c = D.CUSTOMERS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var tierCls = c.tier === '金牌' ? 'tier-gold' : c.tier === '银牌' ? 'tier-silver' : 'tier-bronze';
    var body = '<div class="kv"><div class="kk">客户</div><div class="kv-v">' + UI.esc(c.name) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(c.id) + '</span></div>' +
      '<div class="kk">等级</div><div class="kv-v"><span class="sub-badge ' + tierCls + '">' + c.tier + '</span></div>' +
      '<div class="kk">订阅状态</div><div class="kv-v">' + window.FIND_BADGE(c.sub) + '</div>' +
      '<div class="kk">订阅到期</div><div class="kv-v num">' + UI.fmtDT(c.exp) + '</div>' +
      '<div class="kk">月找件量</div><div class="kv-v num">' + c.monthFind + ' 次</div>' +
      '<div class="kk">活跃度</div><div class="kv-v num">' + c.active + '%</div>' +
      '<div class="kk">联系人</div><div class="kv-v">' + UI.esc(c.contact) + ' · ' + UI.esc(c.phone) + '</div>' +
      '<div class="kk">运营区</div><div class="kv-v">' + UI.esc(c.addr) + '</div>' +
      '<div class="kk">入驻时间</div><div class="kv-v">' + UI.relTime(c.since) + '</div></div>';
    var d = UI.drawer(c.name + ' · 客户详情', body,
      '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn" data-f="t">' + UI.icon('refresh', 14) + ' 切换订阅状态</button>' +
      '<button class="btn primary" data-f="r">' + UI.icon('check', 14) + ' 续费</button>', 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="r"]').addEventListener('click', function () { UI.closeDrawer(); openRenew(id); });
    d.querySelector('[data-f="t"]').addEventListener('click', function () {
      c.sub = c.sub === '在服' ? '停用' : '在服';
      window.FIND_LOG('客户', '切换订阅状态', c.id);
      UI.closeDrawer();
      UI.toast(c.name + ' 订阅状态已切换为 ' + c.sub);
      window.FIND_REFRESH_BADGES();
      window.FIND_MODS.m06.render(document.getElementById('content'));
    });
  }

  function openRenew(id) {
    var c = D.CUSTOMERS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var body = '<div style="font-size:12.5px;color:var(--text2);margin-bottom:12px">为 <b>' + UI.esc(c.name) + '</b> 办理订阅续费，续费后订阅到期日将自动延长并写入审计。</div>' +
      '<div class="form-row"><div class="label">续费时长</div><select class="select" id="rn-months">' +
      '<option value="1">1 个月</option><option value="3">3 个月</option><option value="6">6 个月（推荐）</option><option value="12">12 个月</option>' +
      '</select></div>';
    var md = UI.modal('订阅续费 · ' + c.name, body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 确认续费</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var months = parseInt(document.getElementById('rn-months').value, 10);
      var base = c.sub === '停用' ? Date.now() : Math.max(Date.now(), c.exp);
      c.exp = base + months * 30 * 86400e3;
      c.sub = '在服';
      window.FIND_LOG('客户', '客户订阅续费', c.id + ' +' + months + ' 个月');
      UI.closeModal();
      UI.toast(c.name + ' 已续费 ' + months + ' 个月，到期日延长至 ' + UI.fmtDT(c.exp).slice(0, 10));
      window.FIND_REFRESH_BADGES();
      window.FIND_MODS.m06.render(document.getElementById('content'));
    });
  }
})();
