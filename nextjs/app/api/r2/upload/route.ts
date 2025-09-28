import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3, R2_BUCKET, buildObjectKey, publicUrlForKey } from "@/lib/r2";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    // Allow either: (a) Clerk user auth, or (b) internal bearer token for migrations
    const authz = req.headers.get("authorization");
    const internalToken = process.env.MIGRATION_UPLOAD_TOKEN;
    const hasInternal = internalToken && authz === `Bearer ${internalToken}`;

    if (!hasInternal) {
      const { userId } = await auth();
      if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get("file");
    const folder = (form.get("folder") as string | null) ?? undefined;
    const cachePublicRaw = form.get("cachePublic");
    const cachePublic = cachePublicRaw === null ? true : String(cachePublicRaw) !== "false";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const body = Buffer.from(arrayBuffer);
    const objectKey = buildObjectKey({ folder, fileName: file.name });

    const cmd = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: objectKey,
      Body: body,
      ContentType: file.type || "application/octet-stream",
      CacheControl: cachePublic ? "public, max-age=31536000, immutable" : undefined,
    });

    await s3.send(cmd);

    const publicUrl = publicUrlForKey(objectKey);
    return NextResponse.json({ objectKey, publicUrl });
  } catch (e) {
    console.error("R2 direct upload error:", e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
