"use strict";
const express = require("express");

function dateString(year, month, day) {
    return String(year).padStart(4, "0") + "-" +
        String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

function validDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000")) return false;
    const check = new Date(date);
    return !Number.isNaN(check.getTime()) && check.toISOString().slice(0, 10) === date;
}

function datePart(value) {
    return typeof value === "string" && /^\d{1,4}$/.test(value) ? Number(value) : NaN;
}

function dateError(res) {
    return res.status(400).render("error", { message: "日付を確認してください。", section: "kakeibo" });
}

// 各支出の金額は安全な整数。合計がその範囲を超えても丸めないようにする。
function summarize(rows, unit) {
    const totals = {};
    for (const row of rows) {
        const key = row[unit];
        totals[key] = (totals[key] ?? 0n) + BigInt(row.fee);
    }
    const data = Object.keys(totals).map(Number).sort((a, b) => a - b);
    return { data, totals };
}

module.exports = function createKakeibo() {
    const router = express.Router();
    const kakeibo = [
        { id: 1, year: 2024, month: 11, day: 25, name: "薬局", fee: 3000 },
        { id: 2, year: 2025, month: 11, day: 26, name: "スーパー", fee: 2500 },
        { id: 3, year: 2026, month: 11, day: 30, name: "マック", fee: 650 },
        { id: 4, year: 2026, month: 10, day: 24, name: "スーパー", fee: 1000 },
        { id: 5, year: 2026, month: 11, day: 25, name: "無印", fee: 1200 }
    ];
    let nextId = Math.max(0, ...kakeibo.map(row => row.id)) + 1;

    function byDate(a, b) {
        return a.year - b.year || a.month - b.month || a.day - b.day || a.id - b.id;
    }

    router.get("/", (req, res) => {
        const data = [...kakeibo].sort(byDate).reverse().slice(0, 5);
        res.render("kakeibo", { data });
    });

    router.get("/year", (req, res) => {
        res.render("kakeibo_year", summarize(kakeibo, "year"));
    });

    router.get("/month", (req, res) => {
        const year = datePart(req.query.year ?? String(new Date().getFullYear()));
        if (!(year >= 1)) return dateError(res);
        const rows = kakeibo.filter(row => row.year === year);
        res.render("kakeibo_month", { year, ...summarize(rows, "month") });
    });

    router.get("/day", (req, res) => {
        const now = new Date();
        const year = datePart(req.query.year ?? String(now.getFullYear()));
        const month = datePart(req.query.month ?? String(now.getMonth() + 1));
        if (!validDate(dateString(year, month, 1))) return dateError(res);
        const rows = kakeibo.filter(row => row.year === year && row.month === month);
        res.render("kakeibo_day", { year, month, ...summarize(rows, "day") });
    });

    router.get("/detail", (req, res) => {
        const year = datePart(req.query.year);
        const month = datePart(req.query.month);
        const day = datePart(req.query.day);
        const date = dateString(year, month, day);
        if (!validDate(date)) return dateError(res);
        const data = kakeibo.filter(row => row.year === year && row.month === month && row.day === day);
        const total = data.reduce((sum, row) => sum + BigInt(row.fee), 0n);
        res.render("kakeibo_detail", { year, month, day, date, data, total });
    });

    router.get("/edit", (req, res) => {
        const data = [...kakeibo].sort(byDate);
        res.render("kakeibo_edit", { data });
    });

    router.get("/add", (req, res) => {
        const now = new Date();
        const date = req.query.date ?? dateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
        if (typeof date !== "string" || !validDate(date)) return dateError(res);
        res.render("kakeibo_add", { id: null, date, name: "", fee: "", error: "" });
    });

    router.param("id", (req, res, next, id) => {
        req.expense = kakeibo.find(row => String(row.id) === id);
        if (!req.expense) {
            return res.status(404).render("error", { message: "支出が見つかりません。", section: "kakeibo" });
        }
        next();
    });

    router.get("/edit/:id", (req, res) => {
        const { id, year, month, day, name, fee } = req.expense;
        res.render("kakeibo_add", { id, date: dateString(year, month, day), name, fee, error: "" });
    });

    router.post(["/add", "/edit/:id"], (req, res) => {
        const body = req.body || {};
        const date = typeof body.date === "string" ? body.date : "";
        const name = typeof body.name === "string" ? body.name.trim() : "";
        const fee = typeof body.fee === "string" ? body.fee : "";
        let error = "";
        if (!validDate(date)) {
            error = "支出日を確認してください。";
        } else if (!name || name.length > 100) {
            error = "支出先は1～100文字で入力してください。";
        } else if (!/^\d+$/.test(fee) || !Number.isSafeInteger(Number(fee)) || Number(fee) < 1) {
            error = "使用金額は1～9,007,199,254,740,991円の整数で入力してください。";
        }
        if (error) {
            return res.status(400).render("kakeibo_add", {
                id: req.expense?.id ?? null, date, name, fee, error
            });
        }

        const [year, month, day] = date.split("-").map(Number);
        const values = { year, month, day, name, fee: Number(fee) };
        if (req.expense) {
            Object.assign(req.expense, values);
        } else {
            kakeibo.push({ id: nextId++, ...values });
        }
        res.redirect(303, `/kakeibo/detail?year=${year}&month=${month}&day=${day}`);
    });

    router.delete("/:id", (req, res) => {
        kakeibo.splice(kakeibo.indexOf(req.expense), 1);
        res.sendStatus(204);
    });

    return router;
};
