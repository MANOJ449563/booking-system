const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "MANOJMATHAN05@",  
  database: "transport_db"
});

db.connect((err) => {
  if (err) {
    console.error("❌ DB connection failed:", err.message);
    return;
  }
  console.log("✅ MySQL Connected");
});

// Test route
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// BOOK API
app.post("/book", (req, res) => {
  console.log("BODY RECEIVED:", req.body);

  const { name, type, date, hours } = req.body;

  if (!name || !type || !date || !hours) {
    return res.json({ error: "All fields required" });
  }

  const checkSql =
    "SELECT SUM(hours) AS used FROM bookings WHERE vehicle=? AND date=?";

  db.query(checkSql, [type, date], (err, result) => {
    if (err) {
      console.error(err);
      return res.json({ error: "DB error" });
    }

    const used = result[0].used || 0;

    if (used + hours > 8) {
      return res.json({
        error: `Vehicle already booked. Available: ${8 - used} hrs`
      });
    }

    const bookingId = "TMP" + Date.now().toString().slice(-4);

    const insertSql =
      "INSERT INTO bookings (booking_id,name,vehicle,date,hours,status) VALUES (?,?,?,?,?,?)";

    db.query(
      insertSql,
      [bookingId, name, type, date, hours, "Booked"],
      (err) => {
        if (err) {
          console.error(err);
          return res.json({ error: "Insert failed" });
        }

        res.json({
          message: "Booking successful",
          id: bookingId
        });
      }
    );
  });
});

// TRACK API
app.get("/track/:id", (req, res) => {
  const sql = "SELECT * FROM bookings WHERE booking_id=?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.json({ error: "DB error" });

    if (result.length === 0) {
      res.json({ error: "Booking not found" });
    } else {
      res.json(result[0]);
    }
  });
});

// START SERVER
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});

app.post("/book", (req, res) => {

  // Data coming from frontend
  const { name, type, date, hours } = req.body;

  // SQL query
  const sql =
    "INSERT INTO bookings (booking_id, name, vehicle, date, hours, status) VALUES (?, ?, ?, ?, ?, ?)";

  const bookingId = "TMP" + Date.now().toString().slice(-4);

  db.query(
    sql,
    [bookingId, name, type, date, hours, "Booked"],
    (err) => {
      if (err) {
        return res.json({ error: "Database insert failed" });
      }

      res.json({
        message: "Saved to database",
        id: bookingId
      });
    }
  );
});
