import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3, R2_BUCKET, buildObjectKey, publicUrlForKey } from "@/lib/r2";

export const runtime = "nodejs"; // AWS SDK requires Node runtime, not edge

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const contentType: string | undefined = body.contentType;
    const fileName: string | undefined = body.fileName;
    const folder: string | undefined = body.folder;
    const cachePublic: boolean = body.cachePublic ?? true; // default long-cache for public assets

    if (!contentType || !fileName) {
      return NextResponse.json({ error: "contentType and fileName are required" }, { status: 400 });
    }

    const objectKey = buildObjectKey({ folder, fileName });

    const headers: Record<string, string> = {
      "Content-Type": contentType,
    };
    if (cachePublic) {
      headers["Cache-Control"] = "public, max-age=31536000, immutable";
    }

    const cmd = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: objectKey,
      ContentType: contentType,
      CacheControl: headers["Cache-Control"],
    });

    const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn: 60 * 15 }); // 15 minutes
    const publicUrl = publicUrlForKey(objectKey);

    return NextResponse.json({ uploadUrl, objectKey, publicUrl });
  } catch (e: unknown) {
    console.error("R2 presign error:", e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
