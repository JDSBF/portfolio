/* 成均AI · FDE 质量前置平台 — M10 团队作战面板 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;

  var RACI = {
    rows: ['缺陷发现', '根因分析', '整改实施', '措施验证', '投诉闭环'],
    cols: [
      { name: '驻线 FDE', k: 'FDE' }, { name: '工艺工程师', k: 'PE' },
      { name: '设备工程师', k: 'ME' }, { name: '研发工程师', k: 'RD' },
      { name: '质量主管', k: 'QM' }
    ],
    m: [
      ['R', 'C', 'C', 'I', 'I'],
      ['A', 'C', 'C', 'C', 'C'],
      ['I', 'R', 'R', 'C', 'I'],
      ['C', 'C', 'I', 'R', 'C'],
      ['I', 'I', 'I', 'I', 'A']
    ]
  };
  var SKILL_NAMES = ['四步法分析', 'SPC 判读', '视觉调参', '8D 主导'];

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var ranked = D.TEAM.slice().sort(function (a, b) { return a.resp - b.resp; });
    var maxResp = Math.max.apply(null, D.TEAM.map(function (t) { return t.resp; }));

    var html = '<div class="page-head"><div><div class="page-title">团队作战面板<span class="tag">FDE TEAM</span></div>' +
      '<div class="page-desc">值班 · 响应速度 · 交接班 · 技能矩阵 · RACI 职责</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-ho="1">' + UI.icon('plus', 14) + ' 新建交接班日志</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">在岗 FDE</div><div class="v">' + D.SHIFTS.filter(function (s) { return s.st === '在岗'; }).length + '</div><div class="d">3 线 × 2 班</div></div>' +
      '<div class="kpi"><div class="k">本周平均响应</div><div class="v">87 <small>秒</small></div><div class="d">SLA 目标 180 秒</div></div>' +
      '<div class="kpi"><div class="k">本周闭环</div><div class="v">' + D.TEAM.reduce(function (s, t) { return s + t.closed; }, 0) + '</div><div class="d">人均 ' + Math.round(D.TEAM.reduce(function (s, t) { return s + t.closed; }, 0) / D.TEAM.length) + ' 单</div></div>' +
      '<div class="kpi"><div class="k">交接遗留事件</div><div class="v">3</div><div class="d">已挂接下一班</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr;margin-top:12px">';
    /* 值班表 */
    html += '<div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 今日值班表</div>' +
      '<table class="tbl"><thead><tr><th>产线</th><th>班次</th><th>驻线 FDE</th><th>状态</th></tr></thead><tbody>';
    D.SHIFTS.forEach(function (s) {
      html += '<tr data-shift="' + s.line + s.s + '"><td>' + s.line + ' 线</td><td>' + UI.esc(s.s) + '</td><td>' + UI.esc(s.who) + '</td>' +
        '<td><span class="badge ' + (s.st === '在岗' ? 'green' : 'amber') + '">' + s.st + '</span>' +
        (s.st === '在岗' ? '<button class="btn sm" data-sw="' + s.line + s.s + '" style="margin-left:6px">切换交接中</button>' : '') + '</td></tr>';
    });
    html += '</tbody></table></div>';

    /* 响应排名 + 交接 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 本周响应速度排名（秒）</div>';
    ranked.forEach(function (t, i) {
      html += '<div class="rank-bar"><span class="rk' + (i < 2 ? ' top' : '') + '">' + (i + 1) + '</span>' +
        '<div style="width:86px;font-size:12px">' + UI.esc(t.name) + '</div>' +
        '<div class="rb"><i style="width:' + Math.round(t.resp / maxResp * 100) + '%"></i></div>' +
        '<div class="rv">' + t.resp + ' 秒 · 闭环 ' + t.closed + '</div></div>';
    });
    html += '</div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 交接班日志</div><div style="max-height:150px;overflow-y:auto">';
    D.HANDOVERS.slice(0, 5).forEach(function (h) {
      html += '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(h.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(h.from) + ' → ' + UI.esc(h.to) + ' <span class="sub">· ' + UI.esc(h.line) + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(h.note) + '</div></div></div>';
    });
    html += '</div></div></div></div>';

    /* 技能矩阵 + RACI */
    html += '<div class="grid" style="grid-template-columns:1.3fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 技能矩阵 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击等级格升级）</span></div>' +
      '<table class="tbl"><thead><tr><th>工程师</th>' + SKILL_NAMES.map(function (s) { return '<th style="text-align:center">' + s + '</th>'; }).join('') + '</tr></thead><tbody>';
    D.TEAM.forEach(function (t) {
      html += '<tr><td>' + UI.esc(t.name) + '<div class="sub">' + UI.esc(t.no) + '</div></td>' +
        ['s1', 's2', 's3', 's4'].map(function (sk) {
          var lv = t.skills[sk];
          return '<td style="text-align:center;cursor:pointer" data-skill="' + t.name + '|' + sk + '" title="点击升级">' +
            '<span class="badge ' + (lv >= 5 ? 'green' : lv >= 4 ? 'blue' : 'amber') + '">L' + lv + '</span></td>';
        }).join('') + '</tr>';
    });
    html += '</tbody></table></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' RACI 职责矩阵 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击单元格查看职责）</span></div>' +
      '<table class="tbl matrix-table"><thead><tr><th>环节</th>' + RACI.cols.map(function (c) { return '<th style="font-size:10px">' + UI.esc(c.name) + '</th>'; }).join('') + '</tr></thead><tbody>';
    RACI.rows.forEach(function (r, ri) {
      html += '<tr><td style="text-align:left">' + UI.esc(r) + '</td>' +
        RACI.m[ri].map(function (m, ci) {
          var col = m === 'R' ? 'var(--cyan)' : m === 'A' ? 'var(--amber)' : m === 'C' ? 'var(--text2)' : 'var(--text3)';
          return '<td style="cursor:pointer;color:' + col + ';font-weight:' + (m === 'R' || m === 'A' ? '700' : '400') + '" data-raci="' + ri + '|' + ci + '">' + m + '</td>';
        }).join('') + '</tr>';
    });
    html += '</tbody></table><div style="margin-top:8px;font-size:10.5px;color:var(--text3)">R 执行 · A 负责 · C 参与 · I 知会</div></div>';
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-sw]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var s = D.SHIFTS.filter(function (x) { return x.line + x.s === b.getAttribute('data-sw'); })[0];
        s.st = '交接中';
        window.FDE_LOG('团队', '更新值班状态', s.line + s.s);
        UI.toast(s.who + ' 已切换为交接中');
        window.FDE_MODS.m10.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-ho]').addEventListener('click', function () {
      var md = UI.modal('新建交接班日志',
        '<div class="form-row c2"><div><div class="label">产线</div><select class="select" id="ho-line"><option>A 线</option><option>B 线</option><option>C 线</option></select></div>' +
        '<div><div class="label">接收人</div><select class="select" id="ho-to">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="form-row"><div class="label">交接内容</div><textarea class="input" rows="3" id="ho-note"></textarea></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 提交交接</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        var note = document.getElementById('ho-note').value.trim();
        if (!note) { UI.toast('请填写交接内容', 'warn'); return; }
        D.HANDOVERS.unshift({
          id: 'HO-' + (100 + D.HANDOVERS.length), time: Date.now(), from: D.PEOPLE[0],
          to: document.getElementById('ho-to').value, line: document.getElementById('ho-line').value, note: note
        });
        window.FDE_LOG('团队', '更新交接班日志', 'HO-' + (99 + D.HANDOVERS.length));
        UI.closeModal();
        UI.toast('交接已提交，未闭环事件已挂接下一班');
        window.FDE_MODS.m10.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-skill]').forEach(function (td) {
      td.addEventListener('click', function () {
        var parts = td.getAttribute('data-skill').split('|');
        var t = D.TEAM.filter(function (x) { return x.name === parts[0]; })[0];
        var sk = parts[1];
        if (t.skills[sk] >= 5) { UI.toast('已达最高等级 L5', 'warn'); return; }
        t.skills[sk]++;
        window.FDE_LOG('团队', '技能等级更新', t.name + ' · ' + sk + ' → L' + t.skills[sk]);
        UI.toast(t.name + ' 技能已升级至 L' + t.skills[sk]);
        window.FDE_MODS.m10.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-raci]').forEach(function (td) {
      td.addEventListener('click', function () {
        var parts = td.getAttribute('data-raci').split('|');
        var r = RACI.rows[parseInt(parts[0], 10)];
        var c = RACI.cols[parseInt(parts[1], 10)];
        var m = RACI.m[parseInt(parts[0], 10)][parseInt(parts[1], 10)];
        var desc = { R: '执行者：完成本环节的实际工作', A: '负责者：对结果负责并拥有决定权', C: '参与者：提供输入与协作', I: '知会者：同步结果即可' }[m];
        UI.modal(r + ' · ' + c.name, '<div style="font-size:13px">角色：<b style="color:var(--cyan)">' + m + '</b></div>' +
          '<div style="font-size:12.5px;color:var(--text2);margin-top:8px">' + desc + '</div>',
          '<button class="btn" data-f="c">关闭</button>');
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
  });
})();
