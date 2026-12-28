// 問題の部品。どれも draw(箱, 問題, 終わったときに呼ぶ関数(1回で正解したか)) の形。
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const btn = (txt, fn, cls = '') => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
const say = (box, ok, head, txt) => { box.className = 'say ' + (ok ? 'ok' : 'ng'); box.replaceChildren(el('b', '', head), document.createTextNode(txt || '')); };
const tip = (box, head, txt) => { box.className = 'say tip'; box.replaceChildren(el('b', '', head), document.createTextNode(txt)); };
const sayBox = () => { const s = el('div', 'say'); s.setAttribute('role', 'status'); return s; };
const same = (a, b) => [...a].sort((x, y) => x - y).join() === [...b].sort((x, y) => x - y).join();
const mix = (n, seed) => { const r = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = Math.floor(seed / 233280 * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const seedOf = t => [...t.q].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 233280, 7);
const table = (cols, rows, ja) => {
  const w = el('div', 'scroll'), t = el('table'), h = el('tr'), isN = i => rows.length && rows.every(r => typeof r[i] === 'number' || r[i] === null);
  cols.forEach((c, i) => { const x = el('th', isN(i) ? 'r' : '', c); if (ja) x.append(el('small', '', ja[i])); h.append(x); }); t.append(h);
  rows.forEach(r => { const tr = el('tr'); r.forEach((v, i) => tr.append(el('td', isN(i) ? 'r' : '', v === null ? '（空）' : typeof v === 'number' && !/id$/.test(cols[i]) ? v.toLocaleString() : v))); t.append(tr); });
  w.append(t); return w;
};
const TASK = {
  pick(box, t, end) {
    const o = el('div', 'opts'), s = sayBox(), order = mix(t.o.length, seedOf(t)); let first = true;
    order.forEach(i => {
      const b = btn('', () => {
        const ok = i === t.a; b.classList.add(ok ? 'ok' : 'ng'); b.disabled = true; b.querySelector('i').textContent = ok ? '✓' : '×';
        say(s, ok, ok ? '正解です' : '違います。もう一度選べます', t.o[i][1]);
        if (ok) { o.querySelectorAll('button').forEach(x => x.disabled = true); end(first); } first = false;
      }, 'opt'); b.append(el('i'), el('span', '', t.o[i][0])); o.append(b);
    });
    if (t.code) box.append(el('pre', '', Array.isArray(t.code) ? t.code.join('\n') : t.code)); box.append(o, s);
  },
  multi(box, t, end) {
    const o = el('div', 'opts'), s = sayBox(), on = new Set(); let first = true;
    const bs = t.o.map((x, i) => { const b = btn('', () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); b.querySelector('i').textContent = on.has(i) ? '✓' : ''; go.disabled = !on.size; }, 'opt box'); b.setAttribute('aria-pressed', false); b.append(el('i'), el('span', '', x[0])); return b; });
    const go = btn('答え合わせ', () => {
      if (!same(on, t.a)) { first = false; const over = [...on].filter(i => !t.a.includes(i)).length, less = t.a.filter(i => !on.has(i)).length; return say(s, 0, '違います。選び直せます', [over && `余分が${over}つ`, less && `足りないものが${less}つ`].filter(Boolean).join('、') + 'あります。'); }
      bs.forEach((b, i) => { b.disabled = true; if (t.a.includes(i)) b.classList.add('ok'); b.lastChild.append(el('small', '', t.o[i][1])); });
      go.remove(); say(s, 1, '正解です', ''); end(first);
    }, 'primary full'); go.disabled = true; o.append(...bs); box.append(o, s, go);
  },
  order(box, t, end) {
    const o = el('div', 'opts'), s = sayBox(), now = el('p', 'st done', '次は 1番目'); let pos = 0, first = true;
    mix(t.o.length, seedOf(t)).forEach(i => {
      const b = btn('', () => {
        if (i !== pos) { first = false; return say(s, 0, `${pos + 1}番目は、これではありません`, 'もう一度、選べます。'); }
        pos++; b.disabled = true; b.classList.add('ok'); b.querySelector('i').textContent = pos; b.querySelector('i').style.background = 'var(--main)'; s.replaceChildren(); s.className = 'say';
        b.style.order = pos; now.textContent = `次は ${pos + 1}番目`; [...o.children].forEach(x => { if (!x.classList.contains('ok')) x.style.order = 99; });
        if (pos === t.o.length) { now.remove(); say(s, 1, '正解です', t.why); end(first); }
      }, 'opt seq'); b.append(el('i'), el('span', '', t.o[i])); o.append(b);
    }); box.append(now, o, s);
  },
  line(box, t, end) {
    const o = el('div', 'lines'), s = sayBox(), on = new Set(); let first = true; const one = t.a.length === 1;
    const done = () => { bs.forEach((b, i) => { b.disabled = true; b.classList.remove('on'); if (t.a.includes(i)) b.className = 'ok'; }); if (go) go.remove(); say(s, 1, '正解です', t.why); end(first); };
    const bs = t.code.map((c, i) => { const b = btn(c, () => {
      if (one) { if (i === t.a[0]) return done(); first = false; b.classList.add('ng'); return say(s, 0, '違います', '別の行を押します。'); }
      on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('on', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); go.disabled = !on.size;
    }); return b; });
    const go = one ? null : btn('答え合わせ', () => {
      if (same(on, t.a)) return done(); first = false;
      const over = [...on].filter(i => !t.a.includes(i)).length, less = t.a.filter(i => !on.has(i)).length;
      say(s, 0, '違います。選び直せます', [over && `余分が${over}行`, less && `足りない行が${less}行`].filter(Boolean).join('、') + 'あります。');
    }, 'primary full'); if (go) go.disabled = true;
    o.append(...bs); box.append(o, s); if (go) box.append(go);
  },
  num(box, t, end) {
    const f = el('form', 'stack'), s = sayBox(), w = el('div', 'num'), i = el('input'), lb = el('label', '', '答え'); let first = true, over = false;
    i.id = 'ans'; i.inputMode = 'decimal'; i.autocomplete = 'off'; lb.htmlFor = 'ans'; w.append(i, el('span', '', t.unit));
    const go = btn('答え合わせ', null, 'primary full'); go.type = 'submit'; const d = el('div'); d.append(lb, w);
    f.onsubmit = e => {
      e.preventDefault(); if (over) return; const v = i.value.normalize('NFKC').replace(/[,\s円件GB]/g, '');
      if (v === '' || isNaN(v)) return say(s, 0, '数字を入れます', '');
      if (+v === t.v) { over = true; i.readOnly = true; go.remove(); say(s, 1, '正解です', t.why); return end(first); }
      first = false; say(s, 0, '違います', +v > t.v ? 'もっと小さい数です。' : 'もっと大きい数です。');
    }; f.append(d, s, go); box.append(f);
  },
  probe(box, t, end) {
    const f = el('form'), s = sayBox(), i = el('input'), lb = el('label', '', t.label), tb = el('div'), seen = []; let n = 0, over = false;
    i.id = 'ans'; i.inputMode = 'numeric'; i.autocomplete = 'off'; lb.htmlFor = 'ans'; const e2 = el('div', 'ent'), go = btn('試す', null, 'primary'); go.type = 'submit'; e2.append(i, go); f.append(lb, e2);
    f.onsubmit = e => {
      e.preventDefault(); if (over) return; const v = i.value.normalize('NFKC').trim();
      if (!/^\d+$/.test(v) || +v > t.max) return say(s, 0, `0から${t.max.toLocaleString()}までの整数を入れます`, '');
      s.className = 'say'; s.replaceChildren(); const a = t.spec(+v), b = t.bug(+v); n++; seen.unshift([+v, a, b, a === b ? '合う' : '違う']);
      const x = table([t.label, '決まり', '画面の値', '結果'], seen.slice(0, 8)); x.querySelectorAll('td:last-child').forEach(c => { if (c.textContent === '違う') c.className = 'bad'; }); tb.replaceChildren(x); i.value = '';
      if (a !== b) { over = true; go.disabled = i.disabled = true; say(s, 1, `見つけました（${n}回目）`, t.why); return end(n <= 6); }
      if (n >= 3) tip(s, 'ヒント', t.hint); i.focus();
    }; box.append(f, tb, s);
  },
  git(box, t, end) {
    const g = new Git(t.files), out = el('div', 'term'), st = el('div', 'step'), f = el('form'), i = el('input'), s = sayBox(); let k = 0, clean = true, over = false, ans = '';
    (t.pre || []).forEach(([x, m]) => { g.edit(x); g.run('git add .'); g.run(`git commit -m "${m}"`); });
    out.tabIndex = 0; out.setAttribute('aria-label', '実行の結果'); out.append(el('div', '', '練習用の画面です。本物のファイルは変わりません。'));
    const lb = el('label', '', 'コマンド'); lb.htmlFor = i.id = 'cmd'; i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false;
    const go = btn('実行', null, 'primary'); go.type = 'submit'; const e2 = el('div', 'ent'); e2.append(i, go); f.append(lb, e2);
    const hint = btn('答えを入れる', () => { i.value = ans; clean = false; i.focus(); });
    const show = () => { const x = t.s[k]; ans = x.c; if (x.edit) g.edit(x.edit); st.replaceChildren(el('b', '', `${k + 1} / ${t.s.length}　`), document.createTextNode(x.q)); };
    const norm = c => c.trim().replace(/[“”']/g, '"').replace(/\s+/g, ' ').replace(/^git add (-A|\S+)$/, 'git add .').replace(/^git log$/, 'git log --oneline').replace(/^git checkout -b /, 'git switch -c ').replace(/^git checkout -- /, 'git restore ').replace(/^git checkout /, 'git switch ').replace(/^git restore \.$/, 'git restore kakaku.py');
    f.onsubmit = e => {
      e.preventDefault(); const c = i.value.replace(/[—–]/g, '--').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/　/g, ' '); if (over || !c.trim()) return; const x = t.s[k], n = Object.keys(g.commits).length, was = g.copy(), r = g.run(c), moved = JSON.stringify(was) !== JSON.stringify(g.copy());
      out.append(el('div', 'c', '$ ' + c)); r.split('\n').forEach(l => r && out.append(el('div', /^\+(?!\+\+)/.test(l) ? 'p' : /^-(?!--)/.test(l) ? 'm' : '', l || ' '))); out.scrollTop = out.scrollHeight;
      const ok = x.ok === 'commit' ? Object.keys(g.commits).length > n : x.ok ? x.ok(g) : norm(c) === norm(x.c); i.value = '';
      // 2手に分けた正しい打ち方は、途中まで残す
      if (!ok && moved && x.half && x.half[0].test(norm(c))) { ans = x.half[3]; return tip(s, x.half[1], x.half[2]); }
      if (!ok) {
        clean = false; g.back(was); if (moved) { out.append(el('div', '', '（取り消しました。この手順の始めの状態です）')); out.scrollTop = out.scrollHeight; }
        return say(s, 0, 'この手順はまだです', moved ? '別の操作だったので、この手順の始めに戻しました。もう一度打てます。' : '画面の返事を読んで、もう一度打ちます。');
      }
      s.className = 'say'; s.replaceChildren();
      if (++k < t.s.length) { show(); i.focus(); } else { over = true; f.remove(); hr.remove(); st.remove(); say(s, 1, 'できました', t.why); end(clean); }
    }; show(); const hr = el('div'); hr.append(hint); box.append(out, st, f, s, hr);
  },
  sql(box, t, end) {
    const wait = el('p', 'empty', 'データベースを準備しています'); box.append(wait);
    Sql.load().then(() => {
      if (!box.isConnected) return; wait.remove(); let first = true, over = false, n = 0;
      const d = el('details', 'why'); d.append(el('summary', '', '表の中身を見る')); const inn = el('div', 'stack');
      const used = Object.keys(TABLES).filter(k => new RegExp('\\b' + k + '\\b').test(t.want)); used.forEach(k => { const x = TABLES[k], b = el('div'); b.append(el('p', '', `${k}（${x.ja}）`), table(Object.keys(x.cols), x.rows, Object.values(x.cols))); inn.append(b); }); d.append(inn);
      const cols = el('div', 'cols'); used.forEach(k => { const p = el('p'); p.append(el('b', '', `${k}（${TABLES[k].ja}）`)); Object.entries(TABLES[k].cols).forEach(([c, ja]) => { const x = el('span'); x.append(el('code', '', c), document.createTextNode(' ' + ja)); p.append(x); }); cols.append(p); });
      const f = el('form', 'stack'), w = el('div'), i = el('textarea'), lb = el('label', '', 'SQL'), res = el('div'), s = sayBox(); lb.htmlFor = i.id = 'sql'; i.value = t.start; i.spellcheck = false; i.autocapitalize = 'off'; w.append(lb, i);
      const go = btn('実行して答え合わせ', null, 'primary'); go.type = 'submit'; const r = el('div', 'row'), hb = btn('ヒント', () => { if (n++) { first = false; hb.disabled = true; tip(s, '答えの例', ''); s.append(el('pre', '', pretty(t.want)), btn('この文を入れる', () => { i.value = pretty(t.want); s.className = 'say'; s.replaceChildren(); i.focus(); })); } else { tip(s, 'ヒント', t.hint); hb.textContent = '答えを見る'; } }); r.append(go, hb);
      f.onsubmit = e => {
        e.preventDefault(); if (over) return; const got = Sql.run(i.value.normalize('NFKC').replace(/[‘’]/g, "'"));
        if (got.error) { first = false; res.replaceChildren(); return say(s, 0, '実行できませんでした', got.error); }
        res.replaceChildren(got.rows.length ? table(got.cols, got.rows.slice(0, 20)) : el('p', '', '結果は0行です'));
        const m = Sql.judge(got, Sql.run(t.want), t.sorted); if (m) { first = false; return say(s, 0, 'まだ違います', m); }
        over = true; i.readOnly = true; r.remove(); say(s, 1, '正解です', t.why); end(first);
      };
      i.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); f.requestSubmit(); } });
      f.append(w, r); box.append(cols, d, f, s, res); res.className = 'after';
    }, () => { wait.textContent = 'データベースを読み込めませんでした。通信を確かめて、もう一度押します。'; wait.append(el('br'), btn('もう一度読み込む', () => { box.replaceChildren(); TASK.sql(box, t, end); })); });
  }
};
const pretty = q => q.replace(/ (FROM|JOIN|LEFT JOIN|WHERE|GROUP BY|HAVING|ORDER BY|AND) /g, '\n$1 ').replace(/LEFT\nJOIN/g, 'LEFT JOIN');
