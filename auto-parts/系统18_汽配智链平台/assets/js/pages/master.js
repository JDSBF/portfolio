/* ============================================================
   成均AI · 汽配智链平台 — 产品主数据（四码合一）
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var state = { q: '', cat: '', life: '', page: 1, sort: null, dir: 1 };
  var PER = 12;

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('master', '产品主数据', 'OE 码 · 内部料号 · 供应商码 · 售后 SKU 四码合一管理', function (root) {
    var list = filterList();

    var html = '';
    html += '<div class="page-head"><div><div class="page-title">产品主数据<span class="tag">ITEM MASTER</span></div>' +
      '<div class="page-desc">当前在线 ' + D.MASTER.length + ' 个产品档案 · 四码合一 · 一物一档</div></div>' +
      '<div class="page-actions">' +
      '<button class="btn" data-act="export">' + UI.icon('down', 14) + ' 导出 CSV</button>' +
      '<button class="btn primary" data-act="add">' + UI.icon('plus', 14) + ' 新建产品</button>' +
      '</div></div>';

    html += '<div class="card"><div class="toolbar">' +
      '<div style="position:relative;width:320px"><span style="position:absolute;left:10px;top:8px;color:var(--text3)">' + UI.icon('search', 14) + '</span>' +
      '<input class="input" style="padding-left:32px" placeholder="搜索 内部料号 / OE 码 / SKU / 名称…" value="' + UI.esc(state.q) + '" data-in="q"></div>' +
      '<select class="select" style="width:130px" data-in="cat"><option value="">全部分类</option>' + catOptions() + '</select>' +
      '<select class="select" style="width:130px" data-in="life"><option value="">全部状态</option>' +
      '<option ' + (state.life === '量产' ? 'selected' : '') + '>量产</option><option ' + (state.life === '售后件' ? 'selected' : '') + '>售后件</option><option ' + (state.life === '试制' ? 'selected' : '') + '>试制</option></select>' +
      '<span class="spacer"></span>' +
      '<span style="font-size:11.5px;color:var(--text3)">共 ' + list.length + ' 条结果</span>' +
      '</div>' +
      tableHtml(list) +
      pagerHtml(list) +
      '</div>';

    root.innerHTML = html;

    /* 搜索防抖 */
    var qTimer = null;
    root.querySelector('[data-in="q"]').addEventListener('input', function (e) {
      var v = e.target.value;
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { state.q = v; state.page = 1; render(root); }, 260);
    });
    root.querySelector('[data-in="cat"]').addEventListener('change', function (e) { state.cat = e.target.value; state.page = 1; render(root); });
    root.querySelector('[data-in="life"]').addEventListener('change', function (e) { state.life = e.target.value; state.page = 1; render(root); });

    /* 表头排序 */
    root.querySelectorAll('th.sortable').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (state.sort === k) { state.dir = -state.dir; } else { state.sort = k; state.dir = 1; }
        render(root);
      });
    });

    /* 行点击 → 抽屉 */
    root.querySelectorAll('tbody tr[data-id]').forEach(function (tr) {
      tr.addEventListener('click', function () { openDetail(tr.getAttribute('data-id')); });
    });

    /* 分页 */
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { state.page = parseInt(b.getAttribute('data-pg'), 10); render(root); });
    });

    /* 工具按钮 */
    root.querySelector('[data-act="export"]').addEventListener('click', exportAll);
    root.querySelector('[data-act="add"]').addEventListener('click', openAdd);
  });

  function catOptions() {
    var cats = {};
    D.MASTER.forEach(function (m) { cats[m.cat] = 1; });
    return Object.keys(cats).map(function (c) {
      return '<option ' + (state.cat === c ? 'selected' : '') + '>' + UI.esc(c) + '</option>';
    }).join('');
  }

  function filterList() {
    var list = D.MASTER.slice();
    if (state.q) {
      var q = state.q.trim().toUpperCase();
      list = list.filter(function (m) {
        var hay = (m.pn + ' ' + m.name + ' ' + m.sku + ' ' + m.oems.map(function (o) { return o.code; }).join(' ')).toUpperCase();
        return hay.indexOf(q) >= 0;
      });
    }
    if (state.cat) list = list.filter(function (m) { return m.cat === state.cat; });
    if (state.life) list = list.filter(function (m) { return m.lifecycle === state.life; });
    if (state.sort) {
      var k = state.sort, dir = state.dir;
      list.sort(function (a, b) {
        var va = a[k], vb = b[k];
        if (k === 'stock' || k === 'confidence') return (va - vb) * dir;
        return String(va).localeCompare(String(vb), 'zh-CN') * dir;
      });
    }
    return list;
  }

  function tableHtml(list) {
    var start = (state.page - 1) * PER;
    var rows = list.slice(start, start + PER);
    var h = '<table class="tbl"><thead><tr>' +
      '<th>物料号</th><th>产品名称</th><th style="width:90px">分类</th><th style="width:220px">OE 码（主机厂）</th>' +
      '<th style="width:150px">供应商</th><th style="width:100px">售后 SKU</th>' +
      '<th class="sortable" data-sort="confidence">置信度</th>' +
      '<th class="sortable" data-sort="stock">库存</th><th style="width:80px">状态</th><th style="width:120px">更新</th></tr></thead><tbody>';
    if (!rows.length) {
      h += '<tr><td colspan="10">' + UI.empty('没有匹配的产品档案，请调整检索条件') + '</td></tr>';
    }
    rows.forEach(function (m) {
      var conf = m.confidence;
      h += '<tr data-id="' + m.id + '">' +
        '<td class="mono" style="color:#9fd8f5">' + UI.esc(m.pn) + '</td>' +
        '<td>' + UI.esc(m.name) + (m.brand === 'OEM代工' ? ' <span class="badge violet">OEM</span>' : m.brand === '成均再制造' ? ' <span class="badge blue">再制造</span>' : '') + '</td>' +
        '<td class="sub">' + UI.esc(m.cat) + '</td>' +
        '<td><div class="oem-tags">' + (m.oems.length ? m.oems.map(function (o) { return '<span class="oem-tag">' + UI.esc(o.code) + '</span>'; }).join('') : '<span class="sub" style="color:var(--amber)">待补充</span>') + '</div></td>' +
        '<td class="sub">' + m.suppliers.map(function (s) { return UI.esc(s.name); }).join(' / ') + '</td>' +
        '<td class="mono">' + UI.esc(m.sku) + '</td>' +
        '<td><span class="conf-bar"><span class="bar"><i style="width:' + conf + '%;background:' + UI.confColor(conf) + '"></i></span><span class="num" style="color:' + UI.confColor(conf) + '">' + conf + '%</span></span></td>' +
        '<td class="num">' + UI.fmtNum(m.stock) + '</td>' +
        '<td>' + UI.statusBadge(m.lifecycle) + '</td>' +
        '<td class="sub"><div>' + UI.esc(m.updatedBy) + '</div><div>' + UI.relTime(m.updatedAt) + '</div></td>' +
        '</tr>';
    });
    return h + '</tbody></table>';
  }

  function pagerHtml(list) {
    var pages = Math.max(1, Math.ceil(list.length / PER));
    var btns = '';
    for (var i = 1; i <= pages; i++) {
      btns += '<button class="pg ' + (i === state.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    }
    return '<div class="pager"><span>第 ' + state.page + ' / ' + pages + ' 页 · 每页 ' + PER + ' 条</span><div class="btns">' + btns + '</div></div>';
  }

  /* ---------- 详情抽屉 ---------- */
  function openDetail(id) {
    var m = D.MASTER.filter(function (x) { return x.id === id; })[0];
    if (!m) return;

    /* 关系统计（来自图谱） */
    var relCount = { replace: 0, inter: 0, child: 0, kit: 0, app: 0 };
    D.GRAPH.edges.forEach(function (e) {
      if (e.s === id) relCount[e.type]++;
    });
    var modelCount = Object.keys(D.MODEL_PARTS).filter(function (k) {
      return D.MODEL_PARTS[k].indexOf(id) >= 0;
    }).length;

    var body = '';
    body += '<div class="sec-title">基本信息</div>' +
      '<div class="kv">' +
      '<div class="kk">内部料号</div><div class="kv-v mono">' + UI.esc(m.pn) + '</div>' +
      '<div class="kk">产品名称</div><div class="kv-v">' + UI.esc(m.name) + '</div>' +
      '<div class="kk">分类 / 产品线</div><div class="kv-v">' + UI.esc(m.cat) + ' · ' + UI.esc(m.line) + '</div>' +
      '<div class="kk">品牌线</div><div class="kv-v">' + UI.esc(m.brand) + '</div>' +
      '<div class="kk">生命周期</div><div class="kv-v">' + UI.statusBadge(m.lifecycle) + ' · ' + UI.statusBadge(m.status) + '</div>' +
      '<div class="kk">参考售价</div><div class="kv-v num">' + UI.fmtMoney(m.price) + '</div>' +
      '<div class="kk">当前库存</div><div class="kv-v num">' + UI.fmtNum(m.stock) + ' 件</div>' +
      '<div class="kk">数据置信度</div><div class="kv-v"><span class="conf-bar"><span class="bar"><i style="width:' + m.confidence + '%;background:' + UI.confColor(m.confidence) + '"></i></span><span class="num">' + m.confidence + '%</span></span></div>' +
      '<div class="kk">最后更新</div><div class="kv-v">' + UI.esc(m.updatedBy) + ' · ' + UI.fmtDT(m.updatedAt) + '</div>' +
      '</div>';

    body += '<div class="sec-title">OE 码映射 <span class="badge blue">' + m.oems.length + '</span></div>' +
      '<table class="tbl map-table"><thead><tr><th>OE 码</th><th>主机厂</th><th>来源</th></tr></thead><tbody>' +
      (m.oems.length ? m.oems.map(function (o) {
        return '<tr><td>' + UI.esc(o.code) + '</td><td>' + UI.esc(o.mfr) + '</td><td>' + (o.src || 'EPC 核对') + '</td></tr>';
      }).join('') : '<tr><td colspan="3" style="color:var(--amber)">尚未建立 OE 码映射，属于数据治理重点</td></tr>') +
      '</tbody></table>';

    body += '<div class="sec-title">供应商映射 <span class="badge blue">' + m.suppliers.length + '</span></div>' +
      '<table class="tbl map-table"><thead><tr><th>供应商码</th><th>供应商</th><th>状态</th></tr></thead><tbody>' +
      m.suppliers.map(function (s) {
        return '<tr><td>' + UI.esc(s.code) + '</td><td>' + UI.esc(s.name) + '</td><td>' + UI.statusBadge('在用') + '</td></tr>';
      }).join('') +
      '</tbody></table>';

    body += '<div class="sec-title">售后与关系</div>' +
      '<div class="kv">' +
      '<div class="kk">售后 SKU</div><div class="kv-v mono">' + UI.esc(m.sku) + '</div>' +
      '<div class="kk">替代关系</div><div class="kv-v num">' + relCount.replace + ' 条</div>' +
      '<div class="kk">互换关系</div><div class="kv-v num">' + relCount.inter + ' 条</div>' +
      '<div class="kk">从属子件</div><div class="kv-v num">' + relCount.child + ' 条（BOM）</div>' +
      '<div class="kk">配套推荐</div><div class="kv-v num">' + relCount.kit + ' 条</div>' +
      '<div class="kk">适用车型</div><div class="kv-v num">' + (relCount.app || modelCount) + ' 个车型</div>' +
      '</div>';

    var d = UI.drawer(m.pn + ' · 产品档案', body,
      '<button class="btn" data-f="graph">' + UI.icon('graph', 14) + ' 查看关系图谱</button>' +
      '<button class="btn primary" data-f="edit">' + UI.icon('edit', 14) + ' 编辑映射</button>', 520);

    d.querySelector('[data-f="graph"]').addEventListener('click', function () { UI.closeDrawer(); location.hash = '#/graph'; });
    d.querySelector('[data-f="edit"]').addEventListener('click', function () { UI.closeDrawer(); openEdit(m); });
  }

  /* ---------- 编辑映射 ---------- */
  function openEdit(m) {
    var oemRows = m.oems.map(function (o) {
      return '<div class="form-row c2"><input class="input mono" value="' + UI.esc(o.code) + '" data-oem-code><input class="input" value="' + UI.esc(o.mfr) + '" data-oem-mfr></div>';
    }).join('');
    var body = '<div class="label">内部料号</div><div class="mono" style="padding:6px 0 12px;color:#9fd8f5">' + UI.esc(m.pn) + '</div>' +
      '<div class="label">OE 码映射（主机厂）</div>' +
      '<div id="oem-rows">' + (oemRows || '<div class="sub" style="padding:4px 0 10px;color:var(--text3)">暂无 OE 码</div>') + '</div>' +
      '<button class="btn sm" id="add-oem">' + UI.icon('plus', 13) + ' 添加 OE 码</button>' +
      '<div class="sec-title">数据置信度与来源</div>' +
      '<div class="form-row"><div class="label">置信度（%）</div><input class="input num" type="number" min="0" max="100" value="' + m.confidence + '" id="e-conf"></div>' +
      '<div class="form-row"><div class="label">来源佐证备注</div><textarea class="input" rows="2" id="e-src" placeholder="如：ECN-2026-1188 / EPC 截图 / 供应商证明">' + (m.srcNote || '') + '</textarea></div>';

    var md = UI.modal('编辑映射 · ' + m.pn, body,
      '<button class="btn" data-f="cancel">取消</button>' +
      '<button class="btn primary" data-f="save">' + UI.icon('check', 14) + ' 保存并同步目录</button>');

    md.querySelector('[data-f="cancel"]').addEventListener('click', UI.closeModal);
    md.querySelector('#add-oem').addEventListener('click', function () {
      var box = md.querySelector('#oem-rows');
      var row = document.createElement('div');
      row.className = 'form-row c2';
      row.innerHTML = '<input class="input mono" placeholder="如：06H 121 026 CP" data-oem-code><input class="input" placeholder="主机厂" data-oem-mfr>';
      box.appendChild(row);
    });
    md.querySelector('[data-f="save"]').addEventListener('click', function () {
      var codes = md.querySelectorAll('[data-oem-code]');
      var mfrs = md.querySelectorAll('[data-oem-mfr]');
      var oems = [];
      for (var i = 0; i < codes.length; i++) {
        var c = codes[i].value.trim(), f = mfrs[i].value.trim();
        if (c) oems.push({ code: c, mfr: f || '待确认', src: '主数据维护' });
      }
      var conf = parseInt(md.querySelector('#e-conf').value, 10) || 0;
      if (!oems.length && m.lifecycle === '量产') {
        UI.toast('量产状态产品必须至少保留一个 OE 码映射', 'warn'); return;
      }
      m.oems = oems;
      m.confidence = Math.max(50, Math.min(100, conf));
      m.srcNote = md.querySelector('#e-src').value.trim();
      m.updatedBy = D.USER.name;
      m.updatedAt = Date.now();
      D.ACTIVITIES.unshift({ who: D.USER.name, act: '更新 ' + m.pn + ' 映射：' + oems.map(function (o) { return o.code; }).join(' / ') || '清空 OE 映射', time: Date.now() });
      UI.closeModal();
      UI.toast('映射已保存，已同步至目录发布队列');
      window.PAGES.master.render(document.getElementById('content'));
    });
  }

  /* ---------- 新建产品 ---------- */
  function openAdd() {
    var body = '<div class="form-row"><div class="label">内部料号（自动分配规则 CJ-XX-NNNN）</div><input class="input mono" id="n-pn" placeholder="CJ-"></div>' +
      '<div class="form-row c2"><div><div class="label">产品名称</div><input class="input" id="n-name"></div><div><div class="label">分类</div><select class="select" id="n-cat"><option>冷却系统</option><option>制动系统</option><option>滤清系统</option><option>电气系统</option><option>悬挂系统</option><option>传感器</option></select></div></div>' +
      '<div class="form-row c2"><div><div class="label">售后 SKU</div><input class="input mono" id="n-sku" placeholder="SKU-"></div><div><div class="label">生命周期</div><select class="select" id="n-life"><option>试制</option><option>量产</option><option>售后件</option></select></div></div>' +
      '<div class="form-row"><div class="label">OE 码（选填，可后补）</div><input class="input mono" id="n-oem" placeholder="如：06H 121 026 CP"></div>';
    var md = UI.modal('新建产品档案', body,
      '<button class="btn" data-f="cancel">取消</button>' +
      '<button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建档案</button>');
    md.querySelector('[data-f="cancel"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var pn = md.querySelector('#n-pn').value.trim();
      var name = md.querySelector('#n-name').value.trim();
      var sku = md.querySelector('#n-sku').value.trim();
      if (!pn || !name) { UI.toast('请填写内部料号与产品名称', 'warn'); return; }
      var oemRaw = md.querySelector('#n-oem').value.trim();
      var oems = oemRaw ? [{ code: oemRaw, mfr: '待确认', src: '建档录入' }] : [];
      D.MASTER.push({
        id: 'G-' + String(D.MASTER.length + 1).padStart(3, '0'), pn: pn, name: name,
        cat: md.querySelector('#n-cat').value, line: '待归类', brand: '成均',
        lifecycle: md.querySelector('#n-life').value, status: '在用', oems: oems,
        suppliers: [{ code: 'S-CJ-01', name: '自制' }], sku: sku || ('SKU-' + (9000 + D.MASTER.length)),
        confidence: oems.length ? 75 : 60, price: 0, stock: 0, updatedBy: D.USER.name, updatedAt: Date.now()
      });
      D.ACTIVITIES.unshift({ who: D.USER.name, act: '新建产品 ' + pn + '（' + name + '），状态：' + md.querySelector('#n-life').value, time: Date.now() });
      UI.closeModal();
      UI.toast('产品档案已创建，建议补充 OE 码映射以提升置信度');
      window.PAGES.master.render(document.getElementById('content'));
    });
  }

  /* 供其他模块（AI 工作台）打开产品档案 */
  window.PAGES.master.openDetail = openDetail;

  function exportAll() {
    var rows = filterList().map(function (m) {
      return [m.pn, m.name, m.cat, m.line, m.brand, m.lifecycle, m.oems.map(function (o) { return o.code + '(' + o.mfr + ')'; }).join(';'),
        m.suppliers.map(function (s) { return s.name; }).join(';'), m.sku, m.confidence + '%', m.stock, m.price, m.updatedBy, UI.fmtDT(m.updatedAt)];
    });
    UI.exportCSV('产品主数据_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv',
      ['内部料号', '产品名称', '分类', '产品线', '品牌线', '生命周期', 'OE码(主机厂)', '供应商', '售后SKU', '置信度', '库存', '参考售价', '更新人', '更新时间'], rows);
    UI.toast('已导出 ' + rows.length + ' 条产品主数据');
  }
})();
