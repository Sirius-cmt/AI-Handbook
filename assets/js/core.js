/* ============================================================
   core.js · 状态、进度、经验值、徽章、搜索
   进度保存在浏览器 localStorage，离线可用
   ============================================================ */
(function () {
  'use strict';
  const H = window.HANDBOOK;
  H.parts = H.parts || [];
  H.widgets = {};

  const KEY = 'pixel-ai-handbook:v1';
  const XP_READ = 40, XP_QUIZ = 100, XP_MISSION = 60;
  const XP_PER_LEVEL = 400;
  H.XP = { read: XP_READ, quiz: XP_QUIZ, mission: XP_MISSION };

  // ---------- 索引 ----------
  H.chapters = [];
  H.chapterById = {};
  H.partById = {};
  H.parts.forEach(function (p, pi) {
    p.index = pi;
    H.partById[p.id] = p;
    p.chapters.forEach(function (c, ci) {
      c.part = p;
      c.index = ci;
      c.no = ci + 1;
      c.globalIndex = H.chapters.length;
      c.xpMax = XP_READ + XP_QUIZ + XP_MISSION;
      H.chapters.push(c);
      H.chapterById[c.id] = c;
    });
  });
  H.totalXP = H.chapters.reduce(function (s, c) { return s + c.xpMax; }, 0);
  H.maxLevel = Math.floor(H.totalXP / XP_PER_LEVEL) + 1;

  const TITLES = [
    [1, '见习村民'], [3, '好奇旅人'], [5, '提示词学徒'], [7, 'API 召唤师'],
    [9, '记忆建筑师'], [11, '智能体训练师'], [13, '上线工程师'], [15, '创造者'], [17, '登顶者'],
  ];

  // ---------- 事件 ----------
  const listeners = {};
  H.on = function (evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); };
  H.emit = function (evt, data) { (listeners[evt] || []).forEach(function (fn) { fn(data); }); };

  // ---------- 状态 ----------
  function defaultState() {
    return {
      v: 1, read: {}, quiz: {}, mission: {}, badges: {},
      streak: { days: 0, last: null }, font: 'sans', tools: {}, last: null, checklist: {}, notes: {},
    };
  }
  let state = defaultState();

  H.load = function () {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d === 'object') state = Object.assign(defaultState(), d);
      }
    } catch (e) { state = defaultState(); }
    if (!state.streak || typeof state.streak !== 'object') state.streak = { days: 0, last: null };
    if (!state.tools) state.tools = {};
    if (!state.checklist) state.checklist = {};
    sanitizeNotes();
    document.documentElement.dataset.font = state.font || 'sans';
  };

  // 返回是否写入成功（无痕模式、存储已满时会失败，调用方需要知道）
  H.save = function () {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  };
  H.state = function () { return state; };

  // ---------- 经验值（由状态推导，避免数值漂移） ----------
  H.chapterXP = function (id) {
    const c = H.chapterById[id];
    if (!c) return 0;
    let xp = 0;
    if (state.read[id]) xp += XP_READ;
    const q = state.quiz[id];
    if (q && q.total) xp += Math.round((XP_QUIZ * q.best) / q.total);
    const m = state.mission[id];
    if (c.mission && m && m.length >= c.mission.steps.length) xp += XP_MISSION;
    return xp;
  };
  H.xp = function () {
    return H.chapters.reduce(function (s, c) { return s + H.chapterXP(c.id); }, 0);
  };
  H.level = function () {
    const xp = H.xp();
    const level = Math.min(H.maxLevel, Math.floor(xp / XP_PER_LEVEL) + 1);
    let title = TITLES[0][1];
    TITLES.forEach(function (t) { if (level >= t[0]) title = t[1]; });
    const cur = xp - (level - 1) * XP_PER_LEVEL;
    const need = level >= H.maxLevel ? Math.max(1, H.totalXP - (level - 1) * XP_PER_LEVEL) : XP_PER_LEVEL;
    return { level: level, title: title, cur: Math.min(cur, need), need: need, pct: Math.min(100, Math.round((cur / need) * 100)) };
  };

  // ---------- 进度 ----------
  H.quizPassed = function (id) {
    const q = state.quiz[id];
    return !!(q && q.total && q.best / q.total >= 0.6);
  };
  H.status = function (id) {
    const read = !!state.read[id];
    const q = state.quiz[id];
    if (read && H.quizPassed(id)) return 'done';
    if (read || (q && q.best > 0)) return 'reading';
    return 'todo';
  };
  H.partProgress = function (part) {
    const total = part.chapters.length;
    const done = part.chapters.filter(function (c) { return H.status(c.id) === 'done'; }).length;
    const reading = part.chapters.filter(function (c) { return H.status(c.id) === 'reading'; }).length;
    return { done: done, reading: reading, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  };
  H.totalProgress = function () {
    const total = H.chapters.length;
    const done = H.chapters.filter(function (c) { return H.status(c.id) === 'done'; }).length;
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  };
  H.nextChapter = function () {
    for (let i = 0; i < H.chapters.length; i++) {
      if (H.status(H.chapters[i].id) !== 'done') return H.chapters[i];
    }
    return null;
  };
  H.neighbors = function (id) {
    const c = H.chapterById[id];
    if (!c) return { prev: null, next: null };
    return { prev: H.chapters[c.globalIndex - 1] || null, next: H.chapters[c.globalIndex + 1] || null };
  };
  H.partDone = function (partId) {
    const p = H.partById[partId];
    return !!p && p.chapters.every(function (c) { return H.status(c.id) === 'done'; });
  };

  // ---------- 提示条 ----------
  H.toast = function (text, cls) {
    const box = document.getElementById('toast');
    if (!box) return;
    const el = document.createElement('div');
    if (cls) el.className = cls;
    el.textContent = text;
    while (box.children.length >= 3) box.removeChild(box.firstChild);
    box.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3600);
  };

  // ---------- 连续学习 ----------
  function dateStr(d) {
    const p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function touchStreak() {
    const today = dateStr(new Date());
    const s = state.streak;
    if (s.last === today) return;
    const yesterday = dateStr(new Date(Date.now() - 86400000));
    s.days = s.last === yesterday ? s.days + 1 : 1;
    s.last = today;
  }

  function afterChange(id, label, changed) {
    if (!changed) return false;
    const before = changed.before;
    const after = H.xp();
    touchStreak();
    state.last = id;
    H.save();
    if (after > before) H.toast(label + '  +' + (after - before) + ' XP');
    else if (after < before) H.toast(label + '  −' + (before - after) + ' XP');
    else if (label) H.toast(label);
    H.checkBadges();
    H.emit('progress', { id: id });
    return true;
  }

  H.markRead = function (id) {
    if (state.read[id]) return false;
    const before = H.xp();
    state.read[id] = Date.now();
    return afterChange(id, '读完本关', { before: before });
  };
  H.setQuiz = function (id, correct, total, answers) {
    const prev = state.quiz[id];
    const nextAnswers = answers || (prev && prev.answers) || {};
    const same = prev && prev.last === correct && prev.total === total &&
      JSON.stringify(prev.answers || {}) === JSON.stringify(nextAnswers);
    if (same) return false;
    const before = H.xp();
    state.quiz[id] = { best: Math.max(prev ? prev.best : 0, correct), last: correct, total: total, answers: nextAnswers };
    return afterChange(id, '小测 ' + correct + '/' + total, { before: before });
  };
  H.toggleMission = function (id, idx) {
    const c = H.chapterById[id];
    if (!c || !c.mission) return false;
    const before = H.xp();
    const arr = (state.mission[id] || []).slice();
    const pos = arr.indexOf(idx);
    const removing = pos >= 0;
    if (removing) arr.splice(pos, 1); else arr.push(idx);
    state.mission[id] = arr;
    return afterChange(id, removing ? '已取消勾选' : '任务进度 ' + arr.length + '/' + c.mission.steps.length, { before: before });
  };
  H.usedTool = function (toolId) {
    if (state.tools[toolId]) return;
    state.tools[toolId] = Date.now();
    H.save();
    const list = H.widgetList || [];
    const w = list.filter(function (x) { return x.id === toolId; })[0];
    H.toast('已试用「' + (w ? w.title : toolId) + '」（' + Object.keys(state.tools).length + ' / ' + list.length + '）');
    H.checkBadges();
  };
  H.setFont = function (mode) {
    state.font = mode;
    document.documentElement.dataset.font = mode;
    H.save();
    H.emit('font', mode);
  };
  H.toggleCheck = function (key) {
    const c = state.checklist || (state.checklist = {});
    c[key] = !c[key];
    H.save();
    return c[key];
  };

  // 重置只清学习进度；笔记是用户自己写的内容，不跟着清
  H.resetProgress = function () {
    const font = state.font;
    const notes = state.notes;
    state = defaultState();
    state.font = font;
    state.notes = notes;
    H.save();
    H.emit('progress', { id: null });
  };
  H.exportProgress = function () {
    return JSON.stringify(state, null, 2);
  };
  H.importProgress = function (text) {
    const d = JSON.parse(text);
    if (!d || typeof d !== 'object' || !d.read) throw new Error('不是有效的进度文件');
    const notes = state.notes;
    state = Object.assign(defaultState(), d);
    // 旧版备份里没有笔记字段时，保留现在的笔记
    if (!d.notes || typeof d.notes !== 'object') state.notes = notes;
    sanitizeNotes();
    H.save();
    document.documentElement.dataset.font = state.font || 'sans';
    H.emit('progress', { id: null });
    H.emit('note', { id: null });
  };

  // ---------- 笔记本 ----------
  function sanitizeNotes() {
    if (!state.notes || typeof state.notes !== 'object') state.notes = {};
    Object.keys(state.notes).forEach(function (k) {
      const n = state.notes[k];
      if (!H.chapterById[k] || !n || typeof n.t !== 'string' || !n.t.trim()) delete state.notes[k];
    });
  }
  function noteChars(t) { return String(t || '').replace(/\s/g, '').length; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  H.fmtDateTime = function (d) {
    return dateStr(d) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  };
  H.noteChars = noteChars;
  H.note = function (id) {
    const n = state.notes[id];
    return n && typeof n.t === 'string' ? n.t : '';
  };
  H.noteMeta = function (id) {
    const n = state.notes[id];
    if (!n || typeof n.t !== 'string' || !n.t.trim()) return null;
    return { u: n.u || 0, chars: noteChars(n.t) };
  };
  H.noteCount = function () { return H.noteList().length; };
  // 按手册顺序返回所有非空笔记
  H.noteList = function () {
    return H.chapters.filter(function (c) { return !!H.noteMeta(c.id); }).map(function (c) {
      const n = state.notes[c.id];
      return { id: c.id, c: c, text: n.t, u: n.u || 0, chars: noteChars(n.t) };
    });
  };
  // 保存一关的笔记。空文本等于删除。返回 { changed, empty, saved }
  H.setNote = function (id, text) {
    if (!H.chapterById[id]) return { changed: false, empty: true, saved: false };
    const t = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    const prev = state.notes[id];
    if (t === (prev && typeof prev.t === 'string' ? prev.t : '')) {
      return { changed: false, empty: !t.trim(), saved: true };
    }
    if (!t.trim()) delete state.notes[id];
    else state.notes[id] = { t: t, u: Date.now() };
    touchStreak();
    const saved = H.save();
    H.emit('note', { id: id });
    if (saved) H.checkBadges();
    return { changed: true, empty: !t.trim(), saved: saved };
  };
  H.searchNotes = function (q) {
    const query = String(q || '').trim().toLowerCase();
    if (!query) return [];
    return H.noteList().map(function (n) {
      const pos = n.text.toLowerCase().indexOf(query);
      const inTitle = n.c.title.toLowerCase().indexOf(query) >= 0;
      return pos >= 0 || inTitle ? { id: n.id, c: n.c, text: n.text, pos: pos } : null;
    }).filter(Boolean).slice(0, 8);
  };
  // 全部笔记导出成一份 Markdown
  H.notesMarkdown = function () {
    const list = H.noteList();
    const lines = ['# 从 0 到 Sam Altman · 我的笔记', '', '导出时间：' + H.fmtDateTime(new Date()) + ' · 共 ' + list.length + ' 篇', ''];
    let part = null;
    list.forEach(function (n) {
      if (!part || part.id !== n.c.part.id) {
        part = n.c.part;
        lines.push('## ' + (H.partFull ? H.partFull(part) : part.title), '');
      }
      lines.push('### 第 ' + n.c.no + ' 关 ' + n.c.title, '', '> 更新于 ' + H.fmtDateTime(new Date(n.u)) + ' · 关卡：#/c/' + n.id, '', n.text, '');
    });
    if (!list.length) lines.push('（还没有笔记）', '');
    return lines.join('\n');
  };

  // ---------- 徽章 ----------
  function partBadge(partId, name, desc, sprite) {
    return { id: 'part-' + partId, name: name, desc: desc, sprite: sprite, test: function () { return H.partDone(partId); } };
  }
  H.badges = [
    { id: 'first-step', name: '第一步', desc: '完成第一关（读完并通过小测）', sprite: 'sprout', test: function () { return H.chapters.some(function (c) { return H.status(c.id) === 'done'; }); } },
    { id: 'perfect', name: '满分通关', desc: '任意一个小测拿到满分', sprite: 'star', test: function () { return H.chapters.some(function (c) { const q = state.quiz[c.id]; return q && q.total && q.best === q.total; }); } },
    partBadge('p1', '地基稳固', '完成第一部分「地基」', 'book'),
    partBadge('p2', '好好说话', '完成第二部分「说话」', 'bubble'),
    partBadge('p3', 'API 召唤师', '完成第三部分「动手」', 'terminal'),
    partBadge('p4', '记忆建筑师', '完成第四部分「记忆」', 'database'),
    partBadge('p5', '智能体训练师', '完成第五部分「行动」', 'robot'),
    partBadge('p6', '上线工程师', '完成第六部分「上线」', 'rocket'),
    partBadge('p7', '登顶者', '完成第七部分「登顶」', 'crown'),
    { id: 'note-1', name: '第一页笔记', desc: '写下第一篇笔记', sprite: 'book2', test: function () { return H.noteCount() >= 1; } },
    { id: 'note-5', name: '笔记达人', desc: '给 5 个不同的关卡写笔记', sprite: 'book2', test: function () { return H.noteCount() >= 5; } },
    { id: 'tool-explorer', name: '工具探险家', desc: '试用 3 个不同的互动工具', sprite: 'sliders', test: function () { return Object.keys(state.tools).length >= 3; } },
    { id: 'streak-3', name: '三天连击', desc: '连续学习 3 天', sprite: 'flame', test: function () { return state.streak.days >= 3; } },
    { id: 'streak-7', name: '一周不断', desc: '连续学习 7 天', sprite: 'flame', test: function () { return state.streak.days >= 7; } },
    { id: 'full-clear', name: '全通关', desc: '完成全部关卡', sprite: 'trophy', test: function () { return H.chapters.every(function (c) { return H.status(c.id) === 'done'; }); } },
  ];
  H.checkBadges = function () {
    H.badges.forEach(function (b) {
      if (state.badges[b.id]) return;
      let ok = false;
      try { ok = b.test(); } catch (e) { ok = false; }
      if (ok) {
        state.badges[b.id] = dateStr(new Date());
        H.save();
        H.toast('获得徽章：' + b.name, 'badge-toast');
        H.emit('badge', b);
      }
    });
  };
  H.badgeEarned = function (id) { return !!state.badges[id]; };

  // ---------- 搜索 ----------
  let indexCache = null;
  function buildIndex() {
    if (indexCache) return indexCache;
    const tmp = document.createElement('div');
    indexCache = H.chapters.map(function (c) {
      tmp.innerHTML = c.body || '';
      let text = tmp.textContent || '';
      (c.terms || []).forEach(function (t) { text += ' ' + t.t + ' ' + t.d; });
      (c.quiz || []).forEach(function (q) { text += ' ' + q.q; });
      return {
        id: c.id, title: c.title, part: c.part.title, partNo: c.part.no, no: c.no,
        blurb: c.blurb || '', text: text.replace(/\s+/g, ' '),
      };
    });
    return indexCache;
  }
  H.search = function (q) {
    const query = String(q || '').trim().toLowerCase();
    if (!query) return [];
    const idx = buildIndex();
    const results = [];
    idx.forEach(function (it) {
      const t = it.title.toLowerCase();
      const p = it.part.toLowerCase();
      const b = it.blurb.toLowerCase();
      const x = it.text.toLowerCase();
      let score = 0;
      let pos = -1;
      if (t.indexOf(query) >= 0) score += 10;
      if (p.indexOf(query) >= 0) score += 3;
      if (b.indexOf(query) >= 0) score += 5;
      pos = x.indexOf(query);
      if (pos >= 0) score += 2 + Math.min(3, (x.split(query).length - 1));
      if (score > 0) results.push({ item: it, score: score, pos: pos });
    });
    results.sort(function (a, b) { return b.score - a.score || a.item.partNo - b.item.partNo || a.item.no - b.item.no; });
    return results.slice(0, 24);
  };
  H.snippet = function (item, q, pos) {
    const x = item.text;
    if (pos < 0) return item.blurb;
    const start = Math.max(0, pos - 36);
    const end = Math.min(x.length, pos + q.length + 56);
    const pre = (start > 0 ? '…' : '') + x.slice(start, pos);
    const hit = x.slice(pos, pos + q.length);
    const post = x.slice(pos + q.length, end) + (end < x.length ? '…' : '');
    return H.esc(pre) + '<mark>' + H.esc(hit) + '</mark>' + H.esc(post);
  };

  H.registerWidget = function (id, fn) { H.widgets[id] = fn; };
})();
