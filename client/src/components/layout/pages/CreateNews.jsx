import React, { useState, useContext, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { MdCloudUpload, MdClose } from "react-icons/md";
import JoditEditor from "jodit-react";
import Gallery from "../../content/Gallery";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";
import axios from "axios";
import { toast } from "react-toastify";

// ---------------- CATEGORY LIST ----------------
const categories = [
  { value: "social-media", label: "সোশ্যাল মিডিয়া" },
  { value: "educationhealth", label: "শিক্ষা স্বাস্থ্য" },
  { value: "sports", label: "খেলা" },
  { value: "politics", label: "রাজনীতি" },
  { value: "technology", label: "প্রযুক্তি" },
  { value: "international", label: "আন্তর্জাতিক" },
  { value: "national", label: "জাতীয়" },
  { value: "country", label: "পল্লী বাংলা" },
  { value: "capital", label: "রাজধানী" },
  { value: "economy", label: "বাণিজ্য-অর্থনীতি" },
  { value: "entertainment", label: "বিনোদন" },
  { value: "lifestyle", label: "লাইফস্টাইল" },
  { value: "pressclub", label: "প্রেসক্লাব" },
  { value: "world", label: "বিশ্ব" },
  { value: "development", label: "উন্নয়ন" },
  { value: "culture", label: "শিল্প সংস্কৃতি" },
  { value: "business", label: "বাণিজ্য" },
  { value: "education", label: "শিক্ষা" },
  { value: "health", label: "স্বাস্থ্য" },
  { value: "opinion", label: "মতামত" },
  { value: "religion", label: "ধর্ম" },
  { value: "crime", label: "অপরাধ" },
  { value: "law", label: "আইন-আদালত" },
  { value: "jobs", label: "চাকরি" },
  { value: "miscellaneous", label: "পাঁচমিশালী" },
];

const labelClass = "font-medium text-gray-600";
const field =
  "w-full px-3 py-2 bg-white border border-gray-300 rounded-md outline-none h-11 focus:border-black";

const CreateNews = () => {
  const { store } = useContext(storeContext);

  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [img, setImg] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageCaption, setImageCaption] = useState("");
  const [imageSource, setImageSource] = useState("");
  const [description, setDescription] = useState("");
  const [reporter, setReporter] = useState("");
  const [location, setLocation] = useState("");
  const [show, setShow] = useState(false);
  const [loader, setLoader] = useState(false);
  const [images, setImages] = useState([]);
  const [imagesLoader, setImagesLoader] = useState(false);

  const editorConfig = useMemo(
    () => ({
      height: 460,
      placeholder: "খবরের বিস্তারিত লিখুন...",
      // এডিটরের ভেতরের ছবি পুরো চওড়ায় বসবে
      style: { fontSize: "17px", lineHeight: "1.8" },
      editorClassName: "[&_img]:!w-full [&_img]:!h-auto",
    }),
    []
  );

  // পুরোনো প্রিভিউ URL মেমোরি থেকে মুছে ফেলা
  useEffect(() => {
    return () => {
      if (img) URL.revokeObjectURL(img);
    };
  }, [img]);

  // ---------------- IMAGE PREVIEW ----------------
  const selectImage = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("শুধু ছবি ফাইল দিন");
      return;
    }

    setImg(URL.createObjectURL(file));
    setImageFile(file);
  };

  const imageHandle = (e) => {
    selectImage(e.target.files?.[0]);
    e.target.value = "";
  };

  const dropHandle = (e) => {
    e.preventDefault();
    selectImage(e.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    setImg("");
    setImageFile(null);
  };

  // ---------------- ADD NEWS ----------------
  const added = async (e) => {
    e.preventDefault();

    const hasText = description.replace(/<[^>]*>|&nbsp;/g, "").trim();
    const hasMedia = /<(img|iframe|video|table)/i.test(description);

    // VALIDATION
    if (!title.trim()) return toast.error("শিরোনাম দিন");
    if (!category) return toast.error("ক্যাটাগরি বাছাই করুন");
    if (!hasText && !hasMedia) return toast.error("বিস্তারিত লিখুন");
    if (!imageFile) return toast.error("ছবি দিন");

    try {
      setLoader(true);

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description);
      formData.append("category", category);
      formData.append("reporter", reporter);
      formData.append("location", location);
      formData.append("imageCaption", imageCaption);
      formData.append("imageSource", imageSource);
      formData.append("image", imageFile);

      const { data } = await axios.post(`${base_url}/api/news/add`, formData, {
        headers: { Authorization: `Bearer ${store?.token}` },
      });

      if (data?.success) {
        toast.success(data?.message || "News added successfully");

        // RESET
        setTitle("");
        setDescription("");
        setCategory("");
        setReporter("");
        setLocation("");
        removeImage();
        setImageCaption("");
        setImageSource("");
      }
    } catch (error) {
      console.log("ADD ERROR:", error);
      console.log("SERVER:", error?.response?.data);
      toast.error(error?.response?.data?.message || "Failed to add news");
    } finally {
      setLoader(false);
    }
  };

  // ---------------- GET IMAGES ----------------
  useEffect(() => {
    if (!show || !store?.token) return;

    const get_images = async () => {
      try {
        const { data } = await axios.get(`${base_url}/api/news/images`, {
          headers: { Authorization: `Bearer ${store.token}` },
        });
        setImages(data?.images || []);
      } catch (error) {
        console.log(error);
      }
    };

    get_images();
  }, [show, store?.token]);

  // ---------------- MULTI IMAGE UPLOAD ----------------
  const imageHandler = async (e) => {
    const input = e.target;
    const files = input.files;

    if (!files || files.length === 0) return;

    try {
      setImagesLoader(true);

      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("images", file));

      const { data } = await axios.post(
        `${base_url}/api/news/images/add`,
        formData,
        { headers: { Authorization: `Bearer ${store?.token}` } }
      );

      setImages((prev) => [...prev, ...(data?.images || [])]);
      toast.success(data?.message || "Images uploaded");
    } catch (error) {
      console.log(error);
      toast.error("Upload failed");
    } finally {
      setImagesLoader(false);
      input.value = "";
    }
  };

  return (
    <div className="bg-white rounded-md">
      {/* HEADER */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-medium">Add News</h2>

        <Link
          className="px-4 py-2 bg-black rounded-sm text-white hover:bg-gray-800"
          to="/dashboard/news"
        >
          News
        </Link>
      </div>

      {/* FORM */}
      <div className="p-4">
        <form onSubmit={added}>
          {/* TITLE */}
          <div className="flex flex-col gap-y-2 mb-6">
            <label htmlFor="title" className={labelClass}>Title</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter news title"
              className={field}
            />
          </div>

          {/* CATEGORY */}
          <div className="flex flex-col gap-y-2 mb-6">
            <label htmlFor="category" className={labelClass}>Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={field}
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* REPORTER + LOCATION */}
          <div className="grid gap-4 mb-6 md:grid-cols-2">
            <div className="flex flex-col gap-y-2">
              <label htmlFor="reporter" className={labelClass}>Reporter (optional)</label>
              <input
                id="reporter"
                type="text"
                value={reporter}
                onChange={(e) => setReporter(e.target.value)}
                placeholder="যেমন: কূটনৈতিক প্রতিবেদক"
                className={field}
              />
            </div>

            <div className="flex flex-col gap-y-2">
              <label htmlFor="location" className={labelClass}>Location (optional)</label>
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="যেমন: ঢাকা"
                className={field}
              />
            </div>
          </div>

          {/* IMAGE */}
          <div className="relative mb-6">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={dropHandle}
              className={`flex justify-center items-center w-full h-[240px] md:h-[360px] overflow-hidden rounded-md cursor-pointer ${
                img ? "" : "border-2 border-dashed border-gray-300 hover:border-black"
              }`}
            >
              {img ? (
                <img src={img} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-y-2 text-gray-600">
                  <MdCloudUpload className="text-3xl" />
                  <span>Select Image</span>
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={imageHandle}
                className="sr-only"
              />
            </label>

            {img && (
              <button
                type="button"
                onClick={removeImage}
                aria-label="Remove image"
                className="absolute top-2 right-2 p-2 text-white bg-black/70 rounded-full hover:bg-black"
              >
                <MdClose />
              </button>
            )}
          </div>

          {/* IMAGE CAPTION */}
          <div className="flex flex-col gap-y-2 mb-6">
            <label htmlFor="caption" className={labelClass}>Image Caption (optional)</label>
            <input
              id="caption"
              type="text"
              value={imageCaption}
              onChange={(e) => setImageCaption(e.target.value)}
              placeholder="ছবির নিচে যা লিখতে চান"
              className={field}
            />
          </div>

          {/* IMAGE SOURCE */}
          <div className="flex flex-col gap-y-2 mb-6">
            <label htmlFor="source" className={labelClass}>Image Source (optional)</label>
            <input
              id="source"
              type="text"
              value={imageSource}
              onChange={(e) => setImageSource(e.target.value)}
              placeholder="যেমন: সংগৃহীত"
              className={field}
            />
          </div>

          {/* DESCRIPTION */}
          <div className="mb-6">
            <div className="flex items-center gap-x-2 mb-2">
              <h2 className={labelClass}>Description</h2>
              <button
                type="button"
                onClick={() => setShow(true)}
                aria-label="Open gallery"
                className="text-2xl cursor-pointer"
              >
                <MdCloudUpload />
              </button>
            </div>

            <JoditEditor
              value={description}
              config={editorConfig}
              onBlur={(newContent) => setDescription(newContent)}
            />
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loader}
            className="px-6 py-2.5 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loader ? "Loading..." : "Add News"}
          </button>
        </form>
      </div>

      {/* MULTI IMAGE INPUT */}
      <input
        type="file"
        multiple
        accept="image/*"
        id="images"
        onChange={imageHandler}
        disabled={imagesLoader}
        className="hidden"
      />

      {/* GALLERY */}
      {show && <Gallery setShow={setShow} images={images} />}
    </div>
  );
};

export default CreateNews;