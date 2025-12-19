import express from "express";
import bodyParser from "body-parser";
import db from "./db.js";

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM books ORDER BY created_at DESC");
    res.render("index", { books: result.rows });
  } catch (error) {
    console.error(error);
    res.send("Database error");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
