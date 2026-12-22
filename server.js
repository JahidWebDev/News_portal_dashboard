require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const db_connect = require("./utils/db");

const authRoutes = require("./routes/authRoutes");
const newsRoutes = require("./routes/newsRoutes");
const adRoutes = require("./routes/adRoutes");

db_connect();

const app = express();

// middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// uploaded image browser-e dekhanor jonno
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// routes
app.use("/api", authRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/ads", adRoutes);

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});