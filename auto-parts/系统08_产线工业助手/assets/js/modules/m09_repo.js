/* 成均AI · 产线工业助手 — M09 代码仓库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { lang: '全部', status: '全部', kw: '' };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  var LANGS = ['结构化文本(ST)', '梯形图(LD)', 'Python'];

  page('m09', function (root) {
    var arr = D.CODE_ASSETS.filter(function (c) {
      return (st.lang === '全部' || c.lang === st.lang) && (st.status === '全部' || c.status === st.status) &&
        (!st.kw || (c.id + c.name + c.device).toUpperCase().indexOf(st.kw.toUpperCase()) >= 0);
    });
    var html = '<div class="page-head"><div><div class="page-title">代码仓库<span class="tag">CODE REPOSITORY</span></div>' +
      '<div class="page-desc">15 段生成代码资产 · 版本管理 · 复用追踪 · 上线前人工审查</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>复用率 72%</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">代码资产</div><div class="v">15</div><div class="d">覆盖 3 类语言</div></div>' +
      '<div class="kpi"><div class="k">已上线</div><div class="v" style="color:var(--green)">' + D.CODE_ASSETS.filter(function (c) { return c.status === '已上线'; }).length + '</div><div class="d">通过审查</div></div>' +
      '<div class="kpi"><div class="k">草稿</div><div class="v" style="color:var(--amber)">' + D.CODE_ASSETS.filter(function (c) { return c.status === '草稿'; }).length + '</div><div class="d">待审查</div></div>' +
      '<div class="kpi"><div class="k">累计复用</div><div class="v num">' + D.CODE_ASSETS.reduce(function (s, c) { return s + c.reused; }, 0) + '</div><div class="d">次 · 跨工位</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px"><input class="input" style="max-width:220px" placeholder="搜索资产…" data-kw value="' + UI.esc(st.kw) + '">' +
      '<select class="select" style="max-width:150px" data-lang><option>全部</option>' + LANGS.map(function (l) { return '<option' + (st.lang === l ? ' selected' : '') + '>' + l + '</option>'; }).join('') + '</select>' +
      ['全部', '已上线', '已采纳', '草稿'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><span class="badge gray">' + arr.length + ' 段</span></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    arr.forEach(function (c) {
      html += '<div class="agent-card" data-ca="' + c.id + '">' +
        '<div class="ac-head"><span class="ac-ic" style="width:36px;height:36px;border-radius:10px;background:rgba(74,222,128,.12);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(74,222,128,.3)">' + UI.icon('edit', 16) + '</span>' +
        '<div style="flex:1;min-width:0"><div class="ac-name">' + UI.esc(c.name) + '</div><div class="ac-domain">' + UI.esc(c.lang) + ' · ' + UI.esc(c.device) + '</div></div>' +
        UI.statusBadge(c.status) + '</div>' +
        '<div class="term-body" style="background:#050806;border:1px solid var(--line);border-radius:8px;padding:9px 11px;font-size:11px;max-height:66px;overflow:hidden;white-space:pre-wrap">' + UI.esc(c.code.split('\n').slice(0, 3).join('\n')) + '</div>' +
        '<div class="ac-stats" style="margin-top:10px"><div><div class="v mono">' + UI.esc(c.version) + '</div><div class="k">版本</div></div>' +
        '<div><div class="v">' + c.reused + '</div><div class="k">复用</div></div>' +
        '<div><div class="v">' + c.stars + '</div><div class="k">关注</div></div></div>' +
        '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm" data-view="' + c.id + '">' + UI.icon('eye', 12) + ' 查看</button>' +
        (c.status === '草稿' ? '<button class="btn sm primary" data-online="' + c.id + '">提交上线</button>' : '') + '</div></div>';
    });
    html += '</div>';

    root.innerHTML = html;

    root.querySelector('[data-kw]').addEventListener('input', function (e) { st.kw = e.target.value; renderSelf(); });
    root.querySelector('[data-lang]').addEventListener('change', function (e) { st.lang = e.target.value; renderSelf(); });
    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); renderSelf(); }); });
    root.querySelectorAll('[data-ca]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openAsset(el.getAttribute('data-ca')); });
    });
    root.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openAsset(b.getAttribute('data-view')); });
    });
    root.querySelectorAll('[data-online]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var c = D.CODE_ASSETS.filter(function (x) { return x.id === b.getAttribute('data-online'); })[0];
        c.status = '已上线';
        window.COP_LOG('代码仓库', '提交代码上线', c.id);
        window.COP_NOTIFY('代码', '代码资产 ' + c.id + ' 已上线');
        UI.toast('代码资产已上线');
        window.COP_REFRESH_BADGES();
        renderSelf();
      });
    });

    function renderSelf() { window.COP_MODS.m09.render(document.getElementById('content')); }
  });

  function openAsset(id) {
    var c = D.CODE_ASSETS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var body = '<div class="kv"><div class="kk">资产</div><div class="kv-v">' + UI.esc(c.name) + '</div>' +
      '<div class="kk">语言 / 版本</div><div class="kv-v mono">' + UI.esc(c.lang) + ' · ' + UI.esc(c.version) + '</div>' +
      '<div class="kk">工位</div><div class="kv-v">' + UI.esc(c.device) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(c.status) + '</div>' +
      '<div class="kk">作者</div><div class="kv-v">' + UI.esc(c.author) + ' · ' + UI.relTime(c.created) + '</div></div>' +
      '<div class="sec-title">代码内容</div><div class="term"><div class="term-head"><span class="tdot" style="background:#f87171"></span><span class="tdot" style="background:#f5b03c"></span><span class="tdot" style="background:#4ade80"></span><span class="tpath">' + UI.esc(c.id) + '</span></div><div class="term-body">' + UI.esc(c.code) + '</div></div>';
    var d = UI.drawer('代码资产 · ' + c.name, body,
      '<button class="btn" data-c>关闭</button><button class="btn primary" data-copy>' + UI.icon('copy', 14) + ' 复制代码</button>', 560);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-copy]').addEventListener('click', function () {
      navigator.clipboard && navigator.clipboard.writeText(c.code).then(function () { UI.toast('代码已复制'); }, function () { UI.toast('复制失败', 'warn'); });
    });
  }
})();
