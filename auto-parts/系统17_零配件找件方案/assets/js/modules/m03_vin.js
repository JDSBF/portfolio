/* 成均AI · 零配件找件方案 — M03 VIN 解析 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { vin: '', vehicle: null, fits: [], expanded: false };

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">VIN 解析<span class="tag">VIN DECODE</span></div>' +
      '<div class="page-desc">17 位车辆识别码 · 还原车型档案 · 适配件清单 · 一键加入找件</div></div></div>';

    /* 输入区 */
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">' + UI.icon('scan', 14) + ' 输入车辆识别码</div>' +
      '<div class="vin-input"><input class="input" id="vin-in" placeholder="输入 17 位车辆识别码" value="' + UI.esc(st.vin) + '" maxlength="17">' +
      '<button class="btn primary" id="vin-go">' + UI.icon('search', 14) + ' 解析</button>' +
      '<button class="btn" id="vin-clear">' + UI.icon('x', 14) + ' 清空</button></div>' +
      '<div class="vin-samples" style="margin-top:12px"><span class="label" style="margin:0;align-self:center">样例：</span>' +
      D.VIN_SAMPLES.map(function (s) {
        return '<span class="vin-chip" data-vin="' + s.vin + '">' + s.vin + '</span>';
      }).join('') + '</div></div>';

    /* 解析结果 */
    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr">';
    html += '<div id="vin-result">' + (st.vehicle ? vehicleHtml() : '<div class="card" style="height:100%">' + UI.empty('输入识别码并点击解析，查看车型档案') + '</div>') + '</div>';
    html += '<div id="vin-fits">' + (st.vehicle ? fitsHtml() : '<div class="card" style="height:100%">' + UI.empty('适配件清单将在解析后展示') + '</div>') + '</div>';
    html += '</div>';

    /* 解析历史 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 解析历史 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击重新解析）</span></div>' +
      '<table class="tbl"><thead><tr><th>识别码</th><th>车型</th><th>适配数</th><th>解析人</th><th>时间</th></tr></thead><tbody>';
    D.VIN_PARSE_HISTORY.forEach(function (h) {
      html += '<tr data-hist="' + h.vin + '"><td class="mono">' + UI.esc(h.vin) + '</td><td>' + UI.esc(h.code) + ' · ' + UI.esc(h.series) + '</td><td class="num">' + h.fits + '</td><td>' + UI.esc(h.by) + '</td><td class="sub">' + UI.relTime(h.time) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    root.innerHTML = html;

    root.querySelector('#vin-go').addEventListener('click', function () { parse(root); });
    root.querySelector('#vin-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') parse(root); });
    root.querySelector('#vin-clear').addEventListener('click', function () {
      st.vin = ''; st.vehicle = null; st.fits = []; st.expanded = false;
      window.FIND_MODS.m03.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-vin]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.vin = c.getAttribute('data-vin');
        document.getElementById('vin-in').value = st.vin;
      });
    });
    root.querySelectorAll('[data-hist]').forEach(function (r) {
      r.addEventListener('click', function () {
        st.vin = r.getAttribute('data-hist');
        parse(root);
      });
    });

    /* 绑定结果区交互（若已解析） */
    bindResult(root);
  });

  function parse(root) {
    var vin = (document.getElementById('vin-in').value || '').trim().toUpperCase();
    st.vin = vin;
    if (vin.length < 17) { UI.toast('请输入完整的 17 位识别码', 'warn'); return; }
    var v = null;
    for (var i = 0; i < D.VEHICLES.length; i++) if (D.VEHICLES[i].vin === vin) { v = D.VEHICLES[i]; break; }
    if (!v) {
      /* 兜底：按前缀匹配 */
      for (var j = 0; j < D.VEHICLES.length; j++) {
        if (vin.slice(0, 3) === D.VEHICLES[j].vin.slice(0, 3)) { v = D.VEHICLES[j]; break; }
      }
    }
    if (!v) {
      st.vehicle = null; st.fits = []; st.expanded = false;
      root.querySelector('#vin-result').innerHTML = '<div class="card"><div style="text-align:center;padding:30px 0;color:var(--text3)">未识别到该识别码对应的车型档案，请核对后重试</div></div>';
      root.querySelector('#vin-fits').innerHTML = '<div class="card"><div style="text-align:center;padding:30px 0;color:var(--text3)">—</div></div>';
      return;
    }
    st.vehicle = v;
    st.fits = D.OE_LIBRARY.filter(function (o) { return o.fit === v.code; });
    st.expanded = false;
    D.VIN_PARSE_HISTORY.unshift({ vin: vin, code: v.code, series: v.series, time: Date.now(), by: D.PEOPLE[0], fits: st.fits.length });
    if (D.VIN_PARSE_HISTORY.length > 8) D.VIN_PARSE_HISTORY.length = 8;
    window.FIND_LOG('VIN', '完成 VIN 解析', v.code);
    window.FIND_MODS.m03.render(document.getElementById('content'));
  }

  function vehicleHtml() {
    var v = st.vehicle;
    return '<div class="vehicle-card"><div class="vh-code">' + UI.esc(v.code) + '</div>' +
      '<div style="font-size:12px;color:var(--text2);margin-top:2px">' + UI.esc(v.series) + ' · ' + UI.esc(v.body) + '</div>' +
      '<div class="kv" style="margin-top:14px"><div class="kk">发动机</div><div class="kv-v mono">' + UI.esc(v.engine) + '</div>' +
      '<div class="kk">变速箱</div><div class="kv-v">' + UI.esc(v.gear) + '</div>' +
      '<div class="kk">年款</div><div class="kv-v num">' + v.year + '</div>' +
      '<div class="kk">平台</div><div class="kv-v">' + UI.esc(v.brand) + '</div>' +
      '<div class="kk">识别码</div><div class="kv-v mono">' + UI.esc(v.vin) + '</div></div>' +
      '<div class="scan-line" style="margin-top:14px"></div></div>';
  }

  function fitsHtml() {
    var show = st.expanded ? st.fits : st.fits.slice(0, 5);
    var html = '<div class="card" style="height:100%"><div class="card-title">' + UI.icon('boxes', 14) + ' 适配件清单 <span class="badge blue">' + st.fits.length + '</span></div>';
    show.forEach(function (o) {
      html += '<div class="issue-row" data-fit="' + o.oe + '">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(o.name) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(o.oe) + ' · ' + UI.esc(o.cat) + ' · ' + UI.fmtMoney(o.price) + '</div></div>' +
        '<button class="btn sm" data-add="' + o.oe + '">' + UI.icon('plus', 12) + ' 加入找件</button></div>';
    });
    if (st.fits.length > 5) {
      html += '<button class="btn sm" style="width:100%;margin-top:8px" data-expand="1">' + (st.expanded ? '收起' : '展开全部 ' + st.fits.length + ' 个配件') + '</button>';
    }
    html += '</div>';
    return html;
  }

  function bindResult(root) {
    root.querySelectorAll('[data-expand]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.expanded = !st.expanded;
        window.FIND_MODS.m03.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var oe = D.OE_LIBRARY.filter(function (o) { return o.oe === b.getAttribute('data-add'); })[0];
        if (!oe) return;
        D.FIND_RECORDS.unshift({
          id: 'FJ-' + String(90200 + D.FIND_RECORDS.length + 1), veh: oe.fit, vehName: oe.fitName,
          part: oe.name, cat: oe.cat, oe: oe.oe, match: 95, price: oe.price, stock: oe.stock,
          channel: D.CHANNELS[0], status: '待询价', cust: D.CUSTOMERS[0].id, custName: D.CUSTOMERS[0].name,
          time: Date.now(), owner: D.PEOPLE[0]
        });
        window.FIND_LOG('VIN', '加入找件', oe.oe);
        UI.toast('已将 ' + oe.name + ' 加入找件队列（找件工具可见）');
      });
    });
  }
})();
