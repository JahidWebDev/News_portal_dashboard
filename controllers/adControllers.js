const Ad = require("../models/adModel");

const addAd = async (req, res) => {
  try {
    const { title, position, link } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Image required" });
    }
    if (link && !/^https?:\/\//i.test(link)) {
      return res.status(400).json({ message: "Invalid link" });
    }

    const ad = await Ad.create({
      title,
      position,
      link,
      image: `uploads/ads/${req.file.filename}`,
    });

    return res.status(201).json({ message: "Ad added successfully", ad });
  } catch (error) {
    console.error("addAd error:", error);
    return res.status(500).json({ message: error.message });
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