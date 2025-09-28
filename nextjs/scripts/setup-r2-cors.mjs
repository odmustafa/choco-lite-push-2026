import fs from "node:fs";
import { S3Client, PutBucketCorsCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";

if (fs.existsSync(".env.local")) dotenv.config({ path: ".env.local" }); else dotenv.config();

const required = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
};

const R2_BUCKET = required("R2_BUCKET");
const R2_ENDPOINT = required("R2_ENDPOINT");
const R2_ACCESS_KEY_ID = required("R2_ACCESS_KEY_ID");
const R2_SECRET_ACCESS_KEY = required("R2_SECRET_ACCESS_KEY");

const s3 = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

const allowedOrigins = [
  process.env.NEXT_PUBLIC_SITE_ORIGIN,
  process.env.SITE_ORIGIN,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
].filter(Boolean);
if (allowedOrigins.length === 0) allowedOrigins.push("*");

const corsConfig = {
  Bucket: R2_BUCKET,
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
};

(async () => {
  try {
    await s3.send(new PutBucketCorsCommand(corsConfig));
    console.log("R2 CORS set successfully for:", allowedOrigins);
  } catch (e) {
    console.error("Failed to set R2 CORS:", e);
    process.exitCode = 1;
  }
})();
