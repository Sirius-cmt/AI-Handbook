/* ============================================================
   widgets.js · 互动工具（全部离线运行，输出为预先写好的演示）
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;
  const esc = H.esc;
  H.widgetList = [];

  function def(id, title, desc, mount) {
    H.widgetList.push({ id: id, title: title, desc: desc });
    H.registerWidget(id, mount);
  }
  function frame(title, note, inner) {
    return '<div class="widget"><div class="widget-head"><div class="w-title">' + H.sprite('sliders', 2) + title +
      '</div><div class="w-note">' + note + '</div></div><div class="widget-body">' + inner + '</div></div>';
  }
  function seg(items, active, attr) {
    return '<div class="seg">' + items.map(function (it, i) {
      return '<button type="button" ' + attr + '="' + i + '" aria-pressed="' + (i === active) + '">' + it + '</button>';
    }).join('') + '</div>';
  }
  // 返回这次点击是否换了一个选项；点已选中的那个会提示一下，不至于毫无动静
  function press(buttons, active) {
    const was = active.getAttribute('aria-pressed') === 'true';
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === active ? 'true' : 'false'); });
    return !was;
  }
  function meter(pct, label) { return H.meter(pct, label); }

  // ============================================================
  // 1. 分词估算器
  // ============================================================
  const PRICES = {
    opus: { name: 'Claude Opus 5.6', input: 4, output: 20, cacheRead: 0.2 },
    sonnet: { name: 'Claude Sonnet 5.6', input: 2, output: 10, cacheRead: 0.1 },
    haiku: { name: 'Claude Haiku 5.5', input: 0.1, output: 0.5, cacheRead: 0.01 },
  };

  function estimateTokens(text) {
    const out = [];
    const re = /[一-鿿]|[A-Za-z]+|\d+|\s+|[^\sA-Za-z0-9一-鿿]/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const s = m[0];
      if (/^[一-鿿]$/.test(s)) out.push(s);
      else if (/^[A-Za-z]+$/.test(s)) { for (let i = 0; i < s.length; i += 4) out.push(s.slice(i, i + 4)); }
      else if (/^\d+$/.test(s)) { for (let i = 0; i < s.length; i += 3) out.push(s.slice(i, i + 3)); }
      else if (/^\s+$/.test(s)) { /* 空白不计入 */ }
      else out.push(s);
    }
    return out;
  }

  def('tokenizer', '分词估算器', '输入一段文字，看它被切成多少 token，以及这次调用大约多少钱。', function (root) {
    root.innerHTML = frame('分词估算器', '示意估算，非真实分词器', '' +
      '<div class="field"><label for="tk-text">输入文字</label><textarea id="tk-text" rows="3">大模型不会一次读入整段文字，而是把它切成 token。Hello world, 你好，世界！</textarea></div>' +
      '<div class="field"><label for="tk-model">按哪个模型计价</label><select id="tk-model">' +
      Object.keys(PRICES).map(function (k) { return '<option value="' + k + '">' + PRICES[k].name + '（输入 $' + PRICES[k].input + ' / 百万 token）</option>'; }).join('') +
      '</select></div>' +
      '<div class="tokens" id="tk-out" aria-label="估算的 token 切分"></div>' +
      '<div class="stat-row" style="margin-top:12px" id="tk-stats"></div>' +
      '<p class="mini-note">估算规则：每个汉字算 1 个 token；英文单词每 4 个字母算 1 个；数字每 3 位算 1 个；标点各算 1 个。真实分词器会把常用词合并成一个 token，所以实际数量通常比这里略少。价格是输入价，输出通常贵 4–5 倍。</p>');

    const ta = root.querySelector('#tk-text');
    const sel = root.querySelector('#tk-model');
    const out = root.querySelector('#tk-out');
    const stats = root.querySelector('#tk-stats');
    function render() {
      const text = ta.value;
      const toks = estimateTokens(text);
      out.innerHTML = toks.length
        ? toks.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('')
        : '<span class="mini-note" style="border:0">（空）</span>';
      const p = PRICES[sel.value];
      const cost = (toks.length * p.input) / 1e6;
      const perDollar = cost > 0 ? Math.round(1 / cost) : 0;
      stats.innerHTML =
        '<div class="stat"><div class="s-label">估算 token 数</div><div class="s-value">' + toks.length + '</div><div class="s-note">' + text.length + ' 个字符</div></div>' +
        '<div class="stat"><div class="s-label">输入成本</div><div class="s-value">$' + (cost < 0.01 ? cost.toFixed(6) : cost.toFixed(4)) + '</div><div class="s-note">' + (perDollar ? '约 ' + perDollar.toLocaleString() + ' 次才花 1 美元' : '—') + '</div></div>' +
        '<div class="stat"><div class="s-label">占 1M 上下文窗口</div><div class="s-value">' + ((toks.length / 1e6) * 100).toFixed(4) + '%</div><div class="s-note">Claude 5 系列为 100 万 token</div></div>';
    }
    ta.addEventListener('input', function () { H.usedTool('tokenizer'); render(); });
    sel.addEventListener('change', render);
    render();
  });

  // ============================================================
  // 2. 提示词实验室
  // ============================================================
  const LAB = [
    {
      name: '写周报',
      input: '本周：修了登录页闪退；和供应商对齐了新版接口；支付成功率从 91% 提到 94%；发票系统被合规卡住，需要法务周三前回复。',
      versions: [
        {
          label: 'v1 一句话',
          prompt: '帮我写份周报。',
          output: '本周工作总结：本周完成了一些工作，取得了一定成果。下周将继续努力，争取更好的成绩。',
          scores: [20, 10, 20],
          note: '没有背景、没有数据、没有格式。模型只能给「正确的废话」，而且每次都不一样。',
        },
        {
          label: 'v2 加角色和目标',
          prompt: '你是一个擅长写周报的团队负责人。帮我把下面的流水账改写成给领导看的周报，突出结果和风险。\n\n' + '（流水账）',
          output: '本周主要完成了登录页闪退修复，并与供应商对齐新版接口。支付成功率提升至 94%。发票系统目前被合规卡住，需要法务配合。下周将继续推进。',
          scores: [60, 55, 40],
          note: '给了角色和目标，输出通顺多了。但没规定结构、长度和取舍标准，换个人写又是另一个样子。',
        },
        {
          label: 'v3 结构化 + 约束',
          prompt: '角色：团队负责人，向直属领导汇报。\n任务：把流水账改写成周报。\n输出格式（严格按这四节）：\n1. 本周结论（不超过 3 条，每条必须带数字）\n2. 关键进展\n3. 风险与阻塞（写清需要谁在何时做什么）\n4. 下周计划\n约束：不超过 300 字；不编造数字；没有数据的地方写「待补」。\n输入：\n（流水账）',
          output: '【本周结论】\n1. 支付成功率 91% → 94%\n2. 登录页闪退已修复\n3. 新版接口已与供应商对齐\n\n【关键进展】修复登录页闪退；完成供应商接口对齐。\n\n【风险与阻塞】发票系统被合规卡住，需要法务在周三前回复。\n\n【下周计划】待补',
          scores: [95, 95, 85],
          note: '结构、长度、禁止项、缺信息时怎么办都写死了。格式部分可以原样复用，每次只换输入——这就是「工程式」。',
        },
      ],
    },
    {
      name: '客服退款',
      input: '客户：我上周买的咖啡机漏水，要求退款。',
      versions: [
        {
          label: 'v1 一句话',
          prompt: '回复一下这个客户，他要求退款。',
          output: '您好，非常抱歉给您带来不便。我们会尽快为您处理退款事宜，请您耐心等待。感谢您的理解与支持。',
          scores: [20, 15, 25],
          note: '没有引用政策，没有承诺边界，也没有下一步动作。客服不敢直接发出去。',
        },
        {
          label: 'v2 加角色和政策',
          prompt: '你是星桥咖啡的客服，语气诚恳。客户上周买的咖啡机漏水要求退款，请按公司政策回复。',
          output: '您好，很抱歉咖啡机出现问题。根据我们的政策，质量问题可以退货退款。请您提供订单号和照片，我们核实后为您办理。',
          scores: [65, 60, 45],
          note: '方向对了，但「公司政策」是什么模型不知道，核实什么、几天回复也全靠它猜。',
        },
        {
          label: 'v3 结构化 + 约束',
          prompt: '角色：星桥咖啡客服。\n政策：质量问题 7 天内可退；需提供订单号与故障照片；核实后 3 个工作日内原路退款。\n回复必须包含：① 共情一句 ② 说明需要的材料 ③ 说明处理时限 ④ 一个明确的下一步。\n禁止：承诺无法保证的补偿；猜测故障原因。\n长度：120 字以内。',
          output: '您好，咖啡机漏水一定很影响使用，非常抱歉。请回复订单号和一张故障照片，我们在 3 个工作日内核实，核实通过后原路退款。收到材料后我会第一时间跟进。',
          scores: [95, 95, 90],
          note: '把政策、必含要素、禁止项、长度都写清。政策变了只改这一处，不用重训模型。',
        },
      ],
    },
    {
      name: '代码审查',
      input: 'def avg(xs):\n    return sum(xs) / len(xs)',
      versions: [
        {
          label: 'v1 一句话',
          prompt: '看看这段代码有什么问题。',
          output: '这段代码实现了求平均值，功能基本正确。建议增加注释，并考虑使用更 Pythonic 的写法。',
          scores: [15, 10, 20],
          note: '没有标准，模型只会说安全的套话。真正的问题（空列表会崩）被漏掉了。',
        },
        {
          label: 'v2 加角色和维度',
          prompt: '你是资深 Python 工程师，审查这段代码的正确性和安全性，按严重程度排序。',
          output: '1. 当 xs 为空列表时会抛出 ZeroDivisionError。\n2. 没有做类型检查。\n3. 建议改用 statistics.mean。',
          scores: [65, 60, 45],
          note: '找到主要问题了，但「没做类型检查」是凑数的，输出格式也每次不同，没法自动统计。',
        },
        {
          label: 'v3 结构化 + 约束',
          prompt: '角色：资深 Python 工程师。\n任务：审查代码，只报有把握的正确性或安全性问题。\n每条按此格式：位置 | 问题 | 触发条件 | 修复建议。\n约束：没有把握的不要写；确实没问题就输出「未发现」。\n最后附一行：总体结论（一句话）。',
          output: 'avg | 空列表时除以零 | xs == [] | 返回 0.0 或抛出带说明的 ValueError\n\n总体结论：逻辑正确，但缺少空输入处理。',
          scores: [95, 95, 90],
          note: '「只报有把握的」和「没问题就说未发现」是两条关键约束：前者提高信噪比，后者防止它硬凑。',
        },
      ],
    },
  ];
  const DIMS = ['明确度', '可执行性', '稳定性'];

  def('prompt-lab', '提示词实验室', '同一个任务、三版提示词：对比输出和打分，看清每加一条约束带来什么。', function (root) {
    root.innerHTML = frame('提示词实验室', '输出为预先写好的演示', '' +
      '<div class="field"><label>选一个任务</label><div id="pl-scenes">' + seg(LAB.map(function (s) { return s.name; }), 0, 'data-scene') + '</div></div>' +
      '<div class="field"><label>选一版提示词</label><div id="pl-vers">' + seg(LAB[0].versions.map(function (v) { return v.label; }), 0, 'data-ver') + '</div></div>' +
      '<div class="field"><label>任务输入</label><div class="out-box" id="pl-input" style="margin-top:0"></div></div>' +
      '<div class="field"><label>提示词</label><div class="out-box" id="pl-prompt" style="margin-top:0;font-family:var(--mono);font-size:14px"></div></div>' +
      '<div class="field"><label>模型输出（演示）</label><div class="out-box" id="pl-output" style="margin-top:0"></div></div>' +
      '<table class="score-table" id="pl-scores"></table>' +
      '<p id="pl-note" style="margin:10px 0 0"></p>');

    let si = 0, vi = 0;
    function render() {
      const s = LAB[si], v = s.versions[vi];
      root.querySelector('#pl-input').textContent = s.input;
      root.querySelector('#pl-prompt').textContent = v.prompt;
      root.querySelector('#pl-output').textContent = v.output;
      root.querySelector('#pl-scores').innerHTML = '<thead><tr><th>维度</th><th style="width:45%">得分</th><th>说明</th></tr></thead><tbody>' +
        DIMS.map(function (d, i) {
          const hint = ['读一遍就知道要什么', '拿到就能用，不用再改', '换个人、换一天，结果差不多'][i];
          return '<tr><td>' + d + '</td><td>' + meter(v.scores[i], d + ' ' + v.scores[i] + ' 分') + '</td><td class="mini-note">' + hint + '</td></tr>';
        }).join('') + '</tbody>';
      root.querySelector('#pl-note').innerHTML = '<strong>为什么是这样：</strong>' + esc(v.note);
    }
    root.querySelector('#pl-scenes').addEventListener('click', function (e) {
      const b = e.target.closest('[data-scene]');
      if (!b) return;
      const same = !press(root.querySelectorAll('[data-scene]'), b);
      si = Number(b.dataset.scene); vi = 0;
      const vb = root.querySelector('#pl-vers');
      vb.innerHTML = seg(LAB[si].versions.map(function (v) { return v.label; }), 0, 'data-ver');
      H.usedTool('prompt-lab');
      render();
      if (same) H.toast('已经在这个任务上');
    });
    root.querySelector('#pl-vers').addEventListener('click', function (e) {
      const b = e.target.closest('[data-ver]');
      if (!b) return;
      const same = !press(root.querySelectorAll('[data-ver]'), b);
      vi = Number(b.dataset.ver);
      H.usedTool('prompt-lab');
      render();
      if (same) H.toast('已经选中这一版');
    });
    render();
  });

  // ============================================================
  // 3. 成本计算器
  // ============================================================
  const PRESETS = [
    { name: '个人项目', inTok: 1500, outTok: 400, req: 200, hit: 60 },
    { name: '小团队产品', inTok: 4000, outTok: 800, req: 5000, hit: 70 },
    { name: '创业公司', inTok: 6000, outTok: 1200, req: 50000, hit: 80 },
  ];

  def('cost-calc', '成本计算器', '按模型、token 数、请求量和缓存命中率，估算每天每月的 API 花费。', function (root) {
    root.innerHTML = frame('成本计算器', '价格：2026 年 12 月官方定价页', '' +
      '<div class="field"><label>快速填入</label><div class="seg" id="cc-presets">' +
      PRESETS.map(function (p, i) { return '<button type="button" data-preset="' + i + '">' + p.name + '</button>'; }).join('') + '</div></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="cc-model">模型</label><select id="cc-model">' +
      Object.keys(PRICES).map(function (k) { return '<option value="' + k + '">' + PRICES[k].name + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="cc-in">每次输入 token</label><input type="number" id="cc-in" min="0" step="100" value="4000"></div>' +
      '<div class="field"><label for="cc-out">每次输出 token</label><input type="number" id="cc-out" min="0" step="100" value="800"></div>' +
      '<div class="field"><label for="cc-req">每天请求数</label><input type="number" id="cc-req" min="0" step="100" value="5000"></div>' +
      '</div>' +
      '<div class="field"><label for="cc-hit">提示词缓存命中率：<strong id="cc-hit-val">70%</strong></label><input type="range" id="cc-hit" min="0" max="100" step="5" value="70"></div>' +
      '<div class="stat-row" id="cc-stats"></div>' +
      '<p id="cc-save" style="margin:12px 0 0"></p>' +
      '<p class="mini-note">计算方式：每次成本 = 未命中输入 × 输入价 + 命中输入 × 缓存读取价 + 输出 × 输出价。缓存读取价：Opus 5.6 $0.20、Sonnet 5.6 $0.10（每百万 token）；Haiku 5.5 按输入价的 10% 估算。价格会变，以各厂商定价页为准。</p>');

    const q = function (s) { return root.querySelector(s); };
    function render() {
      const p = PRICES[q('#cc-model').value];
      const inTok = Math.max(0, Number(q('#cc-in').value) || 0);
      const outTok = Math.max(0, Number(q('#cc-out').value) || 0);
      const req = Math.max(0, Number(q('#cc-req').value) || 0);
      const hit = Math.min(100, Math.max(0, Number(q('#cc-hit').value) || 0)) / 100;
      q('#cc-hit-val').textContent = Math.round(hit * 100) + '%';
      const per = (inTok * (1 - hit) * p.input + inTok * hit * p.cacheRead + outTok * p.output) / 1e6;
      const perNoCache = (inTok * p.input + outTok * p.output) / 1e6;
      const day = per * req, month = day * 30;
      const monthNo = perNoCache * req * 30;
      const fmt = function (v) { return v >= 100 ? '$' + v.toFixed(0) : v >= 1 ? '$' + v.toFixed(2) : '$' + v.toFixed(4); };
      q('#cc-stats').innerHTML =
        '<div class="stat"><div class="s-label">每次调用</div><div class="s-value">' + fmt(per) + '</div><div class="s-note">' + p.name + '</div></div>' +
        '<div class="stat"><div class="s-label">每天</div><div class="s-value">' + fmt(day) + '</div><div class="s-note">' + req.toLocaleString() + ' 次请求</div></div>' +
        '<div class="stat"><div class="s-label">每月（30 天）</div><div class="s-value">' + fmt(month) + '</div><div class="s-note">缓存命中率 ' + Math.round(hit * 100) + '%</div></div>';
      const save = monthNo > 0 ? Math.round((1 - month / monthNo) * 100) : 0;
      q('#cc-save').innerHTML = hit > 0
        ? '不启用缓存时每月约 <strong>' + fmt(monthNo) + '</strong>，缓存每月省下 <strong>' + fmt(monthNo - month) + '</strong>（' + save + '%）。'
        : '把命中率拉到 70% 以上，看看能省多少。';
    }
    ['#cc-model', '#cc-in', '#cc-out', '#cc-req', '#cc-hit'].forEach(function (s) {
      q(s).addEventListener('input', function () { H.usedTool('cost-calc'); render(); });
      q(s).addEventListener('change', render);
    });
    q('#cc-presets').addEventListener('click', function (e) {
      const b = e.target.closest('[data-preset]');
      if (!b) return;
      const p = PRESETS[Number(b.dataset.preset)];
      const same = q('#cc-in').value === String(p.inTok) && q('#cc-out').value === String(p.outTok) &&
        q('#cc-req').value === String(p.req) && q('#cc-hit').value === String(p.hit);
      q('#cc-in').value = p.inTok; q('#cc-out').value = p.outTok; q('#cc-req').value = p.req; q('#cc-hit').value = p.hit;
      H.usedTool('cost-calc');
      render();
      H.toast(same ? '已经是「' + p.name + '」这组数字' : '已填入「' + p.name + '」');
    });
    render();
  });

  // ============================================================
  // 4. RAG 模拟器
  // ============================================================
  const KB = {
    c1: { src: '会员手册 2.1', text: '会员每消费 1 元累计 1 积分。积分自获得之日起 6 个月后过期，系统会在过期前 30 天发送短信提醒。' },
    c2: { src: '会员手册 2.2', text: '积分可在门店或小程序兑换饮品，100 积分抵扣 3 元。兑换后不可退。' },
    c3: { src: '会员手册 2.3', text: '累计 1000 积分升为银卡，3000 积分升为金卡。金卡享全场 9 折。' },
    c4: { src: '活动公告 2026-11', text: '2026 年 11 月新品为「桂花燕麦拿铁」，会员购买享双倍积分。' },
    c5: { src: '退款政策 1.1', text: '饮品制作完成后不支持退款。若饮品有质量问题，请在取餐后 30 分钟内联系门店。' },
    c6: { src: '退款政策 1.2', text: '款项将原路退回原支付渠道，3–5 个工作日到账，实际到账时间以银行或支付机构处理为准。' },
    c7: { src: '门店须知 3.1', text: '门店营业时间为每日 7:30–21:00，节假日正常营业。' },
    c8: { src: '活动公告 2026-10', text: '每月 8 日为会员日，全场饮品第二杯半价。' },
  };
  const RAG_Q = [
    {
      q: '我的积分多久会过期？',
      none: { text: '星桥咖啡的积分通常在 12 个月后过期，建议年底前使用。', bad: true },
      keyword: { hits: [['c1', 0.92], ['c2', 0.31], ['c3', 0.22]] },
      vector: { hits: [['c1', 0.88], ['c3', 0.71], ['c2', 0.66]] },
      hybrid: { hits: [['c1', 0.95], ['c3', 0.31], ['c2', 0.18]] },
      answer: '积分自获得之日起 6 个月后过期，过期前 30 天会发短信提醒。',
      cite: '会员手册 2.1',
    },
    {
      q: '退款多久能到账？',
      none: { text: '一般 1–3 个工作日就能到账。', bad: true },
      keyword: { hits: [['c6', 0.78], ['c5', 0.55], ['c1', 0.12]] },
      vector: { hits: [['c6', 0.90], ['c5', 0.60], ['c4', 0.15]] },
      hybrid: { hits: [['c6', 0.96], ['c5', 0.35], ['c1', 0.05]] },
      answer: '款项原路退回原支付渠道，3–5 个工作日到账，实际以银行或支付机构处理为准。',
      cite: '退款政策 1.2',
    },
    {
      q: '我买的杯子坏了，能退钱吗？',
      none: { text: '可以，杯子属于商品，七天无理由退货。', bad: true },
      keyword: { hits: [['c5', 0.28], ['c6', 0.21], ['c7', 0.09]] },
      vector: { hits: [['c5', 0.86], ['c6', 0.52], ['c1', 0.14]] },
      hybrid: { hits: [['c5', 0.93], ['c6', 0.25], ['c1', 0.04]] },
      answer: '如果是质量问题，请在取餐后 30 分钟内联系门店；制作完成后不支持退款。款项原路退回，3–5 个工作日到账。',
      cite: '退款政策 1.1、1.2',
    },
    {
      q: '2026 年 12 月有什么新品？',
      none: { text: '12 月新品是「圣诞限定姜饼拿铁」，会员可享双倍积分。', bad: true },
      keyword: { hits: [['c4', 0.45], ['c8', 0.30], ['c7', 0.10]] },
      vector: { hits: [['c4', 0.62], ['c8', 0.41], ['c7', 0.12]] },
      hybrid: { hits: [['c4', 0.58], ['c8', 0.30], ['c7', 0.06]] },
      answer: '现有资料只提到 2026 年 11 月的新品「桂花燕麦拿铁」，没有 12 月新品的信息。建议查看最新公告。',
      cite: '活动公告 2026-11',
      abstain: true,
    },
  ];
  const RAG_MODES = [
    { key: 'none', name: '不用 RAG' },
    { key: 'keyword', name: '关键词检索' },
    { key: 'vector', name: '向量检索' },
    { key: 'hybrid', name: '混合 + 重排' },
  ];
  const RAG_LESSON = {
    none: '模型只能凭训练时学到的「大概规律」回答。它答得流畅，但公司真实的规则它并不知道——这就是幻觉的来源。',
    keyword: '关键词检索按字面匹配。问「积分多久过期」时正好命中；问「杯子坏了能退钱吗」时，文档里写的是「质量问题」和「退款」，字面对不上，分数就很低。',
    vector: '向量检索比较的是语义相似度，所以「杯子坏了能退钱吗」也能找到讲质量问题的段落。代价是它有时会把「意思沾边」的段落也带进来，比如把会员等级也算进积分问题。',
    hybrid: '混合检索把两种分数合并，再用重排模型把最相关的顶到第一、把无关的压下去。这一步通常对最终答案质量影响最大。',
  };
  const THRESHOLD = 0.5;

  def('rag-sim', 'RAG 模拟器', '同一组文档、四个问题、四种检索方式：看检索怎么决定答案的真假。', function (root) {
    root.innerHTML = frame('RAG 模拟器', '知识库与输出均为演示数据', '' +
      '<div class="field"><label>选一个问题</label><div id="rg-q">' + seg(RAG_Q.map(function (x) { return esc(x.q); }), 0, 'data-q') + '</div></div>' +
      '<div class="field"><label>选检索方式</label><div id="rg-m">' + seg(RAG_MODES.map(function (m) { return m.name; }), 0, 'data-m') + '</div></div>' +
      '<div id="rg-body"></div>');

    let qi = 0, mi = 0;
    function render() {
      const item = RAG_Q[qi];
      const mode = RAG_MODES[mi].key;
      const body = root.querySelector('#rg-body');
      let html = '';
      if (mode === 'none') {
        html += '<div class="out-box"><span class="o-label">模型直接回答（演示）</span>' + esc(item.none.text) + '</div>' +
          '<p style="margin:10px 0 0"><span class="tag" style="border-color:var(--red);color:var(--red)">✗ 编造</span> 资料库里没有依据，答案不可信。</p>';
      } else {
        const hits = item[mode].hits;
        html += '<label>检索到的段落（分数低于 ' + THRESHOLD + ' 的不送进模型）</label>';
        hits.forEach(function (h) {
          const c = KB[h[0]];
          const use = h[1] >= THRESHOLD;
          html += '<div class="chunk' + (use ? ' hit' : '') + '"><div class="c-meta"><span>' + esc(c.src) + '</span><span class="c-score">分数 ' + h[1].toFixed(2) + (use ? ' · 送入模型' : ' · 丢弃') + '</span></div>' + esc(c.text) + '</div>';
        });
        html += '<div class="out-box"><span class="o-label">基于检索结果的回答（演示）</span>' + esc(item.answer) +
          '<br><span class="mini-note">来源：' + esc(item.cite) + '</span></div>';
        if (item.abstain) {
          html += '<p style="margin:10px 0 0"><span class="tag green">✓ 弃权</span> 最高分只有 ' + hits[0][1].toFixed(2) + '，系统提示模型「资料不足就直说」，于是它没有编。</p>';
        }
      }
      html += '<p style="margin:12px 0 0"><strong>这一格发生了什么：</strong>' + esc(RAG_LESSON[mode]) + '</p>';
      body.innerHTML = html;
    }
    root.querySelector('#rg-q').addEventListener('click', function (e) {
      const b = e.target.closest('[data-q]');
      if (!b) return;
      const same = !press(root.querySelectorAll('[data-q]'), b);
      qi = Number(b.dataset.q);
      H.usedTool('rag-sim');
      render();
      if (same) H.toast('已经在这个问题上');
    });
    root.querySelector('#rg-m').addEventListener('click', function (e) {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      const same = !press(root.querySelectorAll('[data-m]'), b);
      mi = Number(b.dataset.m);
      H.usedTool('rag-sim');
      render();
      if (same) H.toast('已经用这个检索方式');
    });
    render();
  });

  // ============================================================
  // 5. 智能体循环模拟器
  // ============================================================
  const TRACES = {
    normal: {
      name: '正常流程',
      lesson: '循环的四步：思考 → 调用工具 → 观察结果 → 再思考。涉及修改用户数据的操作，先让人确认，再继续。',
      steps: [
        { k: 'thought', t: '用户要：上海明天的天气；如果下雨就提醒带伞，并加到日历。先查天气。', tok: 420 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'obs', t: '上海明天：小雨，14–18°C', tok: 30 },
        { k: 'thought', t: '会下雨，需要提醒。加日历会修改用户数据，先请用户确认。', tok: 380 },
        { k: 'guard', t: '等待人工确认：是否创建日历事件「带伞」（明天 08:00）？', tok: 0, choice: true },
        { k: 'call', t: 'add_calendar(title="带伞", date="明天 08:00")', tok: 90 },
        { k: 'obs', t: '已创建日历事件', tok: 20 },
        { k: 'reply', t: '上海明天小雨（14–18°C），出门记得带伞。我已把提醒加到你的日历。', tok: 120 },
      ],
    },
    error: {
      name: '工具报错',
      lesson: '工具失败时，把错误原样作为「观察结果」交还给模型，并告诉它可以放弃。模型就能重试或如实告知，而不是编一个结果。',
      steps: [
        { k: 'thought', t: '先查上海明天的天气。', tok: 300 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'err', t: '错误：天气服务返回 503（服务暂时不可用）', tok: 40 },
        { k: 'thought', t: '工具失败了。再试一次；如果还不行就告诉用户原因，不要编造天气。', tok: 360 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'err', t: '错误：天气服务返回 503', tok: 40 },
        { k: 'reply', t: '天气服务暂时不可用，我没法判断明天是否下雨。建议稍后再试，或直接看手机上的天气。', tok: 140 },
      ],
    },
    hallucinate: {
      name: '模型编造工具',
      lesson: '模型有时会「想起」一个并不存在的工具。做法是：程序只执行白名单里的工具，把「没有这个工具」连同可用列表回传给模型，让它自己纠正。',
      steps: [
        { k: 'thought', t: '需要知道上海明天是否下雨。我记得有个 check_rain 工具。', tok: 320 },
        { k: 'call', t: 'check_rain(city="上海")', tok: 60 },
        { k: 'guard', t: '程序拦截：没有名为 check_rain 的工具。可用工具：get_weather、add_calendar。', tok: 0 },
        { k: 'obs', t: 'tool_result（is_error）：工具不存在，可用工具：get_weather、add_calendar', tok: 60 },
        { k: 'thought', t: '用正确的工具 get_weather。', tok: 240 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'obs', t: '上海明天：小雨，14–18°C', tok: 30 },
        { k: 'reply', t: '上海明天小雨（14–18°C），记得带伞。需要我加到日历吗？', tok: 110 },
      ],
    },
    loop: {
      name: '死循环',
      lesson: '没有停止条件，智能体可能为了「再确认一次」无限调用工具。上线前必须设最大步数和 token 预算，触顶就优雅停止。',
      steps: [
        { k: 'thought', t: '先查天气。', tok: 280 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'obs', t: '上海明天：小雨，14–18°C', tok: 30 },
        { k: 'thought', t: '为了稳妥，再确认一次。', tok: 260 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'obs', t: '上海明天：小雨，14–18°C', tok: 30 },
        { k: 'thought', t: '再确认一次。', tok: 260 },
        { k: 'call', t: 'get_weather(city="上海", date="明天")', tok: 80 },
        { k: 'guard', t: '达到最大步数（6 步），强制停止', tok: 0 },
        { k: 'reply', t: '任务没有完成：已达到步数上限。已查到的天气是上海明天小雨，但这只是最后一步的记录。', tok: 150 },
      ],
    },
  };
  const KIND = { thought: '思考', call: '调用', obs: '观察', reply: '回复', guard: '护栏', err: '错误' };

  def('agent-loop', '智能体循环模拟器', '一步步看智能体怎么「思考 → 调用工具 → 观察」，以及出错、幻觉、死循环时会发生什么。', function (root) {
    root.innerHTML = frame('智能体循环模拟器', '任务与输出均为演示数据', '' +
      '<div class="field"><label>选一个情形</label><div id="al-s">' +
      Object.keys(TRACES).map(function (k, i) { return '<button type="button" data-s="' + k + '" aria-pressed="' + (i === 0) + '">' + TRACES[k].name + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="out-box" style="margin-top:0"><span class="o-label">用户任务</span>查一下上海明天的天气，如果下雨就提醒我带伞，并把提醒加到我的日历。</div>' +
      '<div class="stat-row" style="margin:12px 0"><div class="stat"><div class="s-label">已执行步数</div><div class="s-value" id="al-steps">0</div><div class="s-note" id="al-max"></div></div>' +
      '<div class="stat"><div class="s-label">工具调用</div><div class="s-value" id="al-calls">0</div><div class="s-note">次</div></div>' +
      '<div class="stat"><div class="s-label">累计 token（示意）</div><div class="s-value" id="al-tok">0</div><div class="s-note">每一步都会重读历史</div></div></div>' +
      '<div class="trace" id="al-trace"></div>' +
      '<div class="btn-row" style="margin-top:12px"><button type="button" class="btn primary" id="al-next">下一步</button><button type="button" class="btn" id="al-reset">重来</button></div>' +
      '<p id="al-lesson" style="margin:12px 0 0"></p>');

    let key = 'normal', n = 0;
    const q = function (s) { return root.querySelector(s); };
    function render() {
      const tr = TRACES[key];
      const shown = tr.steps.slice(0, n);
      q('#al-trace').innerHTML = shown.map(function (s, i) {
        return '<div class="trace-step ' + s.k + '"><span class="ts-kind">' + (i + 1) + ' ' + KIND[s.k] + '</span><span>' + esc(s.t) + '</span></div>';
      }).join('') || '<div class="empty">点「下一步」开始</div>';
      q('#al-steps').textContent = n;
      q('#al-max').textContent = key === 'loop' ? '上限 6 步' : '共 ' + tr.steps.length + ' 步';
      q('#al-calls').textContent = shown.filter(function (s) { return s.k === 'call'; }).length;
      q('#al-tok').textContent = shown.reduce(function (a, s) { return a + s.tok; }, 0).toLocaleString();
      const done = n >= tr.steps.length;
      q('#al-next').disabled = done;
      q('#al-next').textContent = done ? '已结束' : '下一步';
      q('#al-lesson').innerHTML = done ? '<strong>学到了什么：</strong>' + esc(tr.lesson) : '';
    }
    q('#al-next').addEventListener('click', function () {
      if (n < TRACES[key].steps.length) { n++; H.usedTool('agent-loop'); render(); }
      else H.toast('这条轨迹已经走完，点「重置」可以再看一遍');
    });
    q('#al-reset').addEventListener('click', function () {
      if (n === 0) { H.toast('已经在开头'); return; }
      n = 0; render();
      H.toast('已回到开头');
    });
    q('#al-s').addEventListener('click', function (e) {
      const b = e.target.closest('[data-s]');
      if (!b) return;
      const same = !press(root.querySelectorAll('[data-s]'), b);
      key = b.dataset.s; n = 0;
      H.usedTool('agent-loop');
      render();
      if (same) H.toast('已经在这条轨迹上');
    });
    render();
  });

  // ============================================================
  // 6. 评测小实验
  // ============================================================
  const EVAL = {
    cases: [
      { text: '包装破损严重，而且客服态度很差。', gold: 'negative', a: '负面', b: 'negative' },
      { text: '东西还行，就是物流有点慢。', gold: 'neutral', a: '有点负面', b: 'neutral' },
      { text: '太好用了，已经回购三次！', gold: 'positive', a: '正面', b: 'positive' },
      { text: "真是'好'得很，下次再也不会来了。", gold: 'negative', a: '正面', b: 'negative' },
      { text: '和描述一致，没什么特别的。', gold: 'neutral', a: '中性', b: 'neutral' },
      { text: '质量不错，但价格偏贵。', gold: 'neutral', a: 'positive', b: 'neutral' },
      { text: '刚收到，还没拆。', gold: 'neutral', a: 'neutral', b: 'neutral' },
      { text: '客服很耐心，帮我解决了问题。', gold: 'positive', a: '正面', b: 'positive' },
    ],
    promptA: '判断这条评论的情感。',
    promptB: '把下面的评论分类为 positive、negative 或 neutral。\n只输出这三个词之一，不要解释。\n\n示例：\n评论：物流很快，东西也好 → positive\n评论：一般般，不太值 → neutral\n评论：完全不能用 → negative',
    labels: ['positive', 'negative', 'neutral'],
  };

  def('eval-lab', '评测小实验', '两版提示词、同一组 8 条样例：亲眼看到「感觉变好了」和「数字变好了」的区别。', function (root) {
    function score(field) {
      let ok = 0, fmt = 0;
      EVAL.cases.forEach(function (c) {
        if (c[field] === c.gold) ok++;
        if (EVAL.labels.indexOf(c[field]) >= 0) fmt++;
      });
      return { acc: Math.round((ok / EVAL.cases.length) * 100), fmt: Math.round((fmt / EVAL.cases.length) * 100), ok: ok };
    }
    const A = score('a'), B = score('b');
    const rows = EVAL.cases.map(function (c) {
      const mark = function (v) { return v === c.gold ? '<span style="color:#53c556">✓</span>' : '<span style="color:#ff8a8b">✗</span>'; };
      return '<tr><td>' + esc(c.text) + '</td><td>' + c.gold + '</td><td>' + mark(c.a) + ' ' + esc(c.a) + '</td><td>' + mark(c.b) + ' ' + esc(c.b) + '</td></tr>';
    }).join('');

    root.innerHTML = frame('评测小实验', '输出为预先写好的演示', '' +
      '<div class="compare"><div class="bad"><div class="cmp-title">提示词 A</div><p style="font-family:var(--mono);font-size:14px">' + esc(EVAL.promptA) + '</p></div>' +
      '<div class="good"><div class="cmp-title">提示词 B</div><p style="font-family:var(--mono);font-size:14px;white-space:pre-wrap">' + esc(EVAL.promptB) + '</p></div></div>' +
      '<div class="stat-row">' +
      '<div class="stat"><div class="s-label">A 准确率</div><div class="s-value">' + A.acc + '%</div><div class="s-note">' + A.ok + ' / 8 判对</div></div>' +
      '<div class="stat"><div class="s-label">A 格式合规</div><div class="s-value">' + A.fmt + '%</div><div class="s-note">输出恰好是三个标签之一</div></div>' +
      '<div class="stat"><div class="s-label">B 准确率</div><div class="s-value">' + B.acc + '%</div><div class="s-note">' + B.ok + ' / 8 判对</div></div>' +
      '<div class="stat"><div class="s-label">B 格式合规</div><div class="s-value">' + B.fmt + '%</div><div class="s-note">输出恰好是三个标签之一</div></div>' +
      '</div>' +
      '<table class="score-table"><thead><tr><th>评论</th><th>标准答案</th><th>A 的输出</th><th>B 的输出</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p style="margin:12px 0 0"><strong>看明白了两件事：</strong>① A 的中文标签、「有点负面」这类自创标签，下游代码根本没法解析——格式合规率只有 ' + A.fmt + '%；② 讽刺（「真是好得很」）和混合情感（「不错但偏贵」）是 A 判错的两类。B 靠「限定标签 + 给示例」同时解决了这两点。</p>' +
      '<p class="mini-note">这就是评测的价值：如果只看一两条「感觉不错」就上线，你会以为 A 已经够好了。样例要覆盖难例，并且每次改提示词都用同一组样例重测。</p>');
    H.usedTool('eval-lab');
  });

  // ============================================================
  // 7. 上线检查清单
  // ============================================================
  const CHECKS = [
    { g: '评测', items: ['有一组覆盖难例的固定评测样例（至少 50 条）', '每次改提示词、换模型前后都跑一遍评测', '线上抽样人工检查，或让模型给线上回答打分', '关键指标有基线，掉了能发现'] },
    { g: '安全', items: ['系统提示词和检索内容里的指令不会被用户输入覆盖（提示注入）', '工具按最小权限授权，危险操作要人工确认', '密钥在环境变量里，没有进代码和日志', '用户隐私数据不进入提示词，或已脱敏'] },
    { g: '成本与性能', items: ['设置了单次调用的 token 上限和每日预算', '长系统提示词启用了缓存', '模型选型和 effort 档位经过实测，不是拍脑袋', '有超时、重试和限流，不会被上游拖垮'] },
    { g: '运维', items: ['记录了每次调用的输入、输出、耗时、token 和费用', '模型或提示词可以灰度切换并一键回滚', '服务挂掉时有告警，不会静默失败', '有降级方案：模型不可用时返回什么'] },
  ];

  def('launch-check', '上线检查清单', '发布一个 AI 功能前逐项打勾。勾选状态会保存在本机。', function (root) {
    const total = CHECKS.reduce(function (s, g) { return s + g.items.length; }, 0);
    root.innerHTML = frame('上线检查清单', '勾选状态保存在本机', '' +
      '<div id="lc-bar" style="margin-bottom:14px"></div>' +
      CHECKS.map(function (g, gi) {
        return '<div class="check-group"><h4>' + g.g + '</h4><ul class="mission-steps">' + g.items.map(function (it, ii) {
          return '<li><label><input type="checkbox" data-check="' + gi + '-' + ii + '"><span>' + esc(it) + '</span></label></li>';
        }).join('') + '</ul></div>';
      }).join(''));

    const inputs = root.querySelectorAll('[data-check]');
    function refresh() {
      let done = 0;
      inputs.forEach(function (inp) {
        const on = !!H.state().checklist[inp.dataset.check];
        inp.checked = on;
        inp.closest('li').classList.toggle('checked', on);
        if (on) done++;
      });
      const pct = Math.round((done / total) * 100);
      root.querySelector('#lc-bar').innerHTML = meter(pct, '上线准备度 ' + pct + '%') +
        '<p class="mini-note" style="margin:6px 0 0">已确认 ' + done + ' / ' + total + ' 项（' + pct + '%）。' +
        (pct === 100 ? '可以上线了。' : '每一项没勾的地方，都对应一种线上事故。') + '</p>';
    }
    inputs.forEach(function (inp) {
      inp.addEventListener('change', function () {
        H.toggleCheck(inp.dataset.check);
        H.usedTool('launch-check');
        refresh();
      });
    });
    refresh();
  });
})();
