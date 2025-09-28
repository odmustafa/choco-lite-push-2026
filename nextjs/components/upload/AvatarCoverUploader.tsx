"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import ImageCropDialog from "@/components/upload/ImageCropDialog";
import { uploadFileToR2 } from "@/lib/upload";

export type AvatarCoverUploaderProps = {
  label: string;
  currentUrl?: string | null;
  folder: "profiles/avatars" | "profiles/covers";
  aspect: number; // e.g., 1 for avatar, 3 for cover
  onUploaded: (url: string, fileName: string) => Promise<void> | void;
};

export default function AvatarCoverUploader({ label, currentUrl, folder, aspect, onUploaded }: AvatarCoverUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl ?? null);
  const [busy, setBusy] = useState(false);

  const onPick = () => inputRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(String(reader.result));
      setOpen(true);
    };
    reader.readAsDataURL(f);
  };

  const onCropped = async (blob: Blob) => {
    try {
      setBusy(true);
      // Show immediate local preview while upload proceeds
      const tempUrl = URL.createObjectURL(blob);
      setPreviewUrl(tempUrl);
      const fileName = `crop_${Date.now()}.jpg`;
      const file = new File([blob], fileName, { type: "image/jpeg" });
      const { publicUrl } = await uploadFileToR2(file, { folder, cachePublic: true });
      if (!publicUrl) throw new Error("Upload failed");
      setPreviewUrl(publicUrl);
      await onUploaded(publicUrl, fileName);
    } catch (e) {
      console.error(e);
      const msg = e instanceof Error ? e.message : 'Failed to upload image';
      alert(`Upload error: ${msg}`);
    } finally {
      setBusy(false);
      setOpen(false);
      setImageSrc(null);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-white font-medium">{label}</div>
          <div className="text-xs text-gray-400">JPG/PNG, will be optimized</div>
        </div>
        <button type="button" onClick={onPick} className="px-3 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white" disabled={busy}>Change</button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
      </div>
      <div className="relative w-full">
        {aspect === 1 ? (
          <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-700 relative">
            {previewUrl ? (
              <Image src={previewUrl} alt="avatar" fill sizes="96px" className="object-cover" unoptimized />
            ) : null}
          </div>
        ) : (
          <div className="w-full h-40 rounded-md overflow-hidden bg-gray-700 relative">
            {previewUrl ? (
              <Image src={previewUrl} alt="cover" fill sizes="100vw" className="object-cover" unoptimized />
            ) : null}
          </div>
        )}
      </div>

      {imageSrc && (
        <ImageCropDialog
          open={open}
          title={`Crop ${label}`}
          imageSrc={imageSrc}
          aspect={aspect}
          onCancel={() => { setOpen(false); setImageSrc(null); }}
          onCropped={onCropped}
        />
      )}
    </div>
  );
}
