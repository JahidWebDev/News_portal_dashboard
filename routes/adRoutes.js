const router = require("express").Router();
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { addAd, getAds } = require("../controllers/adControllers");

// ⚠️ apnar middlewares.js er export name onujayi ei line ta milan
const { auth } = require("../middlewares/middlewares");

const dir = path.join(__dirname, "..", "uploads", "ads");
fs.mkdirSync(dir, { recursive: true });

const types = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) =>
      cb(null, `${Date.now()}${types[file.mimetype]}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    types[file.mimetype]
      ? cb(null, true)
      : cb(new Error("Only jpg, png, webp, gif allowed")),
});

const uploadImage = (req, res, next) =>
  upload.single("image")(req, res, (err) =>
    err ? res.status(400).json({ message: err.message }) : next(),
  );

router.post("/add", auth, uploadImage, addAd);
router.get("/", getAds);

module.exports = router;