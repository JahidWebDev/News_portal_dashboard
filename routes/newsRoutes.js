const express = require("express");
const router = express.Router();

const middlewares = require("../middlewares/middlewares");
const newsControllers = require("../controllers/newsControllers");
const upload = require("../middlewares/upload");

// ================= PUBLIC: নির্দিষ্ট route (/:id এর আগে থাকবে) =================
router.get("/category", newsControllers.getNewsByCategory);
router.get("/slug/:slug", newsControllers.get_news_by_slug);

// আগে এই route /:id এর নিচে ছিল, আর News import করা ছিল না।
// আপনার model ফাইলের নাম অনুযায়ী path মিলিয়ে নিন
const News = require("../models/newsModel");

router.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const news = await News.find({ title: { $regex: q, $options: "i" } })
      .select("title slug")
      .limit(10);

    res.json({ news });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= DASHBOARD =================
router.get("/dashboard/news", middlewares.auth, newsControllers.get_dashboard_news);
router.get("/dashboard/news/:id", middlewares.auth, newsControllers.get_dashboard_single_news);

// ================= IMAGES =================
router.get("/images", middlewares.auth, newsControllers.get_images);
router.post("/images/add", middlewares.auth, upload.array("images"), newsControllers.add_images);

// ================= NEWS CRUD =================
router.post("/add", middlewares.auth, upload.single("image"), newsControllers.add_news);
router.get("/", newsControllers.get_all_news);
router.put("/status-update/:id", middlewares.auth, newsControllers.update_news_status);
router.put("/:id", middlewares.auth, upload.single("image"), newsControllers.update_news);
router.delete("/:id", middlewares.auth, newsControllers.delete_news);

// ================= সবার শেষে =================
router.get("/:id", newsControllers.getNewsById);

module.exports = router;