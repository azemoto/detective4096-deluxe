(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const fmt = n => String(n).padStart(2, "0");
  const mod = (n, m) => (n % m + m) % m;
  const randomInt = max => Math.floor(Math.random() * max);
  const OPERATIONS = [
    {name:"証拠", en:"EVIDENCE", title:"証拠を見つけろ。", prompt:"現場に落ちていれば、ひとまず証拠とする。", button:"証拠を決める", examples:"泥の足跡からプリンの空き容器まで"},
    {name:"トリック", en:"TRICK", title:"トリックを見破れ。", prompt:"解明はしない。運でトリックを断定する。", button:"トリックを決める", examples:"マネキンとすり替えから煙幕ドロンまで"},
    {name:"動機", en:"MOTIVE", title:"動機を突き止めろ。", prompt:"複雑な人間関係も、プリンへの愛も、すべて候補だ。", button:"動機を決める", examples:"遺産目当てからSNSでバズりたかったまで"},
    {name:"犯人", en:"CULPRIT", title:"犯人は、誰だ。", prompt:"ここまでまともな推理はゼロ。いよいよ断言の時間だ。", button:"犯人を指さす", examples:"執事から宇宙人まで"}
  ];
  // Four master pools of twelve. IDs 0–7 retain their original meanings and artwork.
  // IDs 8–11 are additional decoys, never part of an authored solution.
  // Each entry contains the option, detective's quip, and assistant's reaction.
  const DATA = [
    [
      ["泥の足跡","見ろ、この泥の足跡を！ 犯人は外から歩いてきたに違いない！","まあ、靴を履いていればそうなりますね。"],
      ["クシャクシャの予想紙","現場に落ちていた予想紙……犯人は大穴を狙っていたな！","先生、それさっき自分で落としたやつじゃないですか？"],
      ["キザな予告状","ふっ、私への挑戦状とはいい度胸だ！ 犯人はかなりのキザな奴だな！","先生、これただのポエムじゃないですか？ しかも誤字がありますよ。"],
      ["赤い手袋","真っ赤な手袋とは大胆な。犯人は情熱的な性格に違いない！","ただの防寒具かもしれませんよ、先生。"],
      ["止まった時計","針が止まった時刻……これこそが犯行時刻の決定的な証拠だ！","電池が切れていただけの可能性はゼロですか？"],
      ["指紋のないコップ","指紋が一つもない！ プロの仕業か、あるいは……！","ただの新品のコップに見えますけど。"],
      ["破れた手紙","破られた手紙……ここには隠された愛憎劇が綴られているはずだ！","請求書をビリビリに破いただけかもしれませんよ。"],
      ["プリンの空き容器","カラメルまで綺麗に完食されている……犯人は相当な甘党だ！","先生、まずは事件との関係を疑ってください。"],
      ["びしょ濡れの新聞紙","ずぶ濡れの新聞紙……犯人は雨の中を走ってきたに違いない！","ただ水たまりに落ちていたゴミでは？"],
      ["画面バキバキのスマホ","画面がバキバキだ！ 激しい格闘の末に落とした証拠だな！","うっかり手が滑っただけの人、世の中にたくさんいますよ。"],
      ["誰かのカツラ","見ろ、カツラが落ちている！ 犯人は変装の名人に違いない！","ただ風に飛ばされただけの可能性を考えてあげてください。"],
      ["謎の白い粉","むっ、謎の白い粉……これは国際的な組織が絡んでいるな！","先生、それ小麦粉ですよ。"]
    ],
    [
      ["マネキンとすり替え","完璧なすり替えトリックだ！ 誰もマネキンだと気づかなかったのだ！","気づくでしょう普通。どんだけ目が悪いんですか。"],
      ["溶ける氷のトリック","証拠はすべて水に流れた……氷を使った見事な時間差トリックだ！","氷が溶けるのをじっと待っていた犯人を想像するとシュールですね。"],
      ["糸で内側から施錠","糸を使った施錠のトリックだ！ 古典的だが、それゆえに盲点だ！","器用すぎませんか？ 失敗したらどうする気だったんでしょう。"],
      ["雑なアリバイ工作","完璧に見えるアリバイだが、私の目には雑な細工がお見通しだ！","雑なら最初から完璧には見えないと思いますけど。"],
      ["双子の入れ替わり","まさか双子だったとはな！ これで一人二役の謎はすべて解けた！","勝手に双子を設定していいんですか、先生。"],
      ["録音テープの声","聞こえた声は録音テープだ！ 犯人は現場にいなかったのだよ！","今どきカセットテープを持ち歩いている犯人も珍しいですね。"],
      ["隠し通路","壁の向こうに隠し通路があるはずだ！ 私には分かるぞ！","ここ普通の壁ですけど……先生、あんまり騒ぐと怒られますよ。"],
      ["煙幕ドロン","一瞬で姿を消すとは……古式ゆかしい煙幕ドロンの術に違いない！","煙報知器が鳴らなかったのが一番の謎ですね。"],
      ["奇跡の偶然","すべては奇跡の偶然が重なった結果……もはや神の領域のトリックだ！","偶然ならトリックって呼ばないんですよ、先生。"],
      ["絶妙なタイミング","誰にも見られない絶妙なタイミングを突いたのだ！ 恐るべき計算だ！","それ、ただ運が良かっただけじゃないですか？"],
      ["力技のゴリ押し","細工など不要！ 圧倒的な力技のゴリ押しですべてを突破したのだ！","ミステリーの前提を根底から否定しましたね。"],
      ["堂々たる正面突破","盲点だった……犯人は隠れることなく、堂々と正面から突破したのだ！","セキュリティがザルすぎませんか！？"]
    ],
    [
      ["遺産目当て","金だ！ 莫大な遺産を独り占めするため、犯行に及んだのだ！","急に王道のサスペンスドラマっぽくなりましたね。"],
      ["ガチの借金","背に腹は代えられぬ……犯人は相当切羽詰まった借金を抱えていた！","「ガチの」ってつくと、急に生々しくなりますね。"],
      ["昔の恨み","長年積もり積もった恨みが、今日ついに爆発したというわけか……！","先生、それっぽい顔してますけど全部当てずっぽうですよね？"],
      ["恋愛のいざこざ","なるほど……事件の裏にはドロドロとした恋愛のいざこざがあったのだ！","ドロドロというか、ただのめんどくさい揉め事じゃないですか。"],
      ["優勝への執念","勝ちたいという執念が、犯人を禁断の一手へと駆り立てたのだ！","その情熱を正々堂々と使ってほしかったです。"],
      ["プリンを食べたかった","抑えきれぬ甘い誘惑……犯人はどうしてもプリンが食べたかったのだ！","動機が小学生レベルなんですけど、本当にそれでいいんですか？"],
      ["名探偵と戦いたかった","なるほど……私という宿敵と頭脳戦を繰り広げるためだけの犯行か！","先生、ちょっと嬉しそうにするのやめてください。"],
      ["SNSでバズりたかった","承認欲求の暴走だ！ 犯人はSNSでバズるためだけに事件を起こした！","炎上して終わりそうな気がしますけど……。"],
      ["めちゃくちゃ暇だった","退屈は人を狂わせる……犯人はめちゃくちゃ暇だったのだ！","暇つぶしで事件を起こすな。"],
      ["月曜日をこの世から消したかった","悲痛な叫びだ……犯人は月曜日をこの世から消したかったのだ！","気持ちは痛いほど分かりますけど、やり方が間違ってます。"],
      ["自動ドアに無視された","深い心の傷だ……自動ドアに無視された絶望が犯行に走らせた！","もう少し前に立てば開いたと思いますよ。"],
      ["影武者の方が人気だった","拭えぬ嫉妬心……自分より影武者の方が人気だったのが許せなかったのだ！","まず影武者がいる時点で相当な大物ですね。"]
    ],
    [
      ["執事","いつも冷静な仮面の裏に、恐ろしい企みを隠していたな……執事！","執事「お戯れを。私はただ、お茶を淹れていただけですが。」"],
      ["女優","その見事な演技力、私にだけは通用しないぞ……女優！","女優「まあ、私を犯人役にするなんて、センスがおありね。」"],
      ["宇宙人","地球の常識が通じないはずだ……犯人はお前だ、宇宙人！","宇宙人「ワレワレハ、タダノ カンコウキャク ダ。」"],
      ["メイド","現場の隅々まで知り尽くしている人物……それはお前だ、メイド！","メイド「えっ、私ですか！？ お掃除していただけなのに！」"],
      ["料理人","厨房の匂いに紛れて細工をしたのはお前だな……料理人！","料理人「おいおい、俺は仕込みで手一杯だったんだぜ！」"],
      ["運転手","現場へ誰よりも早く駆けつけ、そして逃げられる男……運転手！","運転手「勘弁してくださいよ、ただの安全運転の男ですって！」"],
      ["社長","すべてを裏から操っていた黒幕……あんただな、社長！","社長「ほう、面白い推理だね。証拠はあるのかね？」"],
      ["探偵の助手","盲点だったぞ……一番近くで私を欺いていたのは、お前だ！","助手「いや、私ずっと先生の隣にいましたよね！？ どういうことですか！？」"],
      ["二足歩行の大根","土の匂いがするぞ……犯人はお前だ、二足歩行の大根！","二足歩行の大根「……」"],
      ["遊園地の着ぐるみ","その笑顔の裏に闇を隠していたな……遊園地の着ぐるみ！","遊園地の着ぐるみ「……！」"],
      ["暴走したAI","人間の知能を超えた犯行……お前だな、暴走したAI！","暴走したAI「エラー。犯人の判定に失敗しました。」"],
      ["マッチョな妖精","その羽根と上腕二頭筋は見逃さないぞ……犯人はお前だ、マッチョな妖精！","マッチョな妖精「筋肉に罪はないぞ！」"]
    ]
  ];
  // Changed illustrations use additional 2×2 atlases.
  const REVISION_SPRITES = {
    "0:1":{col:0,row:0}, "1:0":{col:1,row:0},
    "2:7":{col:0,row:1}, "3:2":{col:1,row:1},
    "0:2":{sheet:"kaito-v4",col:0,row:0},
    "1:7":{sheet:"kaito-v4",col:1,row:0},
    "2:6":{sheet:"kaito-v4",col:0,row:1}
  };
  const EXTRA_SHEETS=["evidence-extra-v1","trick-extra-v1","motive-extra-v1","suspects-extra-v1"];
  const POOLS = DATA.map((row, act) => row.map(([name, quote, assistant], id) => {
    if(id>=8) return {id,name,quote,assistant,group:act,extra:true,sheet:EXTRA_SHEETS[act],cols:2,rows:2,
      col:(id-8)%2,row:Math.floor((id-8)/2)};
    const special=REVISION_SPRITES[act+":"+id];
    if(special) return {id,name,quote,assistant,sheet:"revision-v3",cols:2,rows:2,...special};
    return {
      id, name, quote, assistant,
      sheet: act === 0 ? "evidence-v2" : act === 3 ? "suspects" : "trick-motive",
      col: id % 4, row: Math.floor(id / 4) + (act === 2 ? 2 : 0),
      rows: act === 1 || act === 2 ? 4 : 2, cols:4
    };
  }));
  const ASSISTANT_REMARKS = POOLS.map(row=>row.map(item=>item.assistant));
  const PROLOGUES = [
    {name:"洋館", headline:"嵐の洋館", caseName:"嵐の洋館・消えた遺言書事件", cardPrologue:"嵐の夜、施錠された書斎から当主の遺言書が消えた――", story:"嵐の夜。山荘の書斎から、当主の「新しい遺言書」が消えた。部屋は内側から鍵がかかっていた――"},
    {name:"温泉旅館", headline:"雪の温泉旅館", caseName:"雪の温泉旅館・消えた売上金事件", cardPrologue:"雪の温泉旅館。帳場の金庫から売上金が消えた――", story:"雪の温泉旅館。朝、帳場の金庫から売上金が消えていた。雪に残る足跡は、外へ向かう一人分だけだった――"},
    {name:"夜行列車", headline:"夜行列車", caseName:"夜行列車・消えた秘蔵ダイヤ事件", cardPrologue:"終着駅の夜行列車。個室から宝石商の秘蔵ダイヤが消えた――", story:"終着駅に着いた夜行列車。個室から宝石商の秘蔵ダイヤが消えた。直前まで部屋から話し声が聞こえていたのに――"},
    {name:"雪山のロッジ", headline:"雪山のロッジ", caseName:"雪山のロッジ・消えた極上プリン事件", cardPrologue:"吹雪のロッジ。密室の冷蔵庫から幻の極上プリンが消えた――", story:"吹雪で孤立したロッジ。オーナー秘蔵の「幻の極上プリン」が密室の冷蔵庫から消えた。誰も出入りできないはずだった――"},
    {name:"結婚式場", headline:"結婚式場", caseName:"結婚式場・消えた新郎事件", cardPrologue:"挙式の直前、控室から新郎が忽然と姿を消した――", story:"挙式の直前、控室から新郎が消えた。ドアの前にいた係員は「ずっと椅子に座っていたはずだ」と言うのに――"},
    {name:"図書館", headline:"閉館後の図書館", caseName:"閉館後の図書館・消えた古文書事件", cardPrologue:"閉館後の図書館。防犯カメラに映らず古文書が消えた――", story:"閉館後の図書館。厳重に施錠された書庫から、時価数千万円の古文書が消えた。防犯カメラには誰も映っていなかった――"},
    {name:"遊園地の観覧車", headline:"遊園地の観覧車", caseName:"遊園地の観覧車・消えた契約書事件", cardPrologue:"閉園間際の観覧車。一人乗りのゴンドラから契約書が消えた――", story:"閉園間際、観覧車のゴンドラから遊園地売却の契約書が消えた。実業家は一人で乗っていたはずなのに――"},
    {name:"オートレース場のVIPルーム", headline:"オートレース場のVIPルーム", caseName:"オートレース場・消えた優勝トロフィー事件", cardPrologue:"レース直前、VIPルームから優勝トロフィーが消えた――", story:"大レースの直前、VIPルームから優勝トロフィーが消えた。大会会長が目を離した、わずか5分の出来事だった――"}
  ].map((scene,id)=>({...scene,id,sheet:"prologue-scenes",col:id%4,row:Math.floor(id/4),rows:2,cols:4}));
  // Each column uses all eight answers exactly once in the eight authored cases.
  const TRUTH_CASES = {
    "洋館":{
      answer:["赤い手袋","糸で内側から施錠","遺産目当て","執事"],
      origin:"当主はその夜、新しい遺言書を親族に発表する予定だった。しかし夕食後、書斎の金庫は空になっていた。",
      evidence:"金庫の隅に、赤い手袋の切れ端が挟まっていた。持ち主は執事だ。執事は遺言書を盗んだあと、ドアの隙間から糸を使って内側の鍵を回し、密室に見せかけていた。",
      motive:"新しい遺言書では、長年仕えた執事の取り分がゼロになっていた。",
      confession:"執事「私の30年がゼロ円と知った瞬間、手が勝手に糸を握っていました。」",
      outcome:"遺言書は執事の部屋から無事に見つかった。当主は苦笑しながら「退職金はちゃんと用意していたのに」と呟いた。"
    },
    "温泉旅館":{
      answer:["泥の足跡","双子の入れ替わり","ガチの借金","運転手"],
      origin:"宿の主人が朝、帳場を開けると一晩の売上金が消えていた。雪の上には外へ続く足跡が残っていた。",
      evidence:"帳場の床には泥の足跡が残っており、運転手の靴と一致した。しかし彼は前夜からずっと客と飲んでいたという。実は宿にいたのは双子の兄で、こっそり入れ替わった弟の運転手が金を盗み、雪の中へ逃げたのだ。",
      motive:"運転手は多額の借金を抱え、返済期限が迫っていた。",
      confession:"運転手「双子ならバレないと思ったんです。泥を拭き忘れるまでは……！」",
      outcome:"兄の証言ですべてが露見し、売上金は全額戻った。兄弟は仲良く宿の雪かきで罪を償うことになった。"
    },
    "夜行列車":{
      answer:["止まった時計","録音テープの声","昔の恨み","女優"],
      origin:"宝石商が食堂車から戻ると、個室に隠していた秘蔵のダイヤが消えていた。しかし乗務員は「個室から話し声が聞こえていた」と証言した。",
      evidence:"床に落ちていた止まった時計から、ダイヤが盗まれたのは話し声が聞こえた「前」だと判明。実は声の正体は、女優が仕掛けた録音テープだった。彼女は犯行時刻をずらして自分のアリバイを作ったのだ。",
      motive:"かつて宝石商の誤った鑑定で、女優の父は職を失っていた。",
      confession:"女優「父の無念を晴らすため、一番大事な宝石を隠して困らせたかったのです。」",
      outcome:"ダイヤは女優のトランクから発見された。宝石商は過去の非を認め、改めて父の名誉を回復すると約束した。"
    },
    "雪山のロッジ":{
      answer:["プリンの空き容器","溶ける氷のトリック","プリンを食べたかった","料理人"],
      origin:"夕食後、オーナーが楽しみにしていた1個5万円の特注プリンが、施錠された厨房の冷蔵庫から消えていた。",
      evidence:"料理人のゴミ箱から、綺麗に洗われたプリンの空き容器が見つかった。彼は厨房の鍵を「氷の塊」で固定して外から閉め、氷が溶けて自然にロックされる本格トリックで密室を作り上げていたのだ。",
      motive:"料理人は、どうしてもその幻のプリンの味を確かめたかった。",
      confession:"料理人「5万円のプリンを前にして、理性が保てる料理人がいますか！？ 最高に美味かったです！」",
      outcome:"見事すぎるトリックをプリンのために使った料理人に、オーナーは呆れつつも感心。代わりのプリンを100個作らせることで和解した。"
    },
    "結婚式場":{
      answer:["破れた手紙","マネキンとすり替え","恋愛のいざこざ","メイド"],
      origin:"本番直前、新郎を呼びに行った係員が驚愕した。椅子に座っていたのは、新郎のタキシードを着たマネキンだったのだ。",
      evidence:"控室の隅に、新郎を別室へ呼び出す「破れた手紙」が落ちていた。筆跡からメイドの仕業と判明。彼女は新郎を別室に閉じ込めたあと、窓から見える位置にマネキンを座らせ、新郎がまだいるように見せかけていたのだ。",
      motive:"メイドはかつて新郎に片思いしており、新婦に一方的な嫉妬を抱いていた。そんな恋愛のいざこざから、式を止めようとしたのだ。",
      confession:"メイド「せめて10分だけでも、式を止めてみたかったんです……！」",
      outcome:"新郎は別室から無事に救出された。式は15分遅れで再開され、マネキンは控室の隅で静かに二人を見守った。"
    },
    "図書館":{
      answer:["指紋のないコップ","隠し通路","SNSでバズりたかった","宇宙人"],
      origin:"朝、館長が貴重書庫を開けると、展示予定の古文書が消えていた。しかし防犯カメラに侵入者の姿はなかった。",
      evidence:"書庫の机に、不自然なほど綺麗に拭かれた「指紋のないコップ」が残っていた。本棚の裏に古い隠し通路を発見。宇宙人はワープではなく、わざわざそこから侵入し、置かれていたコーヒーを味見したあと（そもそも指紋が無いのに）念入りに拭き取っていたのだ。",
      motive:"地球の秘宝と一緒に自撮りして、銀河系SNSでバズりたかっただけだった。",
      confession:"宇宙人「『チキュウノ コモンジョ カリテミタ』デ 100マン イイネ ホシカッタ。……コーヒー、ニガカッタ。」",
      outcome:"古文書は図書館の屋上から無傷で戻った（自撮り棒が置き忘れられていた）。館長は腰を抜かしたが、おかげで隠し通路が塞がれ、図書館の防犯は完璧になった。"
    },
    "遊園地の観覧車":{
      answer:["キザな予告状","煙幕ドロン","名探偵と戦いたかった","社長"],
      origin:"遊園地の買収を進める実業家が、一人で観覧車に乗って書類を確認していたところ、いつの間にか契約書が消えていた。",
      evidence:"ゴンドラの座席に「今宵、契約書はいただく」と書かれたキザな予告状が残されていた。事件の記録を調べると、社長による怪盗さながらの演出「煙幕ドロン」が契約書の消失に関係していたと分かった。社長は自分が契約書を持ち去ったことを認めた。",
      motive:"退屈な日常に飽きていた社長は、一生に一度、本物の名探偵と頭脳戦をやってみたかったのだ。",
      confession:"社長「怪盗と名探偵の対決……男なら一度は憧れるだろう！ シルクハットまで用意した！」",
      outcome:"契約書は社長のシルクハットの中から無事に見つかった。実業家は呆れつつも「煙幕のキレは悪くなかった」と苦笑し、交渉は翌日に仕切り直された。"
    },
    "オートレース場のVIPルーム":{
      answer:["クシャクシャの予想紙","雑なアリバイ工作","優勝への執念","探偵の助手"],
      origin:"ビッグレースの開会直前、VIPルームに飾られていた優勝トロフィーが忽然と消え、会場は騒然となった。",
      evidence:"現場に落ちていた「クシャクシャの予想紙」に、助手特有の筆跡でびっしりメモが書かれていた。助手は「ずっと外でジュースを飲んでいた」と言い張ったが、VIPルームの入退室記録に堂々と自分の名前が残っており、雑なアリバイ工作は一瞬で崩壊した。",
      motive:"助手には今大会に出場する推しの選手がおり、調子が上がるまで発走を遅らせたかった。",
      confession:"探偵の助手「先生、すみません！ 推しが勝つためなら、ちょっとくらい時間稼ぎしてもいいかなって……！」",
      outcome:"トロフィーはロッカーから無事に見つかり、レースは定刻通り開催された。推しの選手は見事な走りを見せ、助手は反省しながらも全力で声援を送った。"
    }
  };
  // New artwork is optional: a missing or still-loading atlas never leaves a broken tile.
  const extraAtlasStatus=new Map(),pendingSpriteItems=new WeakMap();
  function checkExtraAtlas(sheet) {
    if(extraAtlasStatus.has(sheet)) return extraAtlasStatus.get(sheet);
    extraAtlasStatus.set(sheet,"loading");
    const img=new Image();
    const complete=status=>{
      extraAtlasStatus.set(sheet,status);
      document.querySelectorAll("[data-pending-atlas]").forEach(el=>{
        if(el.dataset.pendingAtlas===sheet && pendingSpriteItems.has(el)) setSprite(el,pendingSpriteItems.get(el));
      });
    };
    img.onload=()=>complete("ready");img.onerror=()=>complete("missing");
    img.src="assets-detective/"+sheet+".jpg";
    return "loading";
  }
  const setSprite = (el, item) => {
    el.classList.add("sprite");
    delete el.dataset.pendingAtlas;delete el.dataset.placeholderKind;
    pendingSpriteItems.delete(el);
    const state=item.extra&&item.sheet?checkExtraAtlas(item.sheet):"ready";
    if(!item.sheet||state!=="ready") {
      el.dataset.sheet="placeholder";
      el.dataset.placeholderKind=OPERATIONS[item.group]?.en||"FILE";
      if(state==="loading") {el.dataset.pendingAtlas=item.sheet;pendingSpriteItems.set(el,item);}
      for(const key of ["--cols","--rows","--x","--y"])el.style.removeProperty(key);
      return;
    }
    el.dataset.sheet = item.sheet;
    const cols=item.cols || 4;
    el.style.setProperty("--cols", (cols * 100) + "%");
    el.style.setProperty("--rows", (item.rows * 100) + "%");
    el.style.setProperty("--x", (item.col / (cols - 1) * 100) + "%");
    el.style.setProperty("--y", (item.row / (item.rows - 1) * 100) + "%");
  };
  const sprite = (className, item) => {
    const el = node("div", "sprite " + className);
    el.setAttribute("aria-hidden","true");
    setSprite(el, item);
    return el;
  };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sound = true, audio = null;
  function beep(hz, sec = .08, type = "sine", vol = .06, delay = 0) {
    if (!sound) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.value = hz;
      g.gain.setValueAtTime(.001,t); g.gain.linearRampToValueAtTime(vol,t+.012);
      g.gain.exponentialRampToValueAtTime(.001,t+sec);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t+sec+.02);
    } catch (_) { /* Sound is optional. */ }
  }
  function recordSound(final = false) {
    if (final) {
      beep(147,.24,"triangle",.09); beep(220,.28,"triangle",.09,.12);
      beep(587,.33,"square",.035,.36);
    } else {
      // Identical recording sound for every outcome: no hint about the hidden truth.
      beep(440,.1,"triangle",.06); beep(523,.14,"triangle",.065,.1);
    }
  }
  $("soundToggle").addEventListener("click", () => {
    sound = !sound;
    $("soundToggle").setAttribute("aria-pressed", String(sound));
    $("soundToggle").setAttribute("aria-label", sound ? "効果音をオフにする" : "効果音をオンにする");
    $("soundLabel").textContent = sound ? "ON" : "OFF";
    if (sound) beep(523,.09);
  });
  // A shuffled case rotation supplies one fixed truth; only the four player draws are scored.
  const PRAYER_STEPS=[[8,8,8,8],[4,8,8,8],[4,4,8,8],[4,4,4,8],[4,4,4,4],[2,2,4,4],[2,2,2,2]];
  let prayerStep=0,initialRound=null;
  let slots = [], truth = [], picks = [], prologue = null, act = 0, phase = "top", pos = 0;
  let prologueQueue = [], previousPrologue = null;
  let runId = 0, raf = 0, cutinTimer = 0, impactTimer = 0, truthTimer = 0, reportTimer = 0, lastWhole = null, lastTick = 0;
  const history = [];
  let reportImageUrl = null, reportFile = null, reportFilename = "";
  const reportAtlasCache = new Map();
  let embeddedAtlasesPromise = null;
  const reelPanel = document.querySelector(".reel-panel");
  const reelCards = [];
  function nextPrologue() {
    if (prologueQueue.length === 0) {
      prologueQueue = PROLOGUES.slice();
      for (let i = prologueQueue.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [prologueQueue[i], prologueQueue[j]] = [prologueQueue[j], prologueQueue[i]];
      }
      // Avoid a repeat even at the boundary between two complete eight-case cycles.
      if (previousPrologue && prologueQueue[0] === previousPrologue) {
        const j = 1 + randomInt(prologueQueue.length - 1);
        [prologueQueue[0], prologueQueue[j]] = [prologueQueue[j], prologueQueue[0]];
      }
    }
    previousPrologue = prologueQueue.shift();
    return previousPrologue;
  }
  function shuffleCandidates(items) {
    for(let i=items.length-1;i>0;i--) {
      const j=randomInt(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  function roundCandidates(answer) {
    const candidates=POOLS.map((pool,i)=>{
      const correct=pool.find(item=>item.name===answer[i]);
      if(!correct) throw new Error("Missing authored answer: "+answer[i]);
      // Sample seven distinct decoys, then hide the correct answer at a random reel position.
      return shuffleCandidates([correct,...shuffleCandidates(pool.filter(item=>item!==correct)).slice(0,7)]);
    });
    return {slots:candidates,truth:candidates.map((row,i)=>row.findIndex(item=>item.name===answer[i]))};
  }
  function narrowCandidates(current,correctIndices,sizes) {
    const narrowed=current.map((row,i)=>{
      if(row.length===sizes[i])return row;
      const correct=row[correctIndices[i]];
      const decoys=shuffleCandidates(row.filter(item=>item!==correct)).slice(0,sizes[i]-1);
      return shuffleCandidates([correct,...decoys]);
    });
    return {slots:narrowed,truth:narrowed.map((row,i)=>row.indexOf(current[i][correctIndices[i]]))};
  }
  const roundDenominator = rows=>rows.reduce((n,row)=>n*row.length,1);
  function renderPrayer() {
    const capped=prayerStep===PRAYER_STEPS.length-1;
    $("prayerOdds").textContent="1/"+roundDenominator(slots);
    $("prayerLabel").textContent=capped?"1/4096に戻す":"神に祈って確率を上げる";
  }
  function pray() {
    if(phase!=="prologue")return;
    if(prayerStep===PRAYER_STEPS.length-1){
      // Restore the same case's initial eight candidates, not a new case or truth.
      prayerStep=0;({slots,truth}=initialRound);
    }else{
      prayerStep++;
      ({slots,truth}=narrowCandidates(slots,truth,PRAYER_STEPS[prayerStep]));
    }
    renderPrayer();beep(587,.12,"sine",.035);
  }
  function show(id) {
    document.querySelectorAll(".screen").forEach(el => el.classList.toggle("active", el.id === id));
    window.scrollTo({top:0, behavior:"instant"});
  }
  function createPreviews() {
    OPERATIONS.forEach((operation,i) => {
      const card = node("article","preview-card");
      const image = node("div","preview-image");
      image.append(sprite("", POOLS[i][[1,0,7,2][i]]));
      const info = node("div","preview-info");
      info.append(node("p","eyebrow","ACT " + fmt(i+1) + " / " + operation.en),
        node("strong","",operation.name),node("small","",operation.examples));
      card.append(image,info); $("actPreviews").append(card);
    });
    $("caseDate").textContent = "NEW CASE / 8つの事件";
    $("caseTitle").textContent = "封印された事件ファイル";
  }
  function createReel() {
    for (let i = 0; i < 5; i++) {
      const card = node("div","reel-card"), pic = node("div","reel-picture");
      const art = node("div","sprite"), label = node("div","reel-card-title"), number = node("b","reel-card-no");
      pic.append(art,number,label); card.append(pic); $("reelStrip").append(card);
      reelCards.push({art,label,number});
    }
  }
  const countMatches = () => picks.reduce((n,v,i) => n + Number(v === truth[i]),0);
  function renderProgress() {
    $("progressGrid").replaceChildren();
    OPERATIONS.forEach((op,i) => {
      const kind = picks[i] !== undefined ? " done" : i === act ? " active" : "";
      const entry = node("div","progress-item"+kind);
      entry.append(node("b","",fmt(i+1)),node("span","",op.name)); $("progressGrid").append(entry);
    });
    $("matchCount").textContent = picks.filter(v=>v!==undefined).length + "/4";
  }
  function renderFile() {
    $("fileStack").replaceChildren();
    OPERATIONS.forEach((op,i) => {
      const picked = picks[i] !== undefined;
      const entry = node("div","file-entry"+(picked?" filled":""));
      const art = picked ? sprite("mini-art", slots[i][picks[i]]) : node("div","mini-art","?");
      const text = node("div","file-text");
      text.append(node("small","",fmt(i+1)+" / "+op.name),node("strong","",picked?slots[i][picks[i]].name:"捜査待ち"));
      entry.append(art,text);
      $("fileStack").append(entry);
    });
  }
  function drawReel(value, updateCaption = true) {
    const size=slots[act].length,whole = Math.floor(value), index = mod(whole,size), frac = value - whole;
    if (lastWhole !== whole) {
      reelCards.forEach((card,i) => {
        const number = mod(index + i - 2,size), item = slots[act][number];
        setSprite(card.art,item); card.label.textContent = item.name; card.number.textContent = number + 1;
      });
      lastWhole = whole;
    }
    if (updateCaption) {
      const selected=mod(Math.round(value),size);
      const number=fmt(selected+1);
      if ($("reelNumber").textContent!==number) $("reelNumber").textContent=number;
      if ($("reelName").textContent!==slots[act][selected].name) $("reelName").textContent=slots[act][selected].name;
    }
    $("reelStrip").style.transform = "translate3d(" + (-20-frac*20) + "%,0,0)";
  }
  function startAct() {
    phase = "ready"; pos = randomInt(slots[act].length); lastWhole = null;
    const op = OPERATIONS[act];
    $("machine").classList.toggle("final-act", act === 3);
    $("actType").textContent = "ACT " + fmt(act+1) + " / " + op.en;
    $("actHeading").textContent = op.title; $("actPrompt").textContent = op.prompt;
    $("reelChoices").textContent=slots[act].length+"択 / 中身は秘密・自動停止";
    $("actNumeral").textContent = fmt(act+1);
    $("actBanner").classList.remove("enter"); void $("actBanner").offsetWidth; $("actBanner").classList.add("enter");
    $("btnSpin").disabled = false; $("btnSpin").hidden = false;
    $("spinLabel").textContent = op.button;
    $("btnSpin").querySelector(".arrow").textContent = "↻";
    $("spinSub").textContent = "完全に運任せ。自動で止まります。";
    $("slotResult").hidden = true; $("accusation").hidden = true;
    $("btnNext").disabled = false; $("btnToResult").disabled = false;
    reelPanel.classList.remove("spinning","slow","locked");
    reelPanel.classList.add("waiting");
    $("reelStatus").innerHTML = "<i></i> READY";
    renderFile(); renderProgress();
    drawReel(pos,false); $("reelNumber").textContent = "—"; $("reelName").textContent = "捜査待機中";
  }
  function startGame() {
    runId++; cancelAnimationFrame(raf); clearTimeout(cutinTimer); clearTimeout(impactTimer);
    clearTimeout(truthTimer); clearTimeout(reportTimer);
    resetReportShare();
    $("cutin").classList.remove("play","suspense","impact");
    $("deductionScene").hidden = false;
    $("truthScene").hidden = true; $("truthRevealed").hidden = true;
    $("reportDetails").hidden = true; $("probabilityDetails").hidden = true; $("resultFineprint").hidden = true;
    picks = []; act = 0;
    prologue = nextPrologue();
    initialRound=roundCandidates(TRUTH_CASES[prologue.name].answer);
    ({slots,truth}=initialRound);
    prayerStep=0;renderPrayer();
    // Start loading selected extra sheets while the player reads the prologue.
    new Set(slots.flat().filter(item=>item.extra&&item.sheet).map(item=>item.sheet)).forEach(checkExtraAtlas);
    setSprite($("prologueArt"),prologue);
    $("prologueArt").setAttribute("aria-label",prologue.name+"のイラスト");
    $("prologueTitle").textContent = prologue.caseName;
    $("prologueStory").textContent = prologue.story;
    $("gameScene").textContent = "事件名 / " + prologue.caseName;
    phase = "prologue";
    show("screen-prologue"); beep(523,.12,"triangle",.07);
  }
  function startInvestigation() {
    if (phase !== "prologue") return;
    show("screen-game"); startAct(); beep(440,.1,"triangle",.055);
  }
  function spin() {
    if (phase !== "ready") return;
    phase = "spinning"; $("btnSpin").disabled = true;
    $("spinLabel").textContent = act === 3 ? "容疑者を選択中……" : "運に任せて捜査中……";
    $("spinSub").textContent = "探偵は何も考えていません。";
    $("reelStatus").innerHTML = "<i></i> SPINNING";
    reelPanel.classList.remove("waiting");
    reelPanel.classList.add("spinning"); beep(294,.11,"triangle",.07);
    // Each press independently selects one candidate from the current reel, then animates to it.
    const size=slots[act].length,target = randomInt(size), origin = pos;
    const travel = 16 + mod(target - mod(origin,size),size) + (act === 3 ? 8 : 0);
    const duration = reduced() ? 100 : act === 3 ? 2750 : 1700;
    const start = performance.now(), token = runId;
    lastTick = -1;
    function frame(now) {
      if (runId !== token || phase !== "spinning") return;
      const progress = Math.max(0,Math.min(1,(now-start)/duration));
      const ease = 1-Math.pow(1-progress,3.1);
      pos = origin + travel*ease;
      if (progress > .58) reelPanel.classList.add("slow");
      const concealFinal = act === 3 && progress >= .64;
      if (concealFinal) {
        reelPanel.classList.add("waiting");
        $("reelNumber").textContent = "—";
        $("reelName").textContent = "犯人は……";
      }
      drawReel(pos,!concealFinal);
      const tick = Math.floor(pos);
      if (!reduced() && tick !== lastTick && progress > .36) {
        beep(act === 3 ? 105+mod(tick,size)*12 : 360+mod(tick,size)*12,.045,"triangle",.022);
        lastTick = tick;
      }
      if (progress === 1) {
        pos = origin + travel; drawReel(pos,act !== 3); finishSpin(target);
      } else raf = requestAnimationFrame(frame);
    }
    if (reduced()) {
      pos = origin + travel; drawReel(pos); finishSpin(target);
    } else raf = requestAnimationFrame(frame);
  }
  function finishSpin(target) {
    if (phase !== "spinning") return;
    picks[act] = target;
    phase = "resolved";
    const item = slots[act][target];
    reelPanel.classList.remove("spinning","slow"); reelPanel.classList.add("locked");
    $("btnSpin").hidden = true;
    if (act === 3) {
      reelPanel.classList.add("waiting");
      $("reelStatus").innerHTML = "<i></i> DECIDED";
      $("reelNumber").textContent = "—"; $("reelName").textContent = "犯人は……";
      finalCutin(item,target);
    } else {
      $("reelStatus").innerHTML = "<i></i> LOCKED";
      $("reelNumber").textContent = fmt(target+1); $("reelName").textContent = item.name;
      renderProgress(); renderFile(); recordSound();
      const panel = $("slotResult");
      panel.className = "slot-result recorded";
      setSprite($("verdictArt"),item);
      $("verdictBadge").textContent = "記録完了 / FILE LOCKED";
      $("verdictTitle").textContent = item.name + " に決定";
      $("verdictQuote").textContent = "探偵「" + item.quote + "」";
      $("verdictNote").textContent = ASSISTANT_REMARKS[act][item.id];
      $("nextLabel").textContent = act === 2 ? "最終幕・犯人当てへ進む" : "次の幕・" + OPERATIONS[act+1].name + "へ";
      panel.hidden = false;
      panel.scrollIntoView({behavior:reduced()?"instant":"smooth",block:"nearest"});
    }
  }
  function finalCutin(item,target) {
    phase = "cutin";
    const token = runId, overlay = $("cutin");
    function reveal() {
      if (token !== runId) return;
      overlay.classList.remove("play","suspense","impact");
      reelPanel.classList.remove("waiting");
      $("reelStatus").innerHTML = "<i></i> LOCKED";
      $("reelNumber").textContent = fmt(target+1); $("reelName").textContent = item.name;
      renderProgress(); renderFile();
      setSprite($("accuseArt"),item);
      $("accuseWho").textContent = item.name; $("accuseQuote").textContent = "探偵「" + item.quote + "」";
      setSprite($("accuseReactionArt"),item);
      $("accuseAssistant").textContent = item.assistant;
      $("accusation").hidden = false; phase = "final";
      $("accusation").scrollIntoView({behavior:reduced()?"instant":"smooth",block:"nearest"});
    }
    if (reduced()) { recordSound(true); reveal(); }
    else {
      overlay.classList.add("play","suspense");
      beep(110,.23,"triangle",.06);
      beep(94,.3,"triangle",.045,.66);
      impactTimer = setTimeout(()=>{
        if (token !== runId) return;
        overlay.classList.remove("suspense");
        overlay.classList.add("impact");
        recordSound(true);
      },1400);
      cutinTimer = setTimeout(reveal,3200);
    }
  }
  function nextAct() {
    if (phase !== "resolved" || act >= 3) return;
    $("btnNext").disabled = true;
    act++; startAct(); beep(440,.08,"triangle",.055);
    window.scrollTo({top:0,behavior:reduced()?"instant":"smooth"});
  }
  // Results preserve the original three-axis scoring and base-8 combination indices.
  const comboIndex = arr => arr.reduce((n,v) => n*8+v,0);
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  function score() {
    const match = countMatches(), culpritHit = picks[3] === truth[3], idx = comboIndex(picks);
    return {
      match, culpritHit, denominator:roundDenominator(slots),
      sharp:clamp(15+match*12+(culpritHit?18:0)+(idx*7+truth[0]*3+truth[3])%16,5,100),
      maze:match===4?0:clamp(95-match*22-(culpritHit?10:0)+(idx*13+truth[1]*5)%11,0,100)
    };
  }
  function titleFor(s, selected = picks.map((n,i)=>slots[i][n])) {
    if (s.match===4) return ["1/"+(s.denominator??4096)+"を射抜いた神",s.denominator&&s.denominator!==4096?"完全一致・神への祈りが届いた":"奇跡の完全一致・今日の運気は宇宙最強"];
    const [evidence,trick,motive,culprit] = selected;
    // Full match always wins. In overlapping rare cases, use the listed order.
    if (culprit?.name==="宇宙人" && motive?.name==="プリンを食べたかった")
      return ["銀河系甘党ハンター","隠し称号・銀河を超えるプリン愛",true];
    if (evidence?.name==="キザな予告状" && trick?.name==="煙幕ドロン" && motive?.name==="名探偵と戦いたかった")
      return ["怪盗に憧れすぎた人","3つの怪盗要素が奇跡の合体・完全に頭の中が少年漫画",true];
    if (culprit?.name==="探偵の助手" && !s.culpritHit)
      return ["身内に厳しすぎる探偵","隠し称号・助手への疑いは一級品",true];
    if (s.match===3&&!s.culpritHit) return ["ほぼ名探偵、ただし冤罪","3つ一致・最後の最後で無実の人を指さした"];
    if (s.match===3) return ["もはやエスパー","3つ一致・推理してないのに怖いくらい当たる"];
    if (s.match===0) return ["現場を荒らしに来ただけの人","全外し・推理力ゼロ、自信だけは満点"];
    if (s.match===1&&s.culpritHit) return ["根拠ゼロの直感モンスター","犯人だけ的中・警察も困惑する謎の嗅覚"];
    if (s.culpritHit) return ["ノリで犯人を当てた人","2つ一致・理由は滅茶苦茶だが犯人だけは合ってる"];
    if (s.match===2) return ["雰囲気だけで食ってる人","2つ一致・それっぽい顔で半分外した"];
    return ["堂々たるデタラメ職人","1つ一致・根拠は無いが声だけはデカい"];
  }
  function resultBadgeText(s,rare) {
    if(s.match===4)return "完全一致";
    if(rare)return "隠し称号";
    return s.match===0?"全外し":s.match+"つ一致";
  }
  // This title is for the player's theory; the real case uses prologue.caseName.
  const incidentName = trick=>prologue.headline+"・"+trick.name+"事件";
  const solutionLine = ([evidence,trick,motive,culprit]) =>
    evidence.name+"が証拠だ。犯人は"+trick.name+"を使った。動機は「"+motive.name+"」と。そして……"+culprit.name+"、犯人はたぶんお前だ！";
  const SPECIAL_MOTIVES = {
    "2:5":"宇宙の果てまで噂が届く地球のプリン……それを味わうため、奴は光年を超えてやってきたのだ！",
    "2:0":"地球の法定通貨を欲しがる宇宙人。よほど母星の物価が高いに違いない！",
    "7:7":"『名探偵の隣でこっそり事件を起こしてみた』……そんな動画のサムネが目に浮かぶようだ！",
    "0:7":"完璧な礼儀作法の裏で、バズりを狙ってスマホを構えていたとは……恐るべき現代の執事だ！",
    "6:1":"羽振りの良さそうな顔をして、実は火の車だったのだ！ 社長の懐事情は私が一番よく知っている！",
    "4:5":"自分で作ればいいものを、あえて他人のプリンに手を出した……料理人の業は深い！"
  };
  const MOTIVE_LINES = [
    "遺産を巡る事情があった。",
    "返済のことで追い詰められていた。",
    "過去の出来事を割り切れずにいた。",
    "恋愛を巡る揉め事を抱えていた。",
    "何としても勝ちたかった。",
    "プリンへの愛が強すぎた。",
    "宿敵として認められることに夢中だった。",
    "一瞬でも世間の注目を集めたかった。",
    "退屈な時間を持て余していた。",
    "週の始まりが来るたびに憂鬱になっていた。",
    "自動ドアに気づいてもらえなかったことが、どうしても許せなかった。",
    "自分より影武者が注目されることに嫉妬していた。"
  ];
  function motiveText(culprit,motive) {
    return SPECIAL_MOTIVES[culprit.id+":"+motive.id] ||
      culprit.name+"の動機は「"+motive.name+"」。"+MOTIVE_LINES[motive.id];
  }
  // Reactions to the completed theory are separate from the final-act accusation.
  const SPECIAL_DEDUCTION_REACTIONS = {
    "6:1":"社長「なっ……！ 経理にも隠してる赤字を、なんでお前が知ってるんだ！ いや、犯人じゃないぞ！」",
    "2:5":"宇宙人「バレタカ……。チキュウノ カラメルソース、アレハ ギンガ系 サイコウ傑作ダ。」",
    "2:0":"宇宙人「ワレワレノ ホシ、イマ チョウ・インフレ ナノダ。エンヤス トカ イッテル バアイジャナイ。」",
    "7:7":"探偵の助手「いや、そんな炎上系みたいな企画やりませんよ！ そもそも私、SNSやってないですし！」",
    "0:7":"執事「恐れながら、私のアカウントは鍵付きでフォロワー3名でございます。」",
    "4:5":"料理人「プロだからこそ、他人の作ったプリンが気になっちまうんだよ！ ……いや、食ってねえけどな！」"
  };
  const DEDUCTION_REACTIONS = [
    "執事「見事なまでに根拠がございませんね。お茶でも飲んで落ち着かれては？」",
    "女優「脚本としては0点ね。もう少しマシな推理を書いてちょうだい。」",
    "宇宙人「チキュウノ メイタンテイ、コレデ ダイジョウブ ナノカ……？」",
    "メイド「えっ、今の全部カンですよね！？ 適当すぎませんか！？」",
    "料理人「あんたの推理、俺の賄いより雑だな！」",
    "運転手「ちょっと待ってくださいよ、そんな滅茶苦茶な言いがかりあります！？」",
    "社長「君、うちの会社に来ないか？ 根拠ゼロで言い切る度胸だけは一流だ。」",
    "探偵の助手「先生、もういい加減にしてください！ 私が犯人なわけないでしょう！」",
    "二足歩行の大根「……（無言で葉っぱを揺らしている）」",
    "遊園地の着ぐるみ「（無言で首を横に振りながら、大きくバツ印を作っている）」",
    "暴走したAI「ご指摘ありがとうございます！ ですが、あなたの推理は完全なハルシネーションです。他に何かお手伝いできることはありますか？」",
    "マッチョな妖精「チッ、バレたか……魔法は使ってない、全部プロテインの力だ。」"
  ];
  function deductionReaction(culprit,motive) {
    return SPECIAL_DEDUCTION_REACTIONS[culprit.id+":"+motive.id] || DEDUCTION_REACTIONS[culprit.id];
  }
  function finalAssistant(s,culprit) {
    if(culprit.id===7) return "……先生、今回は私が真犯人でした。でも次こそちゃんと推理してくださいね。";
    if(s.match===4) return "先生……全部合ってます。どうしよう、私まで先生を名探偵だと思ってしまいそうです。";
    if(s.culpritHit) return "犯人は合っていましたね。でも、推理の部分はもう一度やり直しましょう。";
    if(s.match>=2) return "途中までは惜しかったのに！ 最後の指さしで台無しにしないでください。";
    if(s.match===1) return "一つだけ合ってました。残りは全部、先生の創作です。";
    return "先生、真相と照らし合わせてみましたが、合っていたのは自信の量だけです！";
  }
  function showDeduction() {
    if (phase !== "final") return;
    phase = "deduction"; $("btnToResult").disabled = true;
    const selected = picks.map((n,i)=>slots[i][n]), [evidence,trick,motive,culprit]=selected;
    $("deductionScene").hidden=false; $("truthScene").hidden=true;
    $("truthRevealed").hidden=true; $("reportDetails").hidden=true;
    $("probabilityDetails").hidden=true; $("resultFineprint").hidden=true;
    $("btnRevealTruth").disabled=false;
    $("resultStory").replaceChildren();
    selected.forEach((chosen,i)=>{
      const card=node("div","story-card"), p=node("p","");
      card.style.setProperty("--reveal-delay",(i*.16)+"s");
      p.append(node("small","",OPERATIONS[i].name),document.createTextNode(chosen.name));
      card.append(sprite("",chosen),p); $("resultStory").append(card);
    });
    $("rCaseName").textContent=incidentName(trick);
    $("rSynopsis").textContent=solutionLine(selected);
    $("rMotive").textContent=motiveText(culprit,motive);
    $("rReaction").textContent=deductionReaction(culprit,motive);
    show("screen-result");
    beep(330,.1,"triangle",.045);
  }
  function revealTruth() {
    if (phase !== "deduction") return;
    phase = "truth-opening"; $("btnRevealTruth").disabled=true;
    $("deductionScene").hidden=true; $("truthScene").hidden=false;
    $("truthIntro").hidden=false; $("truthRevealed").hidden=true;
    window.scrollTo({top:0,behavior:"instant"});
    const token=runId;
    function reveal() {
      if(token!==runId||phase!=="truth-opening") return;
      phase="truth-revealed";
      const [evidence,trick,motive,culprit]=truth.map((n,i)=>slots[i][n]);
      $("truthCaseName").textContent=prologue.caseName;
      const chosenCulprit=slots[3][picks[3]];
      const s=score(), [title,sub,rare]=titleFor(s);
      $("truthDetails").replaceChildren();
      [evidence,trick,motive].forEach((actual,i)=>{
        const hit=picks[i]===truth[i], card=node("div","truth-detail reveal-step"+(hit?" correct":" incorrect"));
        card.style.setProperty("--reveal-delay",(i*.25)+"s");
        const copy=node("div","truth-detail-copy");
        copy.append(node("small","",OPERATIONS[i].name),node("strong","",actual.name),
          node("span","truth-detail-badge",hit?"✓ 一致":"× 不一致"));
        card.append(sprite("truth-detail-art",actual),copy);$("truthDetails").append(card);
      });
      setSprite($("resultPortrait"),culprit);
      $("resultPortrait").setAttribute("aria-label",culprit.name+"のイラスト");
      $("rWho").textContent=culprit.name;
      $("culpritVerdict").textContent=s.culpritHit?"真犯人を指さしていた！":"犯人を盛大に間違えた。";
      $("culpritVerdict").className="culprit-verdict "+(s.culpritHit?"correct":"incorrect");
      $("accusedComparison").textContent="探偵が指さしたのは「"+chosenCulprit.name+"」。";
      const story=TRUTH_CASES[prologue.name];
      $("truthOrigin").textContent=story.origin;
      $("truthEvidence").textContent=story.evidence;
      $("truthMotive").textContent=story.motive;
      $("culpritConfession").textContent=story.confession;
      $("truthOutcome").textContent=story.outcome;
      $("truthAssistant").textContent=finalAssistant(s,culprit);
      $("truthMatch").textContent=s.match+"/4";
      $("rShogo").textContent=title; $("rSub").textContent=sub;
      $("resultStamp").textContent=resultBadgeText(s,rare);
      $("resultStamp").classList.toggle("win",s.match===4);
      $("resultStamp").classList.toggle("rare",Boolean(rare));
      $("truthIntro").hidden=true; $("truthRevealed").hidden=false;
      if(reduced()) showResult();
      else reportTimer=setTimeout(()=>{if(token===runId)showResult();},2100);
    }
    if(reduced()) reveal();
    else {
      beep(147,.18,"triangle",.055);
      beep(110,.24,"triangle",.045,.45);
      truthTimer=setTimeout(reveal,1100);
    }
  }
  function renderResultScores(s) {
    $("scoreBars").replaceChildren();
    [["真相への近さ",s.match*25,s.match+"/4"],["推理の冴え",s.sharp,String(s.sharp)],["迷宮入り度",s.maze,String(s.maze)]].forEach(([label,value,num]) => {
      const row = node("div","score-bar"), track = node("div","score-track"), fill = node("div","score-fill");
      track.append(fill); row.append(node("p","",label),node("b","",num),track); $("scoreBars").append(row);
      requestAnimationFrame(() => {fill.style.width = value+"%";});
    });
  }
  function renderTruth() {
    const table = $("truthTable"); table.replaceChildren();
    const head = node("div","truth-row head");
    ["項目","あなた","真相",""].forEach(t => head.append(node("span","",t))); table.append(head);
    OPERATIONS.forEach((op,i) => {
      const row = node("div","truth-row"), hit = picks[i]===truth[i];
      row.append(node("span","truth-label",op.name),node("span","",slots[i][picks[i]].name),node("span","",slots[i][truth[i]].name),node("span","judge"+(hit?" hit":""),hit?"✓":"×"));
      table.append(row);
    });
  }
  function renderHistory() {
    const list = $("casebookList"); list.replaceChildren();
    history.slice().reverse().forEach(entry => {
      const row=node("div","history-row"), text=node("div","history-text");
      text.append(node("b","",entry.caseName),node("small","","証拠："+entry.evidence+"／トリック："+entry.trick),node("small","","動機："+entry.motive+"／犯人："+entry.culprit.name),node("small","",entry.title));
      if(entry.denominator!==4096)text.append(node("small","","的中確率 1/"+entry.denominator));
      row.append(sprite("",entry.culprit),text,node("strong","",entry.match+"/4一致"));list.append(row);
    });
  }
  function canonicalGameUrl() {
    const url=new URL(location.href);
    if (["http:","https:"].includes(url.protocol))
      url.pathname=url.pathname.replace(/\/(?:index|detective4096-deluxe)\.html$/i,"/");
    return url;
  }
  function normalizeGameAddress() {
    const url=canonicalGameUrl();
    if(url.href!==location.href){
      try{window.history.replaceState(window.history.state,"",url.href);}catch(_){/* The game still works without URL rewriting. */}
    }
  }
  function publicShareUrl() {
    // Never put a local file path or a loopback preview address in a public post.
    const url=canonicalGameUrl();
    const host=url.hostname.toLowerCase();
    if (!["http:","https:"].includes(url.protocol) || host==="localhost" ||
        host.endsWith(".localhost") || /^127\./.test(host) ||
        host==="0.0.0.0" || host==="[::1]") return "";
    url.hash=""; url.search="";
    return url.href;
  }
  const GAME_TITLE="犯人は、たぶんお前だ！";
  const GAME_HASHTAG="#犯人はたぶんお前だ";
  // X's normal post limit is weighted: Japanese is generally two units and a URL
  // takes 23 units. Our generated copy uses no emoji sequences or embedded URLs.
  function shareTextWeight(text) {
    return Array.from(text.normalize("NFC")).reduce((sum,char)=>{
      const code=char.codePointAt(0);
      return sum+(code<=4351||(code>=8192&&code<=8205)||(code>=8208&&code<=8223)||(code>=8242&&code<=8247)?1:2);
    },0);
  }
  function buildShareText(caseName,selected,s,title) {
    const url=publicShareUrl();
    const summary=solutionLine(selected),result=s.match+"/4一致",odds="1/"+(s.denominator??4096);
    const suffix="・"+selected[1].name+"事件";
    // If the longest combinations run out of room, remove the duplicated trick
    // from the heading only; the full trick and all four choices stay in the summary.
    const shortCaseName=caseName.endsWith(suffix)?caseName.slice(0,-suffix.length)+"事件":caseName;
    const formats=[
      ["私の推理『"+caseName+"』",summary,"","結果："+result+"【称号："+title+"】",odds+"の真相、誰か当ててくれ…！",GAME_HASHTAG],
      ["『"+caseName+"』",summary,result+"【"+title+"】",odds,GAME_HASHTAG],
      [caseName,summary,result+" "+title,odds,GAME_HASHTAG],
      [shortCaseName,summary,result+" "+title,odds,GAME_HASHTAG]
    ].map(lines=>lines.join("\n"));
    const text=formats.find(copy=>shareTextWeight(copy)+(url?24:0)<=280)||formats[formats.length-1];
    return text+(url?" "+url:"");
  }
  function resetReportShare() {
    if (reportImageUrl) URL.revokeObjectURL(reportImageUrl);
    reportImageUrl=null; reportFile=null; reportFilename="";
    const preview=$("reportPreview");
    preview.hidden=true; preview.removeAttribute("src");
    $("reportImageLoading").hidden=false;
    $("reportImageLoading").textContent="報告書画像を作成中……";
    $("nativeShareActions").hidden=true;
    $("fallbackShareActions").hidden=false;
    $("btnSaveReport").disabled=true; $("btnShareReport").disabled=false;
    $("reportShareHelp").textContent="画像を準備しています。";
    $("reportShareStatus").textContent="";
  }
  function embeddedReportAtlases() {
    // file:// images can be painted but cannot be exported by Canvas in some
    // browsers. Use byte-identical, local data URLs in that environment only.
    if (window.__detectiveReportAtlases) return Promise.resolve(window.__detectiveReportAtlases);
    if (!embeddedAtlasesPromise) {
      embeddedAtlasesPromise=new Promise((resolve,reject)=>{
        const script=document.createElement("script");
        script.src="assets-detective/report-atlases.js";
        script.onload=()=>{
          script.remove();
          const data=window.__detectiveReportAtlases;
          if(data)resolve(data);else reject(new Error("Missing local report images"));
        };
        script.onerror=()=>{script.remove();reject(new Error("Unable to load local report images"));};
        document.head.append(script);
      }).catch(error=>{embeddedAtlasesPromise=null;throw error;});
    }
    return embeddedAtlasesPromise;
  }
  function loadReportAtlas(sheet) {
    if (!reportAtlasCache.has(sheet)) {
      const promise=(async()=>{
        const src=location.protocol==="file:"?(await embeddedReportAtlases())[sheet]:"assets-detective/"+sheet+".jpg";
        if (!src) throw new Error("Missing atlas: "+sheet);
        return new Promise((resolve,reject)=>{
          const img=new Image();
          img.onload=()=>resolve(img);
          img.onerror=()=>reject(new Error("Unable to load atlas: "+sheet));
          img.src=src;
        });
      })().catch(error=>{reportAtlasCache.delete(sheet);throw error;});
      reportAtlasCache.set(sheet,promise);
    }
    return reportAtlasCache.get(sheet);
  }
  const REPORT_SANS='"Yu Gothic","Hiragino Kaku Gothic ProN","Meiryo",sans-serif';
  const REPORT_SERIF='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
  function reportText(ctx,text,x,y,width,size,color,align="left",family=REPORT_SANS,weight=900) {
    ctx.textAlign=align; ctx.textBaseline="middle";
    let fontSize=size;
    ctx.font=weight+" "+fontSize+"px "+family;
    while(ctx.measureText(text).width>width && fontSize>16) {
      fontSize--;ctx.font=weight+" "+fontSize+"px "+family;
    }
    ctx.fillStyle=color;
    ctx.fillText(text,x,y,width);
  }
  // Bevelled brass outlines echo the printed case-file ornaments in the game.
  function reportFramePath(ctx,x,y,w,h,cut=7) {
    ctx.beginPath();
    ctx.moveTo(x+cut,y);ctx.lineTo(x+w-cut,y);ctx.lineTo(x+w,y+cut);
    ctx.lineTo(x+w,y+h-cut);ctx.lineTo(x+w-cut,y+h);ctx.lineTo(x+cut,y+h);
    ctx.lineTo(x,y+h-cut);ctx.lineTo(x,y+cut);ctx.closePath();
  }
  function reportAtlasCell(img,item) {
    const cols=item.cols||4,rows=item.rows;
    const x=Math.round(img.naturalWidth*item.col/cols),y=Math.round(img.naturalHeight*item.row/rows);
    return [x,y,Math.round(img.naturalWidth*(item.col+1)/cols)-x,
      Math.round(img.naturalHeight*(item.row+1)/rows)-y];
  }
  function drawReportPlaceholder(ctx,x,y,size,operation,gold,cream) {
    const bg=ctx.createLinearGradient(x,y,x+size,y+size);
    bg.addColorStop(0,"#294145");bg.addColorStop(1,"#102126");
    ctx.fillStyle=bg;ctx.fillRect(x,y,size,size);
    ctx.strokeStyle="#9b8255";ctx.lineWidth=1.5;reportFramePath(ctx,x+9,y+9,size-18,size-18,8);ctx.stroke();
    ctx.strokeStyle="#9b825566";ctx.strokeRect(x+15,y+15,size-30,size-30);
    reportText(ctx,operation.en,x+size/2,y+33,size-30,15,gold,"center",REPORT_SERIF,700);
    reportText(ctx,"?",x+size/2,y+size*.48,size-30,74,gold,"center",REPORT_SERIF);
    reportText(ctx,"画像準備中",x+size/2,y+size-35,size-30,19,cream,"center");
  }
  function reportOrnateBorder(ctx,gold) {
    const brass=ctx.createLinearGradient(0,12,0,618);
    brass.addColorStop(0,"#f0cb83");brass.addColorStop(.5,"#af854d");brass.addColorStop(1,"#e6bf79");
    ctx.strokeStyle=brass;ctx.lineWidth=4;ctx.strokeRect(15,15,1170,600);
    ctx.lineWidth=1.3;ctx.strokeRect(24,24,1152,582);
    // Mirrored corner flourishes give the frame an engraved, Art Deco finish.
    for(const [x,y,dx,dy] of [[25,25,1,1],[1175,25,-1,1],[25,605,1,-1],[1175,605,-1,-1]]) {
      ctx.save();ctx.translate(x,y);ctx.scale(dx,dy);
      ctx.lineWidth=2;ctx.strokeStyle=gold;ctx.lineJoin="round";
      ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(0,12);ctx.quadraticCurveTo(16,12,12,0);ctx.lineTo(35,0);ctx.stroke();
      ctx.beginPath();ctx.moveTo(3,22);ctx.quadraticCurveTo(22,22,22,3);ctx.stroke();
      ctx.beginPath();ctx.moveTo(5,5);ctx.lineTo(12,8);ctx.lineTo(8,12);ctx.closePath();ctx.fillStyle=gold;ctx.fill();
      ctx.restore();
    }
  }
  function drawReportHeader(ctx,scene,trick,sceneImage,gold,cream,denominator) {
    // Use this case's existing setting illustration, fading into the dark title area.
    if(sceneImage) {
      const [sx,sy,sw,sh]=reportAtlasCell(sceneImage,scene);
      const x=650,y=24,w=396,h=153,cropH=sw*h/w;
      ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
      ctx.drawImage(sceneImage,sx,sy+(sh-cropH)*.35,sw,cropH,x,y,w,h);
      ctx.fillStyle="#071d2244";ctx.fillRect(x,y,w,h);
      const fade=ctx.createLinearGradient(x,y,x+190,y);
      fade.addColorStop(0,"#14262a");fade.addColorStop(.65,"#14262a88");fade.addColorStop(1,"#14262a00");
      ctx.fillStyle=fade;ctx.fillRect(x,y,w,h);
      // The shifted illustration ends behind the probability badge; feather its
      // right edge as well so the seam above the badge is not visible.
      const rightFade=ctx.createLinearGradient(x+w-76,y,x+w,y);
      rightFade.addColorStop(0,"#111e2300");rightFade.addColorStop(1,"#111e23");
      ctx.fillStyle=rightFade;ctx.fillRect(x+w-76,y,76,h);
      const bottom=ctx.createLinearGradient(x,y+92,x,y+h);
      bottom.addColorStop(0,"#14262a00");bottom.addColorStop(1,"#14262a");
      ctx.fillStyle=bottom;ctx.fillRect(x,y,w,h);ctx.restore();
    }
    // File-number pennant and hand-drawn magnifying glass.
    ctx.fillStyle="#0c2024";ctx.strokeStyle=gold;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(92,31);ctx.lineTo(365,31);ctx.lineTo(376,43);ctx.lineTo(365,55);ctx.lineTo(92,55);ctx.closePath();ctx.fill();ctx.stroke();
    reportText(ctx,"CASE REPORT / FILE No. "+fmt(scene.id+1),105,43,253,16,gold,"left",REPORT_SERIF,700);
    ctx.save();ctx.lineCap="round";ctx.strokeStyle="#d3a85e";ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(65,55);ctx.lineTo(50,72);ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle="#f2d18e";ctx.fillStyle="#172e32";
    ctx.beginPath();ctx.arc(77,43,15,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle="#90734a";ctx.lineWidth=1;ctx.beginPath();ctx.arc(77,43,11,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#c0d2c2aa";ctx.lineWidth=2;ctx.beginPath();ctx.arc(77,43,9,Math.PI*1.05,Math.PI*1.55);ctx.stroke();ctx.restore();
    // Probability badge in the upper-right header, above the prologue ribbon.
    const bx=959,by=49,bw=198,bh=73;
    ctx.fillStyle="#0c2024";ctx.strokeStyle=gold;ctx.lineWidth=2;
    reportFramePath(ctx,bx,by,bw,bh,10);ctx.fill();ctx.stroke();
    ctx.strokeStyle="#a6864f";ctx.lineWidth=1;
    reportFramePath(ctx,bx+4,by+4,bw-8,bh-8,7);ctx.stroke();
    reportText(ctx,"的中確率",bx+bw/2,by+19,bw-42,18,cream,"center",REPORT_SERIF,700);
    reportText(ctx,"1/"+denominator.toLocaleString("en-US"),bx+bw/2,by+47,bw-48,35,gold,"center",REPORT_SERIF);
    // Small engraved star ornaments on either side of the odds.
    ctx.fillStyle=gold;
    for(const starX of [bx+16,bx+bw-16]){
      const starY=by+43;
      ctx.beginPath();ctx.moveTo(starX,starY-7);ctx.quadraticCurveTo(starX+1,starY-1,starX+5,starY);
      ctx.quadraticCurveTo(starX+1,starY+1,starX,starY+7);ctx.quadraticCurveTo(starX-1,starY+1,starX-5,starY);
      ctx.quadraticCurveTo(starX-1,starY-1,starX,starY-7);ctx.fill();
    }
    // Separate the large setting name from the randomly selected trick, without changing the case name elsewhere.
    const headline=scene.headline,subtitle=trick+"事件";
    const measure=(str,size)=>{ctx.font="900 "+size+"px "+REPORT_SERIF;return ctx.measureText(str).width;};
    let stageSize=46,trickSize=31,stageW=measure(headline,stageSize),trickW=measure(subtitle,trickSize);
    while(stageW+trickW+46>850&&stageSize>30) {
      stageSize--;trickSize=Math.max(20,Math.round(stageSize*31/48));
      stageW=measure(headline,stageSize);trickW=measure(subtitle,trickSize);
    }
    const titleX=65,dividerX=titleX+stageW+23;
    reportText(ctx,headline,titleX,99,stageW+2,stageSize,cream,"left",REPORT_SERIF);
    ctx.strokeStyle=gold;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(dividerX,80);ctx.lineTo(dividerX,118);ctx.stroke();
    reportText(ctx,subtitle,dividerX+23,100,trickW+2,trickSize,cream,"left",REPORT_SERIF);
    // Dedicated gold prologue tab and full-width synopsis ribbon.
    const x=43,y=129,w=1114,h=45,tab=155;
    reportFramePath(ctx,x,y,w,h,7);ctx.fillStyle="#0f2024";ctx.fill();
    ctx.save();ctx.clip();
    const metal=ctx.createLinearGradient(0,y,0,y+h);
    metal.addColorStop(0,"#edcb84");metal.addColorStop(.47,"#c69a54");metal.addColorStop(1,"#ac8047");
    ctx.fillStyle=metal;ctx.fillRect(x,y,tab,h);ctx.restore();
    ctx.strokeStyle=gold;ctx.lineWidth=2;reportFramePath(ctx,x,y,w,h,7);ctx.stroke();
    ctx.strokeRect(x+8,y+4,tab-13,h-8);
    reportText(ctx,"PROLOGUE",x+tab/2,y+12,tab-24,17,"#172629","center",REPORT_SERIF,700);
    reportText(ctx,"事件概要",x+tab/2,y+31,tab-24,19,"#172629","center",REPORT_SERIF);
    ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+tab+10,y+9);ctx.lineTo(x+tab+10,y+h-9);ctx.stroke();
    reportText(ctx,scene.cardPrologue,x+tab+23,y+h/2, w-tab-37,24,cream,"left",REPORT_SERIF,900);
  }
  function drawReportCard(canvas,selected,scene,s,titleInfo,images,sceneImage) {
    canvas.width=1200;canvas.height=630;
    const ctx=canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is unavailable");
    const [title,,rare]=titleInfo, gold="#e9be73", cream="#f4e7c7";
    const bg=ctx.createLinearGradient(0,0,1200,630);
    bg.addColorStop(0,"#1d3436");bg.addColorStop(.48,"#14262a");bg.addColorStop(1,"#0d161b");
    ctx.fillStyle=bg;ctx.fillRect(0,0,1200,630);
    // Fine printed-poster texture, without consuming any of the game's random draws.
    ctx.fillStyle="#eac98512";
    for(let y=9;y<630;y+=12)for(let x=9;x<1200;x+=12)ctx.fillRect(x,y,1,1);
    const denominator=s.denominator??4096;
    drawReportHeader(ctx,scene,selected[1].name,sceneImage,gold,cream,denominator);
    const cardW=268, cardH=285, artSize=208, left=43, gap=13, top=183;
    selected.forEach((item,i)=>{
      const x=left+i*(cardW+gap);
      const panel=ctx.createLinearGradient(x,top,x+cardW,top+cardH);
      panel.addColorStop(0,i===3?"#402a27":"#173135");
      panel.addColorStop(1,i===3?"#302423":"#10252a");ctx.fillStyle=panel;
      ctx.fillRect(x,top,cardW,cardH);
      ctx.strokeStyle="#cfab70";ctx.lineWidth=2;ctx.strokeRect(x,top,cardW,cardH);
      ctx.strokeStyle="#f2d09435";ctx.lineWidth=1;ctx.strokeRect(x+4,top+4,cardW-8,cardH-8);
      reportText(ctx,fmt(i+1)+" / "+OPERATIONS[i].name,x+14,top+19,cardW-28,23,gold);
      const img=images[i],artX=x+(cardW-artSize)/2, artY=top+39;
      if(img)ctx.drawImage(img,...reportAtlasCell(img,item),artX,artY,artSize,artSize);
      else drawReportPlaceholder(ctx,artX,artY,artSize,OPERATIONS[i],gold,cream);
      ctx.lineWidth=1.4;ctx.strokeStyle="#c3a66a";ctx.strokeRect(artX,artY,artSize,artSize);
      if(item.name==="月曜日をこの世から消したかった") {
        reportText(ctx,"月曜日をこの世から",x+cardW/2,top+cardH-28,cardW-22,17,cream,"center");
        reportText(ctx,"消したかった",x+cardW/2,top+cardH-13,cardW-22,17,cream,"center");
      } else reportText(ctx,item.name,x+cardW/2,top+cardH-21,cardW-22,25,cream,"center");
    });
    ctx.fillStyle="#101e21";ctx.strokeStyle="#dbb676";ctx.lineWidth=2.5;
    reportFramePath(ctx,43,483,1113,111,7);ctx.fill();ctx.stroke();
    reportText(ctx,"一致数",62,505,221,19,"#d6c39c");
    reportText(ctx,s.match+"/4 一致",62,555,225,48,gold);
    ctx.strokeStyle="#7d7359";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(303,497);ctx.lineTo(303,577);ctx.stroke();
    reportText(ctx,"称号",325,505,605,19,"#d6c39c");
    reportText(ctx,title,325,553,610,39,cream,"left",REPORT_SERIF);
    const badge=resultBadgeText(s,rare);
    ctx.fillStyle=s.match===4?"#625226":rare?"#762e27":"#48382d";
    ctx.fillRect(957,496,180,34);
    ctx.strokeStyle=rare?"#e49b75":"#af9362";ctx.strokeRect(957,496,180,34);
    reportText(ctx,badge,1047,514,164,20,cream,"center");
    reportText(ctx,"CASE REPORT / 1 IN "+denominator,1137,544,205,13,"#d6c39c","right");
    reportText(ctx,GAME_HASHTAG,1137,569,205,21,gold,"right");
    reportOrnateBorder(ctx,gold);
  }
  function canShareReport(file) {
    try {
      return Boolean(file && typeof navigator.share==="function" &&
        typeof navigator.canShare==="function" && navigator.canShare({files:[file]}));
    } catch (_) { return false; }
  }
  function showReportShareMode(native) {
    $("nativeShareActions").hidden=!native;
    $("fallbackShareActions").hidden=native;
    $("btnSaveReport").disabled=!reportImageUrl;
    $("reportShareHelp").textContent=native
      ?"共有メニューでXを選んでください。画像は長押しでも保存できます。"
      :"報告書画像を保存し、Xの投稿画面で添付してください。スマホでは長押しでも保存できます。";
  }
  async function prepareReportCard(selected,caseName,scene,s,titleInfo) {
    const token=runId;
    $("reportShareHeading").textContent=s.match===4?"今回の名推理を披露する":"今回の迷推理を晒す";
    $("shareReportLabel").textContent=s.match===4?"この名推理をXで披露する":"この迷推理をXで晒す";
    const current=()=>token===runId&&phase==="result";
    try {
      const [images,sceneImage]=await Promise.all([
        Promise.all(selected.map(item=>item.sheet?loadReportAtlas(item.sheet).catch(()=>null):null)),
        loadReportAtlas(scene.sheet).catch(()=>null)
      ]);
      if (!current()) return;
      const canvas=document.createElement("canvas");
      drawReportCard(canvas,selected,scene,s,titleInfo,images,sceneImage);
      const blob=await new Promise((resolve,reject)=>{
        canvas.toBlob(result=>result?resolve(result):reject(new Error("Unable to create PNG")),"image/png");
      });
      if (!current()) return;
      reportFilename=GAME_TITLE+"_"+caseName.replace(/[<>:"/\\|?*]/g,"-")+".png";
      reportImageUrl=URL.createObjectURL(blob);
      // The downloadable Blob still works in browsers without a File constructor.
      reportFile=null;
      if (typeof File==="function") {
        try { reportFile=new File([blob],reportFilename,{type:"image/png"}); } catch (_) { /* Use download fallback. */ }
      }
      const preview=$("reportPreview");
      preview.alt=caseName+"の報告書画像。"+scene.cardPrologue+" 的中確率1/"+(s.denominator??4096)+"、"+s.match+"/4一致、称号 "+titleInfo[0];
      preview.src=reportImageUrl;preview.hidden=false;
      $("reportImageLoading").hidden=true;
      showReportShareMode(canShareReport(reportFile));
    } catch (_) {
      if (!current())return;
      $("reportImageLoading").textContent="報告書画像を作成できませんでした";
      $("reportShareHelp").textContent="画像なしでも、Xで投稿文を共有できます。";
      $("reportShareStatus").textContent="画像の読み込みに失敗しました。再プレイしてお試しください。";
      $("btnSaveReport").disabled=true;
    }
  }
  function saveReportImage() {
    if(!reportImageUrl)return;
    const link=document.createElement("a");
    link.href=reportImageUrl;link.download=reportFilename;
    document.body.append(link);link.click();link.remove();
    $("reportShareStatus").textContent="報告書画像のダウンロードを開始しました。";
  }
  async function shareReportImage() {
    if(!canShareReport(reportFile)) {
      showReportShareMode(false);return;
    }
    const token=runId, file=reportFile, text=$("shareText").value;
    $("btnShareReport").disabled=true;
    try {
      await navigator.share({files:[file],text});
    } catch (error) {
      if(token!==runId||phase!=="result")return;
      if(error?.name!=="AbortError") {
        showReportShareMode(false);
        $("reportShareStatus").textContent="画像付き共有が開けませんでした。画像を保存してXに添付してください。";
      }
    } finally {
      if(token===runId&&phase==="result")$("btnShareReport").disabled=false;
    }
  }
  function showResult() {
    if (phase !== "truth-revealed") return;
    phase = "result";
    const selected = picks.map((n,i) => slots[i][n]), [evidence,trick,motive,culprit]=selected;
    const s=score(), titleInfo=titleFor(s,selected), [title]=titleInfo;
    $("reportDetails").hidden=false;
    $("probabilityDetails").hidden=false; $("resultFineprint").hidden=false;
    $("prayerResultNote").hidden=s.denominator===4096;
    $("prayerResultNote").textContent="今回は祈りで候補を絞り、的中確率は1/"+s.denominator+"でした。確率が変わるのはこのゲーム内だけです。実際のくじの当せん確率は変わりません。以下は祈らない場合の確率です。";
    renderResultScores(s); renderTruth();
    const caseName=incidentName(trick);
    history.push({culprit,caseName,evidence:evidence.name,trick:trick.name,motive:motive.name,title,match:s.match,denominator:s.denominator});renderHistory();
    const share=buildShareText(caseName,selected,s,title);
    $("shareText").value=share;$("btnX").href="https://twitter.com/intent/tweet?text="+encodeURIComponent(share);
    $("copyStatus").textContent="";$("btnCopy").textContent="コピー";
    prepareReportCard(selected,caseName,prologue,s,titleInfo);
    if(s.match>=3) [523,659,784,1047].forEach((hz,i)=>beep(hz,.25,"sine",.06,i*.12));
  }
  async function copyShare() {
    try {
      if (!navigator.clipboard) throw Error("Unavailable");
      await navigator.clipboard.writeText($("shareText").value);
    } catch (_) {
      $("shareText").focus();$("shareText").select();
      if (!document.execCommand("copy")) {
        $("copyStatus").textContent="テキストを選択しました。コピーしてください。";return;
      }
    }
    $("copyStatus").textContent="コピーしました。";
    $("btnCopy").textContent="完了";
    setTimeout(()=>{$("btnCopy").textContent="コピー";},1800);
  }
  $("btnStart").addEventListener("click",startGame);
  $("btnPray").addEventListener("click",pray);
  $("btnInvestigate").addEventListener("click",startInvestigation);
  $("btnSpin").addEventListener("click",spin);
  $("btnNext").addEventListener("click",nextAct);
  $("btnToResult").addEventListener("click",showDeduction);
  $("btnRevealTruth").addEventListener("click",revealTruth);
  $("btnRetry").addEventListener("click",startGame);
  $("btnToTop").addEventListener("click",()=>{phase="top";resetReportShare();show("screen-top");});
  $("btnCopy").addEventListener("click",copyShare);
  $("btnSaveReport").addEventListener("click",saveReportImage);
  $("btnShareReport").addEventListener("click",shareReportImage);
  $("btnHelp").addEventListener("click",()=>{$("helpDialog").showModal();});
  $("btnCloseHelp").addEventListener("click",()=>{$("helpDialog").close();});
  $("helpDialog").addEventListener("click",e=>{if(e.target===$("helpDialog")) $("helpDialog").close();});
  createPreviews(); createReel();
  normalizeGameAddress();
  document.querySelectorAll(".assistant-avatar").forEach(el=>setSprite(el,POOLS[3][7]));
})();
