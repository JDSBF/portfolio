/* 成均AI · 星枢智能体平台 — M11 发布管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { filter: '全部' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var arr = D.RELEASES.filter(function (r) { return st.filter === '全部' || r.status === st.filter; });
    var html = '<div class="page-head"><div><div class="page-title">发布管理<span class="tag">RELEASE</span></div>' +
      '<div class="page-desc">版本发布 · 灰度放量 · 回滚记录 · 发布门禁联动评测中心</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-newrel>' + UI.icon('upload', 14) + ' 发布新版本</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">进行中发布</div><div class="v">' + D.RELEASES.filter(function (r) { return r.status === '进行中'; }).length + '</div><div class="d">灰度观察窗口</div></div>' +
      '<div class="kpi"><div class="k">本周发布</div><div class="v num">' + D.RELEASES.length + '</div><div class="d">含灰度与回滚</div></div>' +
      '<div class="kpi"><div class="k">灰度版本</div><div class="v">' + D.AGENTS.filter(function (a) { return a.status === '灰度发布'; }).length + '</div><div class="d">放量中智能体</div></div>' +
      '<div class="kpi"><div class="k">回滚次数</div><div class="v">' + D.RELEASES.filter(function (r) { return r.act === '回滚'; }).length + '</div><div class="d">快速止损</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('upload', 14) + ' 发布记录</div>' +
      '<div class="toolbar">' + ['全部', '进行中', '已完成'].map(function (s) { return '<button class="filter-chip ' + (st.filter === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') + '</div>' +
      '<table class="tbl"><thead><tr><th>发布单号</th><th>智能体</th><th>版本</th><th>动作</th><th>灰度</th><th>状态</th><th>操作</th></tr></thead><tbody>';
    arr.forEach(function (r) {
      html += '<tr data-rl="' + r.id + '"><td class="mono">' + UI.esc(r.id) + '</td><td>' + UI.esc(r.agent) + '</td>' +
        '<td class="mono">' + UI.esc(r.from) + '→' + UI.esc(r.to) + '</td><td>' + UI.esc(r.act) + '</td>' +
        '<td class="num">' + (r.gray || '—') + '%</td><td>' + UI.statusBadge(r.status) + '</td>' +
        '<td>' + (r.status === '进行中' ? '<button class="btn sm" data-gray="' + r.id + '">调灰度</button><button class="btn sm danger" data-rb="' + r.id + '" style="margin-left:4px">回滚</button>' : '<button class="btn sm" data-view="' + r.id + '">查看</button>') + '</td></tr>';
    });
    html += '</tbody></table></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 灰度版本实时占比</div>' +
      '<div style="display:flex;flex-direction:column;gap:13px">';
    D.AGENTS.filter(function (a) { return a.status === '灰度发布'; }).forEach(function (a) {
      var rel = D.RELEASES.filter(function (r) { return r.agentId === a.id; })[0];
      var gray = rel ? rel.gray : 20;
      html += '<div><div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text2);margin-bottom:5px"><span>' + UI.esc(a.name) + '</span><span class="num">灰度 ' + gray + '% · 稳定 ' + (100 - gray) + '%</span></div>' +
        '<div class="release-bar"><div class="rb-track"><span class="rb-gray" style="width:' + gray + '%"></span></div></div></div>';
    });
    html += '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.filter = c.getAttribute('data-st'); renderSelf(); }); });
    root.querySelectorAll('[data-rl]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openRelease(tr.getAttribute('data-rl')); });
    });
    root.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openRelease(b.getAttribute('data-view')); });
    });
    root.querySelectorAll('[data-gray]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = D.RELEASES.filter(function (x) { return x.id === b.getAttribute('data-gray'); })[0];
        var md = UI.modal('调整灰度比例 · ' + r.agent,
          '<div class="form-row"><div class="label">灰度占比（%）：<b class="num" id="g-val">' + r.gray + '</b></div>' +
          '<input type="range" min="5" max="95" step="5" value="' + r.gray + '" id="g-range" style="width:100%"></div>',
          '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>应用</button>');
        var range = document.getElementById('g-range');
        range.addEventListener('input', function () { document.getElementById('g-val').textContent = range.value; });
        document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-ok]').addEventListener('click', function () {
          r.gray = parseInt(range.value, 10);
          if (r.gray >= 95) { r.status = '已完成'; r.act = '全量发布'; }
          window.STAR_LOG('发布', '调整灰度比例', r.id + ' → ' + r.gray + '%');
          UI.closeModal();
          UI.toast('灰度比例已调整至 ' + r.gray + '%');
          renderSelf();
        });
      });
    });
    root.querySelectorAll('[data-rb]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = D.RELEASES.filter(function (x) { return x.id === b.getAttribute('data-rb'); })[0];
        r.status = '已完成'; r.act = '回滚';
        var a = D.AGENTS.filter(function (x) { return x.id === r.agentId; })[0];
        if (a) a.status = '运行中';
        window.STAR_LOG('发布', '回滚版本', r.id);
        window.STAR_NOTIFY('发布', '智能体 ' + r.agent + ' 已回滚至 ' + r.from);
        UI.toast('已回滚至 ' + r.from, 'warn');
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });
    root.querySelector('[data-newrel]').addEventListener('click', function () {
      var md = UI.modal('发布新版本',
        '<div class="form-row"><div class="label">目标智能体</div><select class="select" id="rel-ag">' + D.AGENTS.map(function (a) { return '<option value="' + a.id + '">' + a.name + '（' + a.version + '）</option>'; }).join('') + '</select></div>' +
        '<div class="form-row"><div class="label">新版本号</div><input class="input" id="rel-ver" placeholder="例如：v3.2.1"></div>' +
        '<div class="form-row"><div class="label">发布方式</div><select class="select" id="rel-mode"><option>灰度发布</option><option>全量发布</option></select></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>确认发布</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        var ag = D.AGENTS.filter(function (a) { return a.id === document.getElementById('rel-ag').value; })[0];
        var ver = document.getElementById('rel-ver').value.trim() || 'v9.9.9';
        var mode = document.getElementById('rel-mode').value;
        var id = 'RL-' + (500 + D.RELEASES.length);
        D.RELEASES.unshift({ id: id, agent: ag.name, agentId: ag.id, from: ag.version, to: ver, act: mode, gray: mode === '灰度发布' ? 20 : 100, status: '进行中', time: Date.now(), by: D.PEOPLE[0], note: '发布中' });
        ag.version = ver;
        ag.status = mode === '灰度发布' ? '灰度发布' : '运行中';
        window.STAR_LOG('发布', '发布新版本', id);
        window.STAR_NOTIFY('发布', '智能体 ' + ag.name + ' ' + mode + ' ' + ver);
        UI.closeModal();
        UI.toast('发布任务已创建');
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });

    function renderSelf() { window.STAR_MODS.m11.render(document.getElementById('content')); }
  });

  function openRelease(id) {
    var r = D.RELEASES.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    UI.drawer('发布详情 · ' + r.id,
      '<div class="kv"><div class="kk">智能体</div><div class="kv-v">' + UI.esc(r.agent) + '</div>' +
      '<div class="kk">版本</div><div class="kv-v mono">' + UI.esc(r.from) + ' → ' + UI.esc(r.to) + '</div>' +
      '<div class="kk">动作</div><div class="kv-v">' + UI.esc(r.act) + '</div>' +
      '<div class="kk">灰度</div><div class="kv-v num">' + (r.gray || '—') + '%</div>' +
      '<div class="kk">操作人</div><div class="kv-v">' + UI.esc(r.by) + '</div>' +
      '<div class="kk">备注</div><div class="kv-v">' + UI.esc(r.note) + '</div></div>',
      '<button class="btn" data-c>关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
