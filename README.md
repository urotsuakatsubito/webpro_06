# webpro_06 くらしノート

家計簿，マーク，PCショートカットキーの3つの記録システムを，Node.js・Express・EJSで実装した．

## 起動

Node.js 24系とnpmを用意し，このREADMEがあるディレクトリで実行する．

```sh
npm ci
npm test
npm start
```

ブラウザで [ホーム](http://localhost:8080/) を開く．終了はターミナルで Ctrl + C を押す．
記録は同じサーバーの利用者で共有し，サーバーを再起動すると初期値に戻る．

| システム | 機能 |
| --- | --- |
| [家計簿](http://localhost:8080/kakeibo) | 支出の記録，年・月・日別の集計と明細表示 |
| [マーク](http://localhost:8080/mark) | 洗濯表示・道路標識などの図記号と意味の記録，分類別の検索 |
| [PCショートカットキー](http://localhost:8080/shortcut) | Windows・macOSの操作名とキーの記録，検索と別OSの操作の比較 |

## 仕様書

- [利用者用仕様書](user.md) に，画面例と一覧・詳細・追加・変更・削除の手順を示す．
- [管理者用仕様書](admin.md) に，インストール，起動・停止，動作確認とトラブルへの対処を示す．
- [開発者用仕様書](spec.md) に，構成，データ構造，URLとHTTPメソッド，入力規則，エラー時の処理を示す．
- [全体のページ遷移図](page_move.md) と [家計簿のページ遷移図](kakeibo_move.md) はMermaidで記述した．

[レポート概要](report.md) ｜ [作業一覧](tasks.md) ｜ [テスト](test/system.test.js)
