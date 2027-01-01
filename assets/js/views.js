/* ============================================================
   views.js · 各页面渲染（返回 HTML 字符串）
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;
  const V = (H.views = {});
  const NUM = ['一', '二', '三', '四', '五', '六', '七', '八'];

  H.partLabel = function (p) {
    return p.no === 0 ? '序章' : '第' + NUM[p.no - 1] + '部分';
  };
  H.partFull = function (p) { return H.partLabel(p) + ' · ' + p.title; };
  H.statusGlyph = function (st) { return st === 'done' ? '✓' : st === 'reading' ? '◐' : '·'; };
  H.statusText = function (st) { return st === 'done' ? '已通关' : st === 'reading' ? '学习中' : '未开始'; };
  H.meter = function (pct, label, cls) {
    return '<div class="meter ' + (cls || '') + '" role="progressbar" aria-valuenow="' + pct +
      '" aria-valuemin="0" aria-valuemax="100" aria-label="' + H.esc(label) + '"><i style="width:' + pct + '%"></i></div>';
  };
  H.sp = function (name, size) { return H.sprite(name, size || 3); };

  // ---------- 侧边栏 ----------
  function sidebar(currentId) {
    return '<details class="sidebar" id="sidebar-box"><summary>全部关卡（点击展开）</summary><nav aria-label="全部关卡">' + H.parts.map(function (p) {
      const links = p.chapters.map(function (c) {
        const st = H.status(c.id);
        return '<li><a href="#/c/' + c.id + '" class="' + st + '"' + (c.id === currentId ? ' aria-current="page"' : '') +
          '><span class="st" aria-hidden="true">' + H.statusGlyph(st) + '</span><span>' + c.no + '. ' + H.esc(c.title) + '</span></a></li>';
      }).join('');
      return '<div class="sidebar-part"><a href="#/p/' + p.id + '">' + H.sp(p.sprite, 2) + H.partLabel(p) + ' · ' + H.esc(p.title) + '</a><ul class="sidebar-links">' + links + '</ul></div>';
    }).join('') + '</nav></details>';
  }

  // ---------- 首页 ----------
  V.home = function () {
    const lv = H.level();
    const tp = H.totalProgress();
    const next = H.nextChapter();
    const earned = H.badges.filter(function (b) { return H.badgeEarned(b.id); });
    const pct = H.totalXP ? H.xp() / H.totalXP : 0;

    const stats =
      '<div class="stat-row">' +
      '<div class="stat"><div class="s-label">等级</div><div class="s-value">Lv.' + lv.level + '</div><div class="s-note">' + H.esc(lv.title) + '</div></div>' +
      '<div class="stat"><div class="s-label">经验值</div><div class="s-value">' + H.xp() + '</div><div class="s-note">共 ' + H.totalXP + ' XP</div></div>' +
      '<div class="stat"><div class="s-label">已通关</div><div class="s-value">' + tp.done + ' / ' + tp.total + '</div><div class="s-note">' + tp.pct + '%</div></div>' +
      '<div class="stat"><div class="s-label">连续学习</div><div class="s-value">' + H.state().streak.days + ' 天</div><div class="s-note">每天学一点</div></div>' +
      '<div class="stat"><div class="s-label">徽章</div><div class="s-value">' + earned.length + ' / ' + H.badges.length + '</div><div class="s-note"><a href="#/badges">查看全部</a></div></div>' +
      '<div class="stat"><div class="s-label">笔记</div><div class="s-value">' + H.noteCount() + ' 篇</div><div class="s-note"><a href="#/notes">打开笔记本</a></div></div>' +
      '</div>';

    const cta = next
      ? '<div class="btn-row"><a class="btn primary" href="#/c/' + next.id + '">' + H.sp('arrow', 2) + (tp.done ? '继续冒险：' : '开始冒险：') + H.esc(next.title) + '</a>' +
        '<a class="btn" href="#/map">' + H.sp('map', 2) + '冒险地图</a></div>'
      : '<div class="btn-row"><a class="btn green" href="#/badges">' + H.sp('trophy', 2) + '全部通关！查看徽章</a><a class="btn" href="#/map">' + H.sp('map', 2) + '重温地图</a></div>';

    const meterRows = H.parts.map(function (p) {
      const pr = H.partProgress(p);
      return '<li><a class="m-name" href="#/p/' + p.id + '">' + H.sp(p.sprite, 2) + '<span>' + H.partLabel(p) + ' · ' + H.esc(p.title) + '</span></a>' +
        H.meter(pr.pct, H.partFull(p) + ' 进度 ' + pr.pct + '%') +
        '<span class="m-val">' + pr.done + ' / ' + pr.total + ' 关</span></li>';
    }).join('');

    const routes = [
      ['使用者', '把 AI 用进日常工作', 'p0c2', 'sprout'],
      ['开发者', '独立做出 AI 应用并上线', 'p3c1', 'terminal'],
      ['创业者 / 产品', '判断什么值得做', 'p7c5', 'rocket'],
      ['研究者', '理解原理、读论文、训模型', 'p7c4', 'book'],
    ].map(function (r) {
      const c = H.chapterById[r[2]];
      return '<div class="card"><div class="card-title">' + H.sp(r[3], 2) + r[0] + '</div><p>' + r[1] + '</p>' +
        (c ? '<a class="btn small" href="#/c/' + c.id + '">从「' + H.esc(c.title) + '」开始</a>' : '') + '</div>';
    }).join('');

    return (
      '<section class="hero">' +
      '<div><h1>从 0 到 Sam Altman</h1>' +
      '<p class="lead">一本给零基础学习者的<strong>像素风交互式 AI 手册</strong>：从理解大模型、提示词、API、RAG、智能体，到生产上线和创造者之路。' + H.parts.length + ' 个部分、' + H.chapters.length + ' 关，全部中文，边玩边学。</p>' +
      cta + '</div>' +
      '<div><div class="scene">' + H.scene(pct) + '</div><p class="mini-note" style="text-align:center;margin-top:8px">你的小人站在第 ' + Math.min(7, Math.round(pct * 7)) + ' 级台阶上（共 7 级）</p></div>' +
      '</section>' +
      '<section class="section">' + stats + '</section>' +
      '<section class="section"><h2>各部分进度</h2><div class="card"><ul class="meter-list">' + meterRows + '</ul></div></section>' +
      '<section class="section"><h2>选一条路线</h2><div class="grid-2">' + routes + '</div></section>' +
      '<section class="section"><h2>最近获得的徽章</h2>' + (earned.length
        ? '<div class="badge-grid">' + earned.map(badgeCard).join('') + '</div>'
        : '<div class="card"><p>还没有徽章。完成第一关就能拿到「第一步」。</p></div>') + '</section>' +
      '<section class="section"><h2>这本手册怎么来的</h2><div class="card"><p>内容参考并整合了 GitHub 上高星开源教程的结构与知识点（微软的两门入门课、Anthropic 与 OpenAI 的官方 Cookbook、Datawhale 的中文教程等），用中文重新编写；代码示例使用 Anthropic 官方 SDK，并对照官方 API 参考核对过模型名称、价格与参数。</p><p><a href="#/sources">查看完整来源与许可 →</a></p></div></section>'
    );
  };

  function badgeCard(b) {
    const on = H.badgeEarned(b.id);
    return '<div class="badge' + (on ? ' earned' : '') + '">' + H.sp(b.sprite, 4) +
      '<div><div class="b-name">' + H.esc(b.name) + '</div><div class="b-desc">' + H.esc(b.desc) + '</div>' +
      '<div class="b-state">' + (on ? '已获得 · ' + H.esc(H.state().badges[b.id]) : '未获得') + '</div></div></div>';
  }

  // ---------- 地图 ----------
  V.map = function () {
    const next = H.nextChapter();
    const tp = H.totalProgress();
    return (
      '<div class="wrap" style="max-width:none"><h1>冒险地图</h1>' +
      '<p class="lead" style="color:var(--ink-2)">共 ' + H.chapters.length + ' 关，已通关 ' + tp.done + ' 关。关卡不设硬性上锁，但建议按顺序走——后面的概念会用到前面的。</p>' +
      H.parts.map(function (p) {
        const pr = H.partProgress(p);
        const nodes = p.chapters.map(function (c) {
          const st = H.status(c.id);
          const xp = H.chapterXP(c.id);
          const isNext = next && next.id === c.id;
          return '<a class="node ' + st + (isNext ? ' next' : '') + '" href="#/c/' + c.id + '">' +
            '<span class="n-no"><span>' + c.no + '</span><span aria-hidden="true">' + H.statusGlyph(st) + '</span></span>' +
            '<span class="n-title">' + H.esc(c.title) + '</span>' +
            '<span class="n-bar" aria-hidden="true"><i style="width:' + Math.round((xp / c.xpMax) * 100) + '%"></i></span></a>';
        }).join('');
        return '<section class="card zone" style="--zone:' + p.hue + '"><div class="zone-head">' + H.sp(p.sprite, 4) +
          '<div><div class="zone-no">' + H.partLabel(p) + '</div><div class="zone-title"><a href="#/p/' + p.id + '">' + H.esc(p.title) + '：' + H.esc(p.subtitle) + '</a></div></div>' +
          '<div class="zone-progress">' + pr.done + ' / ' + pr.total + ' 关 · ' + pr.pct + '%</div></div>' +
          '<div class="nodes">' + nodes + '</div></section>';
      }).join('') + '</div>'
    );
  };

  // ---------- 部分概览 ----------
  V.part = function (partId) {
    const p = H.partById[partId];
    if (!p) return V.notFound();
    const pr = H.partProgress(p);
    const cards = p.chapters.map(function (c) {
      const st = H.status(c.id);
      const xp = H.chapterXP(c.id);
      return '<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/c/' + c.id + '">' +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="tag ' + (st === 'done' ? 'green' : st === 'reading' ? 'gold' : '') + '">' + H.statusGlyph(st) + ' ' + H.statusText(st) + '</span>' +
        '<span class="tag">' + c.minutes + ' 分钟</span><span class="tag cyan">' + xp + ' / ' + c.xpMax + ' XP</span>' +
        (c.widget ? '<span class="tag gold">含互动工具</span>' : '') + '</div>' +
        '<h3 style="margin:12px 0 4px">' + c.no + '. ' + H.esc(c.title) + '</h3>' +
        '<p style="margin:0;color:var(--ink-2)">' + H.esc(c.blurb) + '</p></a>';
    }).join('');
    return (
      '<div class="wrap" style="max-width:none"><div class="crumb"><a href="#/map">地图</a> / ' + H.partLabel(p) + '</div>' +
      '<div class="zone-head" style="margin-top:12px">' + H.sp(p.sprite, 6) +
      '<div><h1 style="margin:0;font-size:36px">' + H.esc(p.title) + '：' + H.esc(p.subtitle) + '</h1>' +
      '<p style="margin:6px 0 0;color:var(--ink-2)">' + H.esc(p.tagline) + '</p></div></div>' +
      '<div class="card" style="margin-top:18px"><div class="card-title">' + H.sp('flag', 2) + '这一部分你会得到</div><ul style="margin:0;padding-left:1.4em">' +
      p.goals.map(function (g) { return '<li>' + H.esc(g) + '</li>'; }).join('') + '</ul>' +
      '<div style="margin-top:14px">' + H.meter(pr.pct, H.partFull(p) + ' 进度') + '<p class="mini-note" style="margin:6px 0 0">已通关 ' + pr.done + ' / ' + pr.total + ' 关（' + pr.pct + '%）</p></div></div>' +
      '<div class="grid-2" style="margin-top:16px">' + cards + '</div></div>'
    );
  };

  // ---------- 关卡 ----------
  V.chapter = function (id) {
    const c = H.chapterById[id];
    if (!c) return V.notFound();
    const p = c.part;
    const st = H.status(id);
    const nb = H.neighbors(id);
    const q = H.state().quiz[id] || null;
    const answered = (q && q.answers) || {};

    const goals = c.goals && c.goals.length
      ? '<div class="goals"><div class="g-title">本关目标</div><ul>' + c.goals.map(function (g) { return '<li>' + H.esc(g) + '</li>'; }).join('') + '</ul></div>'
      : '';

    const terms = (c.terms || []).length
      ? '<section id="terms"><h2>术语卡</h2><p class="mini-note">点击卡片翻面，看完一张再翻下一张。</p><div class="terms">' +
        c.terms.map(function (t) {
          return '<button type="button" class="term" aria-expanded="false"><span class="t-word">' + H.esc(t.t) + '</span><span class="t-hint">点击查看解释</span><span class="t-def">' + H.esc(t.d) + '</span></button>';
        }).join('') + '</div></section>'
      : '';

    const quiz = (c.quiz || []).length
      ? '<section id="quiz"><h2>小测</h2><p class="mini-note">答对 60% 以上算通过。答错不扣分，可以改了再选。</p>' +
        c.quiz.map(function (item, qi) {
          const picked = answered[qi];
          const opts = item.opts.map(function (o, oi) {
            let cls = '';
            let mark = '';
            if (picked !== undefined) {
              if (oi === item.a) { cls = ' correct'; mark = '✓ 正确'; }
              else if (oi === picked) { cls = ' wrong'; mark = '✗ 你的选择'; }
            }
            return '<button type="button" class="option' + cls + '" data-q="' + qi + '" data-opt="' + oi + '"><span class="o-key">' + 'ABCD'[oi] + '</span><span>' + H.esc(o) + '</span><span class="o-mark">' + mark + '</span></button>';
          }).join('');
          const why = picked !== undefined
            ? '<div class="q-why"><strong>' + (picked === item.a ? '答对了。' : '再看一遍：') + '</strong>' + H.esc(item.why) + '</div>'
            : '';
          return '<div class="quiz-q" data-a="' + item.a + '"><p class="q-text"><span class="q-no">Q' + (qi + 1) + '</span>' + H.esc(item.q) + '</p><div class="options">' + opts + '</div>' + why + '</div>';
        }).join('') +
        '<div class="quiz-result" id="quiz-result">' + quizResultText(c, answered) + '</div></section>'
      : '';

    const m = c.mission;
    const done = (H.state().mission[id] || []);
    const mission = m
      ? '<section id="mission"><h2>动手任务：' + H.esc(m.title) + '</h2><ul class="mission-steps">' +
        m.steps.map(function (s, si) {
          const on = done.indexOf(si) >= 0;
          return '<li class="' + (on ? 'checked' : '') + '"><label><input type="checkbox" data-mission="' + si + '"' + (on ? ' checked' : '') + '><span>' + H.esc(s) + '</span></label></li>';
        }).join('') + '</ul>' +
        '<p class="mission-deliver"><strong>交付物：</strong>' + H.esc(m.deliverable) + '</p></section>'
      : '';

    // 延伸阅读：指向本关参考的开源教程章节
    const further = (H.further && H.further[id]) || [];
    const srcIndex = {};
    ((H.sources && H.sources.groups) || []).forEach(function (g) {
      g.items.forEach(function (it) { srcIndex[it.name] = it; });
    });
    const furtherHtml = further.length
      ? '<section id="further"><h2>延伸阅读</h2><p class="mini-note">本关内容参考了这些开源教程的对应章节，想读得更深可以直接去原章节。星标数会随时间变化。</p><div class="further-list">' +
        further.map(function (f) {
          const url = f.u || (f.p ? 'https://github.com/' + f.r + '/tree/main/' + f.p : 'https://github.com/' + f.r);
          const meta = (f.r && srcIndex[f.r]) || null;
          const name = f.r || (f.u.indexOf('huggingface.co') >= 0 ? 'Hugging Face 智能体课程' : 'Anthropic 官方文档');
          return '<div class="source"><div class="s-top"><a class="s-name" href="' + H.esc(url) + '" target="_blank" rel="noopener noreferrer">' + H.esc(name) + '</a>' +
            (meta && meta.stars ? '<span class="s-stars">' + H.esc(meta.stars) + '</span>' : '') +
            (meta && meta.license ? '<span class="tag">' + H.esc(meta.license) + '</span>' : '') +
            '<span class="tag cyan">' + (f.u ? (f.u.indexOf('huggingface.co') >= 0 ? 'Hugging Face ↗' : '官方文档 ↗') : 'GitHub ↗') + '</span></div>' +
            '<div class="s-desc">' + H.esc(f.n || '') + '</div></div>';
        }).join('') + '</div></section>'
      : '';

    const widget = c.widget ? '<div id="widget" class="widget-mount" data-widget="' + c.widget + '"></div>' : '';

    const noteText = H.note(id);
    const noteMeta = H.noteMeta(id);
    const noteSection =
      '<section id="note"><h2>我的笔记</h2>' +
      '<p class="mini-note">用自己的话写一两句，比抄十句有用。笔记只存在这台电脑的这个浏览器里，会随进度一起导出。</p>' +
      '<div class="note-tpl" role="group" aria-label="插入笔记模板">' +
      NOTE_TPLS.map(function (t) { return '<button type="button" class="btn small" data-action="note-tpl" data-tpl="' + H.esc(t[1]) + '">' + H.esc(t[0]) + '</button>'; }).join('') +
      '</div>' +
      '<textarea id="note-input" class="note-input" rows="7" aria-label="本关笔记" placeholder="例如：这一关我记住了……；我还没弄懂……；我打算动手做……">' + H.esc(noteText) + '</textarea>' +
      '<div class="note-bar"><span id="note-status" class="mini-note" aria-live="polite">' + noteStatusText(noteMeta) + '</span>' +
      '<div class="note-actions"><button type="button" class="btn small primary" data-action="note-save">保存笔记</button>' +
      '<button type="button" class="btn small" data-action="note-clear">清空</button></div></div></section>';

    const read = H.state().read[id];
    const foot =
      '<div class="reward-box" id="reward-box">' + H.sp('coin', 3) +
      '<span>本关经验：<strong id="xp-earned">' + H.chapterXP(id) + '</strong> / ' + c.xpMax + ' XP</span>' +
      '<span class="' + (read ? 'done' : '') + '" id="read-state">' + (read ? '✓ 已读完' : '还没标记读完') + '</span>' +
      '<button type="button" class="btn small ' + (read ? '' : 'green') + '" data-action="read"' + (read ? ' disabled' : '') + '>' + (read ? '已读完' : '我读完了 +' + H.XP.read + ' XP') + '</button></div>' +
      '<div class="chapter-foot">' +
      (nb.prev ? '<a class="btn" href="#/c/' + nb.prev.id + '">' + H.sp('back', 2) + '上一关</a>' : '<a class="btn" href="#/map">' + H.sp('map', 2) + '地图</a>') +
      '<span class="spacer"></span>' +
      (nb.next ? '<a class="btn primary" href="#/c/' + nb.next.id + '">下一关' + H.sp('arrow', 2) + '</a>' : '<a class="btn primary" href="#/badges">终点：徽章墙' + H.sp('trophy', 2) + '</a>') +
      '</div>';

    return (
      '<div class="chapter-layout">' + sidebar(id) +
      '<article class="chapter" data-chapter="' + c.id + '">' +
      '<header class="chapter-head"><div class="crumb"><a href="#/map">地图</a> / <a href="#/p/' + p.id + '">' + H.partLabel(p) + ' · ' + H.esc(p.title) + '</a> / 第 ' + c.no + ' 关</div>' +
      '<h1>' + H.esc(c.title) + '</h1>' +
      '<div class="chapter-meta"><span class="tag ' + (st === 'done' ? 'green' : st === 'reading' ? 'gold' : '') + '" id="chapter-status">' + H.statusGlyph(st) + ' ' + H.statusText(st) + '</span>' +
      '<span class="tag">约 ' + c.minutes + ' 分钟</span><span class="tag cyan">最多 +' + c.xpMax + ' XP</span>' +
      (c.widget ? '<button type="button" class="tag gold" data-scroll="widget" style="cursor:pointer">含互动工具 ↓</button>' : '') +
      '<button type="button" class="tag ' + (noteMeta ? 'green' : '') + '" id="note-tag" data-scroll="note" style="cursor:pointer">' + (noteMeta ? '有笔记 ↓' : '记笔记 ↓') + '</button></div></header>' +
      goals +
      '<div class="prose">' + c.body + '</div>' +
      widget +
      terms + quiz + mission + noteSection + furtherHtml + foot +
      '</article></div>'
    );
  };

  const NOTE_TPLS = [
    ['＋复述', '用自己的话复述：'],
    ['＋疑问', '我还没弄懂：'],
    ['＋待办', '我打算动手做：'],
  ];
  function noteStatusText(meta) {
    return meta
      ? '已保存 · ' + H.fmtDateTime(new Date(meta.u)) + ' · ' + meta.chars + ' 字'
      : '还没写。停下打字会自动保存，也可以按 ⌘/Ctrl + Enter。';
  }
  V.noteStatusText = noteStatusText;

  function quizResultText(c, answered) {
    const total = (c.quiz || []).length;
    const keys = Object.keys(answered);
    if (!keys.length) return '<span class="mini-note">还没作答。共 ' + total + ' 题。</span>';
    let correct = 0;
    keys.forEach(function (k) { if (answered[k] === c.quiz[k].a) correct++; });
    const best = (H.state().quiz[c.id] || {}).best || 0;
    const passed = best / total >= 0.6;
    return '<span class="tag ' + (passed ? 'green' : 'gold') + '">本次 ' + correct + ' / ' + total + '</span>' +
      '<span class="tag">历史最佳 ' + best + ' / ' + total + '</span>' +
      '<span class="mini-note">' + (passed ? '已通过。' : '答对 60% 即通过，再试一次。') + '</span>';
  }
  V.quizResultText = quizResultText;

  // ---------- 工具箱 ----------
  V.tools = function () {
    const list = H.widgetList || [];
    return (
      '<div class="wrap" style="max-width:none"><h1>工具箱</h1>' +
      '<p class="lead" style="color:var(--ink-2)">这些互动工具在对应的关卡里也会出现。所有「模型输出」都是预先写好的演示，不需要密钥、不花钱。</p>' +
      '<div class="card"><div class="card-title">' + H.sp('sliders', 2) + '全部工具</div><ul style="margin:0;padding-left:1.4em">' +
      list.map(function (w) { return '<li><button type="button" class="tag" data-scroll="tool-' + w.id + '" style="cursor:pointer">' + H.esc(w.title) + '</button> ' + H.esc(w.desc) + '</li>'; }).join('') + '</ul></div>' +
      list.map(function (w) { return '<div id="tool-' + w.id + '"><div class="widget-mount" data-widget="' + w.id + '"></div></div>'; }).join('') +
      '</div>'
    );
  };

  // ---------- 笔记本 ----------
  function markText(text, q) {
    if (!q) return H.esc(text);
    const lower = text.toLowerCase();
    let out = '';
    let i = 0;
    let pos;
    while ((pos = lower.indexOf(q, i)) >= 0) {
      out += H.esc(text.slice(i, pos)) + '<mark>' + H.esc(text.slice(pos, pos + q.length)) + '</mark>';
      i = pos + q.length;
    }
    return out + H.esc(text.slice(i));
  }

  function noteCard(n, q) {
    const p = n.c.part;
    return '<article class="note-card" data-note="' + n.id + '">' +
      '<div class="nc-head"><a class="nc-title" href="#/c/' + n.id + '">' + H.partLabel(p) + ' · 第 ' + n.c.no + ' 关 · ' + H.esc(n.c.title) + '</a>' +
      '<span class="nc-time">更新于 ' + H.fmtDateTime(new Date(n.u)) + ' · ' + n.chars + ' 字</span></div>' +
      '<div class="nc-text">' + markText(n.text, q) + '</div>' +
      '<div class="nc-actions"><button type="button" class="btn small" data-action="note-edit" data-id="' + n.id + '">编辑</button>' +
      '<a class="btn small" href="#/c/' + n.id + '">打开关卡</a>' +
      '<button type="button" class="btn small" data-action="note-delete" data-id="' + n.id + '">删除</button></div></article>';
  }

  // 只渲染列表部分；筛选和排序时由 app.js 局部刷新，不动输入框
  V.notesList = function (q, sort) {
    const query = String(q || '').trim().toLowerCase();
    let list = H.noteList();
    if (query) {
      list = list.filter(function (n) {
        return n.text.toLowerCase().indexOf(query) >= 0 || n.c.title.toLowerCase().indexOf(query) >= 0;
      });
    }
    if (!list.length) {
      if (query) return '<div class="card" style="margin-top:16px"><div class="empty">没有包含「' + H.esc(query) + '」的笔记。</div></div>';
      const next = H.nextChapter() || H.chapters[0];
      return '<div class="card" style="margin-top:16px"><div class="empty">还没有笔记。</div>' +
        '<p style="text-align:center">打开任意一关，拉到「我的笔记」写第一篇。</p>' +
        '<div class="btn-row" style="justify-content:center"><a class="btn primary" href="#/c/' + next.id + '">去「' + H.esc(next.title) + '」写笔记</a></div></div>';
    }
    if (sort === 'time') {
      return '<div class="card" style="margin-top:16px">' + list.slice().sort(function (a, b) { return b.u - a.u; }).map(function (n) { return noteCard(n, query); }).join('') + '</div>';
    }
    return H.parts.map(function (p) {
      const items = list.filter(function (n) { return n.c.part.id === p.id; });
      if (!items.length) return '';
      return '<section class="card" style="margin-top:16px"><div class="card-title">' + H.sp(p.sprite, 2) + H.partFull(p) + '</div>' +
        items.map(function (n) { return noteCard(n, query); }).join('') + '</section>';
    }).join('');
  };

  V.notesStats = function () {
    const list = H.noteList();
    const chars = list.reduce(function (sum, n) { return sum + n.chars; }, 0);
    const latest = list.reduce(function (m, n) { return Math.max(m, n.u); }, 0);
    return (
      '<div class="stat-row">' +
      '<div class="stat"><div class="s-label">笔记</div><div class="s-value">' + list.length + ' 篇</div><div class="s-note">共 ' + H.chapters.length + ' 关</div></div>' +
      '<div class="stat"><div class="s-label">总字数</div><div class="s-value">' + chars + '</div><div class="s-note">不含空格</div></div>' +
      '<div class="stat"><div class="s-label">最近更新</div><div class="s-value" style="font-size:22px">' + (latest ? H.fmtDateTime(new Date(latest)).slice(0, 10) : '—') + '</div><div class="s-note">' + (latest ? H.fmtDateTime(new Date(latest)).slice(11) + ' · ' : '') + '自动保存</div></div>' +
      '</div>'
    );
  };

  V.notes = function (sort) {
    return (
      '<div class="wrap" style="max-width:none"><h1>笔记本</h1>' +
      '<p class="lead" style="color:var(--ink-2)">你在各关写的笔记都在这里。笔记和进度一样，只保存在这台电脑的这个浏览器里；换电脑或清浏览器数据前，记得导出一份。</p>' +
      '<div id="notes-stats">' + V.notesStats() + '</div>' +
      '<div class="card" style="margin-top:16px"><div class="btn-row">' +
      '<button type="button" class="btn primary" data-action="notes-export">导出为 Markdown 文件</button>' +
      '<button type="button" class="btn" data-action="notes-copy">复制全部</button>' +
      '<a class="btn" href="#/settings">备份进度（含笔记）</a></div>' +
      '<textarea id="notes-md" class="notes-md" rows="8" readonly hidden aria-label="笔记的 Markdown 内容" placeholder="导出或复制失败时，笔记内容会出现在这里，可以全选后手动复制"></textarea>' +
      '<div class="notes-toolbar"><input type="text" id="notes-filter" placeholder="筛选笔记（内容或关卡名）…" autocomplete="off" aria-label="筛选笔记">' +
      '<div class="seg" id="notes-sort" role="group" aria-label="排序方式"><button type="button" data-sort="chapter" aria-pressed="' + (sort !== 'time') + '">按章节</button><button type="button" data-sort="time" aria-pressed="' + (sort === 'time') + '">按时间</button></div></div></div>' +
      '<div id="notes-list">' + V.notesList('', sort === 'time' ? 'time' : 'chapter') + '</div></div>'
    );
  };

  // ---------- 徽章 ----------
  V.badges = function () {
    const earned = H.badges.filter(function (b) { return H.badgeEarned(b.id); }).length;
    return (
      '<div class="wrap" style="max-width:none"><h1>徽章墙</h1>' +
      '<p class="lead" style="color:var(--ink-2)">已获得 ' + earned + ' / ' + H.badges.length + ' 枚。徽章在达成条件时自动点亮。</p>' +
      '<div class="badge-grid">' + H.badges.map(badgeCard).join('') + '</div></div>'
    );
  };

  // ---------- 设置 ----------
  V.settings = function () {
    const font = H.state().font;
    const seg = [['sans', '标准'], ['large', '大字'], ['pixel', '像素字']].map(function (f) {
      return '<button type="button" data-font="' + f[0] + '" aria-pressed="' + (font === f[0]) + '">' + f[1] + '</button>';
    }).join('');
    return (
      '<div class="wrap"><h1>设置</h1>' +
      '<section class="card"><div class="card-title">' + H.sp('book', 2) + '正文字体</div>' +
      '<p class="mini-note">「像素字」用 Ark Pixel 像素字体显示正文，更有游戏味；长时间阅读建议用「标准」或「大字」。</p>' +
      '<div class="seg" id="font-seg">' + seg + '</div></section>' +
      '<section class="card"><div class="card-title">' + H.sp('coin', 2) + '进度备份</div>' +
      '<p class="mini-note">进度和笔记只保存在这台电脑的这个浏览器里。换电脑或清浏览器数据前，先导出一份。「重置进度」会清空学习记录，但不会删笔记。</p>' +
      '<div class="btn-row"><button type="button" class="btn" data-action="export">导出进度</button><button type="button" class="btn" data-action="import">导入进度</button><button type="button" class="btn" data-action="reset">重置进度</button></div>' +
      '<textarea id="progress-io" rows="6" style="width:100%;margin-top:12px;font-family:var(--mono);font-size:13px;background:var(--code-bg);color:var(--ink);border:3px solid var(--line-strong);padding:8px" placeholder="导出后内容会出现在这里；导入时把备份粘贴到这里再点「导入进度」"></textarea></section>' +
      '<section class="card"><div class="card-title">' + H.sp('bolt', 2) + '键盘快捷键</div>' +
      '<p><span class="kbd">/</span> 或 <span class="kbd">⌘/Ctrl K</span> 搜索　<span class="kbd">[</span> 上一关　<span class="kbd">]</span> 下一关　<span class="kbd">M</span> 地图　<span class="kbd">N</span> 笔记本　<span class="kbd">Esc</span> 关闭弹窗</p>' +
      '<p class="mini-note">点过按钮或复选框之后快捷键照样能用；在输入框里打字时不生效。按了没反应会有一句提示。在笔记框里按 <span class="kbd">⌘/Ctrl</span> + <span class="kbd">Enter</span> 立即保存。</p></section>' +
      '</div>'
    );
  };

  // ---------- 来源 ----------
  V.sources = function () {
    const S = H.sources || { groups: [], note: '' };
    const groups = S.groups.map(function (g) {
      return '<section class="card"><div class="card-title">' + H.sp(g.sprite || 'list', 2) + H.esc(g.title) + '</div>' +
        g.items.map(function (it) {
          return '<div class="source"><div class="s-top"><a class="s-name" href="' + H.esc(it.url) + '" target="_blank" rel="noopener">' + H.esc(it.name) + '</a>' +
            (it.stars ? '<span class="s-stars">' + H.esc(it.stars) + '</span>' : '') +
            (it.license ? '<span class="tag">' + H.esc(it.license) + '</span>' : '') + '</div>' +
            '<div class="s-desc">' + H.esc(it.desc) + '</div>' +
            (it.use ? '<div class="s-use">用在哪里：' + H.esc(it.use) + '</div>' : '') + '</div>';
        }).join('') + '</section>';
    }).join('');
    return (
      '<div class="wrap" style="max-width:none"><h1>资料来源与致谢</h1>' +
      '<div class="card"><p>' + H.esc(S.note) + '</p></div>' + groups + '</div>'
    );
  };

  V.notFound = function () {
    return '<div class="wrap"><h1>迷路了</h1><p>没有这一页。</p><a class="btn primary" href="#/map">回到地图</a></div>';
  };
})();
