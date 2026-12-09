/* 成均AI · 对话式配件查询 — M04 配件推荐管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { cat: 'ALL', status: 'ALL' };
  var RULES = [
    { id: 'R1', name: '刹车意图 → 刹车系统', cond: '意图=刹车片查询', result: '推荐刹车系统配件，按匹配度排序', on: true },
    { id: 'R2', name: '车型优先过滤', cond: '识别到平台代号', result: '优先推荐该平台适配配件', on: true },
    { id: 'R3', name: '库存兜底', cond: '库存 < 100', result: '下移推荐位并提示库存紧张', on: true },
    { id: 'R4', name: '复购推荐', cond: '历史成交同类', result: '追加保养件交叉推荐', on: false }
  ];

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  function parts() {
    return D.PARTS.filter(function (p) {
      return (st.cat === 'ALL' || p.cat === st.cat) && (st.status === 'ALL' || p.status === st.status);
    });
  }

  page('m04', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">配件推荐管理<span class="tag">RECOMMENDATION</span></div>' +
      '<div class="page-desc">推荐规则 · 配件卡模板 · 上下架 · 点击卡片编辑</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-add-part>' + UI.icon('plus', 12) + ' 新增配件卡</button></div></div>';

    html += '<div class="toolbar">' +
      '<button class="filter-chip ' + (st.cat === 'ALL' ? 'on' : '') + '" data-cat="ALL">全部类别</button>' +
      D.PARTS_CATS.map(function (c) { return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + c + '</button>'; }).join('') +
      '<span style="width:1px;height:20px;background:var(--line);margin:0 4px"></span>' +
      ['ALL', '在售', '下架'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-status="' + s + '">' + (s === 'ALL' ? '全部状态' : s) + '</button>'; }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)" id="part-grid"></div>';
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 推荐规则</div><div id="rule-list"></div></div>';

    root.innerHTML = html;
    renderParts(root);
    renderRules(root);

    root.querySelectorAll('[data-cat]').forEach(function (c) { c.addEventListener('click', function () { st.cat = c.getAttribute('data-cat'); renderParts(root); }); });
    root.querySelectorAll('[data-status]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-status'); renderParts(root); }); });
    root.querySelector('[data-add-part]').addEventListener('click', function () { openPart(null); });
  });

  function renderParts(root) {
    var box = root.querySelector('#part-grid');
    box.innerHTML = parts().map(function (p) {
      return '<div class="part-card ' + (p.status === '下架' ? 'off' : '') + '" data-part="' + p.id + '"><div class="pc-head"><span class="mono" style="color:var(--accent)">' + p.id + '</span>' +
        '<b style="font-size:12.5px;flex:1">' + UI.esc(p.name) + '</b><span class="badge ' + (p.status === '在售' ? 'green' : 'gray') + '">' + p.status + '</span></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(p.oe) + ' · ' + UI.esc(p.cat) + '</div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:8px"><span class="num">¥' + p.price + '</span><span class="sub" style="font-size:10px;color:var(--text3)">库存 ' + p.stock + '</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-part]').forEach(function (c) { c.addEventListener('click', function () { openPart(c.getAttribute('data-part')); }); });
  }

  function renderRules(root) {
    var box = root.querySelector('#rule-list');
    box.innerHTML = RULES.map(function (r) {
      return '<div class="issue-row" style="cursor:pointer" data-rule="' + r.id + '"><span class="badge ' + (r.on ? 'green' : 'gray') + '" style="flex:none">' + (r.on ? '启用' : '停用') + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.name) + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.cond) + ' → ' + UI.esc(r.result) + '</div></div>' +
        '<button class="btn sm" data-toggle="' + r.id + '">' + (r.on ? '停用' : '启用') + '</button></div>';
    }).join('');
    box.querySelectorAll('[data-toggle]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-toggle');
        var r = RULES.filter(function (x) { return x.id === id; })[0];
        r.on = !r.on;
        window.CHAT_LOG('配件推荐', '调整推荐规则', id);
        UI.toast('规则 ' + id + ' 已' + (r.on ? '启用' : '停用'));
        renderRules(root);
      });
    });
  }

  function openPart(id) {
    var p = id ? D.PARTS.filter(function (x) { return x.id === id; })[0] : { id: 'PJ-NEW', name: '', oe: '', cat: '刹车系统', price: 0, stock: 0, status: '在售', fit: [], fitRate: 90, desc: '' };
    var body = '<div class="label">配件名称</div><div class="form-row"><input class="input" id="p-name" value="' + UI.esc(p.name) + '"></div>' +
      '<div class="form-row c2"><div><div class="label">OE 编号</div><input class="input" id="p-oe" value="' + UI.esc(p.oe) + '"></div>' +
      '<div><div class="label">类别</div><select class="select" id="p-cat">' + D.PARTS_CATS.map(function (c) { return '<option' + (c === p.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="form-row c2"><div><div class="label">价格（元）</div><input class="input" id="p-price" value="' + p.price + '"></div>' +
      '<div><div class="label">库存</div><input class="input" id="p-stock" value="' + p.stock + '"></div></div>' +
      '<div class="label">说明</div><div class="form-row"><input class="input" id="p-desc" value="' + UI.esc(p.desc) + '"></div>';
    var d = UI.modal(id ? '编辑配件卡 · ' + p.id : '新增配件卡', body,
      '<button class="btn danger" data-off>' + UI.icon('x', 12) + (p.status === '在售' ? ' 下架' : ' 上架') + '</button><button class="btn primary" data-save>' + UI.icon('check', 12) + ' 保存</button><button class="btn" data-c>取消</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeModal);
    d.querySelector('[data-save]').addEventListener('click', function () {
      if (!id) {
        D.PARTS.push({ id: 'PJ-' + (2300 + D.PARTS.length), name: d.querySelector('#p-name').value, oe: d.querySelector('#p-oe').value, cat: d.querySelector('#p-cat').value, price: +d.querySelector('#p-price').value || 0, stock: +d.querySelector('#p-stock').value || 0, status: '在售', fit: ['PL-08A'], fitRate: 90, desc: d.querySelector('#p-desc').value });
      } else {
        p.name = d.querySelector('#p-name').value; p.oe = d.querySelector('#p-oe').value; p.cat = d.querySelector('#p-cat').value;
        p.price = +d.querySelector('#p-price').value || 0; p.stock = +d.querySelector('#p-stock').value || 0; p.desc = d.querySelector('#p-desc').value;
      }
      window.CHAT_LOG('配件推荐', id ? '编辑配件卡' : '新增配件卡', id || 'PJ-NEW');
      UI.toast('配件卡已保存');
      UI.closeModal();
      window.CHAT_MODS.m04.render(document.getElementById('content'));
    });
    d.querySelector('[data-off]').addEventListener('click', function () {
      p.status = p.status === '在售' ? '下架' : '在售';
      window.CHAT_LOG('配件推荐', '切换配件上下架', p.id);
      UI.toast(p.id + ' 已' + p.status);
      UI.closeModal();
      window.CHAT_REFRESH_BADGES();
      window.CHAT_MODS.m04.render(document.getElementById('content'));
    });
  }
})();
