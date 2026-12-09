/* 成均AI · FDE 质量前置平台 — M09 缺陷知识库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;

  var st = { q: '', ft: '全部', sim: null };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var list = D.KB.filter(function (k) {
      if (st.ft !== '全部' && k.type !== st.ft) return false;
      if (st.q) {
        var hay = (k.type + k.st + k.root + k.fix + k.kw).toUpperCase();
        if (hay.indexOf(st.q.toUpperCase()) < 0) return false;
      }
      return true;
    });
    var types = {};
    D.KB.forEach(function (k) { types[k.type] = 1; });

    var html = '<div class="page-head"><div><div class="page-title">缺陷知识库<span class="tag">KNOWLEDGE BASE</span></div>' +
      '<div class="page-desc">' + D.KB.length + ' 个历史案例 · 相似度检索 · 处置方案引用 · 知识沉淀</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-sim="1">' + UI.icon('search', 14) + ' 相似度检索</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">收录案例</div><div class="v">' + D.KB.length + '</div><div class="d">持续沉淀</div></div>' +
      '<div class="kpi"><div class="k">本月新增</div><div class="v">4</div><div class="d">来自闭环事件</div></div>' +
      '<div class="kpi"><div class="k">累计被引用</div><div class="v">' + D.KB.reduce(function (s, k) { return s + k.refs; }, 0) + '</div><div class="d">根因分析引用</div></div>' +
      '<div class="kpi"><div class="k">平均相似度命中</div><div class="v">87%</div><div class="d">TOP5 案例</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="toolbar">' +
      '<div style="position:relative;width:280px"><span style="position:absolute;left:10px;top:8px;color:var(--text3)">' + UI.icon('search', 14) + '</span>' +
      '<input class="input" style="padding-left:32px" id="kb-q" placeholder="搜索 类型 / 根因 / 处置方案…" value="' + UI.esc(st.q) + '"></div>' +
      '<select class="select" style="width:150px" id="kb-ft"><option value="全部">全部缺陷类型</option>' +
      Object.keys(types).map(function (t) { return '<option' + (st.ft === t ? ' selected' : '') + '>' + UI.esc(t) + '</option>'; }).join('') +
      '</select><span class="spacer"></span><span style="font-size:11.5px;color:var(--text3)">' + list.length + ' 个案例</span></div>' +
      '<div id="kb-sim"></div>' +
      '<div class="case-grid" style="grid-template-columns:repeat(3,1fr)">';
    list.forEach(function (k) {
      html += '<div class="case-card" data-kc="' + k.id + '" style="min-height:0">' +
        '<div class="cc-head"><div class="cc-no" style="background:rgba(34,211,238,.1);color:var(--cyan);width:30px;height:30px;font-size:11px">' + k.id.slice(3) + '</div>' +
        '<div><div class="cc-title" style="font-size:12.5px">' + UI.esc(k.type) + '</div>' +
        '<div class="cc-org" style="font-size:10.5px">' + UI.esc(k.st) + ' · ' + UI.relTime(k.when) + '</div></div></div>' +
        '<div style="font-size:11px;color:var(--text2);line-height:1.7"><b style="color:var(--text3)">根因：</b>' + UI.esc(k.root) + '<br><b style="color:var(--text3)">处置：</b>' + UI.esc(k.fix) + '</div>' +
        '<div class="cc-tags" style="margin-top:auto"><span class="cc-tag">引用 ' + k.refs + ' 次</span><span class="cc-tag">防错：' + UI.esc(k.poke.slice(0, 8)) + '…</span></div></div>';
    });
    html += '</div></div>';

    root.innerHTML = html;
    var qTimer = null;
    root.querySelector('#kb-q').addEventListener('input', function (e) {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { st.q = e.target.value; window.FDE_MODS.m09.render(document.getElementById('content')); }, 240);
    });
    root.querySelector('#kb-ft').addEventListener('change', function (e) { st.ft = e.target.value; window.FDE_MODS.m09.render(document.getElementById('content')); });
    root.querySelectorAll('[data-kc]').forEach(function (card) {
      card.addEventListener('click', function () { openCase(card.getAttribute('data-kc')); });
    });
    root.querySelector('[data-sim]').addEventListener('click', function () {
      var md = UI.modal('相似度检索', '<div class="form-row"><div class="label">缺陷描述（自然语言）</div><textarea class="input" rows="3" id="sim-q" placeholder="如：装配工位密封圈压装偏移，伴随扭矩波动"></textarea></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('search', 14) + ' 检索</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        var q = document.getElementById('sim-q').value.trim();
        if (!q) { UI.toast('请输入缺陷描述', 'warn'); return; }
        st.sim = D.KB.slice(0, 5).map(function (k, i) {
          return { id: k.id, type: k.type, st: k.st, root: k.root, fix: k.fix, pct: 94 - i * 4 };
        });
        UI.closeModal();
        UI.toast('检索完成，返回 5 例相似案例');
        window.FDE_MODS.m09.render(document.getElementById('content'));
      });
    });
    var simBox = root.querySelector('#kb-sim');
    if (st.sim) {
      simBox.innerHTML = '<div class="sec-title">相似度检索结果（按相似度排序）</div>' + st.sim.map(function (s) {
        return '<div class="sim-row" data-quote2="' + s.id + '"><span class="sim-pct">' + s.pct + '%</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(s.type) + ' · ' + UI.esc(s.st) + '</div>' +
          '<div style="font-size:11px;color:var(--text3);margin-top:2px">根因：' + UI.esc(s.root) + ' · 处置：' + UI.esc(s.fix) + '</div></div>' +
          '<button class="btn sm primary" data-quote2="' + s.id + '">引用到根因分析</button></div>';
      }).join('');
      simBox.querySelectorAll('[data-quote2]').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = D.KB.filter(function (x) { return x.id === b.getAttribute('data-quote2'); })[0];
          k.refs++;
          window.FDE_LOG('知识库', '引用历史案例', k.id);
          UI.toast('已引用 ' + k.id + ' 至当前根因分析');
        });
      });
    }
  });

  function openCase(id) {
    var k = D.KB.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    var body = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<span class="mono" style="color:#9fd8f5;font-weight:700">' + UI.esc(k.id) + '</span>' +
      '<span class="badge violet">' + UI.esc(k.type) + '</span>' +
      '<span class="badge gray">' + UI.esc(k.st) + '</span></div>' +
      '<div class="kv">' +
      '<div class="kk">收录时间</div><div class="kv-v">' + UI.fmtDT(k.when) + '</div>' +
      '<div class="kk">被引用</div><div class="kv-v num">' + k.refs + ' 次</div></div>' +
      '<div class="sec-title">根本原因</div><div style="font-size:12.8px;line-height:1.8;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:11px">' + UI.esc(k.root) + '</div>' +
      '<div class="sec-title">处置方案</div><div style="font-size:12.8px;line-height:1.8;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:11px">' + UI.esc(k.fix) + '</div>' +
      '<div class="sec-title">固化防错</div><div style="font-size:12.5px">' + UI.esc(k.poke) + '</div>' +
      '<div class="sec-title">完整处置链</div>' +
      '<div class="tl-item"><span class="tld" style="border-color:#22d3ee;background:rgba(34,211,238,.2)"></span><div><div style="font-size:12px">缺陷发现 → 根因分析 → 整改实施 → 防错固化 → 验证闭环</div><div style="font-size:10.5px;color:var(--text3)">全链留痕于审计日志，可逐级追溯</div></div></div>';
    var d = UI.drawer(k.id + ' · 知识案例', body,
      '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn primary" data-f="q">' + UI.icon('link', 14) + ' 引用到根因分析</button>');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="q"]').addEventListener('click', function () {
      k.refs++;
      window.FDE_LOG('知识库', '引用历史案例', k.id);
      UI.closeDrawer();
      UI.toast('已引用 ' + k.id + '，可进入根因工作台查看');
      location.hash = '#/m05';
    });
  }
})();
