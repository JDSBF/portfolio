/* 成均AI · 零配件找件方案 — M10 营销工具 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { posterColor: '#38bdf8' };
  var COLORS = ['#38bdf8', '#0ea5e9', '#22d3ee', '#60a5fa', '#a78bfa', '#fb923c'];

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">营销工具<span class="tag">MARKETING</span></div>' +
      '<div class="page-desc">促销活动 · 推荐位配置 · 海报生成 · 发布联动审计与通知</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';

    /* 促销活动 */
    html += '<div class="card"><div class="card-title">' + UI.icon('filter', 14) + ' 促销活动</div>';
    D.PROMOTIONS.forEach(function (p) {
      html += '<div class="apikey-card" style="margin-bottom:10px"><div style="display:flex;align-items:center;gap:10px">' +
        '<div style="flex:1"><div style="font-weight:600;font-size:13px">' + UI.esc(p.name) + ' <span class="badge violet">' + UI.esc(p.type) + '</span></div>' +
        '<div class="ak-meta">' + UI.esc(p.range) + ' · ' + UI.esc(p.slot) + ' · 预算 ' + UI.fmtMoney(p.budget) + ' · 已用 ' + UI.fmtMoney(p.used) + '</div></div>' +
        window.FIND_BADGE(p.status) + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:10px">' +
        '<button class="btn sm" data-ptoggle="' + p.id + '">' + UI.icon('refresh', 12) + (p.status === '开启' ? ' 关闭' : ' 开启') + '</button>' +
        '<button class="btn sm" data-pedit="' + p.id + '">' + UI.icon('edit', 12) + ' 编辑</button>' +
        '<button class="btn sm primary" data-ppub="' + p.id + '">' + UI.icon('send', 12) + ' 发布</button></div></div>';
    });
    html += '</div>';

    /* 右侧：推荐位 + 海报 */
    html += '<div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 推荐位配置</div>';
    D.RECOMMEND_SLOTS.forEach(function (s) {
      html += '<div class="issue-row" data-slot="' + s.id + '"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(s.name) + ' <span class="mono sub">' + UI.esc(s.part) + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(s.cat) + ' · 点击 ' + UI.fmtNum(s.clicks) + '</div></div>' +
        window.FIND_BADGE(s.status) + '</div>';
    });
    html += '</div>';

    /* 海报生成 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 海报生成（发布前预览）</div>' +
      '<div class="poster-preview" id="poster-preview" style="background:linear-gradient(135deg,' + st.posterColor + '22,' + st.posterColor + '08)">' +
      '<div style="font-weight:700;font-size:16px;color:' + st.posterColor + '">制动保养季 · 全场满减</div>' +
      '<div style="font-size:11px;color:var(--text3)">PARTS FINDER SaaS · 渠道活动海报</div></div>' +
      '<div style="margin-top:12px"><div class="label">配色方案</div><div class="color-chips">' +
      COLORS.map(function (c) {
        return '<div class="color-chip ' + (st.posterColor === c ? 'on' : '') + '" data-color="' + c + '" style="background:' + c + '"></div>';
      }).join('') + '</div></div>' +
      '<button class="btn primary" style="width:100%;margin-top:12px" data-gen="1">' + UI.icon('upload', 14) + ' 生成并发布海报</button></div>';
    html += '</div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-ptoggle]').forEach(function (b) {
      b.addEventListener('click', function () { togglePromo(b.getAttribute('data-ptoggle')); });
    });
    root.querySelectorAll('[data-pedit]').forEach(function (b) {
      b.addEventListener('click', function () { editPromo(b.getAttribute('data-pedit')); });
    });
    root.querySelectorAll('[data-ppub]').forEach(function (b) {
      b.addEventListener('click', function () { publishPromo(b.getAttribute('data-ppub')); });
    });
    root.querySelectorAll('[data-slot]').forEach(function (r) {
      r.addEventListener('click', function () { editSlot(r.getAttribute('data-slot')); });
    });
    root.querySelectorAll('[data-color]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.posterColor = c.getAttribute('data-color');
        root.querySelectorAll('[data-color]').forEach(function (x) { x.classList.toggle('on', x === c); });
        var pv = root.querySelector('#poster-preview');
        pv.style.background = 'linear-gradient(135deg,' + st.posterColor + '22,' + st.posterColor + '08)';
        pv.querySelector('div').style.color = st.posterColor;
      });
    });
    root.querySelector('[data-gen]').addEventListener('click', function () {
      window.FIND_LOG('营销', '发布促销海报', st.posterColor);
      D.NOTIFS.unshift({ t: '发布', msg: '活动海报已生成并发布（配色 ' + st.posterColor + '）', time: Date.now() });
      UI.toast('海报已生成并发布，配色 ' + st.posterColor);
    });
  });

  function togglePromo(id) {
    var p = D.PROMOTIONS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    p.status = p.status === '开启' ? '关闭' : '开启';
    window.FIND_LOG('营销', '切换促销活动', p.id + ' → ' + p.status);
    UI.toast(p.name + ' 已' + p.status);
    window.FIND_MODS.m10.render(document.getElementById('content'));
  }

  function editPromo(id) {
    var p = D.PROMOTIONS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var md = UI.modal('编辑促销活动 · ' + p.name,
      '<div class="form-row"><div class="label">活动名称</div><input class="input" id="pm-name" value="' + UI.esc(p.name) + '"></div>' +
      '<div class="form-row c2"><div><div class="label">活动类型</div><select class="select" id="pm-type">' +
      ['满减', '折扣', '赠品'].map(function (x) { return '<option' + (x === p.type ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">预算（元）</div><input class="input num" type="number" id="pm-budget" value="' + p.budget + '"></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      p.name = document.getElementById('pm-name').value || p.name;
      p.type = document.getElementById('pm-type').value;
      p.budget = parseInt(document.getElementById('pm-budget').value, 10) || p.budget;
      window.FIND_LOG('营销', '编辑促销活动', p.id);
      UI.closeModal();
      UI.toast('促销活动已更新');
      window.FIND_MODS.m10.render(document.getElementById('content'));
    });
  }

  function publishPromo(id) {
    var p = D.PROMOTIONS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    p.status = '开启';
    D.NOTIFS.unshift({ t: '发布', msg: '促销活动「' + p.name + '」已发布至 ' + (p.slot || 'CP 商城'), time: Date.now() });
    window.FIND_LOG('营销', '发布促销活动', p.id);
    UI.toast('促销活动「' + p.name + '」已发布');
    window.FIND_MODS.m10.render(document.getElementById('content'));
  }

  function editSlot(id) {
    var s = D.RECOMMEND_SLOTS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var md = UI.modal('推荐位配置 · ' + s.name,
      '<div class="form-row"><div class="label">推荐配件</div><select class="select" id="sl-part">' +
      D.OE_LIBRARY.slice(0, 40).map(function (o) {
        return '<option value="' + o.oe + '"' + (o.oe === s.oe ? ' selected' : '') + '>' + o.name + '（' + o.oe + '）</option>';
      }).join('') + '</select></div>' +
      '<div class="form-row"><div class="label">发布状态</div><select class="select" id="sl-status">' +
      ['已发布', '草稿'].map(function (x) { return '<option' + (x === s.status ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var oe = document.getElementById('sl-part').value;
      var o = D.OE_LIBRARY.filter(function (x) { return x.oe === oe; })[0];
      s.oe = oe;
      if (o) { s.part = o.name; s.cat = o.cat; }
      s.status = document.getElementById('sl-status').value;
      window.FIND_LOG('营销', '编辑推荐位配置', s.id);
      UI.closeModal();
      UI.toast('推荐位 ' + s.name + ' 已更新');
      window.FIND_MODS.m10.render(document.getElementById('content'));
    });
  }
})();
