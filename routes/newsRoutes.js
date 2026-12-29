
const express = require("express");
const router = express.Router();

const middlewares = require("../middlewares/middlewares");
const newsControllers = require("../controllers/newsControllers");
const upload = require("../middlewares/upload");

const News = require("../models/newsModel");

// ================= PUBLIC ROUTES =================

// Featured News
router.get(
  "/featured",
  newsControllers.get_featured_news
);

// Category News
router.get(
  "/category",
  newsControllers.getNewsByCategory
);

// News by slug
router.get(
  "/slug/:slug",
  newsControllers.get_news_by_slug
);

// Search News
router.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q || "").replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const news = await News.find({
      status: "active",
      title: { $regex: q, $options: "i" },
    })
      .select("title slug")
      .limit(10);

    res.json({
      success: true,
      news,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// All News
router.get(
  "/",
  newsControllers.get_all_news
);

// ================= DASHBOARD =================

router.get(
  "/dashboard/news",
  middlewares.auth,
  newsControllers.get_dashboard_news
);

router.get(
  "/dashboard/news/:id",
  middlewares.auth,
  newsControllers.get_dashboard_single_news
);

// ================= PIN / UNPIN NEWS =================

router.put(
  "/pin/:id",
  middlewares.auth,
  newsControllers.pin_news
);

router.put(
  "/unpin/:id",
  middlewares.auth,
  newsControllers.unpin_news
);

// ================= IMAGES =================

router.get(
  "/images",
  middlewares.auth,
  newsControllers.get_images
);

router.post(
  "/images/add",
  middlewares.auth,
  upload.array("images"),
  newsControllers.add_images
);

// ================= NEWS CRUD =================

router.post(
  "/add",
  middlewares.auth,
  upload.single("image"),
  newsControllers.add_news
);

router.put(
  "/status-update/:id",
  middlewares.auth,
  newsControllers.update_news_status
);

router.put(
  "/:id",
  middlewares.auth,
  upload.single("image"),
  newsControllers.update_news
);

router.delete(
  "/:id",
  middlewares.auth,
  newsControllers.delete_news
);

// ================= LAST ROUTE =================

router.get(
  "/:id",
  newsControllers.getNewsById
);

module.exports = router;
