/* 成均AI · 匹配关系数据中心 — M10 治理与规则 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">治理与规则<span class="tag">GOVERNANCE</span></div>' +
      '<div class="page-desc">认证规则 · 来源佐证 · 白名单管理 · 开关 / 编辑 / 新增 / 增删</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-newrule="1">' + UI.icon('plus', 14) + ' 新增规则</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';
    /* 认证规则 */
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 认证规则（' + D.RULES.length + '）</div><div style="max-height:330px;overflow-y:auto">';
    D.RULES.forEach(function (r) {
      html += '<div class="issue-row" style="cursor:default">' +
        '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px"><span class="mono" style="font-size:11px;color:var(--accent)">' + UI.esc(r.id) + '</span>' +
        '<b style="font-size:12.5px">' + UI.esc(r.name) + '</b>' +
        (r.level === '强制' ? '<span class="badge red">强制</span>' : '<span class="badge blue">建议</span>') + '</div>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:3px">' + UI.esc(r.desc) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3);margin-top:2px">更新人：' + UI.esc(r.updatedBy) + '</div></div>' +
        '<button class="btn sm" data-edit="' + r.id + '" style="flex:none">' + UI.icon('edit', 11) + ' 编辑</button>' +
        '<div class="switch ' + (r.on ? 'on' : '') + '" data-rule="' + r.id + '" title="规则开关" style="flex:none"></div></div>';
    });
    html += '</div></div>';

    /* 来源佐证列表 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 来源佐证列表</div><div style="max-height:330px;overflow-y:auto">';
    D.SOURCES.forEach(function (s, i) {
      var c = D.ENTRIES.filter(function (e) { return e.source === s; }).length;
      var ok = c > 0;
      html += '<div class="issue-row" style="cursor:default">' +
        '<span style="width:26px;height:26px;border-radius:7px;background:var(--panel3);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex:none">' + (i + 1) + '</span>' +
        '<div style="flex:1"><div style="font-size:12.5px">' + UI.esc(s) + '</div><div style="font-size:10.5px;color:var(--text3)">' + c + ' 条关系佐证</div></div>' +
        (ok ? '<span class="badge green">有效</span>' : '<span class="badge gray">待接入</span>') + '</div>';
    });
    html += '</div></div>';
    html += '</div>';

    /* 白名单管理 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 白名单管理（' + D.WHITELIST.length + '）' +
      '<span class="more" data-wladd="1">' + UI.icon('plus', 13) + ' 新增</span></div>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>编号</th><th>件号</th><th>名称</th><th>豁免原因</th><th>负责人</th><th>时间</th><th>操作</th></tr></thead><tbody>';
    D.WHITELIST.forEach(function (w) {
      html += '<tr><td class="mono">' + UI.esc(w.id) + '</td><td class="mono">' + UI.esc(w.code) + '</td><td>' + UI.esc(w.name) + '</td>' +
        '<td class="sub">' + UI.esc(w.reason) + '</td><td class="sub">' + UI.esc(w.owner) + '</td><td class="sub">' + UI.relTime(w.time) + '</td>' +
        '<td><button class="btn sm danger" data-wldel="' + w.id + '">' + UI.icon('x', 11) + ' 移除</button></td></tr>';
    });
    html += '</tbody></table></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-rule]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var r = D.RULES.filter(function (x) { return x.id === sw.getAttribute('data-rule'); })[0];
        r.on = !r.on;
        window.REL_LOG('治理', r.on ? '开启认证规则' : '暂停认证规则', r.id);
        UI.toast(r.id + ' 规则已' + (r.on ? '开启' : '暂停'));
        rerender();
      });
    });
    root.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { editRule(b.getAttribute('data-edit')); });
    });
    root.querySelector('[data-newrule]').addEventListener('click', newRule);
    root.querySelector('[data-wladd]').addEventListener('click', addWhitelist);
    root.querySelectorAll('[data-wldel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var w = D.WHITELIST.filter(function (x) { return x.id === b.getAttribute('data-wldel'); })[0];
        D.WHITELIST = D.WHITELIST.filter(function (x) { return x.id !== w.id; });
        window.REL_LOG('治理', '移除白名单件号', w.code);
        UI.toast(w.code + ' 已从白名单移除', 'warn');
        rerender();
      });
    });

    function rerender() { window.REL_MODS.m10.render(document.getElementById('content')); }
  });

  function editRule(id) {
    var r = D.RULES.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="form-row"><div class="label">规则名称</div><input class="input" id="er-name" value="' + UI.esc(r.name) + '"></div>' +
      '<div class="form-row"><div class="label">规则说明</div><textarea class="input" id="er-desc" rows="3">' + UI.esc(r.desc) + '</textarea></div>' +
      '<div class="form-row"><div class="label">级别</div><select class="select" id="er-lv"><option' + (r.level === '强制' ? ' selected' : '') + '>强制</option><option' + (r.level === '建议' ? ' selected' : '') + '>建议</option></select></div>';
    var md = UI.modal('编辑规则 · ' + r.id, body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      r.name = md.querySelector('#er-name').value || r.name;
      r.desc = md.querySelector('#er-desc').value || r.desc;
      r.level = md.querySelector('#er-lv').value;
      window.REL_LOG('治理', '编辑认证规则', r.id);
      UI.closeModal();
      UI.toast('规则已保存并即时生效');
      window.REL_MODS.m10.render(document.getElementById('content'));
    });
  }

  function newRule() {
    var body = '<div class="form-row"><div class="label">规则名称</div><input class="input" id="nr-name" placeholder="如：来源多样性规则"></div>' +
      '<div class="form-row"><div class="label">规则说明</div><textarea class="input" id="nr-desc" rows="3"></textarea></div>' +
      '<div class="form-row"><div class="label">级别</div><select class="select" id="nr-lv"><option>强制</option><option>建议</option></select></div>';
    var md = UI.modal('新增认证规则', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var name = (md.querySelector('#nr-name').value || '').trim();
      if (!name) { UI.toast('请填写规则名称', 'warn'); return; }
      D.RULES.push({ id: 'GR-' + String(7 + D.RULES.length).padStart(2, '0'), name: name, desc: md.querySelector('#nr-desc').value || '待补充', on: true, level: md.querySelector('#nr-lv').value, updatedBy: D.PEOPLE[0] });
      window.REL_LOG('治理', '新增认证规则', name);
      UI.closeModal();
      UI.toast('规则已创建并启用');
      window.REL_MODS.m10.render(document.getElementById('content'));
    });
  }

  function addWhitelist() {
    var body = '<div class="form-row"><div class="label">件号</div><input class="input" id="wl-code" placeholder="CP-"></div>' +
      '<div class="form-row"><div class="label">名称</div><input class="input" id="wl-name" placeholder="部件名称"></div>' +
      '<div class="form-row"><div class="label">豁免原因</div><input class="input" id="wl-reason" placeholder="如：多来源一致"></div>';
    var md = UI.modal('新增白名单件号', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 添加</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var code = (md.querySelector('#wl-code').value || '').trim();
      if (!code) { UI.toast('请填写件号', 'warn'); return; }
      D.WHITELIST.push({ id: 'WL-' + String(11 + D.WHITELIST.length).padStart(3, '0'), code: code, name: md.querySelector('#wl-name').value || code, reason: md.querySelector('#wl-reason').value || '人工添加', owner: D.PEOPLE[0], time: Date.now() });
      window.REL_LOG('治理', '新增白名单件号', code);
      UI.closeModal();
      UI.toast(code + ' 已加入白名单');
      window.REL_MODS.m10.render(document.getElementById('content'));
    });
  }
})();
