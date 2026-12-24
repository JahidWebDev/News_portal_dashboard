import React, { useContext, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";
import Cropper from "react-easy-crop";

const MAX_WIDTH = 1600; // ফাইল যেন 2MB-এর নিচে থাকে

// বেছে নেওয়া অংশ থেকে নতুন ছবি বানায়
async function cropImage(src, area, name) {
  const img = new window.Image();
  img.src = src;
  await img.decode();

  const scale = Math.min(1, MAX_WIDTH / area.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // transparent ছবি কালো হবে না
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("Crop failed");
  return new File([blob], name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

function ImageCropper({ aspect, onCropped }) {
  const [file, setFile] = useState(null);
  const [src, setSrc] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const latest = useRef(0);

  const isGif = file?.type === "image/gif";

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleSelect = (e) => {
    const selected = e.target.files?.[0] || null;
    latest.current += 1;
    setFile(selected);
    setSrc("");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    // GIF crop করলে animation নষ্ট হয়, তাই আসল ফাইলই যাবে
    onCropped(selected?.type === "image/gif" ? selected : null);
  };

  // ছবি সরানো বা zoom শেষ হলে নিজে থেকেই crop হয়
  const handleComplete = async (_, pixels) => {
    const id = ++latest.current;
    try {
      const result = await cropImage(src, pixels, file.name);
      if (id === latest.current) onCropped(result);
    } catch (error) {
      console.error("Crop Error:", error);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        type="file"
        required
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleSelect}
        className="px-3 py-2 border border-gray-200 rounded-md h-11"
      />

      {src && isGif && <img src={src} alt="preview" className="max-h-64 object-contain" />}

      {src && !isGif && (
        <>
          <div className="relative w-full h-80 bg-gray-900 rounded-md overflow-hidden">
            <Cropper
              image={src}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={handleComplete}
            />
          </div>

          <input
            type="range"
            aria-label="Zoom"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
        </>
      )}
    </div>
  );
}

const inputClass =
  "px-3 py-2 border border-gray-200 rounded-md outline-none h-11";

const positions = [
  {
    value: "banner",
    label: "Banner (Top Advertisement)",
    size: "1014 × 133",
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

  const [image, setImage] = useState(null);
  const [resetKey, setResetKey] = useState(0);

  const size = positions.find((p) => p.value === position)?.size;

  // "640 × 1120" থেকে ratio বের করে
  const [width, height] = size ? size.split("×").map(Number) : [];
  // হোম পেজের banner বক্স ঠিক 38:5
  const aspect = position === "banner" ? 38 / 5 : width / height;

  const submit = async (e) => {
    e.preventDefault();

    const form = e.target;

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
      formData.set("image", image);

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
      setImage(null);
      setResetKey((k) => k + 1);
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
                onChange={(e) => {
                  setPosition(e.target.value);
                  setImage(null);
                }}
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

              {position ? (
                <ImageCropper
                  key={`${position}-${resetKey}`}
                  aspect={aspect}
                  onCropped={setImage}
                />
              ) : (
                <p className="text-sm text-gray-400">আগে Position বেছে নিন</p>
              )}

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