const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

app.get("/kakeibo", (req, res) => {

});

app.post()

app.listen(8080, () => console.log("Example app listening on port 8080!"));