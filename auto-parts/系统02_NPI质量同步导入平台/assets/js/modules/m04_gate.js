/* 成均AI · NPI 质量同步导入平台 — M04 阶段门评审 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;
  var E = window.NPI_ENGINE;

  var st = { checks: {}, reviews: [
    { id: 'RV-26', proj: 'NPI-2606', gate: 'G4', by: '王成均', at: Date.now() - 5 * 86400e3, rs: '附条件', note: '附条件：包装验证报告 5 日内补齐' },
    { id: 'RV-25', proj: 'NPI-2609', gate: 'G3', by: '陈曦', at: Date.now() - 16 * 86400e3, rs: '放行', note: '过程能力达标，同意进入试产' },
    { id: 'RV-24', proj: 'NPI-2608', gate: 'G2', by: '李建平', at: Date.now() - 30 * 86400e3, rs: '放行', note: 'DV 全部通过，设计冻结' }
  ] };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }

  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m04', function (root) {
    var p = curProj();
    var gateKey = p.gm.split(' ')[0];
    var items = D.GATE_ITEMS[gateKey];
    var checked = st.checks[p.id + gateKey] || new Set();

    var html = '<div class="page-head"><div><div class="page-title">阶段门评审<span class="tag">STAGE-GATE</span></div>' +
      '<div class="page-desc">G1 立项 → G5 量产放行 · 清单 100% 确认方可评审 · 三态结论留痕</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>当前门：' + UI.esc(p.gm) + '</span></div></div>';

    /* 门廊 */
    html += '<div class="card" style="margin-bottom:12px"><div class="gate-row">';
    D.GATES.forEach(function (g) {
      var gi = parseInt(g.no.slice(1), 10);
      var cls = gi < p.gate || p.status === '已量产' ? 'done' : gi === p.gate ? 'on' : '';
      if (gi === p.gate && p.risk === '高') cls += ' block';
      var dot = gi < p.gate || p.status === '已量产' ? '#34d399' : gi === p.gate ? '#a5b4fc' : '#5f7284';
      html += '<div class="gate ' + cls + '" data-g="' + g.no + '">' +
        '<div style="display:flex;align-items:center;gap:6px"><span class="gdot" style="background:' + dot + ';box-shadow:0 0 6px ' + dot + '"></span>' +
        '<span class="gn" style="color:' + dot + '">' + g.no + '</span></div>' +
        '<div class="gt">' + UI.esc(g.name) + ' · ' + UI.esc(g.desc) + '</div>' +
        '<div class="gs">' + (gi < p.gate || p.status === '已量产' ? '<span class="badge green">已通过</span>' : gi === p.gate ? '<span class="badge blue">当前门</span>' : '<span class="badge gray">未到</span>') + '</div></div>';
    });
    html += '</div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr">';
    /* 清单 */
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' ' + gateKey + ' 检查清单 <span class="badge blue" style="margin-left:6px" id="ck-n">' + checked.size + ' / ' + items.length + '</span>' +
      '<span class="more" data-clear="1" style="color:var(--text3)">重置勾选</span></div>' +
      '<div id="ck-list">' + items.map(function (it, i) {
        var on = checked.has(i);
        return '<div class="quiz-opt' + (on ? ' on' : '') + '" data-ck="' + i + '">' +
          '<span style="color:' + (on ? 'var(--green)' : 'var(--text3)') + '">' + UI.icon(on ? 'okc' : 'info', 15) + '</span>' +
          '<span style="flex:1">' + (i + 1) + '. ' + UI.esc(it) + '</span>' +
          '<span class="badge ' + (on ? 'green' : 'gray') + '">' + (on ? '已确认' : '待确认') + '</span></div>';
      }).join('') + '</div>' +
      '<button class="btn primary" style="width:100%;height:36px;margin-top:12px" data-review="1" ' + (checked.size < items.length ? 'disabled' : '') + '>' +
      UI.icon('shield', 14) + (checked.size < items.length ? ' 清单确认 ' + checked.size + '/' + items.length + '（未达 100%，禁止评审）' : ' 提交评审（清单 100% 确认）') + '</button></div>';

    /* 评审记录 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 评审记录（近 30 天）</div><div style="max-height:420px;overflow-y:auto">';
    st.reviews.forEach(function (r) {
      var rsCls = r.rs === '放行' ? 'green' : r.rs === '附条件' ? 'amber' : 'red';
      html += '<div class="issue-row" style="cursor:default"><span class="badge violet" style="flex:none">' + UI.esc(r.gate) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.proj) + ' · ' + UI.esc(r.by) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3);margin-top:2px">' + UI.esc(r.note) + '</div></div>' +
        '<span class="badge ' + rsCls + '" style="flex:none">' + r.rs + '</span></div>';
    });
    html += '</div></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-ck]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(el.getAttribute('data-ck'), 10);
        var set = st.checks[p.id + gateKey] || (st.checks[p.id + gateKey] = new Set());
        if (set.has(i)) set.delete(i); else set.add(i);
        window.NPI_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-clear]').addEventListener('click', function () {
      st.checks[p.id + gateKey] = new Set();
      window.NPI_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelector('[data-review]').addEventListener('click', function () { openReview(p, gateKey, items); });
    root.querySelectorAll('[data-g]').forEach(function (g) {
      g.addEventListener('click', function () {
        var no = g.getAttribute('data-g');
        UI.toast(no + ' · ' + D.GATES.filter(function (x) { return x.no === no; })[0].name);
      });
    });
  });

  function openReview(p, gateKey, items) {
    var body = '<div class="form-row"><div class="label">评审意见</div><textarea class="input" rows="3" id="rv-note" placeholder="记录评审结论与要求…"></textarea></div>' +
      '<div class="form-row"><div class="label">附条件放行条件与期限（选择"附条件"时必填）</div><input class="input" id="rv-cond" placeholder="如：包装验证报告 5 日内补齐"></div>';
    var md = UI.modal(p.id + ' · ' + gateKey + ' 评审', body,
      '<button class="btn danger" data-f="no">' + UI.icon('x', 14) + ' 拒绝</button>' +
      '<button class="btn" data-f="cond">' + UI.icon('warn', 14) + ' 附条件放行</button>' +
      '<button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 放行</button>');
    function doRs(rs) {
      var note = md.querySelector('#rv-note').value.trim();
      var cond = md.querySelector('#rv-cond').value.trim();
      if (rs === '附条件' && !cond) { UI.toast('附条件放行必须填写条件与期限', 'warn'); return; }
      if (rs === '拒绝' && !note) { UI.toast('拒绝必须填写评审意见', 'warn'); return; }
      st.reviews.unshift({ id: 'RV-' + (27 + st.reviews.length), proj: p.id, gate: gateKey, by: D.PEOPLE[0], at: Date.now(), rs: rs, note: note || (rs === '附条件' ? cond : '—') });
      if (rs !== '拒绝') {
        if (p.gate < 5) {
          p.gate++;
          p.gm = 'G' + p.gate + ' ' + D.GATES[p.gate - 1].name;
          p.progress = Math.min(100, p.gate * 20 + (p.gate === 5 ? 0 : 5));
        }
        if (rs === '附条件') p.risk = '中';
      }
      window.NPI_LOG('阶段门', gateKey + ' 评审' + rs, p.id);
      st.checks[p.id + gateKey] = new Set();
      UI.closeModal();
      UI.toast(p.id + ' ' + gateKey + ' 评审结论：' + rs + (rs !== '拒绝' ? '，项目推进至 ' + p.gm : '，退回整改'));
      window.NPI_REFRESH_BADGES();
      window.NPI_MODS.m04.render(document.getElementById('content'));
    }
    md.querySelector('[data-f="ok"]').addEventListener('click', function () { doRs('放行'); });
    md.querySelector('[data-f="cond"]').addEventListener('click', function () { doRs('附条件'); });
    md.querySelector('[data-f="no"]').addEventListener('click', function () { doRs('拒绝'); });
  }
})();
