export type PresignResponse = {
  uploadUrl: string;
  objectKey: string;
  publicUrl?: string;
};

export async function presignForUpload(opts: {
  fileName: string;
  contentType: string;
  folder?: string;
  cachePublic?: boolean;
}): Promise<PresignResponse> {
  const res = await fetch("/api/r2/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });
  if (!res.ok) {
    throw new Error(`Presign failed: ${res.status}`);
  }
  return (await res.json()) as PresignResponse;
}

export async function uploadFileToR2(file: File, opts: { folder?: string; cachePublic?: boolean }) {
  const presign = await presignForUpload({
    fileName: file.name,
    contentType: file.type || "application/octet-stream",
    folder: opts.folder,
    cachePublic: opts.cachePublic ?? true,
  });

  try {
    const putRes = await fetch(presign.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        ...(opts.cachePublic ? { "Cache-Control": "public, max-age=31536000, immutable" } : {}),
      },
      body: file,
    });
    if (!putRes.ok) {
      throw new Error(`Upload failed: ${putRes.status}`);
    }
    return presign; // contains objectKey and optional publicUrl
  } catch (err) {
    // Fallback: upload via server route to avoid CORS issues
    const form = new FormData();
    form.append("file", file);
    if (opts.folder) form.append("folder", opts.folder);
    form.append("cachePublic", String(opts.cachePublic ?? true));
    const res = await fetch("/api/r2/upload", { method: "POST", body: form });
    if (!res.ok) throw new Error(`Upload fallback failed: ${res.status}`);
    const json = (await res.json()) as { objectKey: string; publicUrl?: string };
    return { ...presign, objectKey: json.objectKey, publicUrl: json.publicUrl };
  }
}
