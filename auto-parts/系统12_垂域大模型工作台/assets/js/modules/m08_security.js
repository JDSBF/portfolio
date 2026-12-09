/* 成均AI · 垂域大模型工作台 — M08 权限与安全 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">权限与安全<span class="tag">ACCESS & SECURITY</span></div>' +
      '<div class="page-desc">场景权限 · 敏感信息拦截 · 合规审查</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-test">' + UI.icon('shield', 13) + ' 拦截验证测试</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">场景权限</div><div class="v">' + D.PERMISSIONS.length + '</div><div class="d">按角色授权</div></div>' +
      '<div class="kpi"><div class="k">今日拦截</div><div class="v">' + D.BLOCK_LOG.length + '</div><div class="d">敏感信息</div></div>' +
      '<div class="kpi"><div class="k">合规审查智能体</div><div class="v" style="color:var(--green)">运行中</div><div class="d">实时审查</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 场景权限配置</div>' +
      '<table class="tbl"><thead><tr><th>场景</th><th>授权角色</th><th>敏感信息拦截</th><th>操作</th></tr></thead><tbody id="perm-tbody"></tbody></table></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 敏感信息拦截日志（' + D.BLOCK_LOG.length + '）</div>' +
      '<div id="block-list" style="max-height:280px;overflow-y:auto"></div></div>';

    root.innerHTML = html;

    renderPerm(root);
    renderBlock(root);

    root.querySelector('#btn-test').addEventListener('click', function () {
      D.BLOCK_LOG.unshift({ time: Date.now(), scene: D.SCENARIOS[Math.floor(Math.random() * 6)].name, kind: ['手机号', '客户名称', '内部成本价'][Math.floor(Math.random() * 3)], action: '已拦截', by: '合规审查智能体' });
      window.VLW_LOG('权限', '拦截验证测试', '1 条');
      UI.toast('已触发拦截验证 1 条敏感信息');
      renderBlock(root);
    });
  });

  function renderPerm(root) {
    var box = root.querySelector('#perm-tbody');
    box.innerHTML = D.PERMISSIONS.map(function (p, i) {
      return '<tr data-perm="' + i + '"><td>' + UI.esc(p.scene) + '</td><td>' + UI.esc(p.roles) + '</td>' +
        '<td><button class="filter-chip ' + (p.sensitive === '开启' ? 'on' : '') + '" data-toggle="' + i + '">' + p.sensitive + '</button></td>' +
        '<td><button class="btn sm" data-edit="' + i + '">编辑角色</button></td></tr>';
    }).join('');
    box.querySelectorAll('[data-perm]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-toggle]') || e.target.closest('[data-edit]')) return;
        var p = D.PERMISSIONS[+el.getAttribute('data-perm')];
        UI.toast('场景：' + p.scene + ' · 角色 ' + p.roles);
      });
    });
    box.querySelectorAll('[data-toggle]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = D.PERMISSIONS[+el.getAttribute('data-toggle')];
        p.sensitive = p.sensitive === '开启' ? '关闭' : '开启';
        window.VLW_LOG('权限', '切换敏感信息拦截', p.scene);
        renderPerm(root);
      });
    });
    box.querySelectorAll('[data-edit]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = D.PERMISSIONS[+el.getAttribute('data-edit')];
        UI.modal('编辑角色 · ' + p.scene,
          '<div class="form-row"><label class="label">授权角色</label><input class="input" id="role-input" value="' + UI.esc(p.roles) + '"></div>',
          '<button class="btn" data-f="c">取消</button><button class="btn primary" data-save="' + el.getAttribute('data-edit') + '">保存</button>', 440);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-save]').addEventListener('click', function () {
          var i = +document.querySelector('.modal [data-save]').getAttribute('data-save');
          D.PERMISSIONS[i].roles = document.querySelector('#role-input').value || D.PERMISSIONS[i].roles;
          window.VLW_LOG('权限', '编辑场景角色', D.PERMISSIONS[i].scene);
          UI.closeModal();
          UI.toast('权限已保存');
          renderPerm(root);
        });
      });
    });
  }

  function renderBlock(root) {
    var box = root.querySelector('#block-list');
    box.innerHTML = D.BLOCK_LOG.map(function (b) {
      return '<div class="issue-row" style="cursor:pointer"><span class="badge red" style="flex:none">拦截</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(b.kind) + ' · ' + UI.esc(b.scene) + '</div>' +
        '<div class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(b.by) + ' · ' + UI.relTime(b.time) + '</div></div>' +
        '<span class="badge green">' + b.action + '</span></div>';
    }).join('');
    box.querySelectorAll('.issue-row').forEach(function (el) {
      el.addEventListener('click', function () { UI.toast('该敏感信息已拦截并替换为占位符'); });
    });
  }
})();
