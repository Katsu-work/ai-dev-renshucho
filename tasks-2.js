// 練習だけで使う問題の形：spot（問題のある行を見つける）、build（依頼文を組み立てる）、write（書いて、模範解答と比べる）
const DRILLS = {};
const gap = (on, a) => { const over = [...on].filter(i => !a.includes(i)).length, less = a.filter(i => !on.has(i)).length; return [over && `余分が${over}つ`, less && `見落としが${less}つ`].filter(Boolean).join('、'); };
// 選んで答え合わせ。2回外したら答えを見られる
const marks = (box, items, right, o) => {
  const w = el('div', o.cls), s = sayBox(), on = new Set(), r = el('div', 'row'); let miss = 0, one = null;
  const bs = items.map((x, i) => { const b = btn('', () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); b.firstChild.textContent = on.has(i) ? '✓' : ''; b.classList.toggle('on', on.has(i)); upd(); }, 'opt box'); b.setAttribute('aria-pressed', false); b.append(el('i'), el('span', '', x[0])); return b; });
  const done = clean => { bs.forEach((b, i) => { const y = right.includes(i); b.disabled = true; b.classList.remove('on'); b.classList.toggle('ok', y); b.firstChild.textContent = y ? '✓' : ''; const was = one && one.has(i) !== y ? y ? '1回目は見落とし' : '1回目に選んだ' : ''; if (was) b.lastChild.append(el('small', 'mine', was)); b.lastChild.append(el('small', '', x(i))); }); r.remove(); say(s, miss < 9, clean ? '正解です' : miss < 9 ? '正解です（1回目は違いました）' : '答えと解説', o.why); o.end(clean); }, x = i => items[i][1];
  const judge = pick => { if (same(pick, right)) return done(!miss); miss++; one = one || new Set(pick); say(s, 0, '違います。選び直せます', (gap(pick, right) || '選んだ所が違います') + 'あります。'); if (miss === 2) r.append(btn('答えを見る', () => { miss = 9; done(false); }, 'full')); };
  const go = btn('答え合わせ', () => judge(on), 'primary full'), upd = () => { go.disabled = !on.size; if (none) none.disabled = !!on.size; if (o.live) o.live(on); };
  const none = o.none ? btn(o.none, () => judge(new Set()), 'full') : null;
  r.append(go); if (none) r.append(none); w.append(...bs); box.append(w); if (o.mid) box.append(o.mid); box.append(s, r); upd();
};
TASK.multi = (box, t, end) => { const o = mix(t.o.length, seedOf(t)); marks(box, o.map(i => t.o[i]), o.flatMap((i, k) => t.a.includes(i) ? [k] : []), { cls: 'opts', why: t.why, end }); };
TASK.spot = (box, t, end) => marks(box, t.rep.map((x, i) => [x, t.fb[i]]), t.a, { cls: 'opts rep', why: t.why, none: '問題のある行は無い', end });
TASK.build = (box, t, end) => {
  const o = mix(t.parts.length, seedOf(t)), ps = o.map(i => t.parts[i]), pre = el('pre', 'wrap'), m = el('div', 'stack s8'); m.append(el('h2', '', '出来上がる依頼文'), pre);
  marks(box, ps.map(p => [p[0], p[2]]), ps.flatMap((p, i) => p[1] ? [i] : []), { cls: 'opts', why: t.why, end, mid: m, live: on => { const s = t.parts.filter(p => [...on].some(i => ps[i] === p)); pre.textContent = s.length ? s.map(p => '・' + p[0]).join('\n') : '部品を選ぶと、ここに並びます'; } });
};
TASK.write = (box, t, end) => {
  const f = el('form', 'stack'), i = el('textarea'), lb = el('label', '', '自分の答え'), s = sayBox(), w = el('div'), go = btn('模範解答と比べる', null, 'primary full'); go.type = 'submit'; lb.htmlFor = i.id = 'ans'; i.rows = 7; const key = 'manabi-draft-' + t.id, draft = v => { try { return v === undefined ? localStorage.getItem(key) : v === null ? localStorage.removeItem(key) : localStorage.setItem(key, v); } catch (e) { } }; i.placeholder = t.ph; i.value = draft() || t.start || ''; i.oninput = () => draft(i.value); i.className = 'txt'; w.append(lb, i);
  f.onsubmit = e => {
    e.preventDefault(); const v = i.value.trim(); if ([...v].length < 20 || v === (t.start || '').trim()) return say(s, 0, t.start && v === t.start.trim() ? '文を直してから比べます' : 'もう少し書いてから比べます', '');
    i.readOnly = true; i.style.height = i.scrollHeight + 2 + 'px'; go.remove(); s.replaceChildren(); s.className = 'say'; const on = new Set(), o = el('div', 'opts'), r = el('div'), nx = btn('入っている観点は無い', () => { bs.forEach(b => b.disabled = true); r.remove(); draft(null); const ok = on.size === t.check.length; say(s, ok, ok ? '全部の観点が入っています' : `${t.check.length}つのうち ${on.size}つ`, ok ? '' : '印の無い観点は、次に書くときに足します。後日の復習にも出ます。'); end(ok); }, 'primary full');
    const bs = t.check.map((c, k) => { const b = btn('', () => { on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); b.firstChild.textContent = on.has(k) ? '✓' : ''; nx.textContent = on.size ? '採点を終える' : '入っている観点は無い'; }, 'opt box'); b.setAttribute('aria-pressed', false); b.append(el('i'), el('span', '', c)); return b; }); o.append(...bs); r.append(nx);
    const a = el('div', 'stack s8'), g = el('div', 'stack s8'); a.append(el('h2', '', '模範解答'), el('pre', 'wrap', t.model)); g.append(el('h2', '', '自分の答えに入っている観点に印を付ける'), o); s.before(a, g); s.after(r); a.scrollIntoView({ block: 'nearest' });
  }; f.append(w, go); box.append(f, s);
};
