
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authControllers");
const middlewares = require("../middlewares/middlewares");

// LOGIN
router.post("/login", authController.login);

// ADD WRITER (ADMIN ONLY)
router.post(
  "/writer/add",
  middlewares.auth,
  middlewares.role,
  authController.add_writer
);

// GET WRITERS (ADMIN ONLY)
router.get(
  "/writers",
  middlewares.auth,
  middlewares.role,
  authController.get_writers
);

// CHANGE ADMIN EMAIL
router.put(
  "/profile/change-email",
  middlewares.auth,
  middlewares.role,
  authController.change_email
);

// CHANGE ADMIN PASSWORD
router.put(
  "/profile/change-password",
  middlewares.auth,
  middlewares.role,
  authController.change_password
);

module.exports = router;
