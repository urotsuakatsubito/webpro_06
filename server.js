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

app.get("/kakeibo", (req, res) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    res.render("kakeibo", {year: year,month:month});
});

app.get("/kakeibo/year", (req, res) => {
    const years = [];

    for (let row of kakeibo) {
        if (!years.includes(row.year)) {
            years.push(row.year);
        }
    }

    res.render("kakeibo_year",{data:years});
});

app.get("/kakeibo/month", (req, res) => {
    const year = Number(req.query.year ?? new Date().getFullYear());
    const months = [];

    for (let row of kakeibo) {
        if (row.year === year && !months.includes(row.month)) {
            months.push(row.month);
        }
    }

    months.sort((a, b) => a - b);

    res.render("kakeibo_month", {year: year, data: months});
});

app.get("/kakeibo/day", (req, res) => {
    const now = new Date();
    const year = Number(req.query.year ?? now.getFullYear());
    const month = Number(req.query.month ?? (now.getMonth() + 1));
    const days = [];

    for (let row of kakeibo) {
        if (row.year === year && row.month === month && !days.includes(row.day)) {
            days.push(row.day);
        }
    }

    days.sort((a, b) => a - b);

    res.render("kakeibo_day",{year:year,month:month,data:days});
});

//app.post()

app.listen(8080, () => console.log("Example app listening on port 8080!"));