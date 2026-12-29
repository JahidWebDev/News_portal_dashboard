
const express = require("express");
const router = express.Router();

const visitorController = require("../controllers/visitorController");
const middleware = require("../middlewares/middlewares");

// Public routes
// Website visitor tracking
router.post("/track", visitorController.trackVisitor);

// Visitor heartbeat
router.post("/heartbeat", visitorController.heartbeat);

// Admin protected routes
// Live visitors count
router.get(
  "/live",
  middleware.auth,
  middleware.role,
  visitorController.getLiveVisitors
);

// Total visitor statistics
router.get(
  "/stats",
  middleware.auth,
  middleware.role,
  visitorController.getVisitorStats
);

module.exports = router;
