"use client";

import React, { useCallback, useMemo, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import WindowModal from "@/components/ui/WindowModal";

type Props = {
  open: boolean;
  title?: string;
  imageSrc: string; // data URL
  aspect: number; // width / height
  onCancel: () => void;
  onCropped: (blob: Blob) => void;
};

export default function ImageCropDialog({ open, title = "Crop Image", imageSrc, aspect, onCancel, onCropped }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [areaPixels, setAreaPixels] = useState<Area | null>(null);

  const onCropComplete = useCallback((_area: Area, areaPx: Area) => setAreaPixels(areaPx), []);

  const doCrop = useCallback(async () => {
    if (!areaPixels) return;
    const blob = await getCroppedBlob(imageSrc, areaPixels);
    onCropped(blob);
  }, [areaPixels, imageSrc, onCropped]);

  return (
    <WindowModal open={open} title={title} onClose={onCancel} onMinimize={() => { }}>
      <div className="relative w-[80vw] max-w-[720px] h-[60vh] max-h-[600px]">
        <div className="relative w-full h-[420px] bg-black/60 rounded-md overflow-hidden">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            cropShape="rect"
            showGrid
          />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-300">Zoom</label>
            <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} />
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onCancel} className="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white">Cancel</button>
            <button type="button" onClick={doCrop} className="px-3 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white">Apply Crop</button>
          </div>
        </div>
      </div>
    </WindowModal>
  );
}

async function getCroppedBlob(imageSrc: string, crop: Area): Promise<Blob> {
  const img = await loadImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(crop.width * pixelRatio);
  canvas.height = Math.floor(crop.height * pixelRatio);

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(
    img,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height
  );

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas toBlob failed"))),
      "image/jpeg",
      0.92
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}
