/* ============================================================
   成均AI · 汽配智链平台 — AI 工作台（多智能体）
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var st = { cur: 'S-1042', typing: false };

  var AGENTS = [
    { key: 'oe', name: 'OE 识别 Agent', desc: 'OE 码 → 产品档案 / SKU' },
    { key: 'swap', name: '互换推荐 Agent', desc: '缺货替换 · 关系图谱推理' },
    { key: 'pub', name: '目录发布 Agent', desc: '批次校验 · 一键发布' },
    { key: 'fit', name: '车型解析 Agent', desc: 'VIN → 车型 → 适配件' }
  ];

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('agent', 'AI 工作台', '多智能体协同：OE 识别 · 互换推荐 · 目录发布 · 车型解析', function (root) {
    var cur = D.SESSIONS.filter(function (s) { return s.id === st.cur; })[0] || D.SESSIONS[0];
    st.cur = cur.id;

    var html = '';
    html += '<div class="page-head"><div><div class="page-title">AI 工作台<span class="tag">AGENT HUB</span></div>' +
      '<div class="page-desc">本月处理 ' + UI.fmtNum(D.STATS.agentSessions) + ' 次会话 · 平均响应 1.8s · 全部回答带数据溯源</div></div>' +
      '<div class="page-actions"><button class="btn primary" id="a-new">' + UI.icon('plus', 14) + ' 新会话</button></div></div>';

    html += '<div id="agent-layout">';
    /* 会话列表 */
    html += '<div class="session-list"><div style="padding:11px 13px;border-bottom:1px solid var(--line);font-size:11px;color:var(--text3);letter-spacing:1px">会话</div>' +
      '<div style="flex:1;overflow-y:auto">';
    D.SESSIONS.forEach(function (s) {
      var last = s.msgs[s.msgs.length - 1];
      html += '<div class="session-item' + (s.id === st.cur ? ' on' : '') + '" data-sid="' + s.id + '">' +
        '<div class="t">' + UI.esc(s.title) + '</div><div class="s">' + UI.esc(s.agent) + ' · ' + UI.esc(last.text.slice(0, 24)) + '…</div></div>';
    });
    html += '</div><div style="padding:10px 13px;border-top:1px solid var(--line);font-size:10.5px;color:var(--text3)">' +
      '4 个 Agent 在线 · 知识库同步于 ' + UI.relTime(D.now - 9 * 3600e3) + '</div></div>';

    /* 对话面板 */
    html += '<div class="chat-panel">' +
      '<div class="chat-head">' + UI.icon('bot', 16) + ' <b>' + UI.esc(cur.agent) + '</b><span class="agent-tag">' + agentTag(cur) + '</span>' +
      '<span style="margin-left:auto;font-size:10.5px;color:var(--text3)">数据源：主数据 + 关系图谱 + 车型库</span></div>' +
      '<div class="chat-body" id="a-body">' + cur.msgs.map(function (m) { return msgHtml(m); }).join('') + '</div>' +
      '<div class="quick-prompts" id="a-prompts">' + promptsHtml() + '</div>' +
      '<div class="chat-input-row">' +
      '<input class="input" id="a-input" placeholder="描述你的需求，或粘贴 OE 码 / VIN…（Enter 发送）">' +
      '<button class="btn primary" id="a-send">' + UI.icon('send', 14) + ' 发送</button>' +
      '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    var body = root.querySelector('#a-body');
    var input = root.querySelector('#a-input');
    var sendBtn = root.querySelector('#a-send');

    /* 历史消息中的卡片交互 */
    root.querySelectorAll('.msg.bot').forEach(function (el) { bindRich(root, el); });

    root.querySelectorAll('[data-sid]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.cur = el.getAttribute('data-sid');
        render(root);
      });
    });
    root.querySelector('#a-new').addEventListener('click', function () {
      var id = 'S-' + (1000 + Math.floor(Math.random() * 9000));
      D.SESSIONS.unshift({ id: id, title: '新会话', agent: 'OE 识别 Agent', time: Date.now(), msgs: [] });
      st.cur = id;
      render(root);
      UI.toast('已创建新会话，可直接粘贴 OE 码或 VIN');
    });
    sendBtn.addEventListener('click', send);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });

    root.querySelectorAll('[data-prompt]').forEach(function (p) {
      p.addEventListener('click', function () {
        input.value = p.getAttribute('data-prompt');
        input.focus();
      });
    });

    function send() {
      var text = input.value.trim();
      if (!text || st.typing) return;
      input.value = '';
      cur.msgs.push({ role: 'user', text: text, time: Date.now() });
      body.insertAdjacentHTML('beforeend', msgHtml(cur.msgs[cur.msgs.length - 1]));
      scrollBottom();
      st.typing = true;
      var typingEl = document.createElement('div');
      typingEl.className = 'msg bot';
      typingEl.innerHTML = '<div class="m-avatar">' + UI.icon('bot', 15) + '</div><div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>';
      body.appendChild(typingEl);
      scrollBottom();

      setTimeout(function () {
        var rep = replyTo(text, cur);
        typingEl.remove();
        cur.msgs.push({ role: 'bot', text: rep.text, rich: rep.rich, time: Date.now() });
        var m = cur.msgs[cur.msgs.length - 1];
        body.insertAdjacentHTML('beforeend', msgShellHtml(m));
        var bubble = body.lastElementChild.querySelector('.bubble');
        typewriter(bubble, m.text, function () {
          if (m.rich) {
            bubble.insertAdjacentHTML('beforeend', '<div class="bot-rich">' + m.rich + '</div>');
            bindRich(root, body.lastElementChild);
          }
          scrollBottom();
          st.typing = false;
        });
      }, 900);
    }

    function scrollBottom() { body.scrollTop = body.scrollHeight; }
    scrollBottom();
  });

  function agentTag(s) {
    if (s.agent.indexOf('OE') >= 0) return '编码识别';
    if (s.agent.indexOf('互换') >= 0) return '图谱推理';
    if (s.agent.indexOf('目录') >= 0) return '渠道发布';
    return '车型适配';
  }

  function msgHtml(m) {
    return msgShellHtml(m);
  }
  function richHTML(rich) {
    if (typeof rich === 'string') {
      var parts = function (key) {
        return (D.MODEL_PARTS[key] || []).map(function (id) { return D.MASTER.filter(function (m) { return m.id === id; })[0]; }).filter(Boolean);
      };
      if (rich === 'g001') return productRich(D.MASTER.filter(function (m) { return m.id === 'G-001'; })[0]);
      if (rich === 'swap') {
        var t = D.MASTER.filter(function (m) { return m.id === 'G-001'; })[0];
        var inter = D.GRAPH.edges.filter(function (e) { return e.s === t.id && e.type === 'inter'; })
          .map(function (e) { return D.GRAPH.nodes.filter(function (n) { return n.id === e.t; })[0]; });
        return swapRich(inter, t);
      }
      if (rich === 'publish') return publishRich(D.PUBLISH[0]);
      if (rich.indexOf('fitment:') === 0) return fitRich(parts(rich.slice(9)));
      return '';
    }
    return rich || '';
  }
  function msgShellHtml(m) {
    var role = m.role;
    return '<div class="msg ' + role + '">' +
      '<div class="m-avatar">' + (role === 'user' ? '我' : UI.icon('bot', 15)) + '</div>' +
      '<div><div class="bubble">' + UI.esc(m.text) + (m.rich ? '<div class="bot-rich">' + richHTML(m.rich) + '</div>' : '') + '</div>' +
      '<div class="m-meta"><span class="m-time">' + UI.relTime(m.time) + '</span>' +
      (role === 'bot' ? '<span style="color:var(--text3)">数据溯源已挂载</span>' : '') + '</div></div></div>';
  }

  function promptsHtml() {
    var ps = [
      '识别 OE 码 06H 121 026 CP',
      'CJ-WP-0188A 缺货，推荐互换件',
      '12 月 TecDoc 批次校验结果',
      '解析 VIN LSVUD60T1N2056342',
      '查询 SKU-7108 库存与适配'
    ];
    return ps.map(function (p) { return '<span class="prompt-chip" data-prompt="' + UI.esc(p) + '">' + UI.esc(p) + '</span>'; }).join('');
  }

  /* ================= 意图与回复 ================= */
  function norm(s) { return String(s || '').toUpperCase().replace(/[\s\-]/g, ''); }

  function replyTo(text, session) {
    var t = norm(text);

    /* 1. VIN */
    var vinM = t.match(/[A-HJ-NPR-Z0-9]{17}/);
    if (vinM && /VIN|解析|适配|这台|车型/.test(text)) {
      var vh = D.VEHICLES.filter(function (v) { return v.vin === vinM[0]; })[0];
      if (vh) {
        var parts = (D.MODEL_PARTS[vh.modelKey] || []).map(function (id) { return D.MASTER.filter(function (m) { return m.id === id; })[0]; }).filter(Boolean);
        return { text: '已解析 VIN ' + vinM[0] + '：' + vh.brand + ' ' + vh.series + '（' + vh.year + ' 款，' + vh.engine + '，' + vh.gearbox + '）。匹配到我方 ' + parts.length + ' 个适配件，其中核心适配 ' + parts.filter(function (p) { return D.fitLevel(p.id) === '核心适配'; }).length + ' 项，清单如下。', rich: fitRich(parts) };
      }
      return { text: '该 VIN（' + vinM[0] + '）暂未命中本地车型库，已生成数据补录请求并同步给车型数据工程师，预计 2 小时内完成档案补充。', rich: '' };
    }

    /* 2. OE 码识别 */
    if (/OE|料号|识别|标签|照片/.test(text) || /^[A-Z0-9]{3}[\s\-]?[0-9]{3}[\s\-]?[0-9]{3}/.test(text.trim())) {
      var cands = (text.match(/[A-HJ-NPR-Z0-9][A-HJ-NPR-Z0-9\s\-\.]{5,}/g) || []).map(norm).filter(function (c) { return c.length >= 9; });
      var hits = D.MASTER.filter(function (m) {
        return m.oems.some(function (o) {
          return cands.some(function (c) {
            return norm(o.code) === c || (c.length >= 9 && norm(o.code).indexOf(c) >= 0);
          });
        });
      });
      if (hits.length) {
        var m = hits[0];
        var relCars = Object.keys(D.MODEL_PARTS).filter(function (k) { return D.MODEL_PARTS[k].indexOf(m.id) >= 0; }).length;
        return {
          text: '识别成功。该编码对应我方在库产品 ' + m.pn + '，主数据置信度 ' + m.confidence + '%，适配 ' + relCars + ' 个车型档案，可直接用于报价与目录发布。',
          rich: productRich(m)
        };
      }
      return { text: '已在主数据与历史映射中检索，未找到与该编码一致的在库产品。可能原因：非我司配套范围的 OE 码、历史映射未收录、或编码录入有误。我已记录本次检索，如需人工核对请转数据治理队列。', rich: '' };
    }

    /* 3. 互换推荐 */
    if (/互换|替代|缺货|替换|断货|没货/.test(text)) {
      var pnM = t.match(/CJ-[A-Z]{2}-\d{4}[A-Z]?/);
      var target = pnM ? D.MASTER.filter(function (m) { return norm(m.pn) === pnM[0]; })[0] : D.MASTER.filter(function (m) { return m.id === 'G-001'; })[0];
      var inters = D.GRAPH.edges.filter(function (e) { return e.s === target.id && e.type === 'inter'; })
        .map(function (e) { return D.GRAPH.nodes.filter(function (n) { return n.id === e.t; })[0]; });
      if (inters.length) {
        return {
          text: '已从关系图谱检索到 ' + target.pn + ' 的 ' + inters.length + ' 个双向互换方案（置信度均 ≥ 92%）。建议优先推荐 GMB 与 Airtex（渠道价与交期最优），同步可查看各方案的渠道库存。',
          rich: swapRich(inters, target)
        };
      }
      return { text: '该产品暂无已认证的互换关系。如需建立互换映射，请提供第三方件参数与检测报告，由数据治理队列认证后入图。', rich: '' };
    }

    /* 4. 目录发布 */
    if (/发布|目录|TecDoc|批次|校验|ACES|PIES/.test(text)) {
      var p = D.PUBLISH.filter(function (x) { return x.status === '校验中' || x.status === '待审核'; })[0] || D.PUBLISH[0];
      return {
        text: '最近批次 ' + p.id + '（' + p.channel + '，' + p.batch + '）当前状态：' + p.status + '。共 ' + p.sku + ' 个 SKU，通过 ' + p.pass + '、警告 ' + p.warn + '、错误 ' + p.err + '。' +
          (p.err ? '错误项需整改后方可发布，我已生成整改清单。' : '校验全部通过，可进入审核。'),
        rich: publishRich(p)
      };
    }

    /* 5. 库存查询 */
    if (/库存|查询|SKU-/.test(text)) {
      var skuM = t.match(/SKU-\d{4}/);
      var m = skuM ? D.MASTER.filter(function (x) { return norm(x.sku) === skuM[0]; })[0] : null;
      if (m) {
        var cars = Object.keys(D.MODEL_PARTS).filter(function (k) { return D.MODEL_PARTS[k].indexOf(m.id) >= 0; }).length;
        return { text: m.sku + ' 对应 ' + m.pn + '（' + m.name + '）。当前总库存 ' + UI.fmtNum(m.stock) + ' 件，适配 ' + cars + ' 个车型档案，参考价 ' + UI.fmtMoney(m.price) + '。', rich: productRich(m) };
      }
      return { text: '未检索到该 SKU，请核对编码。也可在「产品主数据」中按名称检索。', rich: '' };
    }

    /* 默认 */
    return {
      text: '已收到。我可以处理的场景包括：① OE 码识别（直接粘贴编码或描述标签内容）；② 互换件推荐（告知缺货产品）；③ 目录发布（询问 TecDoc / ACES / PIES 批次状态）；④ VIN 车型解析与适配件清单。请描述具体需求。',
      rich: ''
    };
  }

  function productRich(m) {
    return '<div class="rich-card" data-goto-master="' + m.id + '">' +
      '<div class="rt">' + UI.icon('boxes', 14) + ' ' + UI.esc(m.pn) + ' · ' + UI.esc(m.name) + '</div>' +
      '<div class="rd">' + UI.esc(m.cat) + ' · ' + UI.esc(m.line) + ' · ' + UI.esc(m.brand) + '</div>' +
      '<div class="rr">' +
      (m.oems[0] ? '<span>OE <b class="mono">' + UI.esc(m.oems[0].code) + '</b></span>' : '') +
      '<span>SKU <b class="mono">' + UI.esc(m.sku) + '</b></span>' +
      '<span>库存 <b>' + UI.fmtNum(m.stock) + '</b> 件</span>' +
      '<span>参考价 <b>' + UI.fmtMoney(m.price) + '</b></span>' +
      '<span>置信度 <b>' + m.confidence + '%</b></span>' +
      '</div>' +
      '<div style="margin-top:8px;display:flex;gap:6px"><button class="btn sm" data-rq="' + m.id + '">' + UI.icon('plus', 12) + ' 加入报价单</button>' +
      '<button class="btn sm" data-rm="' + m.id + '">' + UI.icon('eye', 12) + ' 查看档案</button></div></div>';
  }

  function swapRich(inters, target) {
    var h = '<div class="rich-card" style="cursor:default"><div class="rt">' + UI.icon('graph', 14) + ' 互换方案（' + target.pn + '）</div><div class="rd">来源：内部关系图谱 · 双向互换 · 参数经检测认证</div>';
    h += '<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">';
    inters.forEach(function (n, i) {
      h += '<div style="display:flex;align-items:center;gap:8px;padding:7px 9px;background:var(--panel2);border:1px solid var(--line);border-radius:8px">' +
        '<span class="badge ' + (i < 2 ? 'green' : 'blue') + '">' + (i < 2 ? '推荐' : '备选') + '</span>' +
        '<div style="flex:1"><div style="font-size:12px;font-weight:600">' + UI.esc(n.brand) + ' ' + UI.esc(n.name) + '</div>' +
        '<div class="mono" style="font-size:10.5px;color:var(--text3)">' + UI.esc(n.code) + '</div></div>' +
        '<div class="num" style="font-size:11.5px">' + UI.fmtMoney(n.price) + '</div>' +
        '<span style="font-size:10.5px;color:var(--text3)">置信度 9' + (2 + i) + '%</span></div>';
    });
    h += '</div><div style="margin-top:8px;display:flex;gap:6px">' +
      '<button class="btn sm primary" data-rswap="' + target.id + '">生成替代销售方案</button>' +
      '<button class="btn sm" data-rg="' + target.id + '">打开关系图谱</button></div></div>';
    return h;
  }

  function fitRich(parts) {
    var h = '<div class="rich-card" style="cursor:default"><div class="rt">' + UI.icon('car', 14) + ' 适配件清单（' + parts.length + '）</div>';
    h += '<div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;max-height:250px;overflow-y:auto">';
    parts.slice(0, 8).forEach(function (p) {
      var lv = D.fitLevel(p.id);
      h += '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:var(--panel2);border:1px solid var(--line);border-radius:8px">' +
        '<span class="badge ' + (lv === '核心适配' ? 'green' : 'blue') + '" style="flex:none">' + lv + '</span>' +
        '<div style="flex:1;min-width:0"><div class="mono" style="font-size:11px;color:#9fd8f5">' + UI.esc(p.pn) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(p.name) + '</div></div>' +
        '<div class="num" style="font-size:11px;flex:none">' + UI.fmtMoney(p.price) + '</div>' +
        '<button class="btn sm" style="flex:none" data-rq="' + p.id + '">加报价</button></div>';
    });
    if (parts.length > 8) h += '<div style="font-size:11px;color:var(--text3);padding:4px 2px">… 其余 ' + (parts.length - 8) + ' 项请在「车型适配」中查看完整清单</div>';
    h += '</div></div>';
    return h;
  }

  function publishRich(p) {
    var stMap = { '校验中': 'blue', '待审核': 'amber', '已发布': 'green', '校验失败': 'red' };
    return '<div class="rich-card" style="cursor:default"><div class="rt">' + UI.icon('upload', 14) + ' ' + UI.esc(p.id) + ' · ' + UI.esc(p.channel) +
      ' <span class="badge ' + stMap[p.status] + '">' + p.status + '</span></div>' +
      '<div class="rd">' + UI.esc(p.batch) + ' · ' + p.sku + ' SKU · 负责人 ' + UI.esc(p.owner) + '</div>' +
      '<div style="display:flex;gap:10px;margin-top:8px">' +
      '<span class="badge green">通过 ' + p.pass + '</span><span class="badge amber">警告 ' + p.warn + '</span><span class="badge red">错误 ' + p.err + '</span></div>' +
      '<div style="margin-top:9px"><div class="progress"><i style="width:' + p.progress + '%"></i></div><div style="font-size:10px;color:var(--text3);margin-top:3px">校验进度 ' + p.progress + '%</div></div>' +
      '<div style="margin-top:9px;display:flex;gap:6px">' +
      '<button class="btn sm primary" data-rp="' + p.id + '">' + UI.icon('check', 12) + ' 进入审核</button>' +
      '<button class="btn sm" data-rpub="' + p.id + '">查看任务详情</button></div></div>';
  }

  function bindRich(root, msgEl) {
    msgEl.querySelectorAll('[data-goto-master]').forEach(function (b) {
      b.addEventListener('click', function () { location.hash = '#/master'; });
    });
    msgEl.querySelectorAll('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = D.MASTER.filter(function (x) { return x.id === b.getAttribute('data-rm'); })[0];
        location.hash = '#/master';
        setTimeout(function () { window.PAGES.master.openDetail && window.PAGES.master.openDetail(m.id); }, 80);
      });
    });
    msgEl.querySelectorAll('[data-rq]').forEach(function (b) {
      b.addEventListener('click', function () {
        b.disabled = true; b.textContent = '已加入';
        UI.toast('已加入报价单');
      });
    });
    msgEl.querySelectorAll('[data-rswap]').forEach(function (b) {
      b.addEventListener('click', function () { UI.toast('替代销售方案已生成，已推送至销售工作台', 'success'); });
    });
    msgEl.querySelectorAll('[data-rg]').forEach(function (b) {
      b.addEventListener('click', function () { location.hash = '#/graph'; });
    });
    msgEl.querySelectorAll('[data-rp]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = D.PUBLISH.filter(function (x) { return x.id === b.getAttribute('data-rp'); })[0];
        if (p && p.status === '待审核') {
          p.status = '已发布'; p.progress = 100; p.time = Date.now(); p.owner = D.USER.name;
          D.ACTIVITIES.unshift({ who: D.USER.name, act: '通过 AI 工作台审核发布 ' + p.channel + ' 批次 ' + p.id, time: Date.now() });
          UI.toast(p.id + ' 已发布至 ' + p.channel);
          b.textContent = '已发布';
          b.disabled = true;
        } else {
          UI.toast('该批次尚未完成校验，整改错误项后即可审核', 'warn');
        }
      });
    });
    msgEl.querySelectorAll('[data-rpub]').forEach(function (b) {
      b.addEventListener('click', function () { location.hash = '#/publish'; });
    });
  }

  /* 打字机 */
  function typewriter(el, text, done) {
    var i = 0;
    el.textContent = '';
    (function step() {
      if (i < text.length) {
        el.textContent += text.charAt(i++);
        setTimeout(step, 14);
      } else {
        done();
      }
    })();
  }
})();
