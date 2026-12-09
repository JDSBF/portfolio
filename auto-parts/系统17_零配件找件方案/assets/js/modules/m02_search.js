/* 成均AI · 零配件找件方案 — M02 找件工具 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { veh: 'ALL', kw: '', cat: 'ALL', stock: 'ALL', sort: 'match', results: [], searched: false, timer: null };

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  /* 匹配度：基础值 + 适配规则加成（m05 编辑后重算） */
  function matchOf(oe) {
    var h = 0;
    for (var i = 0; i < oe.oe.length; i++) h = (h + oe.oe.charCodeAt(i)) % 18;
    var base = 82 + h;
    var bonus = D.MATCH_BONUS[oe.cat] || 0;
    return Math.max(60, Math.min(99, base + bonus));
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">找件工具<span class="tag">PARTS SEARCH</span></div>' +
      '<div class="page-desc">车型 + 配件关键词 · 流式结果 · 匹配度 / 价格 / 库存 · 一键询价联动渠道订单</div></div></div>';

    /* 搜索行 */
    html += '<div class="card" style="margin-bottom:12px"><div class="toolbar" style="margin-bottom:0">' +
      '<select class="select" id="s-veh" style="width:210px">' +
      '<option value="ALL"' + (st.veh === 'ALL' ? ' selected' : '') + '>全部车型</option>' +
      D.VEHICLES.map(function (v) { return '<option value="' + v.code + '"' + (st.veh === v.code ? ' selected' : '') + '>' + v.code + ' · ' + UI.esc(v.series) + '</option>'; }).join('') +
      '</select>' +
      '<input class="input" id="s-kw" style="flex:1;max-width:340px" placeholder="配件关键词，如：制动片 / 火花塞 / OE 码" value="' + UI.esc(st.kw) + '">' +
      '<button class="btn primary" id="s-go">' + UI.icon('search', 14) + ' 搜索</button>' +
      '<button class="btn" id="s-reset">' + UI.icon('refresh', 14) + ' 重置</button></div></div>';

    /* 筛选行 */
    html += '<div class="toolbar">' +
      '<span class="label" style="margin:0">品类：</span>' +
      ['ALL'].concat(D.CATS).map(function (c) {
        return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + (c === 'ALL' ? '全部' : c) + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<span class="label" style="margin:0">库存：</span>' +
      ['ALL', '有库存'].map(function (s) {
        return '<button class="filter-chip ' + (st.stock === s ? 'on' : '') + '" data-stock="' + s + '">' + (s === 'ALL' ? '全部' : '仅看有库存') + '</button>';
      }).join('') +
      '<select class="select" id="s-sort" style="width:130px">' +
      '<option value="match"' + (st.sort === 'match' ? ' selected' : '') + '>按匹配度</option>' +
      '<option value="priceAsc"' + (st.sort === 'priceAsc' ? ' selected' : '') + '>价格升序</option>' +
      '<option value="priceDesc"' + (st.sort === 'priceDesc' ? ' selected' : '') + '>价格降序</option>' +
      '</select></div>';

    html += '<div id="res-wrap"></div>';

    root.innerHTML = html;

    if (st.searched) renderResults(root, false);
    else root.querySelector('#res-wrap').innerHTML = UI.empty('选择车型并输入配件关键词，开始流式找件');

    root.querySelector('#s-go').addEventListener('click', function () { doSearch(root); });
    root.querySelector('#s-kw').addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(root); });
    root.querySelector('#s-reset').addEventListener('click', function () {
      st.veh = 'ALL'; st.kw = ''; st.cat = 'ALL'; st.stock = 'ALL'; st.sort = 'match'; st.searched = false; st.results = [];
      window.FIND_MODS.m02.render(document.getElementById('content'));
    });
    root.querySelector('#s-veh').addEventListener('change', function () {
      st.veh = this.value;
      if (st.searched) doSearch(root);
    });
    root.querySelector('#s-sort').addEventListener('change', function () {
      st.sort = this.value;
      renderResults(root, false);
    });
    root.querySelectorAll('[data-cat]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.cat = c.getAttribute('data-cat');
        root.querySelectorAll('[data-cat]').forEach(function (x) { x.classList.toggle('on', x === c); });
        if (st.searched) renderResults(root, false);
      });
    });
    root.querySelectorAll('[data-stock]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.stock = c.getAttribute('data-stock');
        root.querySelectorAll('[data-stock]').forEach(function (x) { x.classList.toggle('on', x === c); });
        if (st.searched) renderResults(root, false);
      });
    });
  });

  function doSearch(root) {
    st.veh = document.getElementById('s-veh').value;
    st.kw = document.getElementById('s-kw').value;
    st.searched = true;
    var list = D.OE_LIBRARY.filter(function (oe) {
      if (st.veh !== 'ALL' && oe.fit !== st.veh) return false;
      if (st.cat !== 'ALL' && oe.cat !== st.cat) return false;
      var q = st.kw.trim().toLowerCase();
      if (q && oe.name.toLowerCase().indexOf(q) < 0 && oe.oe.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    st.results = list.map(function (oe) { return { oe: oe, match: matchOf(oe) }; });
    renderResults(root, true);
  }

  function renderResults(root, stream) {
    var wrap = root.querySelector('#res-wrap');
    if (!wrap) return;
    var list = st.results.slice();
    if (st.stock === '有库存') list = list.filter(function (x) { return x.oe.stock > 0; });
    if (st.sort === 'priceAsc') list.sort(function (a, b) { return a.oe.price - b.oe.price; });
    else if (st.sort === 'priceDesc') list.sort(function (a, b) { return b.oe.price - a.oe.price; });
    else list.sort(function (a, b) { return b.match - a.match; });

    var head = '<div style="font-size:12px;color:var(--text2);margin-bottom:10px">共检索到 <b class="num" style="color:var(--accent)">' + list.length + '</b> 个适配配件</div>';
    if (!st.searched) { wrap.innerHTML = UI.empty('输入车型与配件关键词，开始找件'); return; }
    if (!list.length) { wrap.innerHTML = head + UI.empty('未检索到匹配的配件'); return; }

    if (stream) {
      if (st.timer) clearInterval(st.timer);
      wrap.innerHTML = head + '<div class="stream-hint">正在检索 · 结果将逐条呈现…</div>';
      var i = 0;
      st.timer = setInterval(function () {
        if (i < list.length) {
          var box = wrap.querySelector('.stream-hint');
          wrap.insertBefore(div(cardHtml(list[i])), box);
          bindCard(wrap, list[i]);
          i++;
        } else {
          clearInterval(st.timer); st.timer = null;
          var h = wrap.querySelector('.stream-hint');
          if (h) h.remove();
        }
      }, 140);
    } else {
      wrap.innerHTML = head + list.map(function (x) { return cardHtml(x); }).join('');
      list.forEach(function (x) { bindCard(wrap, x); });
    }
  }

  function div(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return d.firstChild;
  }

  function cardHtml(item) {
    var oe = item.oe;
    return '<div class="result-card" data-oe="' + oe.oe + '">' +
      '<div><div class="rc-name">' + UI.esc(oe.name) + '</div>' +
      '<div class="rc-meta">' + UI.esc(oe.oe) + ' · ' + UI.esc(oe.cat) + ' · ' + UI.esc(oe.spec) + '</div>' +
      '<div class="rc-fit">适配 ' + UI.esc(oe.fit) + ' · ' + UI.esc(oe.fitName) + '</div></div>' +
      '<div class="rc-mid"><div class="rc-match"><div class="rm-v">' + item.match + '%</div><div class="rm-k">匹配度</div></div>' +
      '<div class="rc-price">' + UI.fmtMoney(oe.price) + '</div>' +
      '<div class="rc-stock' + (oe.stock > 0 ? '' : ' zero') + '">' + (oe.stock > 0 ? '库存 ' + oe.stock : '缺货') + '</div></div>' +
      '<div class="rc-right"><button class="btn sm primary" data-q="' + oe.oe + '">' + UI.icon('send', 12) + ' 询价</button>' +
      '<button class="btn sm" data-d="' + oe.oe + '">详情</button></div></div>';
  }

  function bindCard(wrap, item) {
    var card = wrap.querySelector('.result-card[data-oe="' + item.oe.oe + '"]');
    if (!card) return;
    card.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      openDetail(item);
    });
    card.querySelector('[data-q]').addEventListener('click', function (e) {
      e.stopPropagation();
      var o = window.FIND_QUOTE(item.oe);
      UI.toast('已生成询价订单 ' + o.id + '（渠道订单可见）');
    });
    card.querySelector('[data-d]').addEventListener('click', function (e) {
      e.stopPropagation();
      openDetail(item);
    });
  }

  function openDetail(item) {
    var oe = item.oe;
    var body = '<div class="kv"><div class="kk">配件</div><div class="kv-v">' + UI.esc(oe.name) + '</div>' +
      '<div class="kk">OE 码</div><div class="kv-v mono">' + UI.esc(oe.oe) + '</div>' +
      '<div class="kk">品类</div><div class="kv-v">' + UI.esc(oe.cat) + ' · ' + UI.esc(oe.spec) + '</div>' +
      '<div class="kk">适配车型</div><div class="kv-v">' + UI.esc(oe.fit) + ' · ' + UI.esc(oe.fitName) + '</div>' +
      '<div class="kk">价格</div><div class="kv-v num">' + UI.fmtMoney(oe.price) + '</div>' +
      '<div class="kk">库存</div><div class="kv-v">' + (oe.stock > 0 ? oe.stock + ' 件' : '缺货') + '</div>' +
      '<div class="kk">匹配度</div><div class="kv-v"><b class="num" style="color:var(--accent)">' + item.match + '%</b></div></div>';
    body += '<div class="sec-title">配件描述</div><div style="font-size:12.5px;color:var(--text2);line-height:1.8">' +
      '该配件收录于原厂目录，规格为 ' + UI.esc(oe.spec) + '，适用于 ' + UI.esc(oe.fitName) + '。库存数据实时同步，匹配度由适配规则库自动计算。</div>';
    var d = UI.drawer(oe.name + ' · 配件详情', body,
      '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn primary" data-f="q">' + UI.icon('send', 14) + ' 生成询价</button>', 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="q"]').addEventListener('click', function () {
      var o = window.FIND_QUOTE(oe);
      UI.closeDrawer();
      UI.toast('已生成询价订单 ' + o.id);
    });
  }
})();
