/* ============================================================
   util.js · 写作辅助：转义、代码块、提示框、语法高亮
   （在数据文件之前加载，供各章内容直接调用）
   ============================================================ */
(function () {
  'use strict';
  const H = (window.HANDBOOK = window.HANDBOOK || { parts: [] });

  H.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  H.code = function (lang, title, src) {
    const esc = String(src)
      .replace(/^\n+/, '')
      .replace(/\s+$/, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return (
      '<div class="code-block"><div class="code-head"><span>' + H.esc(title || lang) +
      '</span><button class="copy-btn" type="button" data-copy>复制</button></div>' +
      '<pre><code class="lang-' + lang + '">' + esc + '</code></pre></div>'
    );
  };

  H.callout = function (kind, title, html) {
    const icon = { tip: 'star', warn: 'flame', danger: 'heart', note: 'bolt', key: 'crown' }[kind] || 'star';
    return (
      '<div class="callout ' + kind + '"><div class="c-title">' + H.sprite(icon, 2) +
      H.esc(title) + '</div>' + html + '</div>'
    );
  };

  H.compare = function (badTitle, badHtml, goodTitle, goodHtml) {
    return (
      '<div class="compare"><div class="bad"><div class="cmp-title">✗ ' + H.esc(badTitle) + '</div>' + badHtml +
      '</div><div class="good"><div class="cmp-title">✓ ' + H.esc(goodTitle) + '</div>' + goodHtml + '</div></div>'
    );
  };

  H.table = function (head, rows) {
    const th = head.map(function (h) { return '<th>' + h + '</th>'; }).join('');
    const tr = rows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<div class="table-wrap"><table><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>';
  };

  // ---------- 语法高亮（单遍扫描，避免嵌套替换） ----------
  const RULES = {
    python: {
      re: /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|return|import|from|as|if|elif|else|for|while|in|not|and|or|with|try|except|finally|raise|class|lambda|None|True|False|await|async|pass|break|continue|yield|assert|del|is)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z0-9_]*)(?=\()/g,
      cls: ['tok-com', 'tok-str', 'tok-kw', 'tok-num', 'tok-fn'],
    },
    bash: {
      re: /(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'[^'\n]*')|(\$\{?[A-Za-z_][A-Za-z0-9_]*\}?)|((?<=\s)--?[A-Za-z][\w-]*)|\b(python|python3|pip|uv|curl|export|cd|git|docker|ollama|node|npm|source|echo|cat|mkdir|ls|set|claude|ant)\b/g,
      cls: ['tok-com', 'tok-str', 'tok-flag', 'tok-flag', 'tok-kw'],
    },
    json: {
      re: /("(?:\\.|[^"\\\n])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g,
      cls: null, // 特殊处理：键与字符串分开着色
    },
  };

  function highlight(src, lang) {
    const rule = RULES[lang];
    if (!rule) return src;
    let out = '';
    let last = 0;
    let m;
    rule.re.lastIndex = 0;
    while ((m = rule.re.exec(src)) !== null) {
      if (m.index < last) { rule.re.lastIndex = last; continue; }
      out += src.slice(last, m.index);
      let cls = null;
      let text = m[0];
      if (lang === 'json') {
        if (m[1] !== undefined) {
          if (m[2] !== undefined) {
            out += '<span class="tok-key">' + m[1] + '</span>' + m[2];
            last = m.index + m[0].length;
            continue;
          }
          cls = 'tok-str';
        } else if (m[3] !== undefined) cls = 'tok-kw';
        else cls = 'tok-num';
      } else {
        for (let i = 1; i <= rule.cls.length; i++) {
          if (m[i] !== undefined) { cls = rule.cls[i - 1]; break; }
        }
      }
      out += cls ? '<span class="' + cls + '">' + text + '</span>' : text;
      last = m.index + m[0].length;
      if (m[0].length === 0) rule.re.lastIndex++;
    }
    out += src.slice(last);
    return out;
  }

  H.highlightAll = function (root) {
    const blocks = (root || document).querySelectorAll('pre > code[class^="lang-"]');
    blocks.forEach(function (code) {
      if (code.dataset.hl) return;
      const lang = (code.className.match(/lang-(\w+)/) || [])[1];
      const src = code.textContent;
      code.innerHTML = highlight(src, lang);
      code.dataset.hl = '1';
    });
  };
})();
