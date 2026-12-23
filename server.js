"use strict";
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

let kakeibo = [
{ id:1, year:2024, month:11, day:25, name:"薬局", fee:3000},
{ id:2, year:2025, month:11, day:26, name:"スーパー", fee:2500},
{ id:3, year:2026, month:11, day:30, name:"マック", fee:650},
{ id:4, year:2026, month:10, day:24, name:"スーパー", fee:1000},
{ id:5, year:2026, month:11, day:25, name:"無印", fee:1200},
];

let nextId = 1;

for (const row of kakeibo) {
    if (row.id >= nextId) {
        nextId = Number(row.id) + 1;
    }
}

app.get("/kakeibo", (req, res) => {
     res.render("kakeibo");
});

app.get("/kakeibo/year", (req, res) => {
    const years = [];
    const totals = {};

    for (let row of kakeibo) {
        if (!years.includes(row.year)) {
            years.push(row.year);
            totals[row.year] = 0;
        }
        totals[row.year] += Number(row.fee);
    }
    years.sort((a, b) => a - b);

    res.render("kakeibo_year",{data:years,totals: totals});
});

app.get("/kakeibo/month", (req, res) => {
    const year = Number(req.query.year ?? new Date().getFullYear());
    const months = [];
    const totals = {};

    for (let row of kakeibo) {
        if (row.year === year) {
            if (!months.includes(row.month)) {
                months.push(row.month);
                totals[row.month] = 0;
            }
            totals[row.month] += Number(row.fee);
        }
    }
    months.sort((a, b) => a - b);
    res.render("kakeibo_month", {year: year, data: months, totals: totals});
});

app.get("/kakeibo/day", (req, res) => {
    const now = new Date();
    const year = Number(req.query.year ?? now.getFullYear());
    const month = Number(req.query.month ?? (now.getMonth() + 1));
    const days = [];
    const totals = {};

    for (let row of kakeibo) {
        if (row.year === year && row.month === month) {
            if(!days.includes(row.day)){
                days.push(row.day);
                totals[row.day] = 0;
            }
            totals[row.day] += Number(row.fee);
        }
    }

    days.sort((a, b) => a - b);

    res.render("kakeibo_day",{year:year,month:month,data:days,totals:totals});
});

app.get("/kakeibo/detail", (req, res) => {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    const day = Number(req.query.day);
    const details = [];
    let total = 0;


    for (let row of kakeibo) {
        if (row.year === year && row.month === month && row.day === day) {
            details.push(row);
            total += Number(row.fee);
        }
    }

    res.render("kakeibo_detail",{year: year, month: month, day: day, data: details, total:total});
});

app.get("/kakeibo/add", (req, res) => {
    res.render("kakeibo_add");
});

app.post("/kakeibo/add", (req, res) => {
    const date = req.body.date;
    const name = req.body.name;
    const fee = Number(req.body.fee);

    const check = new Date(date);
    if (Number.isNaN(check.getTime()) ||
        check.toISOString().slice(0, 10) !== date) {
        return res.status(400).send("出費日を確認してください");
    }

    if (typeof name !== "string" || !name.trim() ||
        !Number.isSafeInteger(fee) || fee < 1) {
        return res.status(400).send("支出先と使用金額を確認してください");
    }

    const [year, month, day] = date.split("-").map(Number);

    const newData = {
        id: nextId,
        year: year,
        month: month,
        day: day,
        name: name.trim(),
        fee: fee
    };

    kakeibo.push(newData);
    nextId++;

    res.redirect(303, `/kakeibo/detail?year=${year}&month=${month}&day=${day}`);
});

app.get("/kakeibo/edit", (req, res) => {
    const data = [...kakeibo];

    data.sort((a, b) => {
        if (a.year !== b.year) {
            return a.year - b.year;
        }
        if (a.month !== b.month) {
            return a.month - b.month;
        }
        return a.day - b.day;
    });

    res.render("kakeibo_edit", { data: data });
});

app.delete("/kakeibo/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = kakeibo.findIndex(row => row.id === id);

    if (index === -1) {
        return res.sendStatus(404);
    }

    kakeibo.splice(index, 1);

    res.sendStatus(204);
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));