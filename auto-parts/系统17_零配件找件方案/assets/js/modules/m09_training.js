/* 成均AI · 零配件找件方案 — M09 培训与支持 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { tab: 'manual', mk: '全部', mkw: '', open: null, tfs: '全部' };

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">培训与支持<span class="tag">TRAINING &amp; SUPPORT</span></div>' +
      '<div class="page-desc">操作手册 · 培训视频 · 支持工单 12 条（状态流转 / 新建）</div></div></div>';

    html += '<div class="tabs" style="margin-bottom:12px">' +
      '<div class="tab ' + (st.tab === 'manual' ? 'on' : '') + '" data-tab="manual">操作手册</div>' +
      '<div class="tab ' + (st.tab === 'video' ? 'on' : '') + '" data-tab="video">培训视频</div>' +
      '<div class="tab ' + (st.tab === 'ticket' ? 'on' : '') + '" data-tab="ticket">支持工单（' + D.TICKETS.length + '）</div></div>';

    if (st.tab === 'manual') html += manualHtml(root);
    else if (st.tab === 'video') html += videoHtml();
    else html += ticketHtml(root);

    root.innerHTML = html;

    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        st.tab = t.getAttribute('data-tab');
        window.FIND_MODS.m09.render(document.getElementById('content'));
      });
    });

    if (st.tab === 'manual') bindManual(root);
    else if (st.tab === 'video') bindVideo(root);
    else bindTicket(root);
  });

  /* ---------- 操作手册 ---------- */
  function manualHtml(root) {
    var cats = ['全部'].concat(D.MANUALS.map(function (m) { return m.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    var list = D.MANUALS.filter(function (m) {
      if (st.mk !== '全部' && m.cat !== st.mk) return false;
      var q = st.mkw.trim().toLowerCase();
      if (q && m.title.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var html = '<div class="toolbar">' +
      '<input class="input" id="ma-kw" style="max-width:240px" placeholder="搜索手册标题" value="' + UI.esc(st.mkw) + '">' +
      cats.map(function (c) { return '<button class="filter-chip ' + (st.mk === c ? 'on' : '') + '" data-mk="' + c + '">' + c + '</button>'; }).join('') + '</div>';
    if (!list.length) return html + '<div class="card">' + UI.empty('未找到相关手册') + '</div>';
    html += '<div class="card">';
    list.forEach(function (m) {
      var open = st.open === m.id;
      html += '<div class="manual-item ' + (open ? 'open' : '') + '" data-ma="' + m.id + '">' +
        '<div class="mi-head">' + UI.icon('info', 14) + '<span style="flex:1;font-weight:600">' + UI.esc(m.title) + '</span>' +
        '<span class="badge blue">' + UI.esc(m.cat) + '</span>' + UI.icon('down', 14) + '</div>' +
        '<div class="mi-body">' + UI.esc(m.content) + '</div></div>';
    });
    html += '</div>';
    return html;
  }

  function bindManual(root) {
    root.querySelector('#ma-kw').addEventListener('input', function () {
      st.mkw = this.value;
      window.FIND_MODS.m09.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-mk]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.mk = c.getAttribute('data-mk');
        window.FIND_MODS.m09.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-ma]').forEach(function (m) {
      m.querySelector('.mi-head').addEventListener('click', function () {
        st.open = st.open === m.getAttribute('data-ma') ? null : m.getAttribute('data-ma');
        window.FIND_MODS.m09.render(document.getElementById('content'));
      });
    });
  }

  /* ---------- 视频 ---------- */
  function videoHtml() {
    var html = '<div class="grid" style="grid-template-columns:repeat(4,1fr)">';
    D.VIDEOS.forEach(function (v) {
      html += '<div class="video-card" data-vd="' + v.id + '"><div class="video-thumb">' + UI.icon('eye', 28) + '</div>' +
        '<div style="font-weight:600;font-size:12.5px">' + UI.esc(v.title) + '</div>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:3px">' + UI.esc(v.cat) + ' · ' + UI.esc(v.dur) + '</div></div>';
    });
    html += '</div>';
    return html;
  }

  function bindVideo(root) {
    root.querySelectorAll('[data-vd]').forEach(function (c) {
      c.addEventListener('click', function () {
        var v = D.VIDEOS.filter(function (x) { return x.id === c.getAttribute('data-vd'); })[0];
        UI.toast('已选择「' + (v ? v.title : '') + '」，视频资源将在生产环境接入后播放');
      });
    });
  }

  /* ---------- 工单 ---------- */
  function ticketHtml(root) {
    var list = D.TICKETS.filter(function (t) { return st.tfs === '全部' || t.status === st.tfs; });
    var html = '<div class="toolbar">' +
      ['全部', '待处理', '处理中', '已解决', '已关闭'].map(function (s) {
        return '<button class="filter-chip ' + (st.tfs === s ? 'on' : '') + '" data-tfs="' + s + '">' + s + '</button>';
      }).join('') + '<span class="spacer"></span>' +
      '<button class="btn primary" data-newt="1">' + UI.icon('plus', 14) + ' 新建工单</button></div>';
    html += '<div class="card"><table class="tbl"><thead><tr><th>工单号</th><th>类型</th><th>标题</th><th>优先级</th><th>状态</th><th>负责人</th><th>客户</th><th></th></tr></thead><tbody>';
    list.forEach(function (t) {
      html += '<tr data-tk="' + t.id + '"><td class="mono" style="color:var(--accent)">' + UI.esc(t.id) + '</td>' +
        '<td>' + UI.esc(t.type) + '</td><td>' + UI.esc(t.title) + '</td>' +
        '<td>' + window.FIND_BADGE(t.pri === '高' ? '待处理' : t.pri === '中' ? '处理中' : '已关闭') + '</td>' +
        '<td>' + window.FIND_BADGE(t.status) + '</td><td>' + UI.esc(t.owner) + '</td>' +
        '<td style="font-size:11px;color:var(--text2)">' + UI.esc(t.cust) + '</td>' +
        '<td style="text-align:right"><button class="btn sm" data-next="' + t.id + '">' + UI.icon('chev', 12) + ' 流转</button></td></tr>';
    });
    html += '</tbody></table></div>';
    return html;
  }

  function bindTicket(root) {
    root.querySelectorAll('[data-tfs]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.tfs = c.getAttribute('data-tfs');
        window.FIND_MODS.m09.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-newt]').addEventListener('click', newTicket);
    root.querySelectorAll('[data-next]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        advance(b.getAttribute('data-next'));
      });
    });
    root.querySelectorAll('[data-tk]').forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        detailTicket(r.getAttribute('data-tk'));
      });
    });
  }

  function advance(id) {
    var t = D.TICKETS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var order = ['待处理', '处理中', '已解决', '已关闭'];
    var idx = order.indexOf(t.status);
    t.status = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : '已关闭';
    t.owner = D.PEOPLE[0];
    window.FIND_LOG('培训', '工单状态流转', t.id + ' → ' + t.status);
    if (t.status === '已解决') {
      D.NOTIFS.unshift({ t: '工单', msg: '支持工单 ' + t.id + ' 已解决：' + t.title, time: Date.now() });
    }
    UI.toast(t.id + ' 状态流转为 ' + t.status);
    window.FIND_REFRESH_BADGES();
    window.FIND_MODS.m09.render(document.getElementById('content'));
  }

  function newTicket() {
    var md = UI.modal('新建支持工单',
      '<div class="form-row"><div class="label">工单类型</div><select class="select" id="nt-type">' +
      ['操作支持', '故障报修', '数据咨询', '培训申请'].map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><div class="label">标题</div><input class="input" id="nt-title" placeholder="简述问题"></div>' +
      '<div class="form-row"><div class="label">优先级</div><select class="select" id="nt-pri"><option>高</option><option>中</option><option>低</option></select></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 提交</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var title = document.getElementById('nt-title').value.trim() || '未命名工单';
      var t = { id: 'TK-' + String(1200 + D.TICKETS.length + 1), type: document.getElementById('nt-type').value, title: title, status: '待处理', pri: document.getElementById('nt-pri').value, owner: D.PEOPLE[0], cust: '内部', time: Date.now(), due: Date.now() + 8 * 86400e3 };
      D.TICKETS.unshift(t);
      D.NOTIFS.unshift({ t: '工单', msg: '新支持工单 ' + t.id + ' 已创建：' + title, time: Date.now() });
      window.FIND_LOG('培训', '新建支持工单', t.id);
      UI.closeModal();
      UI.toast('工单 ' + t.id + ' 已创建');
      window.FIND_REFRESH_BADGES();
      window.FIND_MODS.m09.render(document.getElementById('content'));
    });
  }

  function detailTicket(id) {
    var t = D.TICKETS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var body = '<div class="kv"><div class="kk">工单号</div><div class="kv-v mono" style="color:var(--accent)">' + UI.esc(t.id) + '</div>' +
      '<div class="kk">类型</div><div class="kv-v">' + UI.esc(t.type) + '</div>' +
      '<div class="kk">标题</div><div class="kv-v">' + UI.esc(t.title) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + window.FIND_BADGE(t.status) + '</div>' +
      '<div class="kk">优先级</div><div class="kv-v">' + UI.esc(t.pri) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(t.owner) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(t.cust) + '</div>' +
      '<div class="kk">提交时间</div><div class="kv-v">' + UI.relTime(t.time) + '</div></div>';
    var d = UI.drawer(t.id + ' · 工单详情', body,
      '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn primary" data-f="n">' + UI.icon('chev', 14) + ' 流转状态</button>', 500);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="n"]').addEventListener('click', function () {
      UI.closeDrawer();
      advance(id);
    });
  }
})();
