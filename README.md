# 犯人は、たぶんお前だ！

運だけで事件の真相を当てる、スマホ・PC対応の無料ブラウザゲームです。

8種類の事件を舞台に、証拠・トリック・動機・犯人の4項目を抽選します。通常の完全一致確率は1/4096。プロローグの「神に祈って確率を上げる」で、ゲーム内の確率を最大1/16まで変更できます。

## 起動方法

`index.html` または `detective4096-deluxe.html` をブラウザで開いてください。サーバー、アカウント登録、外部ライブラリは不要です。

GitHub Pagesで公開する場合は、リポジトリの **Settings → Pages** で `main` ブランチのルート (`/`) を公開元に設定します。

## ファイル構成

- `index.html` — 公開サイトの入口
- `detective4096-deluxe.html` — ゲーム本体
- `assets-detective/game.js` — 抽選、シナリオ、結果画像生成、共有
- `assets-detective/game.css` — レトロ推理ポスター調のUI
- `assets-detective/*.jpg` — ゲーム用イラストアトラス
- `assets-detective/report-atlases.js` — ローカルファイル環境での結果画像生成用素材

ゲームの結果は実際のくじの当せんを意味するものではありません。
