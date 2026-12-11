```mermaid
flowchart TD
Start[一覧] -->Nen
Nen[年合経費] -->Tsuki[月合計費]
Tsuki -->Hiniti[出費日]
Start -->出費日追加
Nen -->Start
Tsuki -->Nen
Hiniti -->Tsuki
Tsuki -->Start
Hiniti -->Start
```