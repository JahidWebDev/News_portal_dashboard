import React from "react";
import { FaEye, FaNewspaper, FaClock, FaCheck, FaBan, FaPenNib } from "react-icons/fa";
import { Link } from "react-router-dom";

/* Sample data. Replace with your API response. */
const STATS = [
  { title: "Total news", count: 50, icon: FaNewspaper, tone: "bg-gray-900 text-white" },
  { title: "Pending news", count: 50, icon: FaClock, tone: "bg-amber-100 text-amber-800" },
  { title: "Active news", count: 50, icon: FaCheck, tone: "bg-green-100 text-green-700" },
  { title: "Deactive news", count: 50, icon: FaBan, tone: "bg-gray-100 text-gray-600" },
  { title: "Writers", count: 50, icon: FaPenNib, tone: "bg-red-50 text-red-600" },
];

const NEWS = Array.from({ length: 7 }, (_, i) => ({
  id: i + 1,
  title: "India gets its longest glass b...",
  image:
    "https://res.cloudinary.com/dpj4vsqbo/image/upload/v1696952625/news/g7ihrhbxqdg5luzxtd9y.webp",
  category: "Travel",
  description: "You all must have wa...",
  date: "Oct 10, 2023",
  status: "active",
}));

const STATUS = {
  active: { label: "Active", style: "bg-green-100 text-green-700" },
  pending: { label: "Pending", style: "bg-amber-100 text-amber-900" },
  deactive: { label: "Deactive", style: "bg-gray-100 text-gray-600" },
};

const focus =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2";

const AdminIndex = () => {
  return (
    <div className="flex flex-col gap-3 bg-gray-100 p-3 text-gray-900 lg:h-[calc(100vh-var(--top-offset,0px))] lg:overflow-hidden lg:pl-0">
      <header className="shrink-0 border-b-4 border-gray-900 pb-2">
        <h1 className="font-serif text-2xl font-bold">Newsroom overview</h1>
      </header>

      {/* Stats */}
      <dl className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-5">
        {STATS.map(({ title, count, icon: Icon, tone }) => (
          <div key={title} className="flex items-center gap-3 rounded-lg bg-white p-3">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone}`}>
              <Icon aria-hidden="true" />
            </span>
            <div className="flex flex-col-reverse">
              <dt className="text-sm text-gray-500">{title}</dt>
              <dd className="text-2xl font-bold leading-tight tabular-nums">{count}</dd>
            </div>
          </div>
        ))}
      </dl>

      {/* Table */}
      <section className="flex flex-col rounded-lg bg-white lg:min-h-0 lg:flex-1">
        <div className="flex shrink-0 items-center justify-between px-4 py-3">
          <h2 className="font-serif text-xl font-bold">Recent news</h2>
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
                  <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {NEWS.map((news, i) => (
                <tr key={news.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 tabular-nums">{i + 1}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      <img className="h-10 w-14 shrink-0 rounded bg-gray-200 object-cover" src={news.image} alt="" />
                      <span className="max-w-xs truncate font-serif text-base text-gray-900">
                        {news.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2">{news.category}</td>
                  <td className="max-w-xs truncate px-4 py-2">{news.description}</td>
                  <td className="px-4 py-2">{news.date}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded px-2.5 py-1 text-xs font-medium ${STATUS[news.status].style}`}>
                      {STATUS[news.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <Link
                      to={`/view/${news.id}`}
                      aria-label={`View ${news.title}`}
                      className={`inline-flex rounded-md bg-gray-100 p-2 text-gray-700 hover:bg-gray-900 hover:text-white ${focus}`}
                    >
                      <FaEye aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminIndex;