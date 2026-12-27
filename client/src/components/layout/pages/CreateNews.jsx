import React, { useRef, useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { MdCloudUpload } from "react-icons/md";
import JoditEditor from "jodit-react";
import Gallery from "../../content/Gallery";
import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";
import axios from "axios";
import { toast } from "react-toastify";

const CreateNews = () => {
  const { store } = useContext(storeContext);

  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [img, setImg] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [description, setDescription] = useState("");
  const [show, setShow] = useState(false);
  const [loader, setLoader] = useState(false);
  const [images, setImages] = useState([]);
  const [imagesLoader, setImagesLoader] = useState(false);

  const editor = useRef(null);

  // ---------------- CATEGORY LIST ----------------
const categories = [
  { value: "socialmedia", label: "সোশ্যাল মিডিয়া" },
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

  // ---------------- IMAGE PREVIEW ----------------
  const imageHandle = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImg(URL.createObjectURL(file));
    setImageFile(file);
  };

  // ---------------- ADD NEWS ----------------
  const added = async (e) => {
    e.preventDefault();

    try {
      setLoader(true);

      // VALIDATION
      if (!title.trim()) {
        toast.error("Title is required");
        return;
      }

      if (!category) {
        toast.error("Category is required");
        return;
      }

      if (!description) {
        toast.error("Description is required");
        return;
      }

      if (!imageFile) {
        toast.error("Image is required");
        return;
      }

      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("image", imageFile);

      console.log("IMAGE FILE:", imageFile);

      const { data } = await axios.post(
        `${base_url}/api/news/add`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${store?.token}`,
          },
        }
      );

      console.log(data);

      if (data?.success) {
        toast.success(data?.message || "News added successfully");

        // RESET
        setTitle("");
        setDescription("");
        setCategory("");
        setImg("");
        setImageFile(null);
      }

    } catch (error) {
      console.log("ADD ERROR:", error);

      console.log("SERVER:", error?.response?.data);

      toast.error(
        error?.response?.data?.message || "Failed to add news"
      );

    } finally {
      setLoader(false);
    }
  };

  // ---------------- GET IMAGES ----------------
  const get_images = async () => {
    try {
      if (!store?.token) return;

      const { data } = await axios.get(
        `${base_url}/api/news/images`,
        {
          headers: {
            Authorization: `Bearer ${store?.token}`,
          },
        }
      );

      setImages(data?.images || []);

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (show) {
      get_images();
    }
  }, [show]);

  // ---------------- MULTI IMAGE UPLOAD ----------------
  const imageHandler = async (e) => {
    const files = e.target.files;

    if (!files || files.length === 0) return;

    try {
      setImagesLoader(true);

      const formData = new FormData();

      Array.from(files).forEach((file) => {
        formData.append("images", file);
      });

      const { data } = await axios.post(
        `${base_url}/api/news/images/add`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${store?.token}`,
          },
        }
      );

      setImages((prev) => [...prev, ...(data?.images || [])]);

      toast.success(data?.message || "Images uploaded");

    } catch (error) {
      console.log(error);
      toast.error("Upload failed");
    } finally {
      setImagesLoader(false);
    }
  };

  return (
    <div className="bg-white rounded-md">

      {/* HEADER */}
      <div className="flex justify-between p-4">
        <h2 className="text-xl font-medium">
          Add News
        </h2>

        <Link
          className="px-3 py-[6px] bg-black rounded-sm text-white"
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

            <label className="font-medium text-gray-600">
              Title
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              type="text"
              placeholder="Enter news title"
              className="px-3 py-2 border rounded-md outline-none h-10"
            />

          </div>

          {/* CATEGORY */}
          <div className="flex flex-col gap-y-2 mb-6">

            <label className="font-medium text-gray-600">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 border rounded-md outline-none h-10"
            >
              <option value="">
                Select Category
              </option>

              {categories.map((cat) => (
                <option
                  key={cat.value}
                  value={cat.value}
                >
                  {cat.label}
                </option>
              ))}
            </select>

          </div>

          {/* IMAGE */}
          <div className="mb-6">

            <label className="w-full h-[240px] flex justify-center items-center border-2 border-dashed rounded cursor-pointer overflow-hidden">

              {img ? (
                <img
                  src={img}
                  alt="preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-y-2">

                  <MdCloudUpload className="text-2xl" />

                  <span>Select Image</span>

                </div>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={imageHandle}
                className="hidden"
              />

            </label>

          </div>

          {/* DESCRIPTION */}
          <div className="mb-6">

            <div className="flex items-center gap-x-2 mb-2">

              <h2>Description</h2>

              <span
                onClick={() => setShow(true)}
                className="text-2xl cursor-pointer"
              >
                <MdCloudUpload />
              </span>

            </div>

            <JoditEditor
              ref={editor}
              value={description}
              onBlur={(newContent) =>
                setDescription(newContent)
              }
            />

          </div>

          {/* SUBMIT */}
          <button
            disabled={loader}
            type="submit"
            className="px-4 py-2 bg-black text-white rounded"
          >
            {loader ? "Loading..." : "Add News"}
          </button>

        </form>

      </div>

      {/* MULTI IMAGE INPUT */}
      <input
        type="file"
        multiple
        id="images"
        onChange={imageHandler}
        className="hidden"
      />

      {/* GALLERY */}
      {show && (
        <Gallery
          setShow={setShow}
          images={images}
        />
      )}

    </div>
  );
};

export default CreateNews;