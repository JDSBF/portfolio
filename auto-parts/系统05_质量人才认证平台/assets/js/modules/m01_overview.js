/* 成均AI · 质量人才认证平台 — M01 认证中心总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;
  var E = window.CERT_ENGINE;

  var st = { trend: 'passRate' };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var total = D.TRENDS.holders[11];
    var pass = D.TRENDS.passRate[11];
    var html = '<div class="page-head"><div><div class="page-title">认证中心总览<span class="tag">ACADEMY</span></div>' +
      '<div class="page-desc">认证人数 · 通过率 · 体系健康 · 学习动态实时滚动 · 有效期倒计时</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>学习引擎运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" data-go="m02"><div class="k">' + UI.icon('shield', 13) + ' 认证总人数</div><div class="v">' + UI.fmtNum(total) + ' <small>人</small></div><div class="d">三级体系覆盖 <span class="up">+12 本月</span></div></div>' +
      '<div class="kpi" data-go="m12"><div class="k">' + UI.icon('graph', 13) + ' 综合通过率</div><div class="v">' + pass + '%</div><div class="d">近 12 月 <span class="up">▲ 2.1%</span></div></div>' +
      '<div class="kpi" data-go="m06"><div class="k">' + UI.icon('cal', 13) + ' 待续证学员</div><div class="v" style="color:var(--amber)">' + D.STUDENTS.filter(function (s) { return s.status === '待续证'; }).length + ' <small>人</small></div><div class="d">需 30 天内完成续证</div></div>' +
      '<div class="kpi" data-go="m05"><div class="k">' + UI.icon('check', 13) + ' 今日通过考核</div><div class="v" id="k-pass">' + E.live.passedToday + ' <small>人次</small></div><div class="d">在线考核 · 即时判分</div></div></div>';

    /* 趋势 + 健康度 */
    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 认证趋势' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['passRate', 'holders', 'examScores'].map(function (k) {
        var lbl = { passRate: '通过率', holders: '认证人数', examScores: '考核均分' }[k];
        return '<button class="filter-chip ' + (st.trend === k ? 'on' : '') + '" data-trend="' + k + '" style="height:24px;font-size:10.5px">' + lbl + '</button>';
      }).join('') + '</div></div>' +
      '<div id="trend-box" style="padding-top:6px">' + trendHtml() + '</div></div>';

    /* 三级认证健康度 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 认证体系健康度</div><div id="cert-health"></div></div>';
    html += '</div>';

    /* 动态流 + 倒计时 */
    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 学习动态流 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（实时滚动）</span></div>' +
      '<div id="act-stream" style="max-height:250px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 认证有效期倒计时</div><div id="countdown-list" style="max-height:250px;overflow-y:auto"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderCertHealth(root);
    renderStream(root);
    renderCountdown(root);

    /* 快捷入口 */
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelectorAll('[data-trend]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.trend = c.getAttribute('data-trend');
        document.getElementById('trend-box').innerHTML = trendHtml();
        var tb = document.getElementById('trend-box');
        root.querySelectorAll('[data-trend]').forEach(function (b) { b.classList.toggle('on', b === c); });
        tb.innerHTML = trendHtml();
      });
    });

    E.on('activity', function () { renderStream(root); });
    E.on('sec', function () { renderCountdown(root); });
  });

  function trendHtml() {
    var data = D.TRENDS[st.trend];
    var title = { passRate: '通过率（%）', holders: '认证人数', examScores: '考核均分（分）' }[st.trend];
    return '<div class="kv" style="margin-bottom:8px"><div class="kk">指标</div><div class="kv-v">' + title + ' · 近 12 月</div></div>' +
      '<div style="display:flex;align-items:flex-end;gap:6px;height:120px;padding:4px 8px">' +
      data.map(function (v, i) {
        var h = st.trend === 'holders' ? (v / 220 * 100) : (st.trend === 'passRate' ? (v / 100 * 100) : (v / 100 * 100));
        return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px" title="' + v + '"><div style="width:100%;background:linear-gradient(180deg,#c084fc,#a855f7);border-radius:4px 4px 0 0;height:' + h + '%"></div><span style="font-size:9px;color:var(--text3)">' + (i + 1) + '</span></div>';
      }).join('') +
      '</div>';
  }

  function renderCertHealth(root) {
    var box = root.querySelector('#cert-health');
    box.innerHTML = D.CERTS.map(function (c) {
      return '<div class="issue-row" data-cert="' + c.id + '" style="cursor:pointer">' +
        '<div style="flex:none;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:rgba(192,132,252,.12);color:#c084fc;border:1px solid rgba(192,132,252,.25);font-size:11px;font-weight:700">' + c.level + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(c.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(c.en) + '</div></div>' +
        '<div style="flex:none;text-align:right"><div style="font-size:12px" class="num">' + c.holders + ' 人</div><div class="sub">通过率 ' + c.passRate + '%</div></div></div>';
    }).join('');
    box.querySelectorAll('[data-cert]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m02'; });
    });
  }

  function renderStream(root) {
    var box = root.querySelector('#act-stream');
    if (!box) return;
    box.innerHTML = D.ACTIVITIES.slice(0, 12).map(function (a) {
      return '<div class="act-item"><span class="tm">' + UI.relTime(a.time) + '</span><span class="who">' + UI.esc(a.who) + '</span><span>' + UI.esc(a.act) + '</span></div>';
    }).join('');
  }

  function renderCountdown(root) {
    var box = root.querySelector('#countdown-list');
    if (!box) return;
    var list = D.STUDENTS.slice().sort(function (a, b) { return a.expire - b.expire; }).slice(0, 6);
    box.innerHTML = list.map(function (s) {
      var d = E.expireDays(s.expire);
      var cls = d < 15 ? 'cd-err' : d < 45 ? 'cd-warn' : 'cd-ok';
      return '<div class="issue-row" data-s="' + s.id + '" style="cursor:pointer">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(s.name) + ' <span class="sub">· ' + s.level + '</span></div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(s.certNo) + '</div></div>' +
        '<div style="flex:none;text-align:right"><div class="countdown ' + cls + '">' + d + ' 天</div><span class="sub">剩余有效期</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m06'; });
    });
  }
})();
