/* 成均AI · FDE 质量前置平台 — M03 AI 视觉检测 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { fs: '全部', th: 90, falseRate: 0.4, detectRate: 99.2 };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var vision = D.VISION.filter(function (v) {
      if (st.fs === '缺陷' && v.ok) return false;
      if (st.fs === '合格' && !v.ok) return false;
      return true;
    });
    var html = '<div class="page-head"><div><div class="page-title">AI 视觉检测<span class="tag">VISION</span></div>' +
      '<div class="page-desc">3 个视觉工位全检 · 检出流实时滚动 · 低置信度人工复核 · 检出率实时重算</div></div>' +
      '<div class="page-actions"><button class="btn" data-set="1">' + UI.icon('edit', 14) + ' 阈值配置</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">今日检出量</div><div class="v" id="v-count">' + UI.fmtNum(E.live.visionCount) + '</div><div class="d">3 工位全检累计</div></div>' +
      '<div class="kpi"><div class="k">检出率</div><div class="v" id="v-detect">' + st.detectRate.toFixed(1) + '%</div><div class="d">改造前 85%</div></div>' +
      '<div class="kpi"><div class="k">误报率</div><div class="v" id="v-false">' + st.falseRate.toFixed(1) + '%</div><div class="d">改造前 3.1%</div></div>' +
      '<div class="kpi"><div class="k">平均置信度</div><div class="v">97.6%</div><div class="d">复核阈值 ' + st.th + '%</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    /* 检出流 */
    html += '<div class="card"><div class="card-title">' + UI.icon('eye', 14) + ' 实时检出流' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '合格', '缺陷'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<div id="vision-list" style="max-height:430px;overflow-y:auto">' + visionHtml(vision) + '</div></div>';

    /* 复核队列 + 对比 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 误报复核队列 <span class="badge amber">' + D.AGENT_REVIEW.length + ' 待复核</span></div>' +
      '<div style="max-height:200px;overflow-y:auto">';
    D.AGENT_REVIEW.forEach(function (r) {
      html += '<div class="issue-row" data-rv="' + r.id + '">' +
        '<span class="conf-badge" style="flex:none">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.type) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.evId) + ' · ' + UI.esc(r.agent) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        '<button class="btn sm primary" data-rvok="' + r.id + '">真缺陷</button>' +
        '<button class="btn sm" data-rvno="' + r.id + '">误报</button></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 改造前后对比</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      '<div class="metric-box"><div class="mk">传统检测 · 检出率</div><div class="mv" style="color:var(--text3)">85.0%</div><div class="mk" style="margin-top:6px">误报率</div><div class="mv" style="font-size:12px;color:var(--text3)">3.1%</div></div>' +
      '<div class="metric-box" style="border-color:rgba(34,211,238,.4)"><div class="mk">AI 视觉 · 检出率</div><div class="mv" style="color:var(--cyan)">99.2%</div><div class="mk" style="margin-top:6px">误报率</div><div class="mv" style="font-size:12px;color:var(--cyan)">0.4%</div></div></div>' +
      '<div style="margin-top:10px;font-size:11px;color:var(--text3);line-height:1.7">升级后缺陷拦截提升 14.2 个百分点，误报下降 2.7 个百分点；检出缺陷自动生成事件进入事件台。</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 检测项配置</div>' +
      '<div style="font-size:12px;color:var(--text2);line-height:1.9">' +
      '<div>· 密封圈位置与变形（A04）</div><div>· 表面划伤 / 气孔（A04 / B04 / C04）</div><div>· 缺件与装配完整性（B04）</div><div>· 绕组外观与焊点（C04）</div>' +
      '<div style="margin-top:6px;color:var(--text3)">置信度阈值 ' + st.th + '%：低于阈值自动进入人工复核队列</div></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.FDE_MODS.m03.render(document.getElementById('content')); });
    });
    root.querySelector('[data-set]').addEventListener('click', function () {
      var md = UI.modal('视觉检测配置', '<div class="form-row"><div class="label">复核置信度阈值（%）</div><input class="input num" type="number" id="v-th" value="' + st.th + '"></div>' +
        '<div class="form-row"><div class="label">缺陷类型库（逗号分隔）</div><textarea class="input" rows="3" id="v-types">密封圈偏位, 表面划伤, 气孔, 缺件, 焊点不良</textarea></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存配置</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        st.th = parseInt(document.getElementById('v-th').value, 10) || 90;
        window.FDE_LOG('视觉', '编辑智能体置信度阈值', st.th + '%');
        UI.closeModal();
        UI.toast('阈值已保存并同步至 3 个视觉工位');
        window.FDE_MODS.m03.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-rvok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-rvok'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== r.id; });
        var ev = D.EVENTS.filter(function (x) { return x.id === r.evId; })[0];
        if (ev) { ev.status = '响应中'; ev.owner = D.PEOPLE[0]; }
        st.detectRate = Math.min(100, st.detectRate + 0.1);
        st.falseRate = Math.max(0, st.falseRate - 0.05);
        window.FDE_LOG('视觉', '复核确认真缺陷', r.evId);
        UI.toast('已确认真缺陷，事件进入响应');
        window.FDE_REFRESH_BADGES();
        window.FDE_MODS.m03.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-rvno]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-rvno'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== r.id; });
        st.falseRate = Math.min(2, st.falseRate + 0.05);
        window.FDE_LOG('视觉', '复核确认误报', r.evId);
        UI.toast('已确认误报，误报率重算');
        window.FDE_REFRESH_BADGES();
        window.FDE_MODS.m03.render(document.getElementById('content'));
      });
    });

    E.on('vision', function () {
      var list = root.querySelector('#vision-list');
      var cnt = root.querySelector('#v-count');
      if (cnt) cnt.textContent = UI.fmtNum(E.live.visionCount);
      if (list && st.fs !== '缺陷') {
        list.innerHTML = visionHtml(D.VISION.slice(0, 60));
      }
    });
  });

  function visionHtml(list) {
    return list.map(function (v, i) {
      var stn = D.STATIONS.filter(function (s) { return s.id === v.st; })[0];
      var isNew = i === 0;
      return '<div class="vision-row' + (isNew ? '" style="background:rgba(14,165,233,.06)' : '"') + (v.ok ? '' : ' data-def="1"') + '>' +
        '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:44px">' + UI.relTime(v.time) + '</span>' +
        '<span class="thumb' + (v.ok ? '' : ' def') + '">' + (v.ok ? UI.icon('okc', 16) : UI.icon('warn', 16)) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + (v.ok ? '合格' : '<span style="color:var(--red)">' + UI.esc(v.item) + '</span>') +
        ' <span class="sub">· ' + (stn ? UI.esc(stn.name) : v.st) + '</span></div>' +
        '<div style="font-size:10px;color:var(--text3)">' + (v.ok ? '放行' : '拦截 · 已关联事件') + '</div></div>' +
        '<span class="conf-badge">' + v.conf + '%</span></div>';
    }).join('');
  }
})();
