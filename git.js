// 練習用の小さな git。本物のファイルには触れない。1つの流れ（早送りの merge）だけを扱う。
class Git {
  constructor(files, msg = '最初の版') {
    this.n = 0; this.commits = {}; this.branches = {}; this.head = 'main';
    this.work = { ...files }; this.stage = { ...files };
    this.branches.main = this.make(msg, files, null);
  }
  make(msg, files, parent) {
    const id = ((0x3a7c15 + this.n++ * 0x1d4b3f) % 0xfffffff).toString(16).padStart(7, '0');
    this.commits[id] = { id, msg, files: { ...files }, parent }; return id;
  }
  // 練習の手順を間違えたときに、その手順の始めへ戻すための写し
  copy() { return structuredClone({ n: this.n, commits: this.commits, branches: this.branches, head: this.head, work: this.work, stage: this.stage }); }
  back(c) { Object.assign(this, structuredClone(c)); }
  get tip() { return this.commits[this.branches[this.head]]; }
  changed(a, b) { return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(f => a[f] !== b[f]).sort(); }
  get dirty() { return this.changed(this.tip.files, this.work).length > 0; }
  edit(files) { this.work = { ...this.work, ...files }; }
  history(id = this.branches[this.head]) { const r = []; while (id) { r.push(this.commits[id]); id = this.commits[id].parent; } return r; }
  find(ref) {
    if (this.branches[ref]) return this.commits[this.branches[ref]];
    const m = /^HEAD(?:~(\d+)|(\^*))?$/.exec(ref);
    if (m) return this.history()[m[1] ? +m[1] : (m[2] || '').length];
    return ref.length >= 4 ? Object.values(this.commits).find(c => c.id.startsWith(ref)) : undefined;
  }
  // 行の差（最長共通部分列）
  static lines(a, b) {
    a = a === undefined ? [] : a.split('\n'); b = b === undefined ? [] : b.split('\n');
    const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const r = []; let i = 0, j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) { r.push(' ' + a[i]); i++; j++; }
      else if (i < a.length && (j >= b.length || t[i + 1][j] >= t[i][j + 1])) r.push('-' + a[i++]);
      else r.push('+' + b[j++]);
    }
    return r;
  }
  diff(a, b) {
    return this.changed(a, b).map(f => {
      const n = x => x === undefined ? 0 : x.split('\n').length;
      return `diff --git a/${f} b/${f}\n--- ${a[f] === undefined ? '/dev/null' : 'a/' + f}\n+++ ${b[f] === undefined ? '/dev/null' : 'b/' + f}\n@@ -${n(a[f]) ? 1 : 0},${n(a[f])} +${n(b[f]) ? 1 : 0},${n(b[f])} @@\n` + Git.lines(a[f], b[f]).join('\n');
    }).join('\n');
  }
  stat(a, b) {
    const f = this.changed(a, b); let p = 0, m = 0;
    f.forEach(x => Git.lines(a[x], b[x]).forEach(l => { if (l[0] === '+') p++; if (l[0] === '-') m++; }));
    return ` ${f.length} file${f.length === 1 ? '' : 's'} changed` + (p ? `, ${p} insertion${p === 1 ? '' : 's'}(+)` : '') + (m ? `, ${m} deletion${m === 1 ? '' : 's'}(-)` : '');
  }
  run(line) {
    const w = (line.trim().replace(/[“”]/g, '"').match(/"[^"]*"|'[^']*'|\S+/g) || []).map(x => x.replace(/^(["'])(.*)\1$/, '$2'));
    if (!w.length) return '';
    if (w[0] === 'ls') return Object.keys(this.work).join('\n');
    if (w[0] === 'cat') return this.work[w[1]] ?? `cat: ${w[1] || ''}: No such file or directory`;
    if (w[0] !== 'git') return `${w[0]}: command not found\n（この練習機で使えるのは git と ls と cat です）`;
    const [, c, ...a] = w, f = this['do_' + (c || '').replace('-', '_')];
    return f ? f.call(this, a) : `git: '${c || ''}' は、この練習機では使えません`;
  }
  do_status() {
    const s = this.changed(this.tip.files, this.stage), u = this.changed(this.stage, this.work);
    const tr = u.filter(f => f in this.stage), nw = u.filter(f => !(f in this.stage));
    let o = `On branch ${this.head}`;
    if (s.length) o += '\nChanges to be committed:\n' + s.map(f => `\t${f in this.tip.files ? 'modified:   ' : 'new file:   '}${f}`).join('\n');
    if (tr.length) o += '\nChanges not staged for commit:\n' + tr.map(f => `\tmodified:   ${f}`).join('\n');
    if (nw.length) o += '\nUntracked files:\n' + nw.map(f => '\t' + f).join('\n');
    return o + (s.length || u.length ? '' : '\nnothing to commit, working tree clean');
  }
  do_diff(a) {
    if (a[0] === '--staged' || a[0] === '--cached') return this.diff(this.tip.files, this.stage) || '（差はありません）';
    if (a[0]) {
      const [x, y] = a[0].split(/\.{2,3}/), p = this.find(x), q = y ? this.find(y) : null;
      if (!p || (y && !q)) return `fatal: ambiguous argument '${a[0]}': unknown revision`;
      return this.diff(p.files, q ? q.files : this.work) || '（差はありません）';
    }
    return this.diff(this.stage, this.work) || '（差はありません）';
  }
  do_add(a) {
    if (!a.length) return 'Nothing specified, nothing added.';
    if (a[0] === '.' || a[0] === '-A') { this.stage = { ...this.work }; return ''; }
    for (const f of a) { if (!(f in this.work)) return `fatal: pathspec '${f}' did not match any files`; this.stage[f] = this.work[f]; }
    return '';
  }
  do_commit(a) {
    if (a[0] === '-am') { for (const f in this.stage) this.stage[f] = this.work[f]; a = ['-m', ...a.slice(1)]; }
    if (a[0] !== '-m' || !a[1]) return '何を直したかを -m のあとに書きます。例：git commit -m "税の計算を直す"';
    if (!this.changed(this.tip.files, this.stage).length) return this.dirty ? 'no changes added to commit\n（先に git add . で、記録する修正を選びます）' : 'nothing to commit, working tree clean';
    const old = this.tip.files, id = this.make(a[1], this.stage, this.branches[this.head]);
    this.branches[this.head] = id;
    return `[${this.head} ${id}] ${a[1]}\n${this.stat(old, this.stage)}`;
  }
  do_log() { return this.history().map((c, i) => `${c.id} ${i ? '' : `(HEAD -> ${this.head}) `}${c.msg}`).join('\n'); }
  do_branch(a) {
    if (!a[0]) return Object.keys(this.branches).sort().map(b => (b === this.head ? '* ' : '  ') + b).join('\n');
    if (this.branches[a[0]]) return `fatal: a branch named '${a[0]}' already exists`;
    if (a[0][0] === '-') return 'この練習機では、ブランチを作るのと一覧だけ使えます';
    this.branches[a[0]] = this.branches[this.head]; return '';
  }
  do_switch(a) {
    const mk = a[0] === '-c' || a[0] === '-b', b = mk ? a[1] : a[0];
    if (!b) return 'fatal: missing branch or commit argument';
    if (mk) {
      if (this.branches[b]) return `fatal: a branch named '${b}' already exists`;
      this.branches[b] = this.branches[this.head]; this.head = b; return `Switched to a new branch '${b}'`;
    }
    if (!this.branches[b]) return `fatal: invalid reference: ${b}`;
    if (b === this.head) return `Already on '${b}'`;
    if (this.dirty && this.branches[b] !== this.branches[this.head]) return 'error: まだ未コミットの変更があります。先に commit します';
    if (this.branches[b] !== this.branches[this.head]) { this.work = { ...this.commits[this.branches[b]].files }; this.stage = { ...this.work }; }
    this.head = b; return `Switched to branch '${b}'`;
  }
  do_checkout(a) { return a[0] === '--' ? this.do_restore(a.slice(1)) : this.do_switch(a); }
  do_restore(a) {
    if (a[0] === '--staged') { this.stage = { ...this.stage, ...Object.fromEntries((a[1] === '.' ? Object.keys(this.tip.files) : a.slice(1)).map(f => [f, this.tip.files[f]])) }; return ''; }
    if (!a[0]) return 'fatal: you must specify path(s) to restore';
    for (const f of a[0] === '.' ? Object.keys(this.stage) : a) { if (!(f in this.stage)) return `error: pathspec '${f}' did not match any file(s) known to git`; this.work[f] = this.stage[f]; }
    return '';
  }
  do_merge(a) {
    const t = this.branches[a[0]]; if (!t) return `merge: ${a[0] || ''} - not something we can merge`;
    if (this.dirty) return 'error: まだ未コミットの変更があります。先に commit します';
    if (this.history().some(c => c.id === t)) return 'Already up to date.';
    if (!this.history(t).some(c => c.id === this.tip.id)) return 'この練習機では、枝分かれした後の merge は扱いません';
    const from = this.tip; this.branches[this.head] = t; this.work = { ...this.tip.files }; this.stage = { ...this.work };
    return `Updating ${from.id}..${t}\nFast-forward\n${this.stat(from.files, this.tip.files)}`;
  }
  do_revert(a) {
    const ref = a.find(x => x[0] !== '-'), t = ref && this.find(ref);
    if (!t) return ref ? `fatal: bad revision '${ref}'` : '戻したい記録を指定します。例：git revert HEAD（いちばん新しい記録）';
    if (this.dirty) return 'error: まだ未コミットの変更があります。先に commit します';
    if (!t.parent) return '最初の記録は、この練習機では戻せません';
    const p = this.commits[t.parent].files, now = { ...this.tip.files };
    for (const f of this.changed(p, t.files)) {
      if (now[f] !== t.files[f]) return `CONFLICT: ${f} はその後にも直されています。新しい記録から順に戻します`;
      if (p[f] === undefined) delete now[f]; else now[f] = p[f];
    }
    const old = this.tip.files, id = this.make(`Revert "${t.msg}"`, now, this.branches[this.head]);
    this.branches[this.head] = id; this.work = { ...now }; this.stage = { ...now };
    return `[${this.head} ${id}] Revert "${t.msg}"\n${this.stat(old, now)}`;
  }
}
