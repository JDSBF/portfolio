/* 成均AI · 零配件找件方案 — M08 数据服务 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var totalUsed = D.API_KEYS.reduce(function (s, k) { return s + k.used; }, 0);
    var totalQuota = D.API_KEYS.reduce(function (s, k) { return s + k.quota; }, 0);

    var html = '<div class="page-head"><div><div class="page-title">数据服务<span class="tag">DATA API</span></div>' +
      '<div class="page-desc">API 密钥管理 · 新建 / 开关 / 复制 · 调用统计 · 配额编辑</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建密钥</button></div></div>';

    /* 汇总 */
    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">密钥总数</div><div class="v">' + D.API_KEYS.length + '</div><div class="d">启用 ' + D.API_KEYS.filter(function (k) { return k.status === '启用'; }).length + ' 个</div></div>' +
      '<div class="kpi"><div class="k">本月调用量</div><div class="v">' + UI.fmtNum(totalUsed) + '</div><div class="d">占配额 ' + Math.round(totalUsed / totalQuota * 100) + '%</div></div>' +
      '<div class="kpi"><div class="k">总配额</div><div class="v">' + UI.fmtNum(totalQuota) + '</div><div class="d">可动态调整</div></div>' +
      '<div class="kpi"><div class="k">配额告警</div><div class="v">' + D.API_KEYS.filter(function (k) { return k.used / k.quota >= 0.8; }).length + '</div><div class="d">达到 80% 阈值</div></div></div>';

    /* 密钥卡 */
    html += '<div class="grid" style="grid-template-columns:1fr 1fr">';
    D.API_KEYS.forEach(function (k) {
      var pct = Math.round(k.used / k.quota * 100);
      html += '<div class="apikey-card"><div style="display:flex;align-items:center;gap:10px">' +
        '<div style="flex:1"><div style="font-weight:600;font-size:13px">' + UI.esc(k.name) + '</div>' +
        '<div class="ak-key">' + UI.esc(k.key) + '</div>' +
        '<div class="ak-meta">' + UI.esc(k.scope) + ' · 创建于 ' + UI.relTime(k.created) + '</div></div>' +
        window.FIND_BADGE(k.status) + '</div>' +
        '<div class="metric-row" style="margin-top:12px"><div class="mk">调用配额</div><div class="mbar"><i style="width:' + pct + '%;background:' + (pct >= 80 ? 'var(--red)' : 'linear-gradient(90deg,#0284c7,#38bdf8)') + '"></i></div>' +
        '<div class="mv">' + UI.fmtNum(k.used) + ' / ' + UI.fmtNum(k.quota) + '</div></div>' +
        '<div style="margin-top:8px">' + UI.sparkline(k.calls, 220, 34, '#38bdf8') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:10px">' +
        '<button class="btn sm" data-copy="' + k.key + '">' + UI.icon('copy', 12) + ' 复制</button>' +
        '<button class="btn sm" data-toggle="' + k.id + '">' + UI.icon('refresh', 12) + (k.status === '启用' ? ' 停用' : ' 启用') + '</button>' +
        '<button class="btn sm" data-quota="' + k.id + '">' + UI.icon('edit', 12) + ' 配额</button></div></div>';
    });
    html += '</div>';

    /* 接口清单 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('link', 14) + ' 可用接口</div>' +
      '<table class="tbl"><thead><tr><th>接口</th><th>方法</th><th>说明</th><th>状态</th></tr></thead><tbody>' +
      '<tr><td class="mono">/v3/find/search</td><td class="mono">POST</td><td>找件查询（车型 + 关键词）</td><td>' + window.FIND_BADGE('启用') + '</td></tr>' +
      '<tr><td class="mono">/v3/vin/decode</td><td class="mono">POST</td><td>VIN 解析</td><td>' + window.FIND_BADGE('启用') + '</td></tr>' +
      '<tr><td class="mono">/v3/oe/lookup</td><td class="mono">GET</td><td>OE 检索</td><td>' + window.FIND_BADGE('启用') + '</td></tr>' +
      '<tr><td class="mono">/v3/adapter/check</td><td class="mono">POST</td><td>适配校验</td><td>' + window.FIND_BADGE('启用') + '</td></tr></tbody></table></div>';

    root.innerHTML = html;

    root.querySelector('[data-new]').addEventListener('click', newKey);
    root.querySelectorAll('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () { copyKey(b.getAttribute('data-copy')); });
    });
    root.querySelectorAll('[data-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { toggleKey(b.getAttribute('data-toggle')); });
    });
    root.querySelectorAll('[data-quota]').forEach(function (b) {
      b.addEventListener('click', function () { editQuota(b.getAttribute('data-quota')); });
    });
  });

  function copyKey(key) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(key).then(function () { done(key); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = key; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
      done(key);
    }
  }
  function done(key) {
    window.FIND_LOG('数据服务', '复制 API 密钥', key);
    UI.toast('已复制密钥 ' + key);
  }

  function toggleKey(id) {
    var k = D.API_KEYS.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    k.status = k.status === '启用' ? '停用' : '启用';
    window.FIND_LOG('数据服务', '切换数据服务密钥', k.id + ' → ' + k.status);
    UI.toast('密钥 ' + k.name + ' 已' + k.status);
    window.FIND_MODS.m08.render(document.getElementById('content'));
  }

  function editQuota(id) {
    var k = D.API_KEYS.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    var md = UI.modal('配额编辑 · ' + k.name,
      '<div class="form-row"><div class="label">月度调用配额（次）</div><input class="input num" type="number" id="qu-val" value="' + k.quota + '"></div>' +
      '<div style="font-size:11px;color:var(--text3)">当前已用 ' + UI.fmtNum(k.used) + ' 次，调整后即时生效</div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      k.quota = parseInt(document.getElementById('qu-val').value, 10) || k.quota;
      window.FIND_LOG('数据服务', '编辑 API 配额', k.id + ' → ' + k.quota);
      UI.closeModal();
      UI.toast('配额已更新为 ' + UI.fmtNum(k.quota));
      window.FIND_MODS.m08.render(document.getElementById('content'));
    });
  }

  function newKey() {
    var md = UI.modal('新建 API 密钥',
      '<div class="form-row"><div class="label">密钥名称</div><input class="input" id="nk-name" placeholder="如：新渠道数据接入"></div>' +
      '<div class="form-row"><div class="label">接口范围</div><select class="select" id="nk-scope">' +
      '<option>找件查询</option><option>VIN 解析</option><option>OE 检索</option><option>适配校验</option><option>全量接口</option>' +
      '</select></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var name = document.getElementById('nk-name').value.trim() || '新密钥';
      var scope = document.getElementById('nk-scope').value;
      var key = 'cp_live_' + Math.random().toString(16).slice(2, 10);
      D.API_KEYS.unshift({ id: 'K-' + String(10 + D.API_KEYS.length), name: name, key: key, scope: scope, status: '启用', quota: 100000, used: 0, created: Date.now(), calls: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] });
      window.FIND_LOG('数据服务', '新建 API 密钥', name);
      UI.closeModal();
      UI.toast('已创建密钥 ' + key);
      window.FIND_MODS.m08.render(document.getElementById('content'));
    });
  }
})();
