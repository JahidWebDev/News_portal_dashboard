import { useEffect, useRef, useState } from "react";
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

export default function ImageCropper({ aspect, onCropped }) {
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