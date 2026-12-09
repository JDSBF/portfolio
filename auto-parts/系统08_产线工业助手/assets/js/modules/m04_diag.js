/* 成均AI · 产线工业助手 — M04 设备故障诊断 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { sel: null, done: {} };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var open = D.FAULTS.filter(function (f) { return f.status === '处理中'; });
    var html = '<div class="page-head"><div><div class="page-title">设备故障诊断<span class="tag">FAULT DIAGNOSIS</span></div>' +
      '<div class="page-desc">报警码 → 排查路径步骤卡 → 历史案例关联 · 20 个故障案例可追溯</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new>' + UI.icon('search', 14) + ' 输入报警码诊断</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">故障案例总数</div><div class="v">20</div><div class="d">已闭环 ' + D.FAULTS.filter(function (f) { return f.status === '已闭环'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">处理中</div><div class="v" style="color:var(--amber)">' + open.length + '</div><div class="d">排查进行中</div></div>' +
      '<div class="kpi"><div class="k">平均诊断耗时</div><div class="v">18 <small>分钟</small></div><div class="d">较人工缩短 62%</div></div></div>';

    html += '<div style="display:grid;grid-template-columns:340px 1fr;gap:12px;margin-top:12px">';
    html += '<div class="session-list" style="height:calc(100vh - 300px);min-height:420px"><div class="chat-head"><span>故障案例</span></div><div style="flex:1;overflow-y:auto;padding:8px">' +
      D.FAULTS.map(function (f) {
        return '<div class="session-item' + (st.sel === f.id ? ' on' : '') + '" data-sel="' + f.id + '"><div class="t mono" style="color:var(--amber)">' + UI.esc(f.alarm) + '</div>' +
          '<div class="s">' + UI.esc(f.device) + ' · ' + UI.esc(f.status) + '</div></div>';
      }).join('') + '</div></div>';

    html += '<div id="diag-pane"></div>';
    html += '</div>';

    root.innerHTML = html;
    if (!st.sel) st.sel = D.FAULTS[0].id;
    renderPane(root);

    root.querySelectorAll('[data-sel]').forEach(function (el) {
      el.addEventListener('click', function () { st.sel = el.getAttribute('data-sel'); renderPane(root); });
    });
    root.querySelector('[data-new]').addEventListener('click', openDiagInput);
  });

  function renderPane(root) {
    var pane = root.querySelector('#diag-pane');
    var f = D.FAULTS.filter(function (x) { return x.id === st.sel; })[0];
    if (!f) { pane.innerHTML = UI.empty('选择左侧故障案例'); return; }
    var related = D.FAULTS.filter(function (x) { return x.id !== f.id && x.device === f.device; }).slice(0, 3);
    var html = '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 诊断会话 · ' + UI.esc(f.alarm) +
      '<span style="margin-left:8px">' + UI.statusBadge(f.status) + '</span></div>' +
      '<div class="kv" style="grid-template-columns:88px 1fr"><div class="kk">设备</div><div class="kv-v">' + UI.esc(f.device) + '</div>' +
      '<div class="kk">现象</div><div class="kv-v">' + UI.esc(f.desc) + '</div>' +
      '<div class="kk">根因方向</div><div class="kv-v">' + UI.esc(f.cause) + '</div></div>' +
      '<div class="sec-title">排查路径（点击步骤标记完成）</div>';
    f.steps.forEach(function (s, i) {
      var d = st.done[f.id + '-' + i];
      html += '<div class="step-card' + (d ? ' done' : '') + '" data-step="' + f.id + '|' + i + '"><div class="st-ic">' + (d ? UI.icon('check', 14) : (i + 1)) + '</div>' +
        '<div class="st-body"><div class="st-t">' + (i + 1) + '. ' + UI.esc(s.t) + '</div><div class="st-d">' + UI.esc(s.d) + '</div></div>' +
        (d ? '<span class="badge green">已完成</span>' : '<span class="badge gray">待排查</span>') + '</div>';
    });
    html += '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 历史案例关联</div>' +
      (related.length ? related.map(function (r) {
        return '<div class="issue-row" data-rel="' + r.id + '" style="cursor:pointer"><span class="mono" style="color:var(--amber)">' + UI.esc(r.alarm) + '</span>' +
          '<div style="flex:1"><div style="font-size:12.5px">' + UI.esc(r.cause) + '</div><div class="sub">' + UI.esc(r.device) + ' · ' + UI.relTime(r.time) + '</div></div>' +
          '<button class="btn sm" data-copy>' + UI.icon('copy', 12) + ' 复用排查</button></div>';
      }).join('') : UI.empty('暂无同设备历史案例')) +
      '<div class="sec-title">知识文档溯源</div>' +
      '<span class="cite-tag" data-doc="' + f.related + '">' + UI.esc(f.related) + '</span> 关联知识文档</div>';

    pane.innerHTML = html;

    pane.querySelectorAll('[data-step]').forEach(function (el) {
      el.addEventListener('click', function () {
        var parts = el.getAttribute('data-step').split('|');
        var key = parts[0] + '-' + parts[1];
        st.done[key] = !st.done[key];
        var all = f.steps.every(function (s, i) { return st.done[f.id + '-' + i]; });
        if (all && f.status === '处理中') { f.status = '已闭环'; f.resolved = Date.now(); window.COP_NOTIFY('诊断', '故障案例 ' + f.id + ' 排查完成已闭环'); }
        window.COP_LOG('诊断', '更新排查步骤', f.id);
        renderPane(root);
        window.COP_REFRESH_BADGES();
      });
    });
    pane.querySelectorAll('[data-rel]').forEach(function (row) {
      row.addEventListener('click', function () {
        st.sel = row.getAttribute('data-rel');
        renderPane(root);
      });
    });
    pane.querySelector('[data-doc]').addEventListener('click', function () { location.hash = '#/m06'; });
  }

  function openDiagInput() {
    var md = UI.modal('输入报警码诊断',
      '<div class="form-row"><div class="label">报警码</div><input class="input mono" id="dg-code" placeholder="例如：E301"></div>' +
      '<div class="form-row"><div class="label">设备 / 工位</div><select class="select" id="dg-st">' + D.STATIONS.map(function (s) { return '<option>' + s.name + '</option>'; }).join('') + '</select></div>',
      '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>' + UI.icon('send', 14) + ' 开始诊断</button>');
    document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-ok]').addEventListener('click', function () {
      var code = document.getElementById('dg-code').value.trim() || 'E301';
      var stn = document.getElementById('dg-st').value;
      var id = 'FC-' + (600 + D.FAULTS.length);
      D.FAULTS.unshift({ id: id, alarm: code + ' ' + ['扭矩离散超限', '压力越限', '气密泄漏超差'][D.FAULTS.length % 3], device: stn, desc: '报警触发，正在建立诊断会话', cause: '待定位', status: '处理中', time: Date.now(), owner: D.PEOPLE[0], related: 'KD-401', resolved: null, steps: [
        { t: '确认报警码与发生频次', d: '读取历史报警曲线' },
        { t: '检查关联工艺参数', d: '核对实时值与控制限' },
        { t: '定位根因方向', d: '检索知识库相似案例' },
        { t: '给出处置建议', d: '输出检修建议并生成报告' }
      ] });
      st.sel = id;
      window.COP_LOG('诊断', '建立诊断会话', id);
      UI.closeModal();
      UI.toast('诊断会话已建立，开始排查');
      window.COP_REFRESH_BADGES();
      window.COP_MODS.m04.render(document.getElementById('content'));
    });
  }
})();
