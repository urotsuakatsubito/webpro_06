"use strict";

const systems = ["Windows", "macOS"];
const shortcuts = [
    {
        id: 1, name: "元に戻す", os: "Windows", keys: "Ctrl + Z",
        detail: "直前の編集を取り消します。誤って消した文章を戻すときにも使えます。"
    },
    {
        id: 2, name: "コピー", os: "Windows", keys: "Ctrl + C",
        detail: "選択した文字やファイルをクリップボードにコピーします。"
    },
    {
        id: 3, name: "貼り付け", os: "Windows", keys: "Ctrl + V",
        detail: "コピーまたは切り取りをした内容を、カーソルの位置に貼り付けます。"
    },
    {
        id: 4, name: "画面の一部を撮影", os: "Windows", keys: "Windows + Shift + S",
        detail: "画面の切り取りを起動します。範囲を選ぶと画像がクリップボードに入ります。"
    },
    {
        id: 5, name: "元に戻す", os: "macOS", keys: "Command + Z",
        detail: "直前の編集を取り消します。Commandはキーボードの⌘のキーです。"
    },
    {
        id: 6, name: "コピー", os: "macOS", keys: "Command + C",
        detail: "選択した文字やファイルをクリップボードにコピーします。"
    },
    {
        id: 7, name: "貼り付け", os: "macOS", keys: "Command + V",
        detail: "コピーまたは切り取りをした内容を、カーソルの位置に貼り付けます。"
    },
    {
        id: 8, name: "画面の一部を撮影", os: "macOS", keys: "Shift + Command + 4",
        detail: "ポインタが十字に変わります。撮影する範囲をドラッグして離すと画像が保存されます。"
    }
];

module.exports = { systems, shortcuts };
