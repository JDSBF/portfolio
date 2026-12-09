/* 成均AI · 后市场 AI 交易助手 — M05 知识问答 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { cat: '全部', kw: '', open: {}, liked: {} };
  var CATS = ['全部', '配件适配', '订单物流', '支付开票', '退换售后', '账号权限', '价格策略', '系统使用'];

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function filtered() {
    return D.FAQS.filter(function (f) {
      if (st.cat !== '全部' && f.cat !== st.cat) return false;
      if (st.kw) {
        if ((f.q + f.a + f.cat).indexOf(st.kw) < 0) return false;
      }
      return true;
    });
  }

  page('m05', function (root) {
    var list = filtered();
    var html = '<div class="page-head"><div><div class="page-title">知识问答<span class="tag">KNOWLEDGE QA</span></div>' +
      '<div class="page-desc">后市场业务 FAQ · 分类检索 · 展开详情 · 有用反馈 · 追问解答</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>问答智能体在线</span></div></div>';

    html += '<div class="toolbar">' +
      CATS.map(function (c) {
        return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + c + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<input class="input" id="faq-search" placeholder="搜索问题 / 关键词…" value="' + UI.esc(st.kw) + '" style="width:240px"></div>';

    html += '<div style="max-height:calc(100vh - 220px);overflow-y:auto">';
    if (!list.length) html += UI.empty('未找到相关问题');
    list.forEach(function (f) {
      var open = st.open[f.id];
      html += '<div class="faq-item' + (open ? ' open' : '') + '" data-faq="' + f.id + '">' +
        '<div class="faq-q" data-q="' + f.id + '"><span class="chev">' + UI.icon('chev', 14) + '</span>' +
        '<span style="flex:1">' + UI.esc(f.q) + '</span>' +
        '<span class="badge gray" style="flex:none">' + f.cat + '</span></div>' +
        '<div class="faq-a">' + UI.esc(f.a) + '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:8px;font-size:11px;color:var(--text3)">' +
        '<span>' + f.likes + ' 人觉得有帮助</span>' +
        '<button class="btn sm ' + (st.liked[f.id] ? 'primary' : '') + '" data-like="' + f.id + '" style="margin-left:auto">' + UI.icon('okc', 12) + ' ' + (st.liked[f.id] ? '已标记有帮助' : '有帮助') + '</button></div></div>';
    });
    html += '</div>';

    /* 追问提问框 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('bot', 14) + ' 追问解答</div>' +
      '<div class="chat-input-row" style="border-top:none;padding:0">' +
      '<input class="input" id="faq-ask" placeholder="输入你的问题，问答智能体将即时解答…">' +
      '<button class="btn primary" id="faq-submit">' + UI.icon('send', 14) + ' 提问</button></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-cat]').forEach(function (c) {
      c.addEventListener('click', function () { st.cat = c.getAttribute('data-cat'); window.TX_MODS.m05.render(document.getElementById('content')); });
    });
    root.querySelector('#faq-search').addEventListener('input', function () { st.kw = this.value; });
    root.querySelector('#faq-search').addEventListener('keydown', function (e) { if (e.key === 'Enter') window.TX_MODS.m05.render(document.getElementById('content')); });
    root.querySelectorAll('[data-q]').forEach(function (q) {
      q.addEventListener('click', function () {
        var id = q.getAttribute('data-q');
        st.open[id] = !st.open[id];
        window.TX_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-like]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-like');
        var f = D.FAQS.filter(function (x) { return x.id === id; })[0];
        if (!st.liked[id]) { f.likes++; st.liked[id] = true; window.TX_LOG('问答', '标记 FAQ 有帮助', f.id); UI.toast('感谢反馈'); }
        window.TX_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelector('#faq-submit').addEventListener('click', function () {
      var v = root.querySelector('#faq-ask').value.trim();
      if (!v) { UI.toast('请输入问题', 'warn'); return; }
      root.querySelector('#faq-ask').value = '';
      window.TX_LOG('问答', '追问提问', v.slice(0, 20));
      UI.toast('问答智能体：已收到追问，正在检索知识库…');
      setTimeout(function () { UI.toast('问答智能体：已为您整理答案（详见 FAQ 列表）'); }, 900);
    });
  });
})();
