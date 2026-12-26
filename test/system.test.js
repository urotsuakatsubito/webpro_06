"use strict";
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../server");

let server, origin;
before(async () => {
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    origin = "http://127.0.0.1:" + server.address().port;
});
after(() => server.close());

// 保存後は自動で転送せず、ステータスと移動先の両方を調べる。
async function request(method, path, status, fields) {
    const response = await fetch(origin + path, {
        method, redirect: "manual",
        body: fields && new URLSearchParams(fields)
    });
    const html = await response.text();
    assert.equal(response.status, status, method + " " + path);
    return status === 303 ? response.headers.get("location") : html;
}
const get = (path, status = 200) => request("GET", path, status);
const post = (path, fields, status = 303) => request("POST", path, status, fields);

test("起動画面から3つのシステムに移動できる", async () => {
    const home = await get("/");
    for (const path of ["/kakeibo", "/mark", "/shortcut"]) {
        assert.ok(home.includes(`href="${path}"`), path);
        await get(path);
    }
});

test("家計簿の追加・日付変更・削除で各一覧と明細の金額が変わる", async () => {
    const first = "/kakeibo/detail?year=2028&month=2&day=29";
    const second = "/kakeibo/detail?year=2028&month=3&day=1";
    const expense = { date: "2028-02-29", name: "文具テスト", fee: "460" };
    await get("/kakeibo/add");
    // 編集対象をテストで追加した2件だけに限定する。
    assert.doesNotMatch(await get("/kakeibo/year"), /2028年/);
    assert.equal(await post("/kakeibo/add", expense), first);
    const detail = await get(first);
    assert.match(detail, /文具テスト/);
    const id = detail.match(/href="\/kakeibo\/edit\/(\d+)"/)[1];
    const edit = "/kakeibo/edit/" + id;
    assert.match(await get("/kakeibo/edit"), /文具テスト/);
    assert.match(await get(edit), /2028-02-29/);
    assert.equal(await post("/kakeibo/add", { date: "2028-03-01", name: "交通テスト", fee: "230" }), second);
    const otherId = (await get(second)).match(/href="\/kakeibo\/edit\/(\d+)"/)[1];
    assert.equal(await post(edit, { date: "2028-03-01", name: "書籍テスト", fee: "820" }), second);
    assert.doesNotMatch(await get(first), /文具テスト/);
    assert.match(await get(second), /書籍テスト/);
    for (const path of ["/kakeibo/year", "/kakeibo/month?year=2028", "/kakeibo/day?year=2028&month=3", second]) {
        assert.match(await get(path), /1,050円/);
    }
    await request("DELETE", "/kakeibo/" + id, 204);
    assert.doesNotMatch(await get(second), /書籍テスト/);
    assert.match(await get("/kakeibo/year"), /230円/);
    await request("DELETE", "/kakeibo/" + otherId, 204);
    await get(edit, 404);
    await request("DELETE", "/kakeibo/" + id, 404);
});

test("家計簿は存在しない日付や空の支出先、不正な金額を受け付けない", async () => {
    const expense = { date: "2028-02-29", name: "書店", fee: "50" };
    for (const invalid of [{ date: "2027-02-29" }, { name: " " }, { fee: "0" }, { fee: "1.5" }]) {
        await post("/kakeibo/add", { ...expense, ...invalid }, 400);
    }
    await get("/kakeibo/detail?year=2027&month=2&day=29", 400);
});

const cases = [
    {
        title: "マーク", path: "/mark", filter: "category",
        data: { name: "シャツの表示", category: "洗濯表示", icon: "wash40", detail: "洗い方のメモ" },
        invalid: { icon: "unknown" }, other: "道路標識"
    },
    {
        title: "ショートカットキー", path: "/shortcut", filter: "os",
        data: { name: "テストを戻す", os: "Windows", keys: "Ctrl + Z", detail: "直前の操作を戻す" },
        invalid: { os: "unknown" }, other: "macOS"
    }
];

for (const { title, path, filter, data, invalid, other } of cases) {
    test(title + "の登録・絞り込み・変更・削除", async () => {
        await get(path + "/add");
        const location = await post(path + "/add", data);
        assert.match(location, new RegExp("^" + path + "/detail/[0-9]+$"));
        const id = location.split("/").pop();
        const edit = path + "/edit/" + id;
        assert.ok((await get(location)).includes(data.detail));
        assert.ok((await get(edit)).includes(data.name));

        const search = (q, group) => get(path + "?" + new URLSearchParams({ q, [filter]: group }));
        const link = `href="${location}"`;
        assert.ok((await search(data.name, data[filter])).includes(link));
        assert.ok(!(await search(data.name, other)).includes(link));
        assert.ok(!(await search("見つからない検索語", data[filter])).includes(link));

        await post(edit, { ...data, ...invalid }, 400);
        assert.ok((await get(location)).includes(data.name));
        assert.equal(await post(edit, { ...data, name: "変更後の名前" }), location);
        assert.match(await get(location), /変更後の名前/);
        await request("DELETE", path + "/" + id, 204);
        assert.doesNotMatch(await get(path), /変更後の名前/);
        await get(location, 404);
        await get(edit, 404);
        await request("DELETE", path + "/" + id, 404);
    });

    test(title + "の空欄や選択肢にない値は登録できない", async () => {
        for (const key of Object.keys(data)) {
            await post(path + "/add", { ...data, [key]: " " }, 400);
        }
        await post(path + "/add", { ...data, ...invalid }, 400);
    });
}

test("全角・半角や空白の違いを吸収し、同じ操作の別OS版を表示する", async () => {
    const results = await get("/shortcut?" + new URLSearchParams({ q: "ＣＴＲＬ＋ｚ" }));
    assert.match(results, /href="\/shortcut\/detail\/1"/);
    assert.doesNotMatch(results, /href="\/shortcut\/detail\/5"/);
    assert.match(await get("/shortcut/detail/1"), /href="\/shortcut\/detail\/5"/);
    assert.match(await get("/mark/detail/1"), /href="\/mark\/detail\/2"/);
    assert.doesNotMatch(await get("/mark/detail/1"), /href="\/mark\/detail\/6"/);
    await post("/shortcut/add", { ...cases[1].data, keys: "Ctrl +" }, 400);
});

test("入力された記号をHTMLとして解釈しない", async () => {
    const location = await post("/mark/add", { ...cases[0].data, detail: "<b>タグ</b>" });
    const html = await get(location);
    assert.match(html, /&lt;b&gt;タグ&lt;\/b&gt;/);
    assert.doesNotMatch(html, /<b>タグ<\/b>/);
    await request("DELETE", location.replace("/detail/", "/"), 204);
});

test("分類の連続する空白を保持し、説明の改行を1文字として数える", async () => {
    const category = "衣類  取扱い";
    const data = { ...cases[0].data, category, detail: "あ".repeat(998) + "\r\nい" };
    const location = await post("/mark/add", data);
    const html = await get("/mark?" + new URLSearchParams({ category }));
    assert.ok(html.includes(`value="${category}"`));
    assert.ok(html.includes(`href="${location}"`));
    await post("/mark/add", { ...data, detail: data.detail + "う" }, 400);
    await request("DELETE", location.replace("/detail/", "/"), 204);
});
