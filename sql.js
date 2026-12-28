// 練習用のデータベース。中身は全部、架空のお店のデータ。
const TABLES = {
  orders: { ja: '注文', cols: { id: '注文番号', date: '注文日', customer_id: 'お客さま番号', product_id: '商品番号', qty: '個数', amount: '金額（円）', status: '状態' }, rows: [
    [1, '2026-10-03', 1, 1, 2, 6000, '発送済み'], [2, '2026-10-05', 2, 2, 1, 1800, '発送済み'], [3, '2026-10-12', 3, 1, 1, 3000, 'キャンセル'],
    [4, '2026-10-21', 1, 3, 3, 3600, '発送済み'], [5, '2026-11-02', 4, 1, 1, 3000, '発送済み'], [6, '2026-11-04', 2, 4, 1, 5200, '発送済み'],
    [7, '2026-11-11', 5, 2, 2, 3600, 'キャンセル'], [8, '2026-11-18', 1, 1, 3, 9000, '発送済み'], [9, '2026-11-25', 3, 3, 1, 1200, '発送済み'],
    [10, '2026-12-01', 5, 4, 2, 10400, '発送済み'], [11, '2026-12-06', 2, 1, 1, 3000, '準備中'], [12, '2026-12-09', 4, 2, 4, 7200, '準備中']] },
  products: { ja: '商品', cols: { id: '商品番号', name: '商品名', category: '分類', cost: '1個の原価（円）' }, rows: [
    [1, 'コーヒー豆', '飲みもの', 1200], [2, '紅茶', '飲みもの', 700], [3, 'クッキー', '菓子', 500], [4, 'マグカップ', '雑貨', 2300], [5, 'ジャム', '菓子', 450]] },
  customers: { ja: 'お客さま', cols: { id: 'お客さま番号', name: '名前', pref: '都道府県' }, rows: [
    [1, '青木', '東京都'], [2, '井上', '大阪府'], [3, '上田', '東京都'], [4, '江口', '福岡県'], [5, '大野', '愛知県'], [6, '加藤', '東京都']] },
  payments: { ja: '入金', cols: { id: '入金番号', order_id: '注文番号', paid: '入金額（円）' }, rows: [
    [1, 1, 3000], [2, 1, 3000], [3, 2, 1800], [4, 4, 3600], [5, 5, 3000], [6, 6, 5200], [7, 8, 4500], [8, 8, 4500], [9, 9, 1200], [10, 10, 10400]] }
};
const SQL_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';
const Sql = {
  db: null, wait: null,
  build(lib) {
    const db = new lib.Database();
    for (const [t, d] of Object.entries(TABLES)) {
      const c = Object.keys(d.cols);
      db.run(`CREATE TABLE ${t} (${c.map((x, i) => `${x} ${typeof d.rows[0][i] === 'number' ? 'INTEGER' : 'TEXT'}`).join(', ')})`);
      d.rows.forEach(r => db.run(`INSERT INTO ${t} VALUES (${c.map(() => '?').join(',')})`, r));
    }
    return db;
  },
  load() {
    return this.wait ||= new Promise((ok, ng) => {
      const s = document.createElement('script'), t = setTimeout(() => ng(new Error('時間切れ')), 30000);
      s.src = SQL_SRC; s.onerror = () => { clearTimeout(t); ng(new Error('読み込めない')); };
      s.onload = () => initSqlJs().then(l => { clearTimeout(t); this.db = this.build(l); ok(); }, ng);
      document.head.append(s);
    }).catch(e => { this.wait = null; throw e; });
  },
  // 返り値：{cols, rows} か {error}
  run(q) {
    const s = q.replace(/--.*$/gm, '').trim().replace(/;\s*$/, '');
    if (!s) return { error: 'SQLが空です' };
    if (!/^(select|with)\b/i.test(s)) return { error: 'ここで使えるのは、読むだけの SELECT です' };
    if (s.includes(';')) return { error: '1回に実行できるSQLは1つです' };
    try {
      const st = this.db.prepare(s), rows = []; const cols = st.getColumnNames();
      while (st.step() && rows.length < 500) rows.push(st.get());
      st.free(); return { cols, rows };
    } catch (e) { return { error: this.ja(e.message) }; }
  },
  ja(m) {
    let x;
    if (x = /no such column: (.+)/.exec(m)) return `「${x[1]}」という列はありません。表の列の名前と、文字を ' ' で囲んだかを見ます（${m}）`;
    if (x = /no such table: (.+)/.exec(m)) return `「${x[1]}」という表はありません（${m}）`;
    if (x = /ambiguous column name: (.+)/.exec(m)) return `「${x[1]}」は2つの表にあります。orders.${x[1].split('.').pop()} のように表の名前を付けます（${m}）`;
    if (x = /near "(.*)": syntax error/.exec(m)) return `「${x[1]}」の近くの書き方が違います。その直前も見ます（${m}）`;
    if (/incomplete input/.test(m)) return `途中で終わっています（${m}）`;
    return m;
  },
  // 答え合わせ。列の名前は見ない。並び順は sorted のときだけ見る。違えば理由を返す
  judge(got, want, sorted) {
    if (got.cols.length !== want.cols.length) return `列の数が違います（あなた ${got.cols.length}列、正解 ${want.cols.length}列）`;
    if (got.rows.length !== want.rows.length) return `行の数が違います（あなた ${got.rows.length}行、正解 ${want.rows.length}行）`;
    const k = r => JSON.stringify(r.map(v => typeof v === 'number' ? Math.round(v * 100) / 100 : v)), a = got.rows.map(k), b = want.rows.map(k);
    if ([...a].sort().join() !== [...b].sort().join()) return '行と列の数は合っていますが、中の値が違います';
    if (sorted && a.join() !== b.join()) return '中身は合っています。並び順だけ違います';
    return '';
  }
};
if (typeof module !== 'undefined') module.exports = { Sql, TABLES };
