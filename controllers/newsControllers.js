const moment = require("moment");
const mongoose = require("mongoose");

const newsModel = require("../models/newsModel");
const galleryModel = require("../models/galleryModel");
const cloudinary = require("../config/cloudinary");

// এই category-র খবর শুধু header এ দেখাবে
const SOCIAL = "social-media";

// বাংলা অক্ষর ও কার-চিহ্ন রেখে slug বানায়
const makeSlug = (title) => {
  const text = title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  return `${text || "news"}-${Date.now()}`;
};

const fail = (res, error, label) => {
  console.log(label, error);
  return res.status(500).json({ success: false, message: error.message });
};

const notFound = (res) =>
  res.status(404).json({ success: false, message: "News not found" });

// পাবলিক সাইটে একটি খবর (_id বা slug দিয়ে), শুধু active
const sendPublicNews = async (res, key) => {
  try {
    const filter = mongoose.isValidObjectId(key)
      ? { _id: key }
      : { slug: key };

    const news = await newsModel.findOneAndUpdate(
      { ...filter, status: "active" },
      { $inc: { count: 1 } },
      { new: true, timestamps: false }
    );

    if (!news) {
      console.log("PUBLIC NEWS NOT FOUND:", key);
      return notFound(res);
    }

    return res.status(200).json({ success: true, news });
  } catch (error) {
    return fail(res, error, "GET NEWS ERROR:");
  }
};

class newsController {
  // ================= ADD NEWS =================
  async add_news(req, res) {
    try {
      const { id, name } = req.user;
      const { title, description, category, imageSource, imageCaption, reporter, location } =
  req.body;
      if (!title || !description || !category) {
        return res
          .status(400)
          .json({ success: false, message: "All fields are required" });
      }

      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "Image is required" });
      }

      const news = await newsModel.create({
        writerId: id,
        writerName: name,
        title: title.trim(),
        description,
        category,
        imageSource: imageSource?.trim() || "",
        imageCaption: imageCaption?.trim() || "",
        reporter: reporter?.trim() || "",
location: location?.trim() || "",
        slug: makeSlug(title),
        image: req.file.path,
        date: moment().format("LL"),
      });

      return res
        .status(201)
        .json({ success: true, message: "News added successfully", news });
    } catch (error) {
      return fail(res, error, "ADD NEWS ERROR:");
    }
  }

  // ================= UPDATE NEWS =================
  async update_news(req, res) {
    try {
      const { id } = req.params;
      const {
        title,
        description,
        category,
        imageSource,
        imageCaption,
        reporter,
        location,
      } = req.body;

      const existingNews = await newsModel.findById(id);
      if (!existingNews) return notFound(res);

      // শুধু admin বা খবরের লেখক আপডেট করতে পারবে
      if (
        req.user.role !== "admin" &&
        existingNews.writerId.toString() !== req.user.id
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Unauthorized" });
      }

      const newTitle = title?.trim();

      const updateData = {
        title: newTitle || existingNews.title,
        description: description || existingNews.description,
        category: category || existingNews.category,
        imageSource: imageSource ?? existingNews.imageSource,
        imageCaption: imageCaption ?? existingNews.imageCaption,
        reporter: reporter ?? existingNews.reporter,
        location: location ?? existingNews.location,
        // শিরোনাম না বদলালে slug বদলাবে না, পুরোনো link ঠিক থাকবে
        slug:
          newTitle && newTitle !== existingNews.title
            ? makeSlug(newTitle)
            : existingNews.slug,
      };

      if (req.file) updateData.image = req.file.path;

      const news = await newsModel.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      // আপডেট সফল হওয়ার পরে পুরোনো ছবি মুছবে
      if (req.file && existingNews.image?.includes("cloudinary")) {
        try {
          // ফোল্ডারসহ public id বের করে
          const publicId = existingNews.image.match(
            /\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/
          )?.[1];

          if (publicId) await cloudinary.uploader.destroy(publicId);
        } catch (err) {
          console.log("Cloudinary delete error:", err.message);
        }
      }

      return res
        .status(200)
        .json({ success: true, message: "News updated successfully", news });
    } catch (error) {
      return fail(res, error, "UPDATE ERROR:");
    }
  }

  // ================= IMAGES =================
  async get_images(req, res) {
    try {
      const images = await galleryModel.find({
        writerId: new mongoose.Types.ObjectId(req.user.id),
      });

      return res.status(200).json({ success: true, images });
    } catch (error) {
      return fail(res, error, "GET IMAGES ERROR:");
    }
  }

  async add_images(req, res) {
    try {
      if (!req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ success: false, message: "No images uploaded" });
      }

      const images = await galleryModel.insertMany(
        req.files.map((file) => ({
          writerId: new mongoose.Types.ObjectId(req.user.id),
          image: file.path,
          public_id: file.public_id || "",
        }))
      );

      return res.status(201).json({
        success: true,
        message: "Images uploaded successfully",
        images,
      });
    } catch (error) {
      return fail(res, error, "UPLOAD ERROR:");
    }
  }

  // ================= DASHBOARD =================
  async get_dashboard_news(req, res) {
    try {
      const { id, role } = req.user;
      const filter =
        role === "admin"
          ? {}
          : { writerId: new mongoose.Types.ObjectId(id) };

      const news = await newsModel.find(filter).sort({ createdAt: -1 });

      return res.status(200).json({ success: true, news });
    } catch (error) {
      return fail(res, error, "DASHBOARD ERROR:");
    }
  }

  async get_dashboard_single_news(req, res) {
    try {
      const news = await newsModel.findById(req.params.id);
      if (!news) return notFound(res);

      return res.status(200).json({ success: true, news });
    } catch (error) {
      return fail(res, error, "DASHBOARD SINGLE ERROR:");
    }
  }

  async update_news_status(req, res) {
    try {
      if (req.user.role !== "admin") {
        return res
          .status(403)
          .json({ success: false, message: "Only admin can update status" });
      }

      const news = await newsModel.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true, runValidators: true }
      );

      if (!news) return notFound(res);

      return res
        .status(200)
        .json({ success: true, message: "Status updated", news });
    } catch (error) {
      return fail(res, error, "STATUS ERROR:");
    }
  }

  async delete_news(req, res) {
    try {
      const { id } = req.params;

      const news = await newsModel.findById(id);
      if (!news) return notFound(res);

      if (
        req.user.role !== "admin" &&
        news.writerId.toString() !== req.user.id
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Unauthorized" });
      }

      await newsModel.findByIdAndDelete(id);

      return res
        .status(200)
        .json({ success: true, message: "News deleted successfully" });
    } catch (error) {
      return fail(res, error, "DELETE ERROR:");
    }
  }

  // ================= PUBLIC (শুধু active) =================
  async get_all_news(req, res) {
    try {
      // header চাইলে শুধু সোশ্যাল মিডিয়া, অন্য সব জায়গায় সেটা বাদ
      const category =
        req.query.category === SOCIAL ? SOCIAL : { $ne: SOCIAL };

      const news = await newsModel
        .find({ status: "active", category })
        .sort({ createdAt: -1 });

      return res.status(200).json({ success: true, news });
    } catch (error) {
      return fail(res, error, "ALL NEWS ERROR:");
    }
  }

  async getNewsByCategory(req, res) {
    try {
      const category = String(req.query.category || "").trim();

      if (!category) {
        return res
          .status(400)
          .json({ success: false, message: "Category is required" });
      }

      const safe = category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const news = await newsModel
        .find({
          status: "active",
          category: { $regex: new RegExp(`^${safe}$`, "i") },
        })
        .sort({ createdAt: -1 });

      return res.status(200).json({ success: true, news });
    } catch (error) {
      return fail(res, error, "CATEGORY ERROR:");
    }
  }

  async search_news(req, res) {
    try {
      const safe = String(req.query.q || "").replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const news = await newsModel
        .find({
          status: "active",
          category: { $ne: SOCIAL },
          title: { $regex: safe, $options: "i" },
        })
        .select("title slug category")
        .limit(10);

      return res.status(200).json({ success: true, news });
    } catch (error) {
      return fail(res, error, "SEARCH ERROR:");
    }
  }

  async get_news_by_slug(req, res) {
    return sendPublicNews(res, req.params.slug);
  }

  async getNewsById(req, res) {
    return sendPublicNews(res, req.params.id);
  }
}

module.exports = new newsController();