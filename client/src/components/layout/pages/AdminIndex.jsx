import React, { useContext, useEffect, useState, useCallback } from "react";
import {
  FaEye,
  FaSyncAlt,
  FaUsers,
  FaChartLine,
  FaNewspaper,
  FaClock,
  FaCheck,
  FaBan,
  FaPenNib,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";

const STATUS = {
  active: { label: "Active", dot: "bg-green-600", text: "text-green-700" },
  pending: { label: "Pending", dot: "bg-amber-500", text: "text-amber-800" },
  deactive: { label: "Deactive", dot: "bg-gray-400", text: "text-gray-500" },
};

const focus =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2";

const plainText = (html = "") =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const formatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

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

    const headers = { Authorization: `Bearer ${store.token}` };

    const getJson = async (path, message) => {
      const response = await fetch(`${base_url}${path}`, { headers });
      if (!response.ok) throw new Error(message);
      const data = await response.json();
      if (!data.success) throw new Error(data.message || message);
      return data;
    };

    const loadVisitors = async () => {
      const [stats, live] = await Promise.all([
        getJson("/api/visitors/stats", "Unable to load visitor analytics"),
        getJson("/api/visitors/live", "Unable to load live visitors"),
      ]);
      setVisitorStats(stats.stats);
      setLiveVisitors(live.liveVisitors);
    };

    const loadNews = async () => {
      const data = await getJson(
        "/api/news/dashboard/news",
        "Unable to load news data",
      );
      const all = Array.isArray(data.news) ? data.news : [];
      const countBy = (status) => all.filter((n) => n.status === status).length;

      setNewsStats((previous) => ({
        ...previous,
        totalNews: all.length,
        pendingNews: countBy("pending"),
        activeNews: countBy("active"),
        deactiveNews: countBy("deactive"),
      }));
      setRecentNews(all.slice(0, 7));
    };

    const loadWriters = async () => {
      const data = await getJson("/api/auth/writers", "Unable to load writers");
      setNewsStats((previous) => ({
        ...previous,
        writers: Number(data.total) || 0,
      }));
    };

    const [visitors, news, writers] = await Promise.allSettled([
      loadVisitors(),
      loadNews(),
      loadWriters(),
    ]);

    setError(visitors.reason?.message || "");
    setNewsError(
      [news.reason?.message, writers.reason?.message]
        .filter(Boolean)
        .join(" | "),
    );
    setLoading(false);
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

  const show = (value) =>
    loading ? "..." : Number(value || 0).toLocaleString();

  const visitorCards = [
    ["Live visitors", liveVisitors, FaUsers, "bg-green-100 text-green-700"],
    ["Total visitors", visitorStats.totalVisitors, FaChartLine, "bg-gray-900 text-white"],
    ["Today's visitors", visitorStats.todayVisitors, FaUsers, "bg-amber-100 text-amber-800"],
    ["Total page views", visitorStats.totalPageViews, FaEye, "bg-blue-100 text-blue-700"],
  ];

  const newsCards = [
    ["Total news", newsStats.totalNews, FaNewspaper, "bg-gray-900 text-white"],
    ["Pending news", newsStats.pendingNews, FaClock, "bg-amber-100 text-amber-800"],
    ["Active news", newsStats.activeNews, FaCheck, "bg-green-100 text-green-700"],
    ["Deactive news", newsStats.deactiveNews, FaBan, "bg-gray-100 text-gray-600"],
    ["Writers", newsStats.writers, FaPenNib, "bg-red-50 text-red-600"],
  ];

  const renderCard = ([title, count, Icon, tone]) => (
    <div
      key={title}
      className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone}`}>
        <Icon aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col-reverse">
        <dt className="text-xs text-gray-500">{title}</dt>
        <dd className="text-2xl font-bold leading-tight tabular-nums">{show(count)}</dd>
      </div>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4 bg-gray-100 p-3 text-gray-900 lg:pl-0">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b-4 border-gray-900 pb-3">
        <div>
          <h1 className="font-serif text-2xl font-bold">Newsroom overview</h1>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardData}
          className={`flex items-center gap-2 rounded-md border border-gray-900 px-3 py-2 text-sm font-medium hover:bg-gray-900 hover:text-white ${focus}`}
        >
          <FaSyncAlt aria-hidden="true" />
          Refresh
        </button>
      </header>

      {[error, newsError].filter(Boolean).map((message) => (
        <p
          key={message}
          role="alert"
          className="border-l-4 border-red-600 bg-red-50 p-3 text-sm text-red-700"
        >
          {message}
        </p>
      ))}

      <section>
        <h2 className="mb-2 font-serif text-lg font-bold">Visitor analytics</h2>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {visitorCards.map(renderCard)}
        </dl>
      </section>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {newsCards.map(renderCard)}
      </dl>

      <section className="min-w-0 rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h2 className="font-serif text-xl font-bold">Recent news</h2>
          <Link
            to="/dashboard/news"
            className={`rounded text-sm font-medium text-red-700 hover:underline ${focus}`}
          >
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] table-fixed text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Story</th>
                <th className="w-32 px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold">Description</th>
                <th className="w-32 px-4 py-2.5 font-semibold">Date</th>
                <th className="w-28 px-4 py-2.5 font-semibold">Status</th>
                <th className="w-20 px-4 py-2.5 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {recentNews.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center">
                    {loading ? "Loading news..." : "No news found"}
                  </td>
                </tr>
              ) : (
                recentNews.map((news) => {
                  const id = news._id || news.id;
                  const status = STATUS[news.status] || {
                    label: news.status || "Unknown",
                    dot: "bg-gray-400",
                    text: "text-gray-500",
                  };

                  return (
                    <tr key={id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            className="h-10 w-14 shrink-0 rounded bg-gray-200 object-cover"
                            src={news.image || undefined}
                            alt=""
                          />
                          <p className="min-w-0 truncate font-serif text-base text-gray-900">
                            {news.title}
                          </p>
                        </div>
                      </td>
                      <td className="truncate px-4 py-3">{news.category}</td>
                      <td className="truncate px-4 py-3">
                        {plainText(news.description)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatDate(news.createdAt || news.date)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`flex items-center gap-2 font-medium ${status.text}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${status.dot}`}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/view/${id}`}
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