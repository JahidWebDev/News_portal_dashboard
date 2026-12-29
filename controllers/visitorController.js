
const visitorModel = require("../models/visitorModel");

// Bangladesh date
const getToday = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());
};

class visitorController {

  // 1. Track visitor
  trackVisitor = async (req, res) => {
    try {
      const { visitorId, pagePath } = req.body;

      if (
        !visitorId ||
        typeof visitorId !== "string" ||
        visitorId.length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid visitorId is required",
        });
      }

      const today = getToday();
      const now = new Date();

      const currentPage =
        typeof pagePath === "string" && pagePath.startsWith("/")
          ? pagePath.slice(0, 500)
          : "/";

      let visitor = await visitorModel.findOne({ visitorId });

      if (!visitor) {
        await visitorModel.create({
          visitorId,
          firstSeen: now,
          lastSeen: now,
          totalVisits: 1,
          totalPageViews: 1,
          currentPage,
          dailyActivity: [
            {
              date: today,
              visits: 1,
              pageViews: 1,
            },
          ],
        });
      } else {
        const isNewSession =
          now.getTime() -
            new Date(visitor.lastSeen).getTime() >
          30 * 60 * 1000;

        visitor.lastSeen = now;
        visitor.currentPage = currentPage;
        visitor.totalPageViews += 1;

        if (isNewSession) {
          visitor.totalVisits += 1;
        }

        let daily = visitor.dailyActivity.find(
          (item) => item.date === today
        );

        if (!daily) {
          visitor.dailyActivity.push({
            date: today,
            visits: isNewSession ? 1 : 0,
            pageViews: 1,
          });
        } else {
          daily.pageViews += 1;

          if (isNewSession) {
            daily.visits += 1;
          }
        }

        await visitor.save();
      }

      return res.status(200).json({
        success: true,
        message: "Visitor tracked successfully",
      });

    } catch (error) {
      console.error("TRACK VISITOR ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Visitor tracking failed",
      });
    }
  };


  // 2. Visitor heartbeat
  heartbeat = async (req, res) => {
    try {
      const { visitorId, pagePath } = req.body;

      if (
        !visitorId ||
        typeof visitorId !== "string" ||
        visitorId.length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid visitorId is required",
        });
      }

      const update = {
        lastSeen: new Date(),
      };

      if (
        typeof pagePath === "string" &&
        pagePath.startsWith("/")
      ) {
        update.currentPage = pagePath.slice(0, 500);
      }

      const visitor = await visitorModel.findOneAndUpdate(
        { visitorId },
        { $set: update },
        { returnDocument: "after" }
      );

      if (!visitor) {
        return res.status(404).json({
          success: false,
          message: "Visitor not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Heartbeat received",
      });

    } catch (error) {
      console.error("HEARTBEAT ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Heartbeat failed",
      });
    }
  };


  // 3. Live visitors (Admin only)
  getLiveVisitors = async (req, res) => {
    try {
      const twoMinutesAgo = new Date(
        Date.now() - 2 * 60 * 1000
      );

      const liveVisitors = await visitorModel.countDocuments({
        lastSeen: {
          $gte: twoMinutesAgo,
        },
      });

      return res.status(200).json({
        success: true,
        liveVisitors,
      });

    } catch (error) {
      console.error("LIVE VISITOR ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Could not get live visitors",
      });
    }
  };


  // 4. Visitor statistics (Admin only)
  getVisitorStats = async (req, res) => {
    try {
      const today = getToday();

      const totalVisitors =
        await visitorModel.countDocuments();

      const todayStats = await visitorModel.aggregate([
        {
          $unwind: "$dailyActivity",
        },
        {
          $match: {
            "dailyActivity.date": today,
          },
        },
        {
          $group: {
            _id: null,
            visitors: {
              $sum: "$dailyActivity.visits",
            },
            pageViews: {
              $sum: "$dailyActivity.pageViews",
            },
          },
        },
      ]);

      const totalPageViews = await visitorModel.aggregate([
        {
          $group: {
            _id: null,
            total: {
              $sum: "$totalPageViews",
            },
          },
        },
      ]);

      return res.status(200).json({
        success: true,
        stats: {
          totalVisitors,
          todayVisitors: todayStats[0]?.visitors || 0,
          todayPageViews: todayStats[0]?.pageViews || 0,
          totalPageViews: totalPageViews[0]?.total || 0,
        },
      });

    } catch (error) {
      console.error("VISITOR STATS ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Could not get visitor statistics",
      });
    }
  };

}

module.exports = new visitorController();
