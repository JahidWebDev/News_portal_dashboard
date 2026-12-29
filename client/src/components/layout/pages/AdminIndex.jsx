
import React, { useContext, useEffect, useState, useCallback } from "react";
import {
  FaEye,
  FaNewspaper,
  FaClock,
  FaCheck,
  FaBan,
  FaPenNib,
  FaUsers,
  FaChartLine,
  FaEye as FaPageViews,
  FaSyncAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";

const STATUS = {
  active: { label: "Active", style: "bg-green-100 text-green-700" },
  pending: { label: "Pending", style: "bg-amber-100 text-amber-900" },
  deactive: { label: "Deactive", style: "bg-gray-100 text-gray-600" },
};

const focus =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2";

const AdminIndex = () => {
  const { store } = useContext(storeContext);

  const [newsStats, setNewsStats] = useState({
    totalNews: 0,
    pendingNews: 0,
    activeNews: 0,
    deactiveNews: 0,
    writers: 0,
  });

  const [recentNews, setRecentNews] = useState([]);

  const [visitorStats, setVisitorStats] = useState({
    totalVisitors: 0,
    todayVisitors: 0,
    todayPageViews: 0,
    totalPageViews: 0,
  });

  const [liveVisitors, setLiveVisitors] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newsError, setNewsError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    if (!store.token) return;

    try {
      setError("");
      setNewsError("");

      const headers = {
        Authorization: `Bearer ${store.token}`,
      };

      const [
        statsResponse,
        liveResponse,
        newsResponse,
        writersResponse,
      ] = await Promise.all([
        fetch(`${base_url}/api/visitors/stats`, { headers }),
        fetch(`${base_url}/api/visitors/live`, { headers }),
        fetch(`${base_url}/api/news/dashboard/news`, { headers }),
        fetch(`${base_url}/api/auth/writers`, { headers }),
      ]);

      // Visitor Analytics
      try {
        if (!statsResponse.ok || !liveResponse.ok) {
          throw new Error("Unable to load visitor analytics");
        }

        const statsData = await statsResponse.json();
        const liveData = await liveResponse.json();

        if (!statsData.success || !liveData.success) {
          throw new Error("Visitor API returned an error");
        }

        setVisitorStats(statsData.stats);
        setLiveVisitors(liveData.liveVisitors);
      } catch (visitorError) {
        console.error("Visitor error:", visitorError);
        setError(visitorError.message);
      }

      // News Statistics and Recent News
      try {
        if (!newsResponse.ok) {
          throw new Error("Unable to load news data");
        }

        const newsData = await newsResponse.json();

        if (!newsData.success) {
          throw new Error(newsData.message || "News API error");
        }

        const allNews = Array.isArray(newsData.news)
          ? newsData.news
          : [];

        const totalNews = allNews.length;

        const pendingNews = allNews.filter(
          (news) => news.status === "pending"
        ).length;

        const activeNews = allNews.filter(
          (news) => news.status === "active"
        ).length;

        const deactiveNews = allNews.filter(
          (news) => news.status === "deactive"
        ).length;

        setNewsStats((previous) => ({
          ...previous,
          totalNews,
          pendingNews,
          activeNews,
          deactiveNews,
        }));

        setRecentNews(allNews.slice(0, 7));
      } catch (newsErr) {
        console.error("News dashboard error:", newsErr);
        setNewsError(newsErr.message);
      }

      // Writer Count
      try {
        if (!writersResponse.ok) {
          throw new Error("Unable to load writers");
        }

        const writersData = await writersResponse.json();

        if (!writersData.success) {
          throw new Error("Writer API returned an error");
        }

        setNewsStats((previous) => ({
          ...previous,
          writers: Number(writersData.total) || 0,
        }));
      } catch (writerError) {
        console.error("Writer error:", writerError);
        setNewsError((previous) =>
          previous
            ? `${previous} | ${writerError.message}`
            : writerError.message
        );
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setNewsError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [store.token]);

  useEffect(() => {
    if (!store.token) {
      setLoading(false);
      setError("Admin authentication required");
      return;
    }

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 15000);

    return () => clearInterval(interval);
  }, [store.token, fetchDashboardData]);

  const visitorCards = [
    {
      title: "Live Visitors",
      count: liveVisitors,
      icon: FaUsers,
      tone: "bg-green-100 text-green-700",
    },
    {
      title: "Total Visitors",
      count: visitorStats.totalVisitors,
      icon: FaChartLine,
      tone: "bg-gray-900 text-white",
    },
    {
      title: "Today's Visitors",
      count: visitorStats.todayVisitors,
      icon: FaUsers,
      tone: "bg-amber-100 text-amber-800",
    },
    {
      title: "Total Page Views",
      count: visitorStats.totalPageViews,
      icon: FaPageViews,
      tone: "bg-blue-100 text-blue-700",
    },
  ];

  const stats = [
    {
      title: "Total news",
      count: newsStats.totalNews,
      icon: FaNewspaper,
      tone: "bg-gray-900 text-white",
    },
    {
      title: "Pending news",
      count: newsStats.pendingNews,
      icon: FaClock,
      tone: "bg-amber-100 text-amber-800",
    },
    {
      title: "Active news",
      count: newsStats.activeNews,
      icon: FaCheck,
      tone: "bg-green-100 text-green-700",
    },
    {
      title: "Deactive news",
      count: newsStats.deactiveNews,
      icon: FaBan,
      tone: "bg-gray-100 text-gray-600",
    },
    {
      title: "Writers",
      count: newsStats.writers,
      icon: FaPenNib,
      tone: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="flex flex-col gap-3 bg-gray-100 p-3 text-gray-900 lg:h-[calc(100vh-var(--top-offset,0px))] lg:overflow-hidden lg:pl-0">

      <header className="flex shrink-0 items-center justify-between border-b-4 border-gray-900 pb-2">
        <h1 className="font-serif text-2xl font-bold">
          Newsroom overview
        </h1>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center gap-2 rounded-md bg-gray-900 px-3 py-2 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {/* Visitor Analytics */}
      <section className="shrink-0">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold">
            Visitor Analytics
          </h2>

          <span className="flex items-center gap-1 text-xs font-medium text-green-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
            Live Tracking
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {visitorCards.map(({ title, count, icon: Icon, tone }) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-lg bg-white p-3"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone}`}>
                <Icon aria-hidden="true" />
              </span>

              <div className="flex min-w-0 flex-col-reverse">
                <dt className="text-xs text-gray-500">{title}</dt>
                <dd className="text-2xl font-bold leading-tight tabular-nums">
                  {loading ? "..." : count.toLocaleString()}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        {error && (
          <p className="mt-2 rounded-md bg-red-50 p-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      {/* Real News Statistics */}
      <dl className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(({ title, count, icon: Icon, tone }) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-lg bg-white p-3"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone}`}>
              <Icon aria-hidden="true" />
            </span>

            <div className="flex flex-col-reverse">
              <dt className="text-sm text-gray-500">{title}</dt>
              <dd className="text-2xl font-bold leading-tight tabular-nums">
                {loading ? "..." : count.toLocaleString()}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      {newsError && (
        <p className="rounded-md bg-red-50 p-2 text-sm text-red-700">
          {newsError}
        </p>
      )}

      {/* Recent News */}
      <section className="flex flex-col rounded-lg bg-white lg:min-h-0 lg:flex-1">
        <div className="flex shrink-0 items-center justify-between px-4 py-3">
          <h2 className="font-serif text-xl font-bold">
            Recent news
          </h2>

          <Link
            to="/dashboard/news"
            className={`rounded text-sm font-medium text-red-700 hover:underline ${focus}`}
          >
            View all
          </Link>
        </div>

        <div className="overflow-auto lg:min-h-0 lg:flex-1">
          <table className="w-full whitespace-nowrap text-left text-sm text-gray-600">
            <thead className="sticky top-0 bg-gray-50 text-gray-700">
              <tr>
                {["No", "Story", "Category", "Description", "Date", "Status", "Action"].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-4 py-2.5 font-semibold"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading && recentNews.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center">
                    Loading news...
                  </td>
                </tr>
              ) : recentNews.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center">
                    No news found
                  </td>
                </tr>
              ) : (
                recentNews.map((news, i) => {
                  const status = STATUS[news.status] || {
                    label: news.status || "Unknown",
                    style: "bg-gray-100 text-gray-600",
                  };

                  return (
                    <tr key={news._id || news.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 tabular-nums">
                        {i + 1}
                      </td>

                      <td className="px-4 py-2">
                        <div className="flex items-center gap-3">
                          <img
                            className="h-10 w-14 shrink-0 rounded bg-gray-200 object-cover"
                            src={news.image || ""}
                            alt=""
                          />

                          <span className="max-w-xs truncate font-serif text-base text-gray-900">
                            {news.title}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-2">
                        {news.category}
                      </td>

                     <td>
  {news.description?.replace(/<[^>]*>/g, "").trim()}
</td>

                      <td className="px-4 py-2">
                        {news.createdAt
                          ? new Date(news.createdAt).toLocaleDateString()
                          : news.date
                            ? new Date(news.date).toLocaleDateString()
                            : "N/A"}
                      </td>

                      <td className="px-4 py-2">
                        <span className={`rounded px-2.5 py-1 text-xs font-medium ${status.style}`}>
                          {status.label}
                        </span>
                      </td>

                      <td className="px-4 py-2">
                        <Link
                          to={`/view/${news._id || news.id}`}
                          aria-label={`View ${news.title}`}
                          className={`inline-flex rounded-md bg-gray-100 p-2 text-gray-700 hover:bg-gray-900 hover:text-white ${focus}`}
                        >
                          <FaEye aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminIndex;
