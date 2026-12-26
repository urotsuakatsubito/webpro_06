"use strict";

const icons = {
    tag: "タグ",
    wash40: "洗濯おけ（40℃）",
    noWash: "家庭洗濯禁止",
    noBleach: "漂白禁止",
    noTumble: "タンブル乾燥禁止",
    lineDry: "つり干し",
    shadeFlat: "日陰で平干し",
    noIron: "アイロン禁止",
    noDryClean: "ドライクリーニング禁止",
    noEntry: "車両進入禁止",
    stop: "一時停止",
    parking: "駐車場",
    info: "案内所"
};

const marks = [
    {
        id: 1, name: "40℃までの洗濯", category: "洗濯表示", icon: "wash40",
        detail: "水温の上限は40℃。洗濯おけの下に線がないので、洗濯機で通常の洗い方ができます。"
    },
    {
        id: 2, name: "家庭洗濯禁止", category: "洗濯表示", icon: "noWash",
        detail: "家庭では洗濯機でも手洗いでも洗えません。クリーニングに出すときは、丸い記号も確認します。"
    },
    {
        id: 3, name: "漂白禁止", category: "洗濯表示", icon: "noBleach",
        detail: "塩素系と酸素系のどちらの漂白剤も使えません。洗剤に漂白剤が含まれていないか確認します。"
    },
    {
        id: 4, name: "タンブル乾燥禁止", category: "洗濯表示", icon: "noTumble",
        detail: "衣類を回転させながら乾かす乾燥機は使えません。自然乾燥の記号を確認して干します。"
    },
    {
        id: 5, name: "アイロン禁止", category: "洗濯表示", icon: "noIron",
        detail: "低温でもアイロンはかけられません。洗濯できる衣類は、干す前に手で形を整えます。"
    },
    {
        id: 6, name: "車両進入禁止", category: "道路標識", icon: "noEntry",
        detail: "標識のある側から車両は進入できません。一方通行の出口などにあり、補助標識で対象が限定されることもあります。"
    },
    {
        id: 7, name: "一時停止", category: "道路標識", icon: "stop",
        detail: "停止線の直前でいったん止まり、安全を確認します。停止線がない場合は交差点の直前で止まります。"
    },
    {
        id: 8, name: "案内所", category: "その他", icon: "info",
        detail: "駅や観光施設で案内を受けられる場所の目印です。道順や施設の利用方法を尋ねたいときに探します。"
    }
];

module.exports = { icons, marks };
