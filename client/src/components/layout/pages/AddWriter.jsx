
import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";

const inputClass =
  "w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

const categories = [
  ["socialmedia", "সোশ্যাল মিডিয়া"],
  ["educationhealth", "শিক্ষা ও স্বাস্থ্য"],
  ["sports", "খেলা"],
  ["politics", "রাজনীতি"],
  ["technology", "প্রযুক্তি"],
  ["international", "আন্তর্জাতিক"],
  ["national", "জাতীয়"],
  ["country", "দেশজুড়ে"],
  ["capital", "রাজধানী"],
  ["economy", "অর্থনীতি"],
  ["entertainment", "বিনোদন"],
  ["lifestyle", "লাইফস্টাইল"],
  ["pressclub", "প্রেসক্লাব"],
  ["world", "বিশ্ব"],
  ["development", "উন্নয়ন"],
  ["culture", "শিল্প সংস্কৃতি"],
  ["business", "বাণিজ্য"],
  ["education", "শিক্ষা"],
  ["health", "স্বাস্থ্য"],
  ["opinion", "মতামত"],
  ["religion", "ধর্ম"],
  ["crime", "অপরাধ"],
  ["law", "আইন-আদালত"],
  ["jobs", "চাকরি"],
  ["miscellaneous", "পাঁচমিশালী"],
];

const Field = ({ label, htmlFor, children }) => (
  <div className="flex flex-col gap-1.5 min-w-0 w-full">
    <label
      htmlFor={htmlFor}
      className="text-sm font-medium text-slate-700"
    >
      {label}
    </label>
    {children}
  </div>
);

const EyeIcon = ({ off }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

const AddWriter = () => {
  const navigate = useNavigate();
  const { store } = useContext(storeContext);

  const [state, setState] = useState({
    name: "",
    email: "",
    password: "",
    category: "",
  });

  const [loader, setLoader] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const inputHandler = (e) => {
    setState((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    const token = store?.token;

    if (!token) {
      toast.error("Unauthorized! Please login again.");
      return;
    }

    try {
      setLoader(true);

      const { data } = await axios.post(
        `${base_url}/api/writer/add`,
        state,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(data.message || "Writer added successfully");
      navigate("/dashboard/writers");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden">

      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-3 px-6 py-4 border-b border-slate-200">

        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Add Writer
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Create a login and assign a news category.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <Link
            to="/dashboard/writers"
            className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition"
          >
            Writers
          </Link>

          <Link
            to="/dashboard/add-ad"
            className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition"
          >
            Add Ad
          </Link>

        </div>
      </div>

      {/* FORM */}
      <form onSubmit={submit} className="w-full p-6">

        <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

          {/* NAME */}
          <Field label="Name" htmlFor="name">
            <input
              id="name"
              type="text"
              name="name"
              value={state.name}
              onChange={inputHandler}
              required
              placeholder="Enter name"
              className={inputClass}
            />
          </Field>

          {/* CATEGORY */}
          <Field label="Category" htmlFor="category">
            <select
              id="category"
              name="category"
              value={state.category}
              onChange={inputHandler}
              required
              className={inputClass}
            >
              <option value="">Select category</option>

              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          {/* EMAIL */}
          <Field label="Email" htmlFor="email">
            <input
              id="email"
              type="email"
              name="email"
              value={state.email}
              onChange={inputHandler}
              required
              placeholder="writer@example.com"
              className={inputClass}
            />
          </Field>

          {/* PASSWORD */}
          <Field label="Password" htmlFor="password">
            <div className="relative w-full">

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={state.password}
                onChange={inputHandler}
                required
                autoComplete="new-password"
                placeholder="Enter password"
                className={`${inputClass} pr-11`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-slate-500 hover:text-slate-900 transition"
              >
                <EyeIcon off={showPassword} />
              </button>

            </div>
          </Field>

        </div>

        {/* SUBMIT BUTTON */}
        <div className="w-full max-w-3xl flex justify-end mt-6 pt-5 border-t border-slate-200">

          <button
            type="submit"
            disabled={loader}
            className="w-full sm:w-auto px-6 h-11 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loader ? "Adding..." : "Add Writer"}
          </button>

        </div>

      </form>
    </div>
  );
};

export default AddWriter;
