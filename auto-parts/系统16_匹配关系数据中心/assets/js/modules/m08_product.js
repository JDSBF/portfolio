/* 成均AI · 匹配关系数据中心 — M08 数据产品 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { status: '全部' };

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var list = D.PRODUCTS.filter(function (p) { return st.status === '全部' || p.status === st.status; });
    var subCount = D.PRODUCTS.filter(function (p) { return p.sub; }).length;

    var html = '<div class="page-head"><div><div class="page-title">数据产品<span class="tag">DATA PRODUCTS</span></div>' +
      '<div class="page-desc">' + D.PRODUCTS.length + ' 个数据产品 · 已订阅 ' + subCount + ' 个 · 订阅开关 / 权限编辑 / 新建</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建产品</button></div></div>';

    html += '<div class="toolbar">' +
      ['全部', '已发布', '草稿', '已下线'].map(function (s) {
        return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-fs="' + s + '">' + s + '</button>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(2,1fr)">';
    list.forEach(function (p) {
      var stBadge = p.status === '已发布' ? '<span class="badge green"><i class="dot"></i>已发布</span>' :
        p.status === '草稿' ? '<span class="badge amber"><i class="dot"></i>草稿</span>' : '<span class="badge gray"><i class="dot"></i>已下线</span>';
      html += '<div class="card" style="margin-top:0">' +
        '<div style="display:flex;align-items:flex-start;gap:10px">' +
        '<span style="width:38px;height:38px;border-radius:10px;background:rgba(167,139,250,.12);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(167,139,250,.25);flex:none">' + UI.icon('boxes', 17) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(p.name) + '</div>' +
        '<div class="mono" style="font-size:10.5px;color:var(--text3)">' + UI.esc(p.id) + ' · ' + UI.esc(p.scope) + '</div></div>' + stBadge + '</div>' +
        '<div style="font-size:11.5px;color:var(--text2);margin:9px 0">' + UI.esc(p.desc) + '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;font-size:11px;color:var(--text3);margin-bottom:10px">' +
        '<span>配额 <b class="num" style="color:var(--text)">' + (p.quota || '—') + '</b></span>' +
        '<span>订阅 <b class="num" style="color:var(--text)">' + p.subs + '</b></span>' +
        '<span>负责人 <b style="color:var(--text)">' + UI.esc(p.owner) + '</b></span></div>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
        '<div class="switch ' + (p.sub ? 'on' : '') + '" data-sub="' + p.id + '" title="订阅开关"></div><span style="font-size:11.5px;color:var(--text2)">订阅</span>' +
        '<span class="spacer" style="flex:1"></span>' +
        '<button class="btn sm" data-perm="' + p.id + '">' + UI.icon('edit', 11) + ' 权限</button>' +
        '<button class="btn sm" data-detail="' + p.id + '">' + UI.icon('eye', 11) + ' 详情</button></div></div>';
    });
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-fs'); rerender(); });
    });
    root.querySelectorAll('[data-sub]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var p = D.PRODUCTS.filter(function (x) { return x.id === sw.getAttribute('data-sub'); })[0];
        p.sub = !p.sub;
        if (p.sub) p.subs++;
        else p.subs = Math.max(0, p.subs - 1);
        window.REL_LOG('产品', p.sub ? '开启产品订阅' : '关闭产品订阅', p.id);
        UI.toast(p.id + ' 订阅已' + (p.sub ? '开启' : '关闭'));
        window.REL_REFRESH_BADGES();
        rerender();
      });
    });
    root.querySelectorAll('[data-perm]').forEach(function (b) {
      b.addEventListener('click', function () { editPerm(b.getAttribute('data-perm')); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function () { detail(b.getAttribute('data-detail')); });
    });
    root.querySelector('[data-new]').addEventListener('click', newProduct);

    function rerender() { window.REL_MODS.m08.render(document.getElementById('content')); }
  });

  function editPerm(id) {
    var p = D.PRODUCTS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="form-row"><div class="label">产品名称</div><input class="input" value="' + UI.esc(p.name) + '" disabled></div>' +
      '<div class="form-row"><div class="label">可见范围</div><input class="input" id="pp-scope" value="' + UI.esc(p.scope) + '"></div>' +
      '<div class="form-row"><div class="label">调用配额（次/日）</div><input class="input num" type="number" id="pp-quota" value="' + p.quota + '"></div>';
    var md = UI.modal('权限编辑 · ' + p.id, body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      p.scope = md.querySelector('#pp-scope').value || p.scope;
      p.quota = parseInt(md.querySelector('#pp-quota').value, 10) || 0;
      window.REL_LOG('产品', '编辑产品权限', p.id);
      UI.closeModal();
      UI.toast('权限已保存并即时生效');
      window.REL_MODS.m08.render(document.getElementById('content'));
    });
  }

  function detail(id) {
    var p = D.PRODUCTS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">产品编号</div><div class="kv-v mono">' + UI.esc(p.id) + '</div>' +
      '<div class="kk">名称</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.esc(p.status) + '</div>' +
      '<div class="kk">可见范围</div><div class="kv-v">' + UI.esc(p.scope) + '</div>' +
      '<div class="kk">配额</div><div class="kv-v num">' + (p.quota || '—') + '</div>' +
      '<div class="kk">订阅数</div><div class="kv-v num">' + p.subs + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(p.owner) + '</div>' +
      '<div class="kk">更新时间</div><div class="kv-v">' + UI.relTime(p.time) + '</div></div>';
    body += '<div class="sec-title">字段清单</div><div class="oem-tags">' +
      p.fields.map(function (f) { return '<span class="oem-tag">' + UI.esc(f) + '</span>'; }).join('') + '</div>';
    body += '<div class="sec-title">产品说明</div><div style="font-size:12.5px;color:var(--text2)">' + UI.esc(p.desc) + '</div>';
    UI.drawer('数据产品 · ' + p.id, body, '<button class="btn" data-f="c">关闭</button>', 500)
      .querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function newProduct() {
    var body = '<div class="form-row"><div class="label">产品名称</div><input class="input" id="np-name" placeholder="如：关系质量画像"></div>' +
      '<div class="form-row"><div class="label">可见范围</div><input class="input" id="np-scope" placeholder="如：全部 5 类关系"></div>' +
      '<div class="form-row"><div class="label">产品说明</div><textarea class="input" id="np-desc" rows="3" placeholder="描述数据产品用途"></textarea></div>';
    var md = UI.modal('新建数据产品', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var name = (md.querySelector('#np-name').value || '').trim();
      if (!name) { UI.toast('请填写产品名称', 'warn'); return; }
      D.PRODUCTS.push({
        id: 'DP-' + String(909 + D.PRODUCTS.length), name: name, scope: md.querySelector('#np-scope').value || '全部关系',
        status: '草稿', sub: false, quota: 0, owner: D.PEOPLE[0], time: Date.now(),
        desc: md.querySelector('#np-desc').value || '待补充说明', fields: ['件号', '关系类型', '置信度'], subs: 0
      });
      window.REL_LOG('产品', '新建数据产品', name);
      UI.closeModal();
      UI.toast('数据产品已创建（草稿）');
      window.REL_MODS.m08.render(document.getElementById('content'));
    });
  }
})();
