LESSONS.push(
{ id: 'w3-4', w: 3, t: 'エラーの読み方', can: 'エラーから、場所と原因の手がかりを抜き出せる',
  read: [
    ['まず最後の行', 'Pythonのエラーは、最後の行に「何が起きたか」、その上に「どのファイルの何行目か」が出ます。借りてきた部品のファイルも並ぶので、自分のファイルの名前を探します。'],
    ['通信のエラーは番号で見る', '400番台は頼む側、500番台は相手側の失敗です。401はログイン、403は権限、404は場所が無い、429は呼びすぎです。'],
    ['AIに渡すとき', 'エラーの全文、直前に変えたこと、いつから、毎回起きるか。この4つを渡すと、直るまでが早くなります。']],
  tasks: [
    { t: 'line', q: '「何が起きたか」が書かれた行を押します。', code: ['Traceback (most recent call last):', '  File "/app/main.py", line 12, in <module>', '    print(goukei(rows))', '  File "/app/keisan.py", line 5, in goukei', '    total += r["kingaku"]', "KeyError: 'kingaku'"], a: [5], why: 'KeyErrorは「その名前の項目が無い」です。データに kingaku という項目がありません。' },
    { t: 'pick', q: '同じエラーです。最初に確かめるのは？', code: '  File "/app/keisan.py", line 5, in goukei\n    total += r["kingaku"]\nKeyError: \'kingaku\'', a: 2, o: [
      ['パソコンの空き容量', '項目の名前の話なので、関係ありません。'],
      ['keisan.py の5行目を消す', '合計が計算されなくなります。'],
      ['取り込んだデータの、項目の名前が変わっていないか', '元のシートの見出しが「金額」や「amount」に変わると、こうなります。']] },
    { t: 'multi', q: '番号の意味です。正しいものを全部選びます。', a: [0, 1, 3], o: [
      ['401：ログインしていない、または期限切れ', '入り直すか、鍵を取り直します。'],
      ['403：ログインはできているが、権限が無い', '権限を足してもらいます。'],
      ['404：相手のサーバーが落ちている', '404は「その場所に無い」です。URLや名前の間違いを見ます。'],
      ['429：短い間に呼びすぎ', '間を空けて、呼び直します。'],
      ['500：自分のパスワードが違う', '500番台は、相手側の中で起きた失敗です。']] },
    { t: 'pick', q: 'AIへの頼み方として、いちばん早く直るのは？', a: 1, o: [
      ['動きません。直してください', '何が動かないかを、調べる所から始まります。'],
      ['今朝から、取り込みで毎回このエラーが出ます（全文）。昨日、シートの見出しを変えました', 'いつから・毎回か・全文・直前に変えたこと、がそろっています。'],
      ['KeyErrorが出ました', 'どのファイルの、どの項目かが分かりません。']] }],
  keep: '最後の行で「何が」、自分のファイルの行で「どこで」。',
  ask: '次のエラーについて、直す前に説明してください。1. 何が起きたか。2. どのファイルの何行目か。3. 考えられる原因を、可能性の高い順に3つと、それぞれの確かめ方。直すのは、原因を確かめてからにしてください。いつから：（書く）。直前に変えたこと：（書く）。毎回起きるか：（書く）。エラー全文：（貼る）' },

{ id: 'w3-5', w: 3, t: '実践：守る計算を3つ選ぶ', can: '自分のシステムで、最初にテストを付ける計算を決められる',
  read: [
    ['選び方', '間違えたときの損が大きいか。黙って間違うか（エラーが出ずに、違う数字が出る）。よく直す所か。この3つが重なる所から始めます。'],
    ['例のお店', '「請求額の計算」「画面の色の切り替え」「在庫が減ったときの知らせ」「商品写真の並べ替え」があります。'],
    ['続けるコツ', '直すたびに自動で動くようにします。人が思い出して動かすテストは、使われなくなります。']],
  tasks: [
    { t: 'pick', q: '最初にテストを付けるのは？', a: 0, o: [
      ['請求額の計算', '損が大きく、違う額でもエラーが出ません。'],
      ['画面の色の切り替え', '見ればすぐ分かり、損も小さいものです。'],
      ['商品写真の並べ替え', '間違えても、すぐ直せます。']] },
    { t: 'multi', q: '「在庫が10個を切ったら知らせる」のテストに入れる値を、全部選びます。', a: [0, 1, 2], o: [
      ['9個 → 知らせる', '境目のすぐ内側です。'],
      ['10個 → 知らせない', '「切ったら」なので、10個ちょうどは知らせません。'],
      ['0個 → 知らせる', '0を「データが無い」と扱って、漏らす間違いがあります。'],
      ['500個 → 知らせない、501個 → 知らせない', '境目から遠い値を増やしても、見つかる間違いは増えません。']] },
    { t: 'pick', q: 'テストが全部OKでした。言えるのは？', a: 1, o: [
      ['このシステムに間違いは無い', 'テストに書いていないことは、分かりません。'],
      ['テストに書いた例は、全部合っている', 'そのとおりです。だから、何を書くかが大事です。'],
      ['もう画面を見なくてよい', '表示の崩れなどは、計算のテストでは見つかりません。']] },
    { t: 'order', q: '計算の間違いが見つかりました。直す順番に押します。', o: ['間違った値と、正しい答えをテストに足す', 'テストを動かして、NGになることを見る', 'プログラムを直す', '全部のテストを動かして、OKになることを見る'], why: '先にNGを見ておくと、そのテストが本当にその間違いを見つけられると分かります。' }],
  keep: '損が大きく、黙って間違う計算から守る。',
  ask: '私のシステムの計算のうち、「間違えたときの損が大きい」「エラーが出ずに違う数字になる」「よく直す」に当てはまるものを挙げ、上位3つを理由つきで選んでください。それぞれ、テストに要る「入れる値と正しい答え」の表の枠を作ってください。正しい答えは私が埋めます。テストが、直すたびに自動で動くようにする案も出してください。' },

{ id: 'w4-1', w: 4, t: 'SELECTとWHERE', can: '要る行と列だけを取り出せる',
  read: [
    ['形', 'SELECT 見たい列 FROM 表 WHERE 条件。例：SELECT date, amount FROM orders WHERE qty >= 2'],
    ['書き方の決まり', "文字は ' ' で囲みます（status = 'キャンセル'）。数字は囲みません。等しくないは <> です。"],
    ['並べる・絞る', 'ORDER BY 列 DESC で大きい順。LIMIT 5 で上から5行。両方の条件は AND、どちらかは OR でつなぎます。']],
  tasks: [
    { t: 'sql', q: '金額（amount）が5,200円以上の注文を、全部の列で出します。', start: 'SELECT *\nFROM orders\nWHERE ', want: 'SELECT * FROM orders WHERE amount >= 5200', hint: 'WHERE の後に、列の名前と >= と数字を書きます。', why: '* は「全部の列」です。5,200円ちょうどの6番も入れるので >= にします。' },
    { t: 'sql', q: 'キャンセルではない注文の、注文日（date）と金額（amount）を出します。', start: 'SELECT ', want: "SELECT date, amount FROM orders WHERE status <> 'キャンセル'", hint: "WHERE status <> 'キャンセル' と書きます。", why: "列は , で並べます。文字の 'キャンセル' は ' ' で囲みます。" },
    { t: 'sql', q: '11月の注文の、番号（id）と金額を、金額の大きい順に出します。', start: "SELECT id, amount\nFROM orders\nWHERE date >= '2026-11-01'\n", want: "SELECT id, amount FROM orders WHERE date >= '2026-11-01' AND date < '2026-12-01' ORDER BY amount DESC", sorted: 1, hint: "AND date < '2026-12-01' と、ORDER BY amount DESC を足します。", why: '終わりは「12月1日より前」と書くと、11月30日の夜の分も漏れません。' }],
  keep: 'どの列を、どの表から、どの条件で。',
  ask: '画面に出ているこの数字は、どの表のどの列を、どの条件で取り出したものですか。使っているSQLを見せて、1行ずつ普通の言葉で説明してください。除いているデータ（キャンセルなど）があれば、件数も教えてください。数字：（ここに書く）' },

{ id: 'w4-2', w: 4, t: '集計する GROUP BY', can: '月ごと・商品ごとの合計を、自分で出せる',
  read: [
    ['集計の言葉', 'COUNT(*) は行の数、SUM(列) は合計、AVG(列) は平均、MAX(列) は最大です。'],
    ['まとめる単位', 'GROUP BY status なら、状態ごとに1行になります。SELECTには、まとめる列と集計だけを書きます。'],
    ['絞る場所は2つ', 'WHERE は集計する前の行を絞り、HAVING は集計した後の結果を絞ります。']],
  tasks: [
    { t: 'sql', q: 'キャンセルを除いた、注文の件数と金額の合計を出します。', start: 'SELECT COUNT(*), ', want: "SELECT COUNT(*), SUM(amount) FROM orders WHERE status <> 'キャンセル'", hint: 'SUM(amount) を足し、WHERE でキャンセルを除きます。', why: '集計だけなら、結果は1行です。' },
    { t: 'sql', q: '状態（status）ごとの件数を出します。', start: 'SELECT status, ', want: 'SELECT status, COUNT(*) FROM orders GROUP BY status', hint: 'COUNT(*) と、最後に GROUP BY status を書きます。', why: '状態が3種類なので、3行になります。' },
    { t: 'sql', q: '月ごとの金額の合計を、キャンセルを除いて、古い月から順に出します。', start: "SELECT substr(date, 1, 7) AS month, SUM(amount)\nFROM orders\n", want: "SELECT substr(date,1,7) AS month, SUM(amount) FROM orders WHERE status <> 'キャンセル' GROUP BY month ORDER BY month", sorted: 1, hint: "WHERE status <> 'キャンセル'、GROUP BY month、ORDER BY month の順に書きます。", why: "substr(date, 1, 7) は、日付の頭から7文字（2026-11）を取り出します。" }],
  keep: '何ごとに（GROUP BY）、何を（SUM・COUNT）。',
  ask: '対象の数字：（ここに書く）。この集計のSQLを見せて、「何ごとにまとめているか」「集計の前に除いているもの」「集計の後に絞っているもの」を分けて説明してください。月ごとの合計を足すと、全体の合計と一致するかも確かめてください。' },

{ id: 'w4-3', w: 4, t: '表をつなぐ JOIN', can: '番号でつながった2つの表を、1つにして見られる',
  read: [
    ['なぜ表が分かれているか', '注文には商品の番号だけを持ち、名前は商品の表に1回だけ書きます。名前が変わっても、直すのは1か所で済みます。'],
    ['つなぎ方', 'FROM orders JOIN products ON orders.product_id = products.id。ON の後に、同じ意味の番号を並べます。'],
    ['残し方の違い', 'JOIN は両方にある行だけ。LEFT JOIN は左の表を全部残し、相手が無い所は空（NULL）になります。']],
  tasks: [
    { t: 'sql', q: '注文番号と、商品の名前を並べて出します（orders の全部の行）。', start: 'SELECT orders.id, products.name\nFROM orders\nJOIN products ON ', want: 'SELECT orders.id, products.name FROM orders JOIN products ON orders.product_id = products.id', hint: 'ON orders.product_id = products.id と書きます。', why: '両方の表に id があるので、orders.id のように表の名前を付けます。' },
    { t: 'sql', q: '商品の名前ごとに、キャンセルを除いた金額の合計を、大きい順に出します。', start: 'SELECT products.name, SUM(orders.amount)\nFROM orders\nJOIN products ON orders.product_id = products.id\n', want: "SELECT products.name, SUM(orders.amount) FROM orders JOIN products ON orders.product_id = products.id WHERE orders.status <> 'キャンセル' GROUP BY products.name ORDER BY SUM(orders.amount) DESC", sorted: 1, hint: 'WHERE → GROUP BY products.name → ORDER BY SUM(orders.amount) DESC の順です。', why: 'つなぐ、除く、まとめる、並べる、の順に書きます。' },
    { t: 'sql', q: '1回も注文していないお客さまの名前を出します。', start: 'SELECT customers.name\nFROM customers\nLEFT JOIN orders ON orders.customer_id = customers.id\n', want: 'SELECT customers.name FROM customers LEFT JOIN orders ON orders.customer_id = customers.id WHERE orders.id IS NULL', hint: '相手が無い行は、orders.id が空です。空かどうかは IS NULL で見ます。', why: '= NULL とは書けません。空を探すときは IS NULL です。' }],
  keep: '同じ意味の番号でつなぐ。残したい表は LEFT JOIN の左。',
  ask: '対象の数字：（ここに書く）。この数字を出すSQLでつないでいる表と、つなぐ列を一覧にしてください。つないだ結果、消えている行（相手が見つからない行）が何件あるかを数えて、例を3つ見せてください。' },

{ id: 'w4-4', w: 4, t: 'つなぐと増える落とし穴', can: '合計がふくらむ間違いを、自分で見つけられる',
  read: [
    ['何が起きるか', '注文1件に入金が2回あると、つないだ結果は2行になります。そこで注文の金額を足すと、2倍に数えます。エラーは出ません。'],
    ['見つけ方', '残したい表を左にした LEFT JOIN で、つなぐ前と後の行の数を比べます。増えていたら、合計は疑います。ただの JOIN では消える行もあるので、減っていても安心できません。'],
    ['「正」は1か所', '同じ数字を2つの表に持つと、別々に直すうちにずれやすくなります。どちらが正しいかを決め、もう片方は正から計算で出します。']],
  tasks: [
    { t: 'sql', q: 'orders は12行です。payments を注文番号で LEFT JOIN すると、何行になるかを出します。', start: 'SELECT COUNT(*)\nFROM orders\nLEFT JOIN payments ON ', want: 'SELECT COUNT(*) FROM orders LEFT JOIN payments ON payments.order_id = orders.id', hint: 'ON payments.order_id = orders.id と書きます。', why: '14行になります。注文は12件なので、2行多くなっています。' },
    { t: 'sql', q: '入金が2回以上ある、注文番号（order_id）を出します。', start: 'SELECT order_id\nFROM payments\n', want: 'SELECT order_id FROM payments GROUP BY order_id HAVING COUNT(*) >= 2', hint: 'GROUP BY order_id と HAVING COUNT(*) >= 2 を書きます。', why: '1番と8番です。この2件が、合計をふくらませる原因です。' },
    { t: 'pick', q: '注文1番は6,000円で、3,000円ずつ2回入金がありました。つないでから SUM(orders.amount) をすると、この注文の分は？', a: 2, o: [
      ['3,000円', '足しているのは、入金額ではなく注文の金額です。'],
      ['6,000円', '1行なら6,000円ですが、入金が2回あるので2行あります。'],
      ['12,000円', '6,000円が2行に出て、2回足されます。']] },
    { t: 'pick', q: '売上が、会計の表と画面用の表で違います。どう決める？', a: 0, o: [
      ['数え方（時期・税・キャンセル）の違いを確かめ、同じ数え方なら会計の確定を正にして、画面用はそこから作る', '数え方が違うだけなら、両方に名前を付けて残します。'],
      ['2つの平均をとる', 'どちらでもない数字ができます。'],
      ['新しく更新されたほうを使う', '新しさと正しさは、別のことです。']] }],
  keep: 'LEFT JOIN でつなぎ、行が増えていないかを見る。',
  ask: '対象の数字：（ここに書く）。この集計で表をつないでいる所ごとに、つなぐ前と後の行の数を出してください。行の数だけでなく、つないだ後に同じ番号が2回以上出ていないかも数えてください。増えている所があれば、同じ金額を2回足していないかを確かめ、つなぐ前に集計する形に直す案を出してください。同じ数字を2か所に持っていないかも見てください。' },

{ id: 'w4-5', w: 4, t: '実践：数字を確かめ、理由を残す', can: '画面の数字を自分で確かめ、決めた理由を短く残せる',
  read: [
    ['今日すること', 'お店の画面に「11月の売上 18,400円」と出ています。正しいかを、SQLで確かめます。'],
    ['決まりを先に確かめる', '売上にキャンセルを入れるか。いつの日付で数えるか。ここが違うと、どちらの数字も「正しく」見えます。'],
    ['理由を残す', '決めたことは、数行で残します。書くのは「何を決めたか」「なぜか」「選ばなかった案」「いつ見直すか」です。']],
  tasks: [
    { t: 'sql', q: '11月の注文の金額の合計を、キャンセルを除いて出します。', start: 'SELECT SUM(amount)\nFROM orders\nWHERE ', want: "SELECT SUM(amount) FROM orders WHERE date >= '2026-11-01' AND date < '2026-12-01' AND status <> 'キャンセル'", hint: "日付の条件2つと status <> 'キャンセル' を、AND でつなぎます。", why: '18,400円です。画面の数字と合いました。' },
    { t: 'sql', q: '除いたキャンセルは、いくらか。11月のキャンセルの、件数と金額の合計を出します。', start: 'SELECT COUNT(*), SUM(amount)\nFROM orders\nWHERE ', want: "SELECT COUNT(*), SUM(amount) FROM orders WHERE date >= '2026-11-01' AND date < '2026-12-01' AND status = 'キャンセル'", hint: "status = 'キャンセル' に変えます。", why: '1件、3,600円です。除いた分も数えておくと、「22,000円では？」と聞かれたときに説明できます。' },
    { t: 'pick', q: '後から読む人に、いちばん役に立つ記録は？', a: 1, o: [
      ['売上の計算を変更した', '何をなぜ変えたのかが分かりません。'],
      ['画面の売上は、キャンセルを除いて注文日で数える。日ごとの売れ行きを見るため。発送日で数える案は、売れた日が分からなくなるのでやめた。会計の売上とは月末の分がずれる。返品を扱い始めたら見直す', '決めたこと・理由・選ばなかった案・見直す時がそろっています。'],
      ['SELECT SUM(amount) FROM orders WHERE …', 'コードを見れば分かることです。残すのは理由です。']] },
    { t: 'multi', q: '記録に残しておくとよいものを、全部選びます。', a: [0, 2], o: [
      ['選ばなかった案と、その理由', '同じ検討を、もう一度しなくて済みます。'],
      ['直した行の一覧', 'gitの記録に残っています。'],
      ['見直すきっかけ（件数が10倍になったら、など）', '前提が変わったことに気づけます。']] }],
  keep: '数字は決まりとセットで確かめ、決めた理由を残す。',
  ask: 'この数字の決め方を、設計の記録として10行以内で書いてください。項目は「決めたこと」「理由」「選ばなかった案と理由」「見直すきっかけ」「確かめたSQLと結果」です。理由が分からない所は、推測で埋めずに私への質問にしてください。数字：（ここに書く）' }
);
if (typeof module !== 'undefined') module.exports = { LESSONS, WEEKS };
