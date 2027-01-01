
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
  return res.status(500).json({
    success: false,
    message: error.message,
  });
};

const notFound = (res) =>
  res.status(404).json({
    success: false,
    message: "News not found",
  });

// পাবলিক সাইটে একটি খবর (_id বা slug দিয়ে), শুধু active
const sendPublicNews = async (res, key) => {
  try {
    const filter = mongoose.isValidObjectId(key)
      ? { _id: key }
      : { slug: key };

    const news = await newsModel.findOneAndUpdate(
      { ...filter, status: "active" },
      { $inc: { count: 1 } },
      { returnDocument: "after", timestamps: false }
    );

    if (!news) {
      console.log("PUBLIC NEWS NOT FOUND:", key);
      return notFound(res);
    }

    return res.status(200).json({
      success: true,
      news,
    });
  } catch (error) {
    return fail(res, error, "GET NEWS ERROR:");
  }
};

class newsController {
  // ================= ADD NEWS =================
  async add_news(req, res) {
    try {
      const { id, name } = req.user;

      const {
        title,
        description,
        category,
        imageSource,
        imageCaption,
        reporter,
        location,
      } = req.body;

      if (!title || !description || !category) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Image is required",
        });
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

      return res.status(201).json({
        success: true,
        message: "News added successfully",
        news,
      });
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
        return res.status(403).json({
          success: false,
          message: "Unauthorized",
        });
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

        slug:
          newTitle && newTitle !== existingNews.title
            ? makeSlug(newTitle)
            : existingNews.slug,
      };

      if (req.file) updateData.image = req.file.path;

      const news = await newsModel.findByIdAndUpdate(
        id,
        updateData,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

      // আপডেট সফল হওয়ার পরে পুরোনো ছবি মুছবে
      if (
        req.file &&
        existingNews.image?.includes("cloudinary")
      ) {
        try {
          const publicId = existingNews.image.match(
            /\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/
          )?.[1];

          if (publicId) {
            await cloudinary.uploader.destroy(publicId);
          }
        } catch (err) {
          console.log("Cloudinary delete error:", err.message);
        }
      }

      return res.status(200).json({
        success: true,
        message: "News updated successfully",
        news,
      });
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

      return res.status(200).json({
        success: true,
        images,
      });
    } catch (error) {
      return fail(res, error, "GET IMAGES ERROR:");
    }
  }

  async add_images(req, res) {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No images uploaded",
        });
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
          : {
              writerId: new mongoose.Types.ObjectId(id),
            };

      const news = await newsModel
        .find(filter)
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        news,
      });
    } catch (error) {
      return fail(res, error, "DASHBOARD ERROR:");
    }
  }

  async get_dashboard_single_news(req, res) {
    try {
      const news = await newsModel.findById(req.params.id);

      if (!news) return notFound(res);

      return res.status(200).json({
        success: true,
        news,
      });
    } catch (error) {
      return fail(res, error, "DASHBOARD SINGLE ERROR:");
    }
  }

  // ================= UPDATE NEWS STATUS =================
  async update_news_status(req, res) {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only admin can update status",
        });
      }

      const news = await newsModel.findByIdAndUpdate(
        req.params.id,
        {
          status: req.body.status,

          // Deactive করলে Pin সরিয়ে দেবে
          ...(req.body.status === "deactive"
            ? {
                isPinned: false,
                pinnedAt: null,
              }
            : {}),
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

      if (!news) return notFound(res);

      return res.status(200).json({
        success: true,
        message: "Status updated",
        news,
      });
    } catch (error) {
      return fail(res, error, "STATUS ERROR:");
    }
  }

  // ================= PIN FEATURED NEWS =================
  async pin_news(req, res) {
    try {
      // শুধু Admin Pin করতে পারবে
      if (req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only admin can pin news",
        });
      }

      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid news ID",
        });
      }

      const targetNews = await newsModel.findOne({
        _id: id,
        status: "active",
      });

      if (!targetNews) {
        return res.status(404).json({
          success: false,
          message: "Active news not found",
        });
      }

      // আগের সব Pin সরিয়ে দেবে
      await newsModel.updateMany(
        { isPinned: true },
        {
          $set: {
            isPinned: false,
            pinnedAt: null,
          },
        }
      );

      // নতুন News Pin করবে
      const news = await newsModel.findByIdAndUpdate(
        id,
        {
          $set: {
            isPinned: true,
            pinnedAt: new Date(),
          },
        },
        {
          returnDocument: "after",
        }
      );

      return res.status(200).json({
        success: true,
        message: "Featured news pinned successfully",
        news,
      });
    } catch (error) {
      return fail(res, error, "PIN NEWS ERROR:");
    }
  }

  // ================= UNPIN FEATURED NEWS =================
  async unpin_news(req, res) {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only admin can unpin news",
        });
      }

      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid news ID",
        });
      }

      const news = await newsModel.findByIdAndUpdate(
        id,
        {
          $set: {
            isPinned: false,
            pinnedAt: null,
          },
        },
        {
          returnDocument: "after",
        }
      );

      if (!news) return notFound(res);

      return res.status(200).json({
        success: true,
        message: "Featured news unpinned successfully",
        news,
      });
    } catch (error) {
      return fail(res, error, "UNPIN NEWS ERROR:");
    }
  }

  // ================= GET FEATURED NEWS =================
  async get_featured_news(req, res) {
    try {
      // প্রথমে Pin করা Active News খুঁজবে
      let news = await newsModel
        .findOne({
          isPinned: true,
          status: "active",
        })
        .sort({ pinnedAt: -1 });

      // Pin না থাকলে সর্বশেষ Active News দেখাবে
      if (!news) {
        news = await newsModel
          .findOne({
            status: "active",
            category: { $ne: SOCIAL },
          })
          .sort({
            createdAt: -1,
          });
      }

      return res.status(200).json({
        success: true,
        news,
        isPinned: news ? news.isPinned : false,
      });
    } catch (error) {
      return fail(res, error, "FEATURED NEWS ERROR:");
    }
  }

  // ================= DELETE NEWS =================
  async delete_news(req, res) {
    try {
      const { id } = req.params;

      const news = await newsModel.findById(id);

      if (!news) return notFound(res);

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
      return fail(res, error, "DELETE ERROR:");
    }
  }

  // ================= PUBLIC (শুধু active) =================
  async get_all_news(req, res) {
    try {
      // header চাইলে শুধু সোশ্যাল মিডিয়া,
      // অন্য সব জায়গায় সেটা বাদ
      const category =
        req.query.category === SOCIAL
          ? SOCIAL
          : { $ne: SOCIAL };

      const news = await newsModel
        .find({
          status: "active",
          category,
        })
        .sort({
          createdAt: -1,
        }).lean();
      news.forEach(slim);

      return res.status(200).json({
        success: true,
        news,
      });
    } catch (error) {
      return fail(res, error, "ALL NEWS ERROR:");
    }
  }

  // ================= CATEGORY NEWS =================
  async getNewsByCategory(req, res) {
    try {
      const category = String(
        req.query.category || ""
      ).trim();

      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Category is required",
        });
      }

      const safe = category.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const news = await newsModel
        .find({
          status: "active",
          category: {
            $regex: new RegExp(`^${safe}$`, "i"),
          },
        })
        .sort({
          createdAt: -1,
        }).lean();
      news.forEach(slim);

      return res.status(200).json({
        success: true,
        news,
      });
    } catch (error) {
      return fail(res, error, "CATEGORY ERROR:");
    }
  }

  // ================= SEARCH NEWS =================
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
          title: {
            $regex: safe,
            $options: "i",
          },
        })
        .select("title slug category")
        .limit(10);

      return res.status(200).json({
        success: true,
        news,
      });
    } catch (error) {
      return fail(res, error, "SEARCH ERROR:");
    }
  }

  // ================= NEWS BY SLUG =================
  async get_news_by_slug(req, res) {
    return sendPublicNews(res, req.params.slug);
  }

  // ================= NEWS BY ID =================
  async getNewsById(req, res) {
    return sendPublicNews(res, req.params.id);
  }
}

module.exports = new newsController();

function slim(n) {
  if (n.description) {
    n.description = n.description
      .replace(/<\/?(span|font)\b[^>]*>/gi, "")
      .replace(/\s(style|class|lang)="[^"]*"/gi, "");
  }
}
