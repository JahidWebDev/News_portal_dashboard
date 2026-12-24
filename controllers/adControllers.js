const fs = require("fs/promises");
const cloudinary = require("cloudinary").v2;
const Ad = require("../models/adModel");

// .env থেকে key পড়ে
const uploadToCloudinary = (filePath) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return cloudinary.uploader.upload(filePath, { folder: "news_portal/ads" });
};

const addAd = async (req, res) => {
  try {
    const { title, position, link } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Image required" });
    }
    if (link && !/^https?:\/\//i.test(link)) {
      return res.status(400).json({ message: "Invalid link" });
    }

    const uploaded = await uploadToCloudinary(req.file.path);

    const ad = await Ad.create({
      title,
      position,
      link,
      image: uploaded.secure_url,
    });

    return res.status(201).json({ message: "Ad added successfully", ad });
  } catch (error) {
    console.error("addAd error:", error);
    return res.status(500).json({ message: error.message });
  } finally {
    // computer-এর temporary ফাইল মুছে দেয়
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
  }
};

const getAds = async (req, res) => {
  try {
    const ads = await Ad.find().sort({ createdAt: -1 });
    return res.status(200).json({ ads });
  } catch (error) {
    console.error("getAds error:", error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { addAd, getAds };