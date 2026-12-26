# くらしノートのページ遷移

[開発者用仕様書](spec.md) ｜ [家計簿のページ遷移](kakeibo_move.md)

## 起動画面

```mermaid
flowchart TD
    Home[ホーム] --> Expense[家計簿]
    Home --> Mark[マーク一覧]
    Home --> Shortcut[ショートカットキー一覧]
```

どの画面からでも，左上の「くらしノート」でホームに戻れる．上部のメニューから各システムに直接移動できる．

## マークとショートカットキー

```mermaid
flowchart TD
    List[一覧] -->|検索・絞り込み解除| List
    List -->|追加| Add[追加画面]
    Add -->|キャンセル| List
    Add -->|登録| Detail[詳細]
    List -->|記録を選択| Detail
    Detail -->|一覧に戻る| List
    Detail -->|関連する記録| Detail
    Detail -->|変更| Edit[変更画面]
    Edit -->|変更を保存・キャンセル| Detail
    Detail -->|削除| Confirm{削除の確認}
    Confirm -->|OK| List
    Confirm -->|キャンセル| Detail
```

マークは分類，ショートカットキーはOSで絞り込む．詳細では，マークは同じ分類の別の記録を，ショートカットキーは別のOSで同じ操作名の記録を表示する．

## 入力と削除

3システムとも，追加・変更の入力エラーでは同じフォームに留まる．削除の確認はブラウザのダイアログで行う．キャンセル時には削除のリクエストを送らない．
