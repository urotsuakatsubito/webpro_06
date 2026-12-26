"use strict";
const express = require("express");
const path = require("node:path");
const app = express();

app.set("views", path.join(__dirname, "views"));

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: false }));

const createKakeibo = require("./kakeibo");
const createCatalog = require("./catalog");
const { marks } = require("./marks");
const { shortcuts } = require("./shortcuts");

app.get("/", (req, res) => res.render("home"));
app.use("/kakeibo", createKakeibo());
app.use("/mark", createCatalog("mark", marks));
app.use("/shortcut", createCatalog("shortcut", shortcuts));

app.use((req, res) => {
    res.status(404).render("error", { section: "", message: "ページが見つかりません。" });
});

if (require.main === module) {
    const port = Number(process.env.PORT || 8080);
    app.listen(port, () => console.log(`http://localhost:${port}/`));
}

module.exports = app;
