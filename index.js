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
app.get("/add", (req, res) => {
  res.render("add");
});
// Handle form submission
app.post("/add", async (req, res) => {
  const { title, author, rating, notes, date_read, isbn } = req.body;

  try {
    await db.query(
      "INSERT INTO books (title, author, rating, notes, date_read, isbn) VALUES ($1,$2,$3,$4,$5,$6)",
      [title, author, rating, notes, date_read, isbn]
    );
    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.send("Error adding book");
  }
});
app.post("/delete/:id", async (req, res) => {
  const bookId = req.params.id;

  try {
    await db.query("DELETE FROM books WHERE id = $1", [bookId]);
    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.send("Error deleting book");
  }
});
// Show edit form
app.get("/edit/:id", async (req, res) => {
  const result = await db.query("SELECT * FROM books WHERE id = $1", [req.params.id]);
  res.render("edit", { book: result.rows[0] });
});
app.post("/edit/:id", async (req, res) => {
  const { title, author, rating, notes, date_read, isbn } = req.body;

  await db.query(
    `UPDATE books 
     SET title=$1, author=$2, rating=$3, notes=$4, date_read=$5, isbn=$6 
     WHERE id=$7`,
    [title, author, rating, notes, date_read, isbn, req.params.id]
  );

  res.redirect("/");
});
app.get("/sort/:type", async (req, res) => {
  let orderBy = "created_at DESC";

  if (req.params.type === "rating") {
    orderBy = "rating DESC";
  } else if (req.params.type === "title") {
    orderBy = "title ASC";
  } else if (req.params.type === "date") {
    orderBy = "date_read DESC";
  }

  try {
    const result = await db.query(`SELECT * FROM books ORDER BY ${orderBy}`);
    res.render("index", { books: result.rows });
  } catch (error) {
    console.error(error);
    res.send("Error sorting books");
  }
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
