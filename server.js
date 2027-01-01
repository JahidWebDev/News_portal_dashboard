
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const db_connect = require("./utils/db");

const authRoutes = require("./routes/authRoutes");
const newsRoutes = require("./routes/newsRoutes");
const adRoutes = require("./routes/adRoutes");
const visitorRoutes = require("./routes/visitorRoutes"); // NEW

db_connect();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api", authRoutes);
app.use("/api/news", require("./newsCache"));
app.use("/api/news", newsRoutes);
app.use("/api/ads", adRoutes);
app.use("/api/visitors", visitorRoutes);

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
