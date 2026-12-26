/* ============================================================
   app.js · 路由、顶栏、事件、搜索
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;
  const V = H.views;

  const appEl = function () { return document.getElementById('app'); };
  const topbarEl = function () { return document.getElementById('topbar-root'); };
  const modalEl = function () { return document.getElementById('modal'); };

  // ---------- 顶栏 ----------
  function navLink(href, sprite, label) {
    const cur = location.hash || '#/';
    const active = cur === href || (href !== '#/' && cur.indexOf(href) === 0);
    return '<a href="' + href + '"' + (active ? ' aria-current="page"' : '') + '>' + H.sprite(sprite, 2) + label + '</a>';
  }
  function renderTopbar() {
    const lv = H.level();
    topbarEl().innerHTML =
      '<header class="topbar"><div class="topbar-inner">' +
      '<a class="brand" href="#/">' + H.sprite('robot', 3) + '<span class="brand-title">从 0 到 Sam Altman</span><span class="brand-sub">像素 AI 手册</span></a>' +
      '<nav class="nav" aria-label="主导航">' +
      navLink('#/map', 'map', '地图') +
      navLink('#/tools', 'sliders', '工具箱') +
      navLink('#/badges', 'trophy', '徽章') +
      navLink('#/sources', 'list', '来源') +
      navLink('#/settings', 'flag', '设置') +
      '<button type="button" class="btn small" data-action="search" aria-label="搜索">' + H.sprite('search', 2) + '搜索</button>' +
      '</nav>' +
      '<div class="hud" aria-label="学习状态">' +
      '<span class="hud-level">Lv.' + lv.level + ' ' + H.esc(lv.title) + '</span>' +
      '<div class="hud-xp"><div class="hud-xp-label"><span>XP</span><span>' + lv.cur + ' / ' + lv.need + '</span></div>' +
      H.meter(lv.pct, '距离下一级的经验') + '</div>' +
      '<span class="hud-streak">' + H.sprite('flame', 2) + H.state().streak.days + ' 天</span>' +
      '</div></div></header>';
  }

  function renderFooter() {
    document.getElementById('footer-root').innerHTML =
      '<div class="footer-inner"><div>从 0 到 Sam Altman · 像素风交互式 AI 学习手册<br>进度保存在本机浏览器，不上传任何数据。内容与价格信息截至 2026 年 12 月，请以各厂商官方文档为准。</div>' +
      '<div><a href="#/sources">资料来源与许可</a> · <a href="#/settings">备份进度</a><br>像素字体：Ark Pixel Font（SIL OFL 1.1）</div></div>';
  }

  // ---------- 路由 ----------
  function mountWidgets(root) {
    root.querySelectorAll('.widget-mount').forEach(function (el) {
      const fn = H.widgets[el.dataset.widget];
      if (fn) { el.innerHTML = ''; fn(el); }
    });
  }

  function route() {
    closeModal();
    const hash = location.hash || '#/';
    const seg = hash.replace(/^#\/?/, '').split('/');
    let html;
    switch (seg[0]) {
      case '': html = V.home(); break;
      case 'map': html = V.map(); break;
      case 'p': html = V.part(seg[1]); break;
      case 'c': html = V.chapter(seg[1]); break;
      case 'tools': html = V.tools(); break;
      case 'badges': html = V.badges(); break;
      case 'sources': html = V.sources(); break;
      case 'settings': html = V.settings(); break;
      default: html = V.notFound();
    }
    appEl().innerHTML = html;
    const sb = document.getElementById('sidebar-box');
    if (sb) sb.open = window.innerWidth >= 1000;
    H.highlightAll(appEl());
    mountWidgets(appEl());
    renderTopbar();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  // ---------- 关卡内交互 ----------
  function chapterIdFrom(el) {
    const art = el.closest('article.chapter');
    return art ? art.dataset.chapter : null;
  }

  function refreshChapterStatus(id) {
    const st = H.status(id);
    const tag = document.getElementById('chapter-status');
    if (tag) {
      tag.className = 'tag ' + (st === 'done' ? 'green' : st === 'reading' ? 'gold' : '');
      tag.textContent = H.statusGlyph(st) + ' ' + H.statusText(st);
    }
    const xp = document.getElementById('xp-earned');
    if (xp) xp.textContent = H.chapterXP(id);
    const link = document.querySelector('.sidebar-links a[href="#/c/' + id + '"]');
    if (link) {
      link.classList.remove('done', 'reading');
      if (st !== 'todo') link.classList.add(st);
      const g = link.querySelector('.st');
      if (g) g.textContent = H.statusGlyph(st);
    }
  }

  function answerQuiz(btn) {
    const id = chapterIdFrom(btn);
    const c = H.chapterById[id];
    if (!c) return;
    const qi = Number(btn.dataset.q);
    const oi = Number(btn.dataset.opt);
    const prev = H.state().quiz[id] || {};
    const repeat = prev.answers && prev.answers[qi] === oi;
    const answers = Object.assign({}, prev.answers || {});
    answers[qi] = oi;
    let correct = 0;
    Object.keys(answers).forEach(function (k) { if (answers[k] === c.quiz[k].a) correct++; });

    const qEl = btn.closest('.quiz-q');
    const a = Number(qEl.dataset.a);
    qEl.querySelectorAll('.option').forEach(function (ob, i) {
      ob.classList.remove('correct', 'wrong');
      const mark = ob.querySelector('.o-mark');
      mark.textContent = '';
      if (i === a) { ob.classList.add('correct'); mark.textContent = '✓ 正确'; }
      else if (i === oi) { ob.classList.add('wrong'); mark.textContent = '✗ 你的选择'; }
    });
    let why = qEl.querySelector('.q-why');
    if (!why) {
      why = document.createElement('div');
      why.className = 'q-why';
      qEl.appendChild(why);
    }
    why.innerHTML = '<strong>' + (oi === a ? '答对了。' : '再看一遍：') + '</strong>' + H.esc(c.quiz[qi].why);

    H.setQuiz(id, correct, c.quiz.length, answers);
    if (repeat) H.toast('这一题已经选了这个答案');
    const res = document.getElementById('quiz-result');
    if (res) res.innerHTML = V.quizResultText(c, answers);
    refreshChapterStatus(id);
  }

  function markRead(btn) {
    const id = chapterIdFrom(btn);
    if (!id) return;
    H.markRead(id);
    btn.disabled = true;
    btn.classList.remove('green');
    btn.textContent = '已读完';
    const s = document.getElementById('read-state');
    if (s) { s.textContent = '✓ 已读完'; s.classList.add('done'); }
    refreshChapterStatus(id);
  }

  function copyCode(btn) {
    const block = btn.closest('.code-block');
    const code = block ? block.querySelector('pre code') : null;
    if (!code) return;
    const text = code.textContent;
    const done = function () {
      btn.textContent = '已复制';
      window.setTimeout(function () { btn.textContent = '复制'; }, 1500);
    };
    // 自动复制被浏览器拦下时：选中代码，告诉用户怎么手动复制
    const failed = function () {
      btn.textContent = '复制失败';
      const range = document.createRange();
      range.selectNodeContents(code);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      H.toast('浏览器不让自动复制，已选中代码，按 ⌘/Ctrl + C 复制');
      window.setTimeout(function () { btn.textContent = '复制'; }, 2500);
    };
    const fallback = function () {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) done(); else failed();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  // ---------- 搜索 ----------
  let lastFocus = null;
  function openSearch() {
    if (!modalEl().hidden) { const cur = document.getElementById('search-input'); if (cur) cur.focus(); return; }
    lastFocus = document.activeElement;
    const m = modalEl();
    m.hidden = false;
    m.innerHTML =
      '<div class="modal-box" role="dialog" aria-modal="true" aria-label="搜索">' +
      '<div class="modal-head">' + H.sprite('search', 2) +
      '<input type="text" id="search-input" placeholder="搜索关卡、术语、概念…" autocomplete="off" aria-label="搜索关键词">' +
      '<button type="button" class="btn small" data-action="close-modal">关闭</button></div>' +
      '<div class="modal-body" id="search-results"><div class="empty">输入关键词开始搜索，例如：token、RAG、缓存、幻觉、工具调用</div></div></div>';
    const input = document.getElementById('search-input');
    input.addEventListener('input', function () { renderSearch(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      const first = document.querySelector('#search-results .result');
      if (first) first.click();
    });
    input.focus();
  }
  function closeModal() {
    const m = modalEl();
    if (m.hidden) return;
    m.hidden = true;
    m.innerHTML = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }
  function renderSearch(q) {
    const box = document.getElementById('search-results');
    const query = String(q || '').trim();
    if (!query) {
      box.innerHTML = '<div class="empty">输入关键词开始搜索，例如：token、RAG、缓存、幻觉、工具调用</div>';
      return;
    }
    const res = H.search(query);
    if (!res.length) {
      box.innerHTML = '<div class="empty">没有找到「' + H.esc(query) + '」。试试换个说法，或用英文术语（如 embedding、prompt）。</div>';
      return;
    }
    box.innerHTML = res.map(function (r) {
      const it = r.item;
      return '<a class="result" href="#/c/' + it.id + '" data-close-modal>' +
        '<div class="r-crumb">' + H.partLabel(H.partById[H.chapterById[it.id].part.id]) + ' · ' + H.esc(it.part) + ' · 第 ' + it.no + ' 关</div>' +
        '<div class="r-title">' + H.esc(it.title) + '</div>' +
        '<div class="r-snip">' + H.snippet(it, query.toLowerCase(), r.pos) + '</div></a>';
    }).join('');
  }

  // ---------- 设置 ----------
  function settingsAction(action) {
    const io = document.getElementById('progress-io');
    if (action === 'export') {
      io.value = H.exportProgress();
      io.select();
      H.toast('进度已导出到文本框，复制保存即可');
    } else if (action === 'import') {
      try {
        H.importProgress(io.value);
        H.toast('进度已导入');
        route();
      } catch (e) {
        H.toast('导入失败：' + e.message);
      }
    } else if (action === 'reset') {
      if (window.confirm('确定要清空全部学习进度吗？此操作无法撤销。')) {
        H.resetProgress();
        H.toast('进度已重置');
        route();
      }
    }
  }

  // ---------- 事件委托 ----------
  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  document.addEventListener('click', function (e) {
    const t = e.target;
    if (t === modalEl()) { closeModal(); return; }

    const link = t.closest('a[href^="#/"]');
    if (link && link.getAttribute('href') === (location.hash || '#/')) {
      e.preventDefault();
      closeModal();
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      H.toast('已经在这一页，已回到顶部');
      return;
    }

    const opt = t.closest('.option');
    if (opt) { answerQuiz(opt); return; }

    const term = t.closest('.term');
    if (term) {
      const on = term.classList.toggle('flipped');
      term.setAttribute('aria-expanded', on ? 'true' : 'false');
      return;
    }

    const copy = t.closest('.copy-btn');
    if (copy) { copyCode(copy); return; }

    const scroll = t.closest('[data-scroll]');
    if (scroll) {
      const target = document.getElementById(scroll.dataset.scroll);
      if (!target) { H.toast('这一页没有这个工具'); return; }
      target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      return;
    }

    const fontBtn = t.closest('button[data-font]');
    if (fontBtn) {
      if (H.state().font === fontBtn.dataset.font) { H.toast('已经是这个字体'); return; }
      H.setFont(fontBtn.dataset.font);
      document.querySelectorAll('button[data-font]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === fontBtn ? 'true' : 'false');
      });
      H.toast('字体已切换为「' + fontBtn.textContent + '」');
      return;
    }

    if (t.closest('[data-close-modal]')) { closeModal(); return; }

    const act = t.closest('[data-action]');
    if (act) {
      const a = act.dataset.action;
      if (a === 'read') markRead(act);
      else if (a === 'search') openSearch();
      else if (a === 'close-modal') closeModal();
      else if (a === 'export' || a === 'import' || a === 'reset') settingsAction(a);
    }
  });

  document.addEventListener('change', function (e) {
    const input = e.target.closest('input[data-mission]');
    if (!input) return;
    const id = chapterIdFrom(input);
    if (!id) return;
    const li = input.closest('li');
    if (li) li.classList.toggle('checked', input.checked);
    H.toggleMission(id, Number(input.dataset.mission));
    refreshChapterStatus(id);
  });

  // 只有真正在打字时才忽略快捷键；焦点停在按钮、复选框上不算
  function isTextEntry(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'textarea' || tag === 'select' || el.isContentEditable) return true;
    if (tag !== 'input') return false;
    const type = (el.type || 'text').toLowerCase();
    return type !== 'checkbox' && type !== 'radio' && type !== 'button' && type !== 'submit';
  }

  function go(hash, label) {
    if (location.hash === hash) { H.toast('已经在「' + label + '」'); return; }
    H.toast('前往「' + label + '」');
    location.hash = hash;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTextEntry(e.target) || !modalEl().hidden) return;

    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === '/') { e.preventDefault(); openSearch(); return; }
    if (k === 'm') { e.preventDefault(); go('#/map', '冒险地图'); return; }

    const art = document.querySelector('article.chapter');
    if (!art) {
      if (k === '[' || k === ']') H.toast('翻页快捷键 [ ] 只在关卡里有效');
      return;
    }
    const nb = H.neighbors(art.dataset.chapter);
    if (k === '[') {
      if (nb.prev) { e.preventDefault(); go('#/c/' + nb.prev.id, '上一关：' + nb.prev.title); }
      else H.toast('已经是第一关');
    } else if (k === ']') {
      if (nb.next) { e.preventDefault(); go('#/c/' + nb.next.id, '下一关：' + nb.next.title); }
      else H.toast('已经是最后一关');
    }
  });

  // ---------- 启动 ----------
  H.load();
  renderFooter();
  H.on('progress', renderTopbar);
  window.addEventListener('hashchange', route);
  route();
})();
