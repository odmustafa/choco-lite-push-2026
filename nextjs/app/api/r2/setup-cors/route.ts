import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";
import { s3, R2_BUCKET } from "@/lib/r2";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    // Allow PUT/GET/HEAD from your site (and optionally *) since presigned URLs protect writes anyway
    const originHeader = req.headers.get("origin") ?? undefined;
    const allowedOrigins: string[] = [];
    if (process.env.NEXT_PUBLIC_SITE_ORIGIN) allowedOrigins.push(process.env.NEXT_PUBLIC_SITE_ORIGIN);
    if (originHeader) allowedOrigins.push(originHeader);
    // Fallback to wildcard to avoid CORS headaches
    if (allowedOrigins.length === 0) allowedOrigins.push("*");

    const corsConfig = {
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedHeaders: ["*"],
            AllowedMethods: ["PUT", "GET", "HEAD"],
            AllowedOrigins: allowedOrigins,
            ExposeHeaders: ["ETag", "x-amz-request-id"],
            MaxAgeSeconds: 86400,
          },
        ],
      },
      Bucket: R2_BUCKET,
    };

    const client: S3Client = s3;
    const cmd = new PutBucketCorsCommand(corsConfig);
    await client.send(cmd);

    return NextResponse.json({ ok: true, allowedOrigins });
  } catch (e) {
    console.error("Set CORS failed:", e);
    return NextResponse.json({ error: "Failed to set CORS" }, { status: 500 });
  }
}

