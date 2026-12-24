import React, { useState } from "react";
import { FaPenNib, FaCheck, FaClock, FaFileAlt } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import { Link } from "react-router-dom";

/* Sample data. Replace with your API response. */
const COUNTS = { draft: 1, review: 5, published: 18 };

const STORIES = [
  { id: 1, title: "Sports Highlights", section: "Sports", status: "draft", when: "Yesterday" },
  { id: 2, title: "Politics Update Today", section: "Politics", status: "review", when: "1 hour ago" },
  { id: 3, title: "Markets Close Higher After Rate Decision", section: "Business", status: "review", when: "3 hours ago" },
  { id: 4, title: "City Schools Announce New Calendar", section: "Education", status: "review", when: "Yesterday" },
  { id: 5, title: "Winter Health Advice From Local Doctors", section: "Health", status: "review", when: "2 days ago" },
  { id: 6, title: "Film Festival Lineup Revealed", section: "Culture", status: "review", when: "3 days ago" },
  { id: 7, title: "New Tech Trends 2026", section: "Technology", status: "published", when: "2 min ago" },
  { id: 8, title: "Metro Line Extension Opens to Riders", section: "City", status: "published", when: "2 days ago" },
  { id: 9, title: "Farmers Report Strong Rice Harvest", section: "Economy", status: "published", when: "4 days ago" },
];

const VIEWS = [
  { day: "Fri", value: 96 },
  { day: "Sat", value: 142 },
  { day: "Sun", value: 180 },
  { day: "Mon", value: 121 },
  { day: "Tue", value: 214 },
  { day: "Wed", value: 268 },
  { day: "Thu", value: 183 },
];

const ACTIVITY = [
  { id: 1, icon: FaCheck, text: "Published “New Tech Trends 2026”", when: "2 min ago" },
  { id: 2, icon: FaPenNib, text: "Edited “Politics Update Today”", when: "1 hour ago" },
  { id: 3, icon: FaFileAlt, text: "Saved draft “Sports Highlights”", when: "Yesterday" },
];

const STATUS = {
  draft: { label: "Drafts", tag: "Draft", bar: "bg-gray-300", pill: "bg-gray-100 text-gray-700" },
  review: { label: "In review", tag: "In review", bar: "bg-amber-400", pill: "bg-amber-100 text-amber-900" },
  published: { label: "Published", tag: "Published", bar: "bg-red-600", pill: "bg-red-50 text-red-700" },
};

const focus =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2";

const WriterIndex = ({ name = "Writer" }) => {
  const [filter, setFilter] = useState("all");

  const total = COUNTS.draft + COUNTS.review + COUNTS.published;
  const stories = filter === "all" ? STORIES : STORIES.filter((s) => s.status === filter);
  const matching = filter === "all" ? total : COUNTS[filter];

  const weekViews = VIEWS.reduce((sum, d) => sum + d.value, 0);
  const peak = Math.max(...VIEWS.map((d) => d.value));

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-gray-100 p-3 text-gray-900 lg:h-[calc(100vh-var(--top-offset,0px))] lg:min-h-0 lg:overflow-hidden lg:pl-0">
      <div className="flex h-full w-full flex-col gap-3">
        {/* Masthead */}
        <header className="flex flex-col gap-4 shrink-0 border-b-4 border-gray-900 pb-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">{today}</p>
            <h1 className="font-serif text-2xl font-bold">
              Welcome back, {name}
            </h1>
          </div>
          <Link
            to="/dashboard/news/create"
            className={`inline-flex items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-gray-900 ${focus}`}
          >
            <IoMdAdd className="text-xl" aria-hidden="true" />
            Create news
          </Link>
        </header>

        {/* Pipeline: each stage filters the story list */}
        <section aria-label="Your stories by status" className="shrink-0 rounded-lg bg-white p-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl font-bold">{total} stories</h2>
            {filter !== "all" && (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`rounded text-sm font-medium text-red-700 hover:underline ${focus}`}
              >
                Show all
              </button>
            )}
          </div>

          <div className="mt-2 flex h-2 gap-1 overflow-hidden rounded-full" aria-hidden="true">
            {Object.entries(STATUS).map(([key, s]) => (
              <div
                key={key}
                className={`${s.bar} transition-opacity ${filter !== "all" && filter !== key ? "opacity-25" : ""}`}
                style={{ flexGrow: COUNTS[key] }}
              />
            ))}
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2">
            {Object.entries(STATUS).map(([key, s]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(filter === key ? "all" : key)}
                className={`flex flex-col items-start justify-between gap-1 rounded-md border px-3 py-1.5 text-left sm:flex-row sm:items-center transition-colors ${focus} ${
                  filter === key ? "border-gray-900 bg-gray-50" : "border-transparent hover:bg-gray-50"
                }`}
              >
                <span className="flex items-center gap-2 text-sm text-gray-600">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.bar}`} />
                  {s.label}
                </span>
                <span className="text-xl font-bold tabular-nums">{COUNTS[key]}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-3">
          {/* Stories */}
          <section className="flex flex-col rounded-lg bg-white p-4 lg:col-span-2 lg:min-h-0">
            <h2 className="font-serif text-xl font-bold">
              {filter === "all" ? "Recent stories" : STATUS[filter].label}
            </h2>

            {stories.length === 0 ? (
              <p className="py-10 text-center text-gray-500">
                Nothing here yet. Select Create news to start a story.
              </p>
            ) : (
              <ul className="mt-1 divide-y divide-gray-100 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-2">
                {stories.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-4 py-2">
                    <div className="min-w-0">
                      <p className="font-serif sm:truncate text-lg leading-snug">{s.title}</p>
                      <p className="mt-0.5 text-sm text-gray-500">
                        {s.section}, {s.when.toLowerCase()}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded px-2.5 py-1 text-xs font-medium ${STATUS[s.status].pill}`}>
                      {STATUS[s.status].tag}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-auto border-t border-gray-100 pt-2 text-sm text-gray-500">
              Showing {stories.length} of {matching}
            </p>
          </section>

          <div className="flex flex-col gap-3 lg:min-h-0">
            {/* Views */}
            <section className="shrink-0 rounded-lg bg-gray-900 p-4 text-white">
              <h2 className="text-sm text-gray-300">Views in the last 7 days</h2>
              <p className="mt-1 text-2xl font-bold tabular-nums">{weekViews.toLocaleString("en-US")}</p>

              <ul className="mt-2 flex h-24 items-end gap-2">
                {VIEWS.map((d) => (
                  <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-xs tabular-nums text-gray-300">{d.value}</span>
                    <span
                      aria-hidden="true"
                      className={`w-full rounded-t ${d.value === peak ? "bg-red-500" : "bg-gray-600"}`}
                      style={{ height: `${(d.value / peak) * 55}%` }}
                    />
                    <span className="text-xs text-gray-400">{d.day}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Activity */}
            <section className="rounded-lg bg-white p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
              <h2 className="font-serif text-xl font-bold">Recent activity</h2>
              <ul className="mt-2 space-y-2">
                {ACTIVITY.map(({ id, icon: Icon, text, when }) => (
                  <li key={id} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                      <Icon className="text-xs" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm">{text}</p>
                      <p className="flex items-center gap-1 text-xs text-gray-500">
                        <FaClock aria-hidden="true" />
                        {when}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WriterIndex;