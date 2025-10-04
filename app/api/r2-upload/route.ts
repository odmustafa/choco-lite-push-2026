import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  // Admin gate: require admin_ok cookie
  const adminCookie = req.cookies.get("admin_ok")?.value;
  if (adminCookie !== "1") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "invalid content type" }, { status: 400 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") || "uploads");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file not found" }, { status: 400 });
  }

  const { env } = getCloudflareContext();
  const r2 = (env as any).R2 as any;
  const publicBase = ((env as any).R2_PUBLIC_BASE as string) || "https://choco-lite.omnet.dev";

  const arrayBuf = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuf);
  const now = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const key = `${folder}/${now}-${safeName}`;

  await r2.put(key, bytes, {
    httpMetadata: { contentType: file.type },
  });

  const url = `${publicBase.replace(/\/$/, "")}/${key}`;
  return NextResponse.json({ key, url });
}
