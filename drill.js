// 練習の流れ：例題 → 練習 → 総合演習 → 日をあけて復習。画面の枠や保存は app.js から受け取る
const Drill = ({ P, save, today, frame, part, go, flow, setView }) => {
  const DAYS = [1, 3, 7, 14, 30], KIND = { rei: '例題', ren: '練習', ou: '総合演習' }, ids = Object.keys(DRILLS), Q = {};
  ids.forEach(f => { DRILLS[f].ren.forEach(q => Q[q.id] = { q, f, k: 'ren' }); DRILLS[f].ou.qs.forEach(q => Q[q.id] = { q, f, k: 'ou' }); });
  const sec = (f, k) => P().sec[f + '-' + k] || {}, list = (f, k) => k === 'ou' ? DRILLS[f].ou.qs : DRILLS[f].ren;
  const put = (f, k, o) => { P().sec[f + '-' + k] = { ...sec(f, k), ...o, t: Date.now() }; save(); };
  const later = n => { const d = new Date(); d.setDate(d.getDate() + n); return today(d); };
  // 1回で解けたら間隔をのばす。間違えたら翌日から
  const mark = (id, ok) => { const o = P().q[id], b = ok ? Math.min((o ? o.b : -1) + 1, 4) : 0; P().q[id] = { b, d: later(DAYS[b]), ok: ok ? 1 : 0, t: Date.now() }; save(); };
  const due = () => Object.keys(P().q).filter(id => Q[id] && P().q[id].d <= today()).sort((a, b) => P().q[a].d < P().q[b].d ? -1 : 1);
  const next = f => DRILLS[f] && ['rei', 'ren', 'ou'].find(k => !sec(f, k).done), begun = f => ['rei', 'ren', 'ou'].some(k => sec(f, k).t);
  const state = (f, k) => { const s = sec(f, k), n = k === 'rei' ? DRILLS[f].rei.steps.length : list(f, k).length; return s.i > 0 && !s.end ? `${Math.min(s.i, n)} / ${n}` : s.done ? k === 'rei' ? '済み' : `1回で ${s.ok} / ${n}` : k === 'rei' ? '' : `${n}問`; };
  const label = f => { const k = next(f); return !k ? '総合演習をもう一度' : sec(f, k).i > 0 ? `${KIND[k]}を続ける` : `${KIND[k]}を始める`; };
  const open = f => go(`${f}-${next(f) || 'ou'}`);
  const doc = ([h, t]) => part(h, el('pre', 'wrap', t));
  // 1問を描く。end(1回で解けたか)
  const ask = (c, x, end, txt) => {
    const { q, f, k } = x; c.append(el('h1', 'q', q.q)); if (k === 'ou') { const o = DRILLS[f].ou, w = el('div', 'stack s8'); w.append(el('p', '', `資料${o.docs.length + 1}つを開いて答えます。`)); c.append(w); [['状況：' + o.t, o.sit], ...o.docs].forEach((y, i) => { const d = el('details', 'why'); d.open = !x.seen && !i; d.append(el('summary', '', y[0]), el('pre', 'wrap doc', y[1])); w.append(d); }); }
    (q.ctx || []).forEach(y => c.append(doc(y))); const b = el('div', 'stack'); c.append(b);
    TASK[q.t](b, q, ok => { if (q.t === 'pick') b.querySelectorAll('.opt span').forEach(x => x.append(el('small', '', q.o.find(o => o[0] === x.textContent)[1]))); const r = el('div'), n = btn(txt, () => end(ok), 'primary big full'); if (q.s >= 0) c.append(el('small', '', `関係する手順：${q.s + 1} ${flow[f].s[q.s].d}`)); if (!ok && x.back) c.append(el('small', '', x.back)); r.append(n); c.append(r); n.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); });
  };
  // 例題：1画面に1場面。最後の場面に要点
  function rei(f) {
    const d = DRILLS[f].rei, n = d.steps.length; setView(f + '-rei');
    const at = i => {
      const s = d.steps[i], c = frame(flow[f].t, i, n, () => go(f), `例題 ${i + 1} / ${n}`, '戻る'), r = el('div', 'row'); put(f, 'rei', { i, end: 0 });
      c.append(el('h1', '', s.h)); if (i) { const w = el('details', 'why'); w.append(el('summary', '', '状況'), el('p', 'pl', d.sit)); c.append(w); } else c.append(part('状況', el('p', 'pl', d.sit)));
      const t = el('div', 'say tip'); t.append(el('b', '', '判断'), document.createTextNode(s.think)); c.append(part('依頼文', el('pre', 'wrap', s.say)), part('返答', el('div', 'reply', s.rep)), t);
      if (i === n - 1) c.append(part('要点', el('p', 'keep', d.point)));
      r.append(btn(i < n - 1 ? '次へ' : '練習を始める', () => { if (i < n - 1) return at(i + 1); put(f, 'rei', { i: 0, end: 1, done: today() }); go(f + '-ren'); }, 'primary big full')); if (i) r.append(btn('前へ', () => at(i - 1), 'full')); c.append(r);
    }, s = sec(f, 'rei'); at(s.end ? 0 : Math.min(s.i || 0, n - 1));
  }
  // 練習と総合演習。間違えた問題は最後にもう一度（記録は1回目だけ）
  function run(f, k) {
    const s = sec(f, k), n = list(f, k).length; setView(`${f}-${k}`); if (!s.t || s.end) put(f, k, { i: 0, miss: [], again: 0, end: 0 });
    const at = () => {
      const s = sec(f, k), re = s.i >= n, id = re ? s.miss[s.again] : list(f, k)[s.i].id; if (re && !id) return fin(f, k);
      const c = frame(flow[f].t, re ? n - 1 : s.i, n, () => go(f), re ? `もう一度 ${s.again + 1} / ${s.miss.length}` : `${KIND[k]} ${s.i + 1} / ${n}`, '戻る');
      ask(c, { ...Q[id], seen: s.i > 0, back: re ? '' : 'この問題は、最後にもう一度出ます' }, ok => { if (re) put(f, k, { again: s.again + 1 }); else { mark(id, ok); put(f, k, { i: s.i + 1, miss: ok ? s.miss : [...s.miss, id] }); } at(); }, '次へ');
    }; at();
  }
  function fin(f, k) {
    const s = sec(f, k), n = list(f, k).length, ok = n - s.miss.length; put(f, k, { end: 1, done: today(), ok }); if (k === 'ren') { P().tried[f] = today(); save(); }
    const c = frame(flow[f].t, 1, 1, () => go(f), KIND[k] + 'の終わり', '戻る'), r = el('div', 'row'); c.append(el('h1', '', `1回で解けた問題 ${ok} / ${n}`));
    if (s.miss.length) { const u = el('ul', 'see'), by = {}; s.miss.forEach(id => { const x = flow[f].s[Q[id].q.s].d; by[x] = (by[x] || 0) + 1; }); Object.entries(by).forEach(([x, m]) => u.append(el('li', '', `${x}（${m}問）`))); c.append(part('間違えた手順', u)); }
    c.append(el('p', '', '解いた問題は、明日から間隔をあけて、ホームに復習として出ます。'));
    r.append(k === 'ren' ? btn('総合演習を始める', () => go(f + '-ou'), 'primary big full') : btn('実際の仕事で使う', () => go(f), 'primary big full'), btn('ホームへ戻る', () => go(''), 'full')); c.append(r);
  }
  function review() {
    const all = due(), ks = all.slice(0, 5), n = ks.length; setView('fukushu'); let i = 0, good = 0;
    const at = () => { if (i >= n) { const c = frame('復習', 1, 1, () => go(''), '終わり'), r = el('div'); const left = due().length; if (left) { r.className = 'row'; r.append(btn(`続けて復習する（残り${left}問）`, review, 'primary big full')); } r.append(btn('ホームへ戻る', () => go(''), (left ? '' : 'primary ') + 'big full')); return c.append(el('h1', '', n ? `1回で解けた問題 ${good} / ${n}` : '今日の復習はありません'), el('p', '', n ? '解けた問題は間隔をのばし、間違えた問題は明日もう一度出します。' : ''), r); }
      const x = Q[ks[i]], c = frame(flow[x.f].t, i, n, () => go(''), `復習 ${i + 1} / ${n}`); ask(c, { ...x, back: 'この問題は、明日もう一度出ます' }, ok => { mark(ks[i], ok); good += ok; i++; at(); }, '次へ'); }; at();
  }
  const route = h => { const m = /^(f\d)-(rei|ren|ou)$/.exec(h); if (h === 'fukushu') return review(), true; if (!m || !DRILLS[m[1]]) return false; m[2] === 'rei' ? rei(m[1]) : run(m[1], m[2]); return true; };
  return { route, due, next, begun, state, label, open, KIND, has: f => !!DRILLS[f] };
};
