/* ============================================================
   成均AI · 汽配智链平台 — 车型适配（VIN 解析）
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var st = { vin: '', result: null, busy: false, history: [], quote: {} };

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('fitment', '车型适配', 'VIN 解析 → 车型档案 → 适配件清单，支撑售后询盘与报价', function (root) {
    var html = '';
    html += '<div class="page-head"><div><div class="page-title">车型适配<span class="tag">FITMENT</span></div>' +
      '<div class="page-desc">车辆库 ' + D.VEHICLES.length + ' 个在册车型 · 适配数据对接 TecDoc / ACES 标准</div></div>' +
      '<div class="page-actions"><button class="btn" id="f-quote">' + UI.icon('check', 14) + ' 报价单（<span class="num" id="f-quote-n">' + Object.keys(st.quote).length + '</span>）</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr">';
    /* 左列：解析区 */
    html += '<div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('scan', 14) + ' VIN 解析</div>' +
      '<div class="vin-input"><input class="input" id="f-vin" maxlength="17" placeholder="输入 17 位 VIN，如 LFV3A23C9K3120871" value="' + UI.esc(st.vin) + '">' +
      '<button class="btn primary" id="f-go" style="height:34px">' + UI.icon('scan', 14) + ' 解析</button></div>' +
      '<div style="margin-top:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:11px;color:var(--text3)">近期在库：</span><span class="vin-samples" id="f-samples">' +
      D.VEHICLES.slice(0, 4).map(function (v) { return '<span class="vin-chip" data-vin="' + v.vin + '">' + v.vin + '</span>'; }).join('') +
      '</span></div>' +
      '<div id="f-result" style="margin-top:14px">' + (st.result ? resultHtml(st.result) : introHtml()) + '</div>' +
      '</div>';
    html += '</div>';

    /* 右列：历史 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 解析记录</div><div style="max-height:430px;overflow-y:auto">' +
      (st.history.length ? st.history.map(function (h2) {
        return '<div class="todo-item" data-hvin="' + h2.vin + '"><div class="ti-ic" style="background:var(--blue-bg);color:var(--blue)">' + UI.icon('car', 15) + '</div>' +
          '<div><div class="t">' + UI.esc(h2.brand) + ' ' + UI.esc(h2.series) + ' · ' + h2.year + '款</div><div class="s mono">' + UI.esc(h2.vin) + '</div></div>' +
          '<div class="r">' + h2.parts + ' 件<br>' + UI.relTime(h2.time) + '</div></div>';
      }).join('') : UI.empty('解析记录将在此显示')) +
      '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    var vinInput = root.querySelector('#f-vin');
    root.querySelector('#f-go').addEventListener('click', function () { parse(root, vinInput.value.trim()); });
    vinInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') parse(root, vinInput.value.trim()); });
    root.querySelectorAll('[data-vin]').forEach(function (c) {
      c.addEventListener('click', function () {
        vinInput.value = c.getAttribute('data-vin');
        parse(root, c.getAttribute('data-vin'));
      });
    });
    root.querySelectorAll('[data-hvin]').forEach(function (c) {
      c.addEventListener('click', function () { parse(root, c.getAttribute('data-hvin')); });
    });
    root.querySelector('#f-quote').addEventListener('click', openQuote);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-addq]');
      if (b) {
        var id = b.getAttribute('data-addq');
        var m = D.MASTER.filter(function (x) { return x.id === id; })[0];
        if (!st.quote[id]) { st.quote[id] = { m: m, n: 1 }; } else { st.quote[id].n++; }
        var nEl = root.querySelector('#f-quote-n');
        if (nEl) nEl.textContent = Object.keys(st.quote).length;
        UI.toast(m.pn + ' 已加入报价单');
      }
    });
  });

  function introHtml() {
    return '<div class="empty" style="padding:30px 0"><div class="big">' + UI.icon('car', 30) + '</div>' +
      '输入 VIN 后自动解析品牌 / 车系 / 年款 / 发动机 / 变速箱<br>并输出适配我方产品的完整清单</div>';
  }

  function parse(root, vin) {
    if (st.busy) return;
    var v = vin.toUpperCase().replace(/\s/g, '');
    st.vin = v;
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(v)) {
      st.result = { err: true, vin: v, msg: 'VIN 格式不合法：应为 17 位，不含 I / O / Q。请核对后重新输入。' };
      var rEl = root.querySelector('#f-result');
      rEl.innerHTML = resultHtml(st.result);
      return;
    }
    st.busy = true;
    var rEl = root.querySelector('#f-result');
    rEl.innerHTML = '<div style="padding:44px 0;text-align:center"><div style="width:280px;overflow:hidden;margin:0 auto 16px"><div class="scan-line"></div></div>' +
      '<div style="color:var(--text2);font-size:12.5px">正在解析 ' + UI.esc(v) + ' …</div></div>';
    setTimeout(function () {
      st.busy = false;
      var vh = D.VEHICLES.filter(function (x) { return x.vin === v; })[0];
      if (!vh) {
        st.result = { err: true, vin: v, msg: '该 VIN 未命中本地车型库（WMI ' + v.slice(0, 3) + ' 无档案）。已自动生成数据补录请求，工程师将于 2 小时内补充车型档案并回填适配。' };
      } else {
        var parts = (D.MODEL_PARTS[vh.modelKey] || []).map(function (id) { return D.MASTER.filter(function (m) { return m.id === id; })[0]; }).filter(Boolean);
        st.result = { err: false, vh: vh, parts: parts };
        st.history.unshift({ vin: v, brand: vh.brand, series: vh.series, year: vh.year, parts: parts.length, time: Date.now() });
        st.history = st.history.slice(0, 8);
      }
      window.PAGES.fitment.render(document.getElementById('content'));
    }, 900);
  }

  function resultHtml(r) {
    if (r.err) {
      return '<div style="border:1px solid rgba(248,113,113,.35);background:var(--red-bg);border-radius:10px;padding:14px">' +
        '<div style="display:flex;gap:10px;align-items:flex-start"><span style="color:var(--red)">' + UI.icon('warn', 17) + '</span>' +
        '<div><div style="font-weight:600;font-size:13px">未完成解析</div><div style="font-size:12px;color:var(--text2);margin-top:3px">' + UI.esc(r.msg) + '</div>' +
        '<div class="mono" style="font-size:11px;color:var(--text3);margin-top:6px">' + UI.esc(r.vin) + '</div></div></div></div>';
    }
    var vh = r.vh;
    var core = r.parts.filter(function (p) { return D.fitLevel(p.id) === '核心适配'; }).length;
    var h = '<div class="vehicle-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">' +
      '<div><div style="font-size:16px;font-weight:700">' + UI.esc(vh.brand) + ' ' + UI.esc(vh.series) + ' <span style="font-size:12px;color:var(--text2);font-weight:400">' + vh.year + ' 款</span></div>' +
      '<div style="font-size:12px;color:var(--text2);margin-top:2px">' + UI.esc(vh.full) + '</div></div>' +
      '<div><span class="badge green">核心适配 ' + core + '</span> <span class="badge blue">易损关联 ' + (r.parts.length - core) + '</span></div></div>' +
      '<div class="kv" style="grid-template-columns:86px 1fr 86px 1fr;margin-top:12px">' +
      '<div class="kk">VIN</div><div class="kv-v mono">' + UI.esc(vh.vin) + '</div>' +
      '<div class="kk">发动机</div><div class="kv-v">' + UI.esc(vh.engine) + '</div>' +
      '<div class="kk">变速箱</div><div class="kv-v">' + UI.esc(vh.gearbox) + '</div>' +
      '<div class="kk">驱动形式</div><div class="kv-v">' + UI.esc(vh.drive) + '</div>' +
      '<div class="kk">生产厂</div><div class="kv-v" style="grid-column:span 3">' + UI.esc(vh.plant) + '</div>' +
      '</div></div>';

    h += '<div style="margin-top:10px;border:1px solid var(--line);border-radius:10px;overflow:hidden">' +
      '<table class="tbl"><thead><tr><th>物料号</th><th>产品名称</th><th>OE 码</th><th>适配等级</th><th style="width:90px">参考价</th><th style="width:80px">库存</th><th style="width:86px">操作</th></tr></thead><tbody>';
    r.parts.forEach(function (p) {
      var lv = D.fitLevel(p.id);
      h += '<tr><td class="mono" style="color:#9fd8f5">' + UI.esc(p.pn) + '</td><td>' + UI.esc(p.name) + '</td>' +
        '<td><span class="oem-tag">' + (p.oems[0] ? UI.esc(p.oems[0].code) : '—') + '</span></td>' +
        '<td>' + (lv === '核心适配' ? '<span class="badge green">' : '<span class="badge blue">') + lv + '</span></td>' +
        '<td class="num">' + UI.fmtMoney(p.price) + '</td><td class="num">' + UI.fmtNum(p.stock) + '</td>' +
        '<td><button class="btn sm" data-addq="' + p.id + '">' + UI.icon('plus', 12) + ' 加报价</button></td></tr>';
    });
    h += '</tbody></table></div>';
    return h;
  }

  function openQuote() {
    var ids = Object.keys(st.quote);
    var rows = ids.map(function (id) {
      var q = st.quote[id];
      return '<tr><td class="mono">' + UI.esc(q.m.pn) + '</td><td>' + UI.esc(q.m.name) + '</td><td class="num">' + q.n + '</td>' +
        '<td class="num">' + UI.fmtMoney(q.m.price) + '</td><td class="num">' + UI.fmtMoney(q.m.price * q.n) + '</td>' +
        '<td><button class="btn sm danger" data-rm="' + id + '">移除</button></td></tr>';
    }).join('');
    var total = ids.reduce(function (s, id) { var q = st.quote[id]; return s + q.m.price * q.n; }, 0);
    var body = ids.length ?
      '<table class="tbl"><thead><tr><th>物料号</th><th>产品</th><th>数量</th><th>单价</th><th>小计</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="text-align:right;margin-top:12px;font-size:14px">合计：<b class="num" style="color:var(--cyan)">' + UI.fmtMoney(total) + '</b></div>' :
      UI.empty('报价单为空，先从适配件清单加入产品');
    var md = UI.modal('报价单', body,
      '<button class="btn" data-f="cancel">关闭</button>' +
      '<button class="btn primary" data-f="ok" ' + (ids.length ? '' : 'disabled') + '>' + UI.icon('check', 14) + ' 生成报价单</button>');
    md.querySelector('[data-f="cancel"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      if (!ids.length) return;
      var csvRows = ids.map(function (id) { var q = st.quote[id]; return [q.m.pn, q.m.name, q.n, q.m.price, q.m.price * q.n]; });
      UI.exportCSV('报价单_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv', ['物料号', '产品', '数量', '单价', '小计'], csvRows);
      UI.toast('报价单已生成并导出');
      st.quote = {};
      UI.closeModal();
      window.PAGES.fitment.render(document.getElementById('content'));
    });
    md.querySelectorAll('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        delete st.quote[b.getAttribute('data-rm')];
        UI.closeModal();
        openQuote();
      });
    });
  }
})();
