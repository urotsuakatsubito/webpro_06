# 家計簿のページ遷移

[開発者用仕様書](spec.md) ｜ [全体のページ遷移](page_move.md)

```mermaid
flowchart TD
    Home[ホーム] --> Top[家計簿・最近の支出]
    Top --> Year[年一覧]
    Year -->|年を選択| Month[月一覧]
    Month -->|月を選択| Day[日一覧]
    Day -->|日を選択| Detail[選んだ日の明細と合計]
    Top -->|今年| Month
    Top -->|今月| Day
    Top -->|支出日を選択| Detail
    Top -->|すべての支出を編集| List[支出一覧]
    List -->|支出日を選択| Detail
    Top --> Add[支出の追加]
    Detail -->|同じ日付で追加| Add
    Add -->|登録| Detail
    Add -->|キャンセル| Top
    Detail -->|変更| Edit[支出の変更]
    List -->|変更| Edit
    Edit -->|変更を保存| Detail
    Edit -->|キャンセル| List
    Detail -->|削除| Confirm{削除の確認}
    List -->|削除| Confirm
    Confirm -->|OK| List
    Confirm -->|キャンセル| Stay[元の画面に留まる]
```

年・月・日一覧と支出一覧にも「支出を追加」がある．支出日の入力値は当日で，明細から追加したときだけ表示中の日付になる．
日付を変更して保存した場合は，変更後の日付の明細を開く．
月一覧からは年一覧に，日一覧と明細からは上位の一覧に戻れる．
