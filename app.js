{
  const KEY = 'manabi-v1', app = document.getElementById('app'), byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
  const blank = () => ({ done: {}, miss: {}, runs: {}, tried: {}, tryAt: {}, last: {}, sec: {}, q: {}, at: null, t: 0 }), flow = Object.fromEntries(FLOWS.map(f => [f.id, f]));
  let P = blank(), ref = null, busy = false, again = false, ready = false, loading = true, where = '', view = { id: '', i: 0 };
  try { P = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { }
  const today = (d = new Date()) => { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };

  /* 保存：この端末と、claude.ai の自分だけの場所。読み終わる前は書かない */
  const state = m => { where = m; const n = document.getElementById('where'); if (n) n.textContent = m; };
  async function push() {
    if (!ref || !ready) return; if (busy) { again = true; return; } busy = true;
    try { const s = await ref.get(); if (s.exists) P = join(P, s.data()); await ref.set(JSON.parse(JSON.stringify(P))); state('進み具合は、ほかの端末でも続きから使えます'); } catch (e) { state('進み具合を、この端末にだけ保存しました'); }
    busy = false; if (again) { again = false; push(); }
  }
  // 新しいほうを優先し、片方にしか無いものは足す。miss の 0 は「解けた」の印
  const newer = (o = {}, n = {}) => Object.fromEntries([...new Set([...Object.keys(o), ...Object.keys(n)])].map(k => [k, !o[k] || n[k] && (n[k].t || 0) >= (o[k].t || 0) ? n[k] : o[k]]));
  const join = (a, b) => { const [n, o] = (b.t || 0) > (a.t || 0) ? [b, a] : [a, b]; return { ...blank(), ...n, done: { ...n.done, ...o.done }, miss: { ...o.miss, ...n.miss }, tried: { ...o.tried, ...n.tried }, last: { ...o.last, ...n.last }, tryAt: { ...o.tryAt, ...n.tryAt }, runs: newer(o.runs, n.runs), sec: newer(o.sec, n.sec), q: newer(o.q, n.q) }; };
  const loaded = () => { if (!loading) return; loading = false; if (!view.id) home(); };
  const save = () => {
    try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) P = join({ ...P, t: Date.now() }, o); } catch (e) { }
    P.t = Date.now(); for (const k in P.runs) if (P.runs[k].i < 0 && P.runs[k].t < P.t - 5184e6) delete P.runs[k]; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } push(); };
  async function connect() {
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id(); if (!db || !id) throw 0;
      const r = db.doc('data/users/' + id + '/progress'), s = await r.get(); if (s.metadata && s.metadata.fromCache && !s.exists) throw 0;
      const o = s.exists ? s.data() : null; ref = r; ready = true;
      if (o) P = join(P, o); loading = true; loaded();
      if (P.t) push(); else state('進み具合は、ほかの端末でも続きから使えます');
    } catch (e) { loaded(); state('進み具合は、この端末にだけ保存されます'); }
  }

  const nextOf = () => LESSONS.find(l => !P.done[l.id]);
  const misses = () => Object.keys(P.miss).filter(k => { const m = k.lastIndexOf('-'); return P.miss[k] && byId[k.slice(0, m)]?.tasks[+k.slice(m + 1)]; });
  const go = id => { if (location.hash === '#' + id || (!id && !location.hash)) route(); else location.hash = id; };
  const route = () => { const h = location.hash.slice(1); if (byId[h]) lesson(h, view.id === h ? view.i : P.at && P.at[0] === h ? P.at[1] : 0); else if (flow[h]) whole(flow[h]); else if (D.route(h.replace('-try', '-rei'))); else if (P.runs[h]?.i >= 0) work(h); else if (h === 'review' && misses().length) review(); else home(); };

  function home() {
    view = { id: '', i: 0 }; const band = el('div', 'band'), bi = el('div', 'in stack'), pg = el('div', 'in page stack');
    bi.append(el('h2', 'name', 'AI開発の練習帳')); band.append(bi);
    const rs = live(); from = '';
    if (loading) bi.append(el('div', 'card', '進み具合を読み込んでいます'));
    else if (rs.length === 1) { const c = el('div', 'card stack'), r = P.runs[rs[0]], d = el('div'); d.append(btn('続ける', () => go(rs[0]), 'primary big full')); c.append(el('small', '', '途中の作業'), el('h1', '', r.x), el('p', '', nowOf(r)), d); bi.append(c); }
    else if (rs.length) bi.append(runList(rs, `途中の作業 ${rs.length}件`));
    // 次にやることを1つだけ出す。復習が先。f3・f4・f6 は起きたときに使うので、練習まで
    const n0 = D.due().length, card = (h, p, b, f) => { const c = el('div', 'card stack'), d = el('div'); d.append(btn(b, f, 'primary big full')); c.append(el('small', '', '次にやること'), el('h1', '', h), el('p', '', p), d); bi.append(c); };
    const todo = [['f1', 0], ['f1', 1], ['f2', 0], ['f2', 1], ['f3', 0], ['f4', 0], ['f5', 0], ['f5', 1], ['f7', 0], ['f7', 1], ['f6', 0]].find(([f, m]) => m ? !P.last[f] : D.next(f));
    if (!loading && n0) card(`復習 ${n0}問`, n0 > 5 ? '前に解いた問題を、5問ずつもう一度解きます。' : '前に解いた問題を、もう一度解きます。', '復習を始める', () => go('fukushu'));
    else if (!loading && !rs.length && todo) { const [id, m] = todo, k = D.next(id), s = k && D.state(id, k); m ? card(`「${flow[id].t}」を実際の仕事で使う`, '小さい用件を1つ選び、最後の手順まで通します。', '実際の仕事で使う', () => go(id)) : card(flow[id].t, { rei: '例題で、熟練者の判断のしかたを読みます。', ren: `返答の誤りを見つけ、依頼文を書く練習です。${s}`, ou: `新しい案件を、手がかり無しで解きます。${s}` }[k], D.label(id), () => D.open(id)); }
    const li = el('div', 'week'), hd = el('h1', 'ttl', '場面から選ぶ'), o = el('ol'); li.append(hd, o); pg.append(li);
    FLOWS.forEach(f => { const x = el('li'), b = btn('', () => go(f.id), 'sc'), m = el('span'); m.append(el('b', '', f.t), el('small', '', f.when)); b.append(m, el('span', 'st done', loading ? '' : f.again && P.last[f.id] ? '前回 ' + +P.last[f.id].slice(5, 7) + '/' + +P.last[f.id].slice(8) : D.has(f.id) && !D.next(f.id) ? '練習済み' : D.begun(f.id) ? '練習中' : '')); x.append(b); o.append(x); });
    const ms = loading ? [] : misses(), c = Object.keys(P.done).filter(k => byId[k]).length, n = nextOf(), bs = el('details', 'week base'), s = el('summary'), inn = el('div', 'stack'); bs.open = home.open; bs.ontoggle = () => { home.open = bs.open; };
    s.append(el('span', '', '基礎'), el('span', '', '言葉とコマンドを練習する20本'), el('span', 'n', loading ? '' : `${c}/${LESSONS.length}`)); bs.append(s, inn);
    if (ms.length) { const r = el('div', 'row'); r.append(el('span', '', `1回で解けなかった問題が ${ms.length}問 あります`), btn('解き直す', () => go('review'))); inn.append(r); }
    WEEKS.forEach((w, i) => {
      const u = el('ol'); inn.append(el('h2', '', w), u);
      LESSONS.filter(l => l.w === i + 1).forEach(l => { const x = el('li'), dn = !loading && P.done[l.id], nx = !loading && c && n === l, b = btn('', () => go(l.id), 'les'); b.append(el('span', 'st ' + (dn ? 'done' : nx ? 'next' : ''), dn ? '済み' : nx ? '次' : ''), el('b', '', l.t)); x.append(b); u.append(x); });
    });
    const nt = el('p', 'note', where); nt.id = 'where'; pg.append(bs, nt); app.replaceChildren(band, pg); scrollTo(0, 0);
  }

  /* 場面 */
  const fill = (f, s, x) => s.replaceAll('{x}', x || `（${f.ask}を書く）`);
  // 文を写すボタン。txt は文字か、その時の文を返す関数
  const copy = (txt, name = '文を写す', after) => {
    const r = el('div', 'row'), m = el('small'), g = () => typeof txt === 'function' ? txt() : txt; m.setAttribute('role', 'status');
    r.append(btn(name, async () => { let ok = true; try { await navigator.clipboard.writeText(g()); m.textContent = '写しました'; } catch (e) { ok = false; const s = getSelection(), x = document.createRange(); x.selectNodeContents(r.previousElementSibling); s.removeAllRanges(); s.addRange(x); m.textContent = '写せなかったので、文を選んだ状態にしました。長押しか ⌘C で写せます'; } if (after) after(m, ok); }), m); return r;
  };
  let from = '';
  const live = f => Object.keys(P.runs).filter(k => P.runs[k].i >= 0 && flow[P.runs[k].f] && (!f || P.runs[k].f === f)).sort((a, b) => P.runs[b].t - P.runs[a].t);
  const nowOf = r => `${flow[r.f].t} ${r.i + 1} / ${flow[r.f].s.length}　${flow[r.f].s[r.i].d}${r.cp ? '（文は写し済み。返答の確認から）' : ''}`;
  const runList = (rs, h) => { const w = el('div', 'week'), o = el('ol'); w.append(el('h2', 'ttl', h), o); rs.forEach(k => { const l = el('li'), b = btn('', () => go(k), 'sc'), m = el('span'); m.append(el('b', '', P.runs[k].x), el('small', '', nowOf(P.runs[k]))); b.append(m, el('span', 'st', '続ける')); l.append(b); o.append(l); }); return w; };
  const begin = (f, x) => { const k = `${f}-${Date.now().toString(36)}`; P.runs[k] = { f, x, i: 0, c: [], cp: '', left: [], t: Date.now() }; save(); go(k); };
  const part = (h, ...x) => { const d = el('div', 'stack s8'); d.append(el('h2', '', h), ...x); return d; };

  function whole(f) {
    view = { id: f.id, i: 0 }; const rs = live(f.id), c = frame(f.t, -1, 1, () => go(''), `全${f.s.length}手順`), o = el('ol', 'map');
    if (rs.length) c.before(Object.assign(runList(rs, '途中の作業'), { style: 'margin-bottom:16px' }));
    f.s.forEach((s, i) => { const l = el('li'); const m = el('span'); m.append(el('b', '', s.d), el('small', '', s.g)); l.append(el('i', '', i + 1), m); o.append(l); });
    const w = el('div'), i = el('input', 'txt'), lb = el('label', '', f.ask), er = el('small', 'err'); lb.htmlFor = i.id = 'x'; i.placeholder = f.ph; i.autocomplete = 'off'; i.maxLength = 120; er.setAttribute('role', 'alert'); w.append(lb, i, er);
    const start = () => { const x = i.value.trim(); if (!x) { er.textContent = `${f.ask}を書くと、貼る文に入ります`; return i.focus(); } begin(f.id, x); }, b = el('div', 'row');
    const pr = el('div', 'stack s8'), my = el('div', 'stack s8'), nx = D.next(f.id), has = D.has(f.id), first = !!nx && !rs.length, sl = el('ol', 'secs'), pb = el('div', 'row');
    if (has) [['rei', '熟練者の判断を読む'], ['ren', '誤りを見つけ、依頼文を組み立てて書く'], ['ou', '新しい案件を手がかり無しで解く']].forEach(([k, d]) => { const l = el('li'), b = btn('', () => go(`${f.id}-${k}`), 'sc'), m = el('span'); m.append(el('b', '', D.KIND[k]), el('small', '', d)); b.append(m, el('span', 'st done', D.state(f.id, k))); l.append(b); sl.append(l); });
    if (has) pb.append(btn(D.label(f.id), () => D.open(f.id), (first ? 'primary ' : '') + 'big full')); pr.append(el('h2', '', '練習する'), sl, pb);
    b.append(btn(rs.length ? '別の用件で始める' : 'この用件で始める', start, (first ? '' : 'primary ') + 'big full')); my.append(el('h2', '', '実際の仕事で使う'), el('p', '', '手順ごとの依頼文をClaude Codeに貼り、返答を確認しながら進めます。'), w, b);
    c.append(el('h1', '', f.goal), ...(!has ? [el('p', '', '練習の問題を読み込めませんでした。ページを開き直すと出ます。'), my] : first ? [pr, my] : [my, pr]), part(`手順の全体`, o)); i.oninput = () => { er.textContent = ''; }; i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); start(); } };
  }

  // 自分の仕事：貼る文を写し、返答を見て、大丈夫だった所に印を付けて進む
  function work(id) {
    const r = P.runs[id], f = flow[r.f], s = f.s[r.i], last = r.i === f.s.length - 1, keep = () => { P.runs[id] = r; r.t = Date.now(); save(); }; view = { id, i: r.i }; from = id;
    const rest = () => s.see.filter((_, i) => !on.has(i)), move = n => { r.left = [...(r.left || []).filter(x => x[0] !== r.i), ...(n > r.i ? rest().map(t => [r.i, t]) : [])]; r.c = []; r.cp = ''; if (n >= f.s.length) { r.i = -1; P.last[f.id] = today(); keep(); return fin(f, r); } r.i = n; keep(); work(id); };
    const c = frame(f.t, r.i, f.s.length, () => go(f.id), `実際の仕事 ${r.i + 1} / ${f.s.length}`, '手順'), xs = el('div', 'xs'); const showX = () => xs.replaceChildren(el('small', '', `${f.ask}：${r.x}`), btn('直す', () => { const i = el('input', 'txt'), g = el('form', 'ent'), k = btn('決める', null); k.type = 'submit'; i.id = 'fx'; i.value = r.x; i.maxLength = 120; i.setAttribute('aria-label', f.ask); g.append(i, k); g.onsubmit = e => { e.preventDefault(); if (i.value.trim()) { r.x = i.value.trim(); keep(); } work(id); }; xs.replaceChildren(g); i.focus(); }, 'lk')); showX();
    c.append(xs, el('h1', '', s.d), el('p', '', s.g)); if (s.me) c.append(el('p', 'pl', s.me));
    const txt = fill(f, s.say, r.x), cp = copy(txt, r.cp ? 'もう一度写す' : '文を写す', (m, ok) => { if (!ok) return; const d = new Date(); r.cp = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; keep(); upd(); }), cb = cp.querySelector('button'), cm = cp.querySelector('small');
    c.append(part('Claude Codeに貼る依頼文', el('pre', 'wrap', txt), cp));
    const on = new Set(r.c || []), bx = el('div', 'opts'), nx = btn(last ? '終わりにする' : '次へ', () => move(r.i + 1), 'big full'), lv = btn(last ? '残して終わる' : '残して次へ', () => move(r.i + 1), 'full'), nt = el('small'), ap = el('pre', 'wrap card2');
    const ask2 = () => rest().length ? `次の点が、返答から分からないか、まだ大丈夫と言えません。実物を見て、今の状態と、どうすればよいかを書いてください。まだ直さないでください。\n${rest().map(x => '・' + x).join('\n')}` : '';
    const upd = () => {
      const all = on.size === s.see.length; cb.className = r.cp ? '' : 'primary'; cb.textContent = r.cp ? 'もう一度写す' : '文を写す'; if (r.cp) cm.textContent = `写しました ${r.cp}`;
      nx.disabled = !all; nx.classList.toggle('primary', !!r.cp || all); lv.hidden = all || !!s.stop || !r.cp; d.hidden = all; ap.textContent = ask2(); nt.textContent = all ? '' : s.stop ? 'この手順は、すべて満たすまで進めません' : r.cp ? '残した項目は、最後に一覧で出ます' : '';
    };
    const q = el('div', 'stack s8'), d = el('details', 'why'); q.append(ap, copy(ask2, '返す文を写す'), el('p', '', s.ng[0]), el('pre', 'wrap card2', s.ng[1]), copy(s.ng[1], '返す文を写す')); d.append(el('summary', '', '満たしていないとき'), q);
    s.see.forEach((t, i) => { const b = btn('', () => { on.has(i) ? on.delete(i) : on.add(i); r.c = [...on]; keep(); dr(); upd(); }, 'opt box'), dr = () => { b.setAttribute('aria-pressed', on.has(i)); b.firstChild.textContent = on.has(i) ? '✓' : ''; }; b.append(el('i'), el('span', '', t)); bx.append(b); dr(); }); c.append(part('返答を確認し、満たしていれば印を付ける', bx), d);
    const e = el('div', 'stack s8'), w = el('div', 'row'); w.append(nx, lv); if (s.skip) w.append(btn(s.skip[0], () => move(s.skip[1]), 'full')); if (r.i) w.append(btn('前の手順へ', () => move(r.i - 1), 'full')); e.append(w, nt); c.append(e); upd();
    const ft = el('div', 'row foot'); if (s.l) ft.append(btn(`言葉を調べる：${byId[s.l].t}`, () => go(s.l), 'lk'));
    const stop = btn('この作業をやめる', () => { const y = el('span', 'row'); y.append(el('span', '', '進み具合を消しますか'), btn('消す', () => { r.i = -1; keep(); go(''); }), btn('消さない', () => y.replaceWith(stop))); stop.replaceWith(y); }, 'lk'); ft.append(stop); c.append(ft);
  }
  const NEXT = { f1: 'f2', f3: 'f2' };
  function fin(f, r) {
    history.replaceState(null, '', '#' + f.id); view = { id: '', i: 0 }; const c = frame(f.t, 1, 1, () => go(''), '終わり'), b = el('div', 'row'), left = r.left || []; c.append(el('h1', '', 'すべての手順が終わりました'));
    if (left.length) { const t = left.map(([i, x]) => `・${f.s[i].d}：${x}`).join('\n'); c.append(part(`残したこと ${left.length}件`, el('pre', 'wrap', `「${r.x}」で、まだ大丈夫と言えない所です。急ぐ順に並べ、1つ目の進め方を案にしてください。まだ直さないでください。\n${t}`), copy(() => c.querySelector('pre').textContent))); }
    const n = f.id === 'f7' ? left.some(x => x[0] === 0) && 'f3' : NEXT[f.id], x = f.id === 'f7' ? '' : f.id === 'f1' ? r.x : r.x + '（の直し）';
    if (n) { c.append(el('p', '', 'Claude Codeで /clear と打ち、会話を新しくしてから始めます。')); b.append(btn(`続けて：${flow[n].t}`, () => x ? begin(n, x) : go(n), 'primary big full'), btn('ホームへ戻る', () => go(''), 'full')); } else b.append(btn('ホームへ戻る', () => go(''), 'primary big full')); c.append(b);
  }

  function frame(title, now, all, back, mark, name = 'ホーム') {
    const b = el('div', 'bar'), i = el('div', 'in'), p = el('div', 'prog'), f = el('i'); f.style.width = (now + 1) / all * 100 + '%'; p.append(f);
    i.append(btn(name, back), el('b', '', title), el('span', '', mark || `${Math.min(now + 1, all)} / ${all}`)); b.append(i, p);
    const c = el('div', 'card stack wide'), pg = el('div', 'in page'); pg.append(c); app.replaceChildren(b, pg); scrollTo(0, 0); return c;
  }
  const readOf = l => { const r = el('div', 'read'); l.read.forEach(([h, t]) => { const d = el('div'); d.append(el('h2', '', h), el('p', '', t)); r.append(d); }); return r; };
  const task = (c, l, i, label, next) => {
    const t = l.tasks[i], key = `${l.id}-${i}`; c.append(el('h1', 'q', t.q)); const body = el('div', 'stack'); c.append(body);
    const w = el('details', 'why'); w.append(el('summary', '', '説明を見る'), readOf(l)); c.append(w);
    TASK[t.t](body, t, clean => { if (!clean) P.miss[key] = 1; else if (P.miss[key]) P.miss[key] = 0; save(); const r = el('div'), b = btn(label, next, 'primary big full'); r.append(b); w.before(r); b.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); });
  };

  // i=0 は説明、1〜 は問題、最後は終わりの画面
  function lesson(id, i) {
    const l = byId[id], all = l.tasks.length + 2; view = { id, i }; if (!P.at || P.at[0] !== id || P.at[1] !== i) { P.at = [id, i]; save(); }
    const c = frame(l.t, i, all, () => go(P.runs[from]?.i >= 0 ? from : ''), i === 0 ? '説明' : i > l.tasks.length ? 'まとめ' : `問題 ${i} / ${l.tasks.length}`, P.runs[from]?.i >= 0 ? '手順へ戻る' : 'ホーム'), nx = () => lesson(id, i + 1);
    if (i === 0) { c.append(el('h1', '', l.can), readOf(l)); const r = el('div'); r.append(btn('問題へ進む', nx, 'primary big full')); return c.append(r); }
    if (i <= l.tasks.length) return task(c, l, i - 1, i < l.tasks.length ? '次の問題へ' : 'まとめへ', nx);
    if (!P.done[id]) P.done[id] = today(); P.at = null; save(); home.open = true;
    const n = nextOf(), a = el('div', 'stack');
    a.append(el('h2', '', '自分のシステムで試す'), el('p', '', /（(?:ここに)?(?:書く|貼る|入れる値)/.test(l.ask) ? 'Claude Codeで、見てほしいシステムのフォルダを開き、（ ）を埋めて貼ります。' : 'Claude Codeで、見てほしいシステムのフォルダを開いて貼ります。'), el('pre', 'wrap', l.ask));
    a.append(copy(l.ask));
    const e = el('div', 'row'); e.append(btn(n ? `次へ：${n.t}` : 'ホームへ戻る', () => go(n ? n.id : ''), 'primary full')); if (n) e.append(btn('今日はここまで', () => go(''), 'full'));
    c.append(el('small', '', 'レッスンが終わりました。覚えること'), el('p', 'keep', l.keep), a, e);
  }

  function review() {
    const ks = misses(), all = ks.length; view = { id: 'review', i: 0 };
    const at = i => { if (i >= all) { const c = frame('解き直し', all - 1, all, () => go('')), n = misses().length; c.append(el('h1', '', n ? `残りは${n}問です` : '全部、1回で解けました'), el('p', '', n ? '1回で解けると、一覧から消えます。' : '')); const r = el('div'); r.append(btn('ホームへ戻る', () => go(''), 'primary big full')); return c.append(r); }
      const k = ks[i], m = k.lastIndexOf('-'); task(frame('解き直し', i, all, () => go('')), byId[k.slice(0, m)], +k.slice(m + 1), i + 1 < all ? '次の問題へ' : '終わる', () => at(i + 1)); }; at(0);
  }

  const D = Drill({ P: () => P, save, today, frame, part, go, flow, setView: id => { view = { id, i: 0 }; } });
  addEventListener('hashchange', route);
  const start = d => { if (d && d.id && byId[d.id]) view = { id: d.id, i: d.i }; route(); if (d && d.v) for (const [k, v] of Object.entries(d.v)) { const e = document.getElementById(k); if (e) e.value = v; } connect(); setTimeout(loaded, 2500); };
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ ...view, v: Object.fromEntries([...document.querySelectorAll('#ans,#cmd,#sql,#x')].map(e => [e.id, e.value])) }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
