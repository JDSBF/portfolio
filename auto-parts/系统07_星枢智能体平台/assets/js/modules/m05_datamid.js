/* 成均AI · 星枢智能体平台 — M05 数据中台连接 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { status: '全部', type: '全部' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function sources() {
    return D.DATA_SOURCES.filter(function (s) {
      return (st.status === '全部' || s.status === st.status) && (st.type === '全部' || s.type === st.type);
    });
  }

  page('m05', function (root) {
    var arr = sources();
    var html = '<div class="page-head"><div><div class="page-title">数据中台连接<span class="tag">DATA HUB</span></div>' +
      '<div class="page-desc">企业数据中台 · 15 个数据源接入 · 连接状态与字段映射统一治理</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-connect>' + UI.icon('link', 14) + ' 接入数据源</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">数据源总数</div><div class="v">15</div><div class="d">覆盖 8 类存储</div></div>' +
      '<div class="kpi"><div class="k">已连接</div><div class="v" style="color:var(--green)">' + D.DATA_SOURCES.filter(function (s) { return s.status === '已连接'; }).length + '</div><div class="d">异常 ' + D.DATA_SOURCES.filter(function (s) { return s.status === '异常'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">映射字段总数</div><div class="v num">' + D.DATA_SOURCES.reduce(function (s, x) { return s + x.fields; }, 0) + '</div><div class="d">统一标准命名</div></div>' +
      '<div class="kpi"><div class="k">数据总量</div><div class="v num">' + UI.fmtNum(D.DATA_SOURCES.reduce(function (s, x) { return s + x.rows; }, 0)) + '</div><div class="d">行 · 私有域内</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      ['全部', '已连接', '异常', '未连接'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') +
      '<select class="select" style="max-width:140px" data-ty><option>全部</option>' + ['关系数据库', '接口服务', '对象存储', '消息队列', '数据仓库', '时序库', '文档库', '实时流'].map(function (t) { return '<option' + (st.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span><span class="badge gray">' + arr.length + ' 个</span></div>';

    html += '<table class="tbl"><thead><tr><th>数据源</th><th>类型</th><th>地址</th><th>字段</th><th>数据等级</th><th>状态</th><th>同步</th><th>操作</th></tr></thead><tbody>';
    arr.forEach(function (s) {
      html += '<tr data-src="' + s.id + '"><td><b>' + UI.esc(s.name) + '</b><div class="mono sub">' + UI.esc(s.id) + '</div></td>' +
        '<td>' + UI.esc(s.type) + '</td><td class="mono">' + UI.esc(s.host) + '</td>' +
        '<td class="num">' + s.fields + '</td><td>' + UI.statusBadge(s.level) + '</td>' +
        '<td>' + UI.statusBadge(s.status) + '</td><td class="num">' + UI.relTime(s.sync) + '</td>' +
        '<td><button class="btn sm" data-map="' + s.id + '">字段映射</button>' +
        '<button class="btn sm" data-conn="' + s.id + '" style="margin-left:4px">' + (s.status === '已连接' ? '断开' : '连接') + '</button></td></tr>';
    });
    html += '</tbody></table>';

    root.innerHTML = html;

    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); renderSelf(); }); });
    root.querySelector('[data-ty]').addEventListener('change', function (e) { st.type = e.target.value; renderSelf(); });
    root.querySelectorAll('[data-src]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openSource(tr.getAttribute('data-src')); });
    });
    root.querySelectorAll('[data-map]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openMapping(b.getAttribute('data-map')); });
    });
    root.querySelectorAll('[data-conn]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var s = D.DATA_SOURCES.filter(function (x) { return x.id === b.getAttribute('data-conn'); })[0];
        s.status = s.status === '已连接' ? '未连接' : '已连接';
        s.sync = Date.now();
        window.STAR_LOG('中台', '切换数据源连接', s.id + ' → ' + s.status);
        window.STAR_NOTIFY('中台', '数据源 ' + s.name + ' 状态变更为 ' + s.status);
        UI.toast(s.name + ' 已' + s.status);
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });
    root.querySelector('[data-connect]').addEventListener('click', function () {
      var md = UI.modal('接入数据源',
        '<div class="form-row"><div class="label">数据源名称</div><input class="input" id="ds-name" placeholder="例如：研发图数据库"></div>' +
        '<div class="form-row"><div class="label">类型</div><select class="select" id="ds-type">' + ['关系数据库', '接口服务', '对象存储', '消息队列', '数据仓库', '时序库', '文档库', '实时流'].map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row"><div class="label">数据等级</div><select class="select" id="ds-level"><option>私有</option><option>共享</option><option>出境</option></select></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>接入并校验</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        var name = document.getElementById('ds-name').value.trim() || '未命名数据源';
        var id = 'DS-' + (600 + D.DATA_SOURCES.length);
        D.DATA_SOURCES.push({ id: id, name: name, type: document.getElementById('ds-type').value, host: 'sr-' + (900 + D.DATA_SOURCES.length) + '.hz.cjnet', status: '已连接', fields: 24, level: document.getElementById('ds-level').value, rows: 120000, sync: Date.now(), owner: D.PEOPLE[0] });
        window.STAR_LOG('中台', '接入数据源', id);
        window.STAR_NOTIFY('中台', '数据源 ' + name + ' 接入成功并通过连接校验');
        UI.closeModal();
        UI.toast('数据源 ' + name + ' 已接入');
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });

    function renderSelf() { window.STAR_MODS.m05.render(document.getElementById('content')); }
  });

  function openSource(id) {
    var s = D.DATA_SOURCES.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    UI.drawer(s.name,
      '<div class="kv"><div class="kk">数据源</div><div class="kv-v">' + UI.esc(s.name) + ' · ' + UI.esc(s.type) + '</div>' +
      '<div class="kk">地址</div><div class="kv-v mono">' + UI.esc(s.host) + '</div>' +
      '<div class="kk">数据等级</div><div class="kv-v">' + UI.statusBadge(s.level) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(s.owner) + '</div>' +
      '<div class="kk">数据量</div><div class="kv-v num">' + UI.fmtNum(s.rows) + ' 行</div>' +
      '<div class="kk">最近同步</div><div class="kv-v">' + UI.relTime(s.sync) + '</div></div>',
      '<button class="btn" data-c>关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }

  function openMapping(id) {
    var s = D.DATA_SOURCES.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var fields = ['设备编码', '设备名称', '所属产线', '运行状态', '工艺参数', '时间戳', '批次号', '操作人'];
    var stds = ['device_code', 'device_name', 'line_code', 'run_status', 'process_param', 'event_time', 'batch_no', 'operator'];
    var body = '<div class="page-desc" style="margin-bottom:10px">原始字段 → 平台标准字段（' + UI.esc(s.name) + ' · 已映射 ' + s.fields + ' 项）</div>' +
      '<table class="tbl"><thead><tr><th>原始字段</th><th>标准字段</th><th>类型</th><th>状态</th></tr></thead><tbody>' +
      fields.map(function (f, i) {
        return '<tr data-f="' + i + '"><td class="mono">' + f + '</td><td class="mono">' + stds[i] + '</td><td>' + ['VARCHAR', 'VARCHAR', 'VARCHAR', 'INT', 'FLOAT', 'TIMESTAMP', 'VARCHAR', 'VARCHAR'][i] + '</td>' +
          '<td>' + UI.statusBadge(i % 4 === 0 ? '待审核' : '已映射') + '</td></tr>';
      }).join('') + '</tbody></table>';
    var d = UI.drawer('字段映射 · ' + s.name, body, '<button class="btn" data-c>关闭</button><button class="btn primary" data-save>保存映射</button>', 560);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-save]').addEventListener('click', function () {
      window.STAR_LOG('中台', '保存字段映射', s.id);
      UI.toast('字段映射已保存');
      UI.closeDrawer();
    });
    d.querySelectorAll('[data-f]').forEach(function (tr) {
      tr.addEventListener('click', function () { UI.toast('字段 ' + tr.querySelector('td').textContent + ' 映射已选中', 'warn'); });
    });
  }
})();
