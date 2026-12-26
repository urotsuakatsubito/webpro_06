"use strict";
const express = require("express");
const { icons } = require("./marks");
const { systems } = require("./shortcuts");

function text(value) {
    return typeof value === "string" ? value.trim() : "";
}

function normalize(value) {
    return value.normalize("NFKC").toLowerCase().replace(/\s/g, "");
}

function validate(row, isMark) {
    if (!row.name || row.name.length > 60 || !row.detail || row.detail.length > 1000) {
        return "名前は1～60文字、説明は1～1000文字で入力してください。";
    }
    if (isMark) {
        if (!row.category || row.category.length > 30 || !Object.hasOwn(icons, row.icon)) {
            return "分類を1～30文字で入力し、図記号を選んでください。";
        }
    } else {
        if (!systems.includes(row.os)) return "OSを選んでください。";
        if (row.keys.length > 80 || row.keys.split("+").some(key => !key.trim())) {
            return "キーを1～80文字で入力してください。複数のキーは + で区切ります。";
        }
    }
    return "";
}

module.exports = function createCatalog(section, records) {
    const router = express.Router();
    let nextId = Math.max(0, ...records.map(row => row.id)) + 1;
    const base = "/" + section;
    const isMark = section === "mark";
    const title = isMark ? "マーク" : "ショートカットキー";
    const filter = isMark ? "category" : "os";

    router.use((req, res, next) => {
        const groups = isMark ? [...new Set(records.map(row => row.category))] : systems;
        Object.assign(res.locals, { section, base, title, isMark, icons, groups, filter });
        next();
    });

    router.get("/", (req, res) => {
        const q = text(req.query.q);
        const keyword = normalize(q);
        const group = text(req.query[filter]);
        const data = records.filter(row => {
            if (group && row[filter] !== group) return false;
            const fields = [row.name, row.detail, row[filter], isMark ? icons[row.icon] : row.keys];
            return fields.some(value => normalize(value).includes(keyword));
        });
        res.render("catalog", { q, group, data });
    });

    router.param("id", (req, res, next, id) => {
        req.record = records.find(row => String(row.id) === id);
        if (!req.record) {
            return res.status(404).render("error", { message: "記録が見つかりません。" });
        }
        next();
    });

    router.get("/detail/:id", (req, res) => {
        const row = req.record;
        const related = records.filter(item => {
            if (isMark) return item.id !== row.id && item.category === row.category;
            return item.os !== row.os && normalize(item.name) === normalize(row.name);
        });
        res.render("catalog_detail", { row, related });
    });

    router.get("/add", (req, res) => {
        const row = { name: "", detail: "", category: "", icon: "tag", os: systems[0], keys: "" };
        res.render("catalog_form", { row, error: "" });
    });

    router.get("/edit/:id", (req, res) => {
        res.render("catalog_form", { row: req.record, error: "" });
    });

    router.post(["/add", "/edit/:id"], (req, res) => {
        const body = req.body || {};
        const row = {
            id: req.record?.id,
            name: text(body.name),
            detail: text(body.detail).replace(/\r\n?/g, "\n")
        };
        if (isMark) {
            row.category = text(body.category);
            row.icon = text(body.icon);
        } else {
            row.os = text(body.os);
            row.keys = text(body.keys).replace(/＋/g, "+");
        }

        const error = validate(row, isMark);
        if (error) return res.status(400).render("catalog_form", { row, error });

        if (req.record) {
            Object.assign(req.record, row);
        } else {
            row.id = nextId++;
            records.push(row);
        }
        res.redirect(303, `${base}/detail/${row.id}`);
    });

    router.delete("/:id", (req, res) => {
        records.splice(records.indexOf(req.record), 1);
        res.sendStatus(204);
    });

    return router;
};
