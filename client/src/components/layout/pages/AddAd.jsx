
import React, { useContext, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";

const inputClass =
  "px-3 py-2 border border-gray-200 rounded-md outline-none h-11";

const positions = [
  {
    value: "banner",
    label: "Banner (Top Advertisement)",
    size: "1014 × 126",
  },
  {
    value: "top",
    label: "Top (News Details)",
    size: "1014 × 126",
  },
  {
    value: "sidebar",
    label: "Sidebar (হোম পেজে উপরে ডানে)",
    size: "640 × 1120",
  },
  {
    value: "category",
    label: "Category / News Details Sidebar",
    size: "305 × 300",
  },
  {
    value: "article",
    label: "Article (News Content-এর মধ্যে)",
    size: "305 × 300",
  },
  {
    value: "economy",
    label: "অর্থনীতি Section",
    size: "700 × 800",
  },
  {
    value: "bottom",
    label: "Bottom (News Details)",
    size: "1200 × 292",
  },
];

const AddAd = () => {
  const { store } = useContext(storeContext);

  const [loader, setLoader] = useState(false);
  const [position, setPosition] = useState("");

  const size = positions.find((p) => p.value === position)?.size;

  const submit = async (e) => {
    e.preventDefault();

    const form = e.target;
    const image = form.elements.image?.files?.[0];

    if (!store?.token) {
      toast.error("Unauthorized! Please login again.");
      return;
    }

    if (!image) {
      toast.error("Please select an advertisement image");
      return;
    }

    if (image.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    try {
      setLoader(true);

      const formData = new FormData(form);

      const { data } = await axios.post(
        `${base_url}/api/ads/add`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${store.token}`,
          },
        }
      );

      toast.success(data.message || "Ad added successfully");

      form.reset();
      setPosition("");
    } catch (error) {
      console.error("Add Advertisement Error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Advertisement upload failed"
      );
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* HEADER */}
      <div className="p-5 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-slate-700">
          Add Advertisement
        </h2>
      </div>

      {/* FORM */}
      <div className="p-6">
        <form onSubmit={submit} encType="multipart/form-data">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* TITLE */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">
                Title
              </label>

              <input
                name="title"
                type="text"
                required
                placeholder="Enter ad title"
                className={inputClass}
              />
            </div>

            {/* POSITION */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">
                Position
              </label>

              <select
                name="position"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className={inputClass}
              >
                <option value="">--- select position ---</option>

                {positions.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>

              {size && (
                <p className="text-xs text-gray-500">
                  Recommended image size: {size} px
                </p>
              )}
            </div>

            {/* LINK */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">
                Link (optional)
              </label>

              <input
                name="link"
                type="url"
                placeholder="https://example.com"
                className={inputClass}
              />
            </div>

            {/* IMAGE */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-600">
                Image (max 2MB)
              </label>

              <input
                name="image"
                type="file"
                required
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="px-3 py-2 border border-gray-200 rounded-md h-11"
              />

              <p className="text-xs text-gray-500">
                JPG, PNG, WEBP, GIF
              </p>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="mt-6">
            <button
              type="submit"
              disabled={loader}
              className={`px-6 py-2 text-white rounded-md transition shadow-sm ${
                loader ? "bg-gray-400" : "bg-black"
              }`}
            >
              {loader ? "Adding..." : "Add Ad"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAd;
