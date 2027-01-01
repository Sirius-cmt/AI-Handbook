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
      navLink('#/notes', 'book2', '笔记' + (H.noteCount() ? '<span class="nav-count">' + H.noteCount() + '</span>' : '')) +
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
    flushNote();
    closeModal();
    const hash = location.hash || '#/';
    const seg = hash.replace(/^#\/?/, '').split('/');
    let html;
    switch (seg[0]) {
      case '': html = V.home(); break;
      case 'map': html = V.map(); break;
      case 'p': html = V.part(seg[1]); break;
      case 'c': html = V.chapter(seg[1]); break;
      case 'notes': html = V.notes(notesSort); break;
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
    if (pendingNoteFocus) {
      const id = pendingNoteFocus;
      pendingNoteFocus = null;
      focusNote(id);
    }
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

  // ---------- 笔记本 ----------
  let noteTimer = null;
  let pendingNoteFocus = null;
  let notesSort = 'chapter';

  function noteInput() { return document.getElementById('note-input'); }

  function refreshNoteUi(id) {
    const meta = H.noteMeta(id);
    const st = document.getElementById('note-status');
    if (st) st.textContent = V.noteStatusText(meta);
    const tag = document.getElementById('note-tag');
    if (tag) {
      tag.textContent = meta ? '有笔记 ↓' : '记笔记 ↓';
      tag.className = 'tag ' + (meta ? 'green' : '');
    }
  }

  function saveNote(id, manual) {
    const input = noteInput();
    if (!input || !id) return;
    const r = H.setNote(id, input.value);
    if (!r.saved) {
      const st = document.getElementById('note-status');
      if (st) st.textContent = '没存上：浏览器不让写入本地存储。';
      H.toast('保存失败：浏览器不让写入本地存储（可能是无痕模式或空间已满）');
      return;
    }
    refreshNoteUi(id);
    if (manual) {
      H.toast(!r.changed ? (r.empty ? '这一关还没有笔记' : '笔记没有变化') : (r.empty ? '笔记已清空' : '笔记已保存'));
    }
  }

  function stopNoteTimer() {
    if (noteTimer) { window.clearTimeout(noteTimer); noteTimer = null; }
  }
  function scheduleNoteSave(input) {
    const id = chapterIdFrom(input);
    if (!id) return;
    const st = document.getElementById('note-status');
    if (st) st.textContent = '正在输入…停下就会自动保存';
    stopNoteTimer();
    noteTimer = window.setTimeout(function () { noteTimer = null; saveNote(id, false); }, 700);
  }
  // 离开这一页或关掉标签页前，把还没到时间的自动保存立刻写进去
  function flushNote() {
    stopNoteTimer();
    const input = noteInput();
    if (!input) return;
    const id = chapterIdFrom(input);
    if (id) H.setNote(id, input.value);
  }

  function insertNoteTpl(btn) {
    const input = noteInput();
    if (!input) return;
    const tpl = btn.dataset.tpl || '';
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const before = input.value.slice(0, start);
    const after = input.value.slice(end);
    if (tpl && before.slice(-tpl.length) === tpl) {
      H.toast('这一行已经加过这个模板了');
      input.focus();
      return;
    }
    const ins = (before.length && !/\n$/.test(before) ? '\n' : '') + tpl;
    input.value = before + ins + after;
    const pos = before.length + ins.length;
    input.focus();
    input.setSelectionRange(pos, pos);
    scheduleNoteSave(input);
  }

  function clearNote() {
    const input = noteInput();
    const id = input && chapterIdFrom(input);
    if (!id) return;
    if (!input.value.trim()) { H.toast('这一关还没有笔记'); return; }
    if (!window.confirm('清空这一关的笔记？清空后无法恢复。')) return;
    stopNoteTimer();
    input.value = '';
    saveNote(id, true);
    input.focus();
  }

  function scrollToEl(el, behavior) {
    const bar = document.querySelector('.topbar');
    const offset = (bar ? bar.getBoundingClientRect().height : 0) + 12;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: behavior || scrollBehavior() });
  }
  function focusNote(id) {
    const input = noteInput();
    if (!input || chapterIdFrom(input) !== id) return;
    scrollToEl(input, 'instant');
    input.focus({ preventScroll: true });
  }

  // 局部刷新，保留筛选框的内容和滚动位置
  function refreshNotesList() {
    const box = document.getElementById('notes-list');
    if (!box) return;
    const f = document.getElementById('notes-filter');
    box.innerHTML = V.notesList(f ? f.value : '', notesSort);
    const st = document.getElementById('notes-stats');
    if (st) st.innerHTML = V.notesStats();
  }

  function showNotesMd(text) {
    const ta = document.getElementById('notes-md');
    if (!ta) return;
    ta.hidden = false;
    ta.value = text;
    ta.focus();
    ta.select();
    H.toast('浏览器不让自动操作，已选中内容，按 ⌘/Ctrl + C 复制');
  }

  function copyText(text, okMsg) {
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
      if (ok) H.toast(okMsg); else showNotesMd(text);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { H.toast(okMsg); }, fallback);
    } else fallback();
  }

  function downloadText(filename, text) {
    try {
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      return true;
    } catch (e) { return false; }
  }

  function notesAction(action, el) {
    if (action === 'notes-export') {
      const n = H.noteList().length;
      if (!n) { H.toast('还没有笔记可以导出'); return; }
      const md = H.notesMarkdown();
      const name = 'ai-handbook-notes-' + H.fmtDateTime(new Date()).slice(0, 10) + '.md';
      if (downloadText(name, md)) H.toast('已导出 ' + n + ' 篇笔记：' + name);
      else showNotesMd(md);
      return;
    }
    if (action === 'notes-copy') {
      const n = H.noteList().length;
      if (!n) { H.toast('还没有笔记可以复制'); return; }
      copyText(H.notesMarkdown(), '已复制 ' + n + ' 篇笔记（Markdown）');
      return;
    }
    const id = el.dataset.id;
    const c = H.chapterById[id];
    if (!c) return;
    if (action === 'note-delete') {
      if (!H.noteMeta(id)) { H.toast('这一关已经没有笔记了'); refreshNotesList(); return; }
      if (!window.confirm('删除「' + c.title + '」这一关的笔记？删除后无法恢复。')) return;
      const r = H.setNote(id, '');
      if (!r.saved) { H.toast('删除失败：浏览器不让写入本地存储'); return; }
      H.toast('笔记已删除');
      refreshNotesList();
    } else if (action === 'note-edit') {
      if (location.hash === '#/c/' + id) { closeModal(); focusNote(id); }
      else { pendingNoteFocus = id; location.hash = '#/c/' + id; }
    }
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
    const notes = H.searchNotes(query);
    if (!res.length && !notes.length) {
      box.innerHTML = '<div class="empty">没有找到「' + H.esc(query) + '」。试试换个说法，或用英文术语（如 embedding、prompt）。</div>';
      return;
    }
    const notesHtml = notes.map(function (n) {
      const snip = n.pos >= 0 ? H.snippet({ text: n.text, blurb: '' }, query.toLowerCase(), n.pos) : H.esc(n.text.slice(0, 90));
      return '<a class="result" href="#/c/' + n.id + '" data-close-modal data-note-jump="' + n.id + '">' +
        '<div class="r-crumb">我的笔记 · ' + H.partLabel(n.c.part) + ' · 第 ' + n.c.no + ' 关</div>' +
        '<div class="r-title">' + H.esc(n.c.title) + '</div>' +
        '<div class="r-snip">' + snip + '</div></a>';
    }).join('');
    const resHtml = res.map(function (r) {
      const it = r.item;
      return '<a class="result" href="#/c/' + it.id + '" data-close-modal>' +
        '<div class="r-crumb">' + H.partLabel(H.partById[H.chapterById[it.id].part.id]) + ' · ' + H.esc(it.part) + ' · 第 ' + it.no + ' 关</div>' +
        '<div class="r-title">' + H.esc(it.title) + '</div>' +
        '<div class="r-snip">' + H.snippet(it, query.toLowerCase(), r.pos) + '</div></a>';
    }).join('');
    box.innerHTML =
      (notesHtml ? '<div class="result-group">我的笔记（' + notes.length + '）</div>' + notesHtml : '') +
      (resHtml ? '<div class="result-group">关卡（' + res.length + '）</div>' + resHtml : '');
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
      if (window.confirm('确定要清空全部学习进度吗？笔记会保留。此操作无法撤销。')) {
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
    if (link) pendingNoteFocus = link.dataset.noteJump || null;
    if (link && link.getAttribute('href') === (location.hash || '#/')) {
      e.preventDefault();
      closeModal();
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      H.toast('已经在这一页，已回到顶部');
      if (pendingNoteFocus) {
        const id = pendingNoteFocus;
        pendingNoteFocus = null;
        focusNote(id);
      }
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
      scrollToEl(target);
      if (scroll.dataset.scroll === 'note') {
        const input = noteInput();
        if (input) input.focus({ preventScroll: true });
      }
      return;
    }

    const sortBtn = t.closest('#notes-sort button[data-sort]');
    if (sortBtn) {
      if (sortBtn.dataset.sort === notesSort) { H.toast('已经是这个排序'); return; }
      notesSort = sortBtn.dataset.sort;
      document.querySelectorAll('#notes-sort button').forEach(function (b) {
        b.setAttribute('aria-pressed', b === sortBtn ? 'true' : 'false');
      });
      refreshNotesList();
      H.toast(notesSort === 'time' ? '按最近更新排序' : '按手册章节排序');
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
      else if (a === 'note-save') { stopNoteTimer(); saveNote(chapterIdFrom(noteInput()), true); }
      else if (a === 'note-clear') clearNote();
      else if (a === 'note-tpl') insertNoteTpl(act);
      else if (a === 'notes-export' || a === 'notes-copy' || a === 'note-delete' || a === 'note-edit') notesAction(a, act);
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'note-input') scheduleNoteSave(e.target);
    else if (e.target.id === 'notes-filter') refreshNotesList();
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
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && e.target && e.target.id === 'note-input') {
      e.preventDefault();
      stopNoteTimer();
      saveNote(chapterIdFrom(e.target), true);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTextEntry(e.target) || !modalEl().hidden) return;

    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === '/') { e.preventDefault(); openSearch(); return; }
    if (k === 'm') { e.preventDefault(); go('#/map', '冒险地图'); return; }
    if (k === 'n') { e.preventDefault(); go('#/notes', '笔记本'); return; }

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
  H.on('note', renderTopbar);
  window.addEventListener('beforeunload', flushNote);
  window.addEventListener('pagehide', flushNote);
  window.addEventListener('hashchange', route);
  route();
})();
