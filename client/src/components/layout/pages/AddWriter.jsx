import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";

const inputClass = "px-3 py-2 border border-gray-200 rounded-md outline-none h-11";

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

  const inputHandler = (e) => {
    setState((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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
      const { data } = await axios.post(`${base_url}/api/writer/add`, state, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(data.message || "Writer added successfully");
      navigate("/dashboard/writers");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* HEADER */}
      <div className="flex justify-between items-center p-5 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-slate-700">Add Writer</h2>

        <div className="flex gap-3">
          <Link className="px-4 py-2 bg-black text-white rounded-md" to="/dashboard/writers">
            Writers
          </Link>
          <Link className="px-4 py-2 bg-black text-white rounded-md" to="/dashboard/add-ad">
            Add Ad
          </Link>
        </div>
      </div>

      {/* FORM */}
      <div className="p-6">
        <form onSubmit={submit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">Name</label>
              <input
                type="text"
                name="name"
                value={state.name}
                onChange={inputHandler}
                required
                placeholder="Enter name"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">Category</label>
              <select
                name="category"
                value={state.category}
                onChange={inputHandler}
                required
                className={inputClass}
              >
                <option value="">--- select category ---</option>
                <option value="sports">খেলা</option>
                <option value="politics">রাজনীতি</option>
                <option value="tech">প্রযুক্তি</option>
                <option value="international">আন্তর্জাতিক</option>
                <option value="national">জাতীয়</option>
                <option value="country">দেশজুড়ে</option>
                <option value="capital">রাজধানী</option>
                <option value="economy">অর্থনীতি</option>
                <option value="entertainment">বিনোদন</option>
                <option value="lifestyle">লাইফস্টাইল</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">Email</label>
              <input
                type="email"
                name="email"
                value={state.email}
                onChange={inputHandler}
                required
                placeholder="Enter email"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">Password</label>
              <input
                type="password"
                name="password"
                value={state.password}
                onChange={inputHandler}
                required
                placeholder="Enter password"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              disabled={loader}
              className={`px-6 py-2 text-white rounded-md transition shadow-sm ${
                loader ? "bg-gray-400" : "bg-black"
              }`}
            >
              {loader ? "Adding..." : "Add Writer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddWriter;