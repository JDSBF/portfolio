/* 成均AI · 大模型底座接入中心 — M04 路由策略 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;
  var E = window.LLM_ENGINE;

  D.ROUTING_RULES = D.ROUTING_RULES || [
    { id: 'RULE-01', name: '延迟优先路由', desc: 'P95 低于 400ms 底座优先承载', target: 'P95 < 400ms', on: true, hits: 41200 },
    { id: 'RULE-02', name: '成本优先路由', desc: '非涉密场景优先低单价底座', target: '单价升序', on: true, hits: 28400 },
    { id: 'RULE-03', name: '涉密锁定路由', desc: '涉密场景仅允许私有云底座', target: '私有云节点', on: true, hits: 9600 },
    { id: 'RULE-04', name: '主备自动切换', desc: '主底座成功率 < 98% 自动切备', target: '成功率阈值', on: true, hits: 38 },
    { id: 'RULE-05', name: '熔断保护', desc: '5 分钟内失败率 > 10% 触发熔断', target: '失败率阈值', on: true, hits: 7 },
    { id: 'RULE-06', name: '配额限流调度', desc: '部门配额使用 > 90% 自动限流', target: '配额阈值', on: false, hits: 0 }
  ];
  var DEGRADE = [
    { lv: '一级', name: '备基座承载', desc: '主底座异常时，请求无缝切换至备基座', base: 'LLM-02 / LLM-04', on: true },
    { lv: '二级', name: '边缘轻量兜底', desc: '全线拥塞时，长尾短文本请求下沉边缘基座', base: 'LLM-04', on: true },
    { lv: '三级', name: '缓存应答 + 排队', desc: '极端情况下命中语义缓存或进入有界队列', base: '语义缓存', on: true }
  ];

  var st = { filter: 'ALL', page: 1, per: 10, live: false };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">路由策略<span class="tag">ROUTING</span></div>' +
      '<div class="page-desc">自动路由规则 · 降级策略 · 路由日志流</div></div>' +
      '<div class="page-actions"><button class="btn primary" id="r-add">' + UI.icon('plus', 13) + ' 新增规则</button>' +
      '<label class="filter-chip" id="r-live" style="cursor:pointer">' + UI.icon('refresh', 12) + ' 实时滚动</label></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-bottom:12px">';
    /* 自动路由规则 */
    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 自动路由规则 <span class="sub" style="color:var(--text3);font-weight:400">（点击规则编辑）</span></div><div id="rules-list"></div></div>';
    /* 降级策略 */
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 降级策略</div><div id="deg-list"></div></div>';
    html += '</div>';

    /* 路由日志 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 路由日志（' + D.ROUTES.length + ' 条）' +
      ['ALL', '成功', '降级', '失败', '熔断'].map(function (f) {
        return '<span class="filter-chip ' + (st.filter === f ? 'on' : '') + '" style="margin-left:5px" data-sf="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</span>';
      }).join('') + '</div><div id="routes-table"></div><div id="routes-pager"></div></div>';

    root.innerHTML = html;
    renderRules(root);
    renderDeg(root);
    renderRoutes(root);

    root.querySelector('#r-add').addEventListener('click', function () { editRule(null, root); });
    root.querySelector('#r-live').addEventListener('click', function () {
      st.live = !st.live;
      root.querySelector('#r-live').classList.toggle('on', st.live);
      UI.toast(st.live ? '路由日志实时滚动已开启' : '路由日志实时滚动已关闭');
    });
    root.querySelectorAll('[data-sf]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-sf'); st.page = 1; renderRoutes(root); });
    });
    E.on('route', function () { if (st.live) { st.filter = 'ALL'; renderRoutes(root); } });
  });

  function renderRules(root) {
    var box = root.querySelector('#rules-list');
    if (!box) return;
    box.innerHTML = D.ROUTING_RULES.map(function (r) {
      return '<div class="issue-row" style="cursor:pointer" data-r="' + r.id + '">' +
        '<span class="badge ' + (r.on ? 'green' : 'gray') + '" style="flex:none">' + (r.on ? '生效' : '停用') + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.name) + ' <span class="mono sub">' + UI.esc(r.id) + '</span></div>' +
        '<div class="sub">' + UI.esc(r.desc) + '</div></div>' +
        '<span class="mono" style="font-size:10px;color:var(--text3);flex:none">命中 ' + UI.fmtNum(r.hits) + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-r]').forEach(function (el) {
      el.addEventListener('click', function () {
        var r = D.ROUTING_RULES.filter(function (x) { return x.id === el.getAttribute('data-r'); })[0];
        editRule(r, root);
      });
    });
  }

  function renderDeg(root) {
    var box = root.querySelector('#deg-list');
    if (!box) return;
    box.innerHTML = DEGRADE.map(function (d) {
      return '<div class="sim-row" style="cursor:pointer" data-d="' + d.lv + '">' +
        '<span class="sim-pct" style="color:#60a5fa">' + d.lv + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(d.name) + '</div>' +
        '<div class="sub">' + UI.esc(d.desc) + '</div><div class="mono" style="font-size:10px;color:var(--text3);margin-top:3px">' + UI.esc(d.base) + '</div></div>' +
        '<span class="badge ' + (d.on ? 'green' : 'gray') + '">' + (d.on ? '启用' : '停用') + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-d]').forEach(function (el) {
      el.addEventListener('click', function () {
        var d = DEGRADE.filter(function (x) { return x.lv === el.getAttribute('data-d'); })[0];
        d.on = !d.on;
        window.LLM_LOG('路由策略', (d.on ? '启用' : '停用') + '降级策略', d.lv + ' 级');
        UI.toast(d.lv + ' 级降级策略' + (d.on ? ' 已启用' : ' 已停用'));
        renderDeg(root);
      });
    });
  }

  function filtered() {
    return D.ROUTES.filter(function (r) { return st.filter === 'ALL' || r.status === st.filter; });
  }

  function renderRoutes(root) {
    var box = root.querySelector('#routes-table');
    if (!box) return;
    var arr = filtered();
    var pages = Math.max(1, Math.ceil(arr.length / st.per));
    if (st.page > pages) st.page = pages;
    var start = (st.page - 1) * st.per;
    var rows = arr.slice(start, start + st.per);
    var html = '<table class="tbl"><thead><tr><th>单号</th><th>路由路径</th><th>场景 / 应用</th><th>原因</th><th>延迟</th><th>状态</th><th>时间</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr data-rt="' + r.id + '" style="cursor:pointer"><td class="mono">' + UI.esc(r.id) + '</td>' +
        '<td class="mono">' + UI.esc(r.from) + ' → ' + UI.esc(r.to) + '</td>' +
        '<td>' + UI.esc(r.sceneName) + ' · ' + UI.esc(r.app) + '</td>' +
        '<td>' + UI.esc(r.reason) + '</td><td class="mono">' + UI.esc(r.latency) + '</td>' +
        '<td>' + (r.status === '成功' ? '<span class="badge green">成功</span>' : r.status === '降级' ? '<span class="badge amber">降级</span>' : r.status === '失败' ? '<span class="badge red">失败</span>' : '<span class="badge violet">熔断</span>') + '</td>' +
        '<td class="sub">' + UI.relTime(r.time) + '</td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-rt]').forEach(function (el) {
      el.addEventListener('click', function () {
        var r = D.ROUTES.filter(function (x) { return x.id === el.getAttribute('data-rt'); })[0];
        if (r) routeDetail(r);
      });
    });

    var pager = root.querySelector('#routes-pager');
    var pg = '<span>共 ' + arr.length + ' 条 · 第 ' + st.page + ' / ' + pages + ' 页</span><span class="btns">';
    for (var i = 1; i <= pages; i++) {
      pg += '<span class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</span>';
    }
    pg += '</span>';
    pager.innerHTML = '<div class="pager">' + pg + '</div>';
    pager.querySelectorAll('[data-pg]').forEach(function (el) {
      el.addEventListener('click', function () { st.page = +el.getAttribute('data-pg'); renderRoutes(root); });
    });
  }

  function routeDetail(r) {
    var body = '<div class="kv"><div class="kk">路由单号</div><div class="kv-v mono">' + UI.esc(r.id) + '</div>' +
      '<div class="kk">路由路径</div><div class="kv-v mono">' + UI.esc(r.from) + ' → ' + UI.esc(r.to) + '</div>' +
      '<div class="kk">场景</div><div class="kv-v">' + UI.esc(r.sceneName) + '（' + UI.esc(r.scene) + '）</div>' +
      '<div class="kk">应用</div><div class="kv-v">' + UI.esc(r.app) + '</div>' +
      '<div class="kk">路由原因</div><div class="kv-v">' + UI.esc(r.reason) + '</div>' +
      '<div class="kk">延迟 / 状态</div><div class="kv-v mono">' + UI.esc(r.latency) + ' · ' + UI.esc(r.status) + '</div>' +
      '<div class="kk">发生时间</div><div class="kv-v">' + UI.fmtDT(r.time) + '</div></div>';
    UI.drawer(r.id + ' · 路由详情', body, '<button class="btn" data-f="c">关闭</button>', 500).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function editRule(r, root) {
    var isNew = !r;
    var cur = r || { id: 'RULE-07', name: '', desc: '', target: '', on: true, hits: 0 };
    var body = '<div class="form-row"><label class="label">规则名称</label><input class="input" id="r-name" value="' + UI.esc(cur.name) + '"></div>' +
      '<div class="form-row"><label class="label">规则描述</label><input class="input" id="r-desc" value="' + UI.esc(cur.desc) + '"></div>' +
      '<div class="form-row"><label class="label">触发条件</label><input class="input" id="r-target" value="' + UI.esc(cur.target) + '"></div>';
    var m = UI.modal(isNew ? '新增路由规则' : '编辑路由规则', body, '<button class="btn" data-a="c">取消</button><button class="btn primary" data-a="s">保存</button>', 480);
    m.querySelector('[data-a="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-a="s"]').addEventListener('click', function () {
      cur.name = m.querySelector('#r-name').value.trim() || '未命名规则';
      cur.desc = m.querySelector('#r-desc').value.trim();
      cur.target = m.querySelector('#r-target').value.trim();
      if (isNew) D.ROUTING_RULES.push(cur);
      window.LLM_LOG('路由策略', isNew ? '新增路由规则' : '编辑路由规则', cur.id);
      UI.toast(isNew ? '规则已新增' : '规则已更新');
      UI.closeModal();
      renderRules(root);
    });
  }
})();
