const moment = require("moment");
const slugify = require("slugify");
const mongoose = require("mongoose");

const newsModel = require("../models/newsModel");
const galleryModel = require("../models/galleryModel");
const cloudinary = require("../config/cloudinary");

class newsController {

  // ================= ADD NEWS =================
  async add_news(req, res) {
    try {

      console.log("BODY:", req.body);
      console.log("FILE:", req.file);

      const { id, name } = req.user;

      const { title, description, category } = req.body;

      // ================= VALIDATION =================
      if (!title || !description || !category) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      // ================= IMAGE CHECK =================
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Image is required",
        });
      }

      // ================= FIXED SLUG =================
      const slug =
        slugify(title, {
          lower: true,
          strict: false,
          locale: "bn",
          trim: true,
        }) +
        "-" +
        Date.now();

      // ================= CREATE NEWS =================
      const news = await newsModel.create({
        writerId: id,
        writerName: name,

        title: title.trim(),
        description,
        category,

        slug,

        image: req.file.path,

        date: moment().format("LL"),
      });

      return res.status(201).json({
        success: true,
        message: "News added successfully",
        news,
      });

    } catch (error) {

      console.log("ADD NEWS ERROR:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= UPDATE NEWS =================
  async update_news(req, res) {
    try {

      const { id } = req.params;

      const { title, description, category } = req.body;

      const existingNews = await newsModel.findById(id);

      if (!existingNews) {
        return res.status(404).json({
          success: false,
          message: "News not found",
        });
      }

      // ================= DELETE OLD IMAGE =================
      if (req.file && existingNews.image) {

        try {

          const imageUrl = existingNews.image;

          if (imageUrl.includes("cloudinary")) {

            const publicId = imageUrl
              .split("/")
              .slice(-1)[0]
              .split(".")[0];

            await cloudinary.uploader.destroy(publicId);
          }

        } catch (err) {
          console.log("Cloudinary delete error:", err.message);
        }
      }

      // ================= UPDATE DATA =================
      const updateData = {
        title: title?.trim() || existingNews.title,

        description:
          description || existingNews.description,

        category:
          category || existingNews.category,

        slug: title
          ? slugify(title, {
              lower: true,
              strict: false,
              locale: "bn",
              trim: true,
            }) +
            "-" +
            Date.now()
          : existingNews.slug,
      };

      // ================= NEW IMAGE =================
      if (req.file) {
        updateData.image = req.file.path;
      }

      const news = await newsModel.findByIdAndUpdate(
        id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

      return res.status(200).json({
        success: true,
        message: "News updated successfully",
        news,
      });

    } catch (error) {

      console.log("UPDATE ERROR:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= GET IMAGES =================
  async get_images(req, res) {
    try {

      const id = req.user.id;

      const images = await galleryModel.find({
        writerId: new mongoose.Types.ObjectId(id),
      });

      return res.status(200).json({
        success: true,
        images,
      });

    } catch (error) {

      console.log("GET IMAGES ERROR:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= ADD IMAGES =================
  async add_images(req, res) {
    try {

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No images uploaded",
        });
      }

      const imagesData = req.files.map((file) => ({
        writerId: new mongoose.Types.ObjectId(
          req.user.id
        ),

        image: file.path,

        public_id: file.public_id || "",
      }));

      const savedImages =
        await galleryModel.insertMany(imagesData);

      return res.status(201).json({
        success: true,
        message: "Images uploaded successfully",
        images: savedImages,
      });

    } catch (error) {

      console.log("UPLOAD ERROR:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= DASHBOARD NEWS =================
  async get_dashboard_news(req, res) {
    try {

      const { id, role } = req.user;

      let news;

      if (role === "admin") {

        news = await newsModel.find({})
          .sort({ createdAt: -1 });

      } else {

        news = await newsModel.find({
          writerId: new mongoose.Types.ObjectId(id),
        }).sort({ createdAt: -1 });

      }

      return res.status(200).json({
        success: true,
        news,
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= SINGLE NEWS =================
  async get_dashboard_single_news(req, res) {
    try {

      const { id } = req.params;

      const news = await newsModel.findById(id);

      if (!news) {
        return res.status(404).json({
          success: false,
          message: "News not found",
        });
      }

      return res.status(200).json({
        success: true,
        news,
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= STATUS UPDATE =================
  async update_news_status(req, res) {
    try {

      const { role } = req.user;

      const { id } = req.params;

      const { status } = req.body;

      if (role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only admin can update status",
        });
      }

      const news = await newsModel.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      return res.status(200).json({
        success: true,
        message: "Status updated",
        news,
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= GET ALL NEWS =================
  async get_all_news(req, res) {
    try {

      const news = await newsModel.find({})
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        news,
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= DELETE NEWS =================
  async delete_news(req, res) {
    try {

      const { id } = req.params;

      const news = await newsModel.findById(id);

      if (!news) {
        return res.status(404).json({
          success: false,
          message: "News not found",
        });
      }

      if (
        req.user.role !== "admin" &&
        news.writerId.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized",
        });
      }

      await newsModel.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: "News deleted successfully",
      });

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ================= GET NEWS BY CATEGORY =================
  async getNewsByCategory(req, res) {
    try {

      let { category } = req.query;

      console.log(
        "CATEGORY FROM FRONTEND:",
        category
      );

      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Category is required",
        });
      }

      category = category.trim();

      const news = await newsModel.find({
        category: {
          $regex: new RegExp(
            `^${category}$`,
            "i"
          ),
        },
      })
      .sort({ createdAt: -1 });

      console.log("FOUND NEWS:", news.length);

      return res.status(200).json({
        success: true,
        news,
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
  async get_news_by_slug(req, res) {
  try {
    const { slug } = req.params;

    const news = await newsModel.findOne({ slug });

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      success: true,
      news,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

async getNewsById(req, res) {
  try {
    console.log("ID FROM PARAMS:", req.params.id);

    const news = await newsModel.findById(req.params.id);

    console.log("FOUND NEWS:", news);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      success: true,
      news,
    });
  } catch (error) {
    console.log("ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}
}

module.exports = new newsController();