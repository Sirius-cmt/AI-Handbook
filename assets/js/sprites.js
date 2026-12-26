/* ============================================================
   sprites.js · 像素精灵与标题场景（纯 SVG，无外部图片）
   ============================================================ */
(function () {
  'use strict';
  const H = (window.HANDBOOK = window.HANDBOOK || { parts: [] });

  const PAL = {
    k: '#0b0b1a', w: '#ffffff', g: '#ffd166', y: '#fff0c2',
    r: '#ef476f', R: '#b8254a', b: '#4cc9f0', B: '#338ced',
    c: '#06d6a0', p: '#b388ff', P: '#7a4fd6', o: '#ff9f1c',
    n: '#0aac23', N: '#3fe6b8', s: '#ffd0a8', d: '#8a8db8',
    D: '#5a5ea6', m: '#3b3e72', t: '#1a1b3a', e: '#2c2f63',
  };

  const SPRITES = {
    sprout: [
      '........',
      '.nn..nn.',
      'nNNn.nNN',
      'nNNnnNNn',
      '.nnnNNn.',
      '...nn...',
      '.oooooo.',
      '..oooo..',
    ],
    book: [
      '........',
      'bbwwwwwb',
      'bbwwwwwb',
      'bbwwwwwb',
      'bbwwwwwb',
      'bbwwwwwb',
      'bbbbbbbb',
      '........',
    ],
    bubble: [
      'kkkkkkkk',
      'kwwwwwwk',
      'kwkkkkwk',
      'kwwwwwwk',
      'kwkkkkwk',
      'kwwwwwwk',
      'kkkkkkkk',
      '...kk...',
    ],
    terminal: [
      'kkkkkkkk',
      'kddddddk',
      'kggddddk',
      'kdgddddk',
      'kddddddk',
      'kddgggdk',
      'kddddddk',
      'kkkkkkkk',
    ],
    database: [
      '.bbbbbb.',
      'bwwwwwwb',
      'bbbbbbbb',
      'bddddddb',
      'bbbbbbbb',
      'bwwwwwwb',
      'bbbbbbbb',
      '.bbbbbb.',
    ],
    robot: [
      '...kk...',
      '...bb...',
      '.bbbbbb.',
      '.bkkkkb.',
      '.bwkkwb.',
      '.bkkkkb.',
      '.bccccb.',
      '.bb..bb.',
    ],
    rocket: [
      '...ww...',
      '..wwww..',
      '..wRRw..',
      '..wRRw..',
      '.wwwwww.',
      '.wddddw.',
      '..w..w..',
      '..o..o..',
    ],
    crown: [
      'g..gg..g',
      'gg.gg.gg',
      'gggggggg',
      'grggggrg',
      'gggggggg',
      'yyyyyyyy',
      '........',
      '........',
    ],
    star: [
      '...g....',
      '...g....',
      'gggggggg',
      '.gggggg.',
      '..gggg..',
      '.gg..gg.',
      '.g....g.',
      '........',
    ],
    check: [
      '........',
      '.......c',
      '......cc',
      'c....cc.',
      'cc..cc..',
      '.cccc...',
      '..cc....',
      '........',
    ],
    lock: [
      '..yyyy..',
      '.y....y.',
      '.y....y.',
      'yyyyyyyy',
      'yyykkkyy',
      'yyykkkyy',
      'yyyyyyyy',
      '........',
    ],
    flame: [
      '...o....',
      '..oo....',
      '..ooo...',
      '.oooyo..',
      '.ooyyo..',
      'oooyyoo.',
      'oooyyoo.',
      '.ooooo..',
    ],
    search: [
      '.wwww...',
      'w....w..',
      'w....w..',
      'w....w..',
      '.wwww...',
      '....ww..',
      '.....ww.',
      '......ww',
    ],
    trophy: [
      'gggggggg',
      'ggrggrgg',
      'gggggggg',
      '.gggggg.',
      '..gggg..',
      '...gg...',
      '..gggg..',
      '.gggggg.',
    ],
    heart: [
      '.rr..rr.',
      'rRRrrRRr',
      'rRRRRRRr',
      'rRRRRRRr',
      '.rRRRRr.',
      '..rRRr..',
      '...rr...',
      '........',
    ],
    coin: [
      '..gggg..',
      '.gyyyyg.',
      'gyggggyg',
      'gygyygyg',
      'gygyygyg',
      'gyggggyg',
      '.gyyyyg.',
      '..gggg..',
    ],
    arrow: [
      '........',
      '...b....',
      '....b...',
      'bbbbbbb.',
      '....b...',
      '...b....',
      '........',
      '........',
    ],
    back: [
      '........',
      '....b...',
      '...b....',
      '.bbbbbbb',
      '...b....',
      '....b...',
      '........',
      '........',
    ],
    flag: [
      'b.......',
      'bbbb....',
      'bbbbb...',
      'bbbb....',
      'b.......',
      'b.......',
      'b.......',
      'b.......',
    ],
    sliders: [
      '....bb..',
      'bbbbbb..',
      '....bb..',
      '........',
      '..bb....',
      '..bbbbbb',
      '..bb....',
      '........',
    ],
    list: [
      'wwwwwwww',
      'wwwwwwww',
      '........',
      'wwwwwwww',
      'wwwwwwww',
      '........',
      'wwwwwwww',
      'wwwwwwww',
    ],
    map: [
      'b..b..b.',
      'bbbbbbb.',
      'b..b..b.',
      'b..b..b.',
      'bbbbbbb.',
      'b..b..b.',
      'b..b..b.',
      '........',
    ],
    hero: [
      '..ssss..',
      '.ssssss.',
      '.skssks.',
      '.ssssss.',
      '.bbbbbb.',
      'sbbbbbbs',
      '..bbbb..',
      '..k..k..',
    ],
    bolt: [
      '...ggg..',
      '..ggg...',
      '.ggg....',
      'ggggggg.',
      '...ggg..',
      '..ggg...',
      '.ggg....',
      '........',
    ],
    book2: [
      'bbbbbbbb',
      'bwwwwwwb',
      'bwkkkkwb',
      'bwwwwwwb',
      'bwkkkkwb',
      'bwwwwwwb',
      'bbbbbbbb',
      '........',
    ],
  };

  /** 把字符画渲染成 SVG。size = 每个像素的 CSS 像素数。 */
  H.sprite = function (name, size, cls) {
    const rows = SPRITES[name];
    if (!rows) return '';
    const h = rows.length;
    const w = rows[0].length;
    let rects = '';
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      let x = 0;
      while (x < w) {
        const ch = row[x];
        if (ch === '.') { x++; continue; }
        let x2 = x + 1;
        while (x2 < w && row[x2] === ch) x2++;
        rects += '<rect x="' + x + '" y="' + y + '" width="' + (x2 - x) + '" height="1" fill="' + PAL[ch] + '"/>';
        x = x2;
      }
    }
    const px = size || 3;
    const label = { 'aria-hidden': 'true', focusable: 'false' };
    return (
      '<svg class="sprite ' + (cls || '') + '" width="' + w * px + '" height="' + h * px +
      '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">' + rects + '</svg>'
    );
  };

  H.spriteNames = Object.keys(SPRITES);

  // 简单确定性随机数，保证每次生成的星空一致
  function lcg(seed) {
    let s = seed >>> 0;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function rect(x, y, w, h, fill, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || '') + '/>';
  }

  /**
   * 标题场景：夜晚的像素山景，一条 7 级台阶通向山顶的旗子。
   * progress 0..1 决定小人站在第几级。
   */
  H.scene = function (progress) {
    const W = 320, Hh = 140;
    const rand = lcg(20261226);
    let s = '';

    // 天空色带
    s += rect(0, 0, W, 34, '#0b0c22');
    s += rect(0, 34, W, 30, '#10123a');
    s += rect(0, 64, W, 30, '#171a4d');
    s += rect(0, 94, W, 46, '#1f2460');

    // 星星
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(rand() * 316);
      const y = Math.floor(rand() * 78);
      const big = rand() > 0.8;
      const c = big ? '#fff0c2' : (rand() > 0.5 ? '#b4b6d8' : '#5a5ea6');
      s += rect(x, y, big ? 2 : 1, big ? 2 : 1, c);
    }

    // 月亮（像素圆）
    const mx = 36, my = 14;
    s += rect(mx + 4, my, 8, 16, '#fff0c2');
    s += rect(mx, my + 4, 16, 8, '#fff0c2');
    s += rect(mx + 2, my + 2, 12, 12, '#fff0c2');
    s += rect(mx + 8, my + 4, 6, 6, '#171a4d'); // 月牙缺口

    // 云
    s += rect(40, 28, 28, 4, '#2c2f63') + rect(46, 24, 16, 4, '#2c2f63');
    s += rect(150, 46, 22, 4, '#2c2f63') + rect(154, 42, 12, 4, '#2c2f63');

    // 远山（两层，按列生成台阶状轮廓）
    for (let x = 0; x < W; x += 4) {
      const h1 = 26 + Math.floor(14 * Math.abs(Math.sin(x / 37))) + Math.floor(6 * Math.sin(x / 11));
      s += rect(x, 124 - h1, 4, h1, '#23264f');
    }
    for (let x = 0; x < W; x += 4) {
      const h2 = 10 + Math.floor(10 * Math.abs(Math.sin(x / 23 + 2))) + Math.floor(4 * Math.sin(x / 7));
      s += rect(x, 124 - h2, 4, h2, '#1b1d42');
    }

    // 地面
    s += rect(0, 124, W, 16, '#0e3d2e');
    s += rect(0, 124, W, 2, '#1f6b55');

    // 台阶：第 1..7 级
    const stepW = 30, stepH = 11, baseX = 44;
    for (let i = 1; i <= 7; i++) {
      const x = baseX + (i - 1) * stepW;
      const top = 124 - i * stepH;
      s += rect(x, top, stepW, 124 - top, i % 2 ? '#3b3e72' : '#34376a');
      s += rect(x, top, stepW, 2, '#8a8db8');
      s += rect(x, top, 2, 124 - top, '#5a5ea6');
    }

    // 山顶旗杆
    const topX = baseX + 6 * stepW + 18;
    const topY = 124 - 7 * stepH;
    s += rect(topX, topY - 26, 2, 26, '#ececfa');
    s += rect(topX + 2, topY - 26, 14, 9, '#ffd166');
    s += rect(topX + 2, topY - 26, 14, 2, '#fff0c2');
    s += rect(topX + 8, topY - 22, 4, 3, '#ef476f');

    // 小人：按进度站到对应台阶
    const p = Math.max(0, Math.min(1, progress || 0));
    const step = Math.min(7, Math.round(p * 7));
    const heroRows = SPRITES.hero;
    const hx = step === 0 ? 20 : baseX + (step - 1) * stepW + 7;
    const hy = step === 0 ? 108 : 124 - step * stepH - 16;
    for (let y = 0; y < heroRows.length; y++) {
      for (let x = 0; x < heroRows[y].length; x++) {
        const ch = heroRows[y][x];
        if (ch !== '.') s += rect(hx + x * 2, hy + y * 2, 2, 2, PAL[ch]);
      }
    }

    return (
      '<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="像素夜景：一条七级台阶通向山顶的旗子，小人站在你当前进度对应的台阶上">' +
      s + '</svg>'
    );
  };

  H.sprites = SPRITES;
  H.palette = PAL;
})();
