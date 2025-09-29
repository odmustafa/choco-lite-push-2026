import { S3Client } from "@aws-sdk/client-s3";

const required = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
};

export const R2_BUCKET = required("R2_BUCKET");
export const R2_ENDPOINT = required("R2_ENDPOINT");
export const R2_ACCESS_KEY_ID = required("R2_ACCESS_KEY_ID");
export const R2_SECRET_ACCESS_KEY = required("R2_SECRET_ACCESS_KEY");
export const R2_PUBLIC_DOMAIN = process.env.R2_PUBLIC_DOMAIN || undefined;
export const R2_PUBLIC_DEV_URL = process.env.R2_PUBLIC_DEV_URL || undefined;
export const R2_PUBLIC_BUCKET_BOUND = (process.env.R2_PUBLIC_BUCKET_BOUND === 'true') || false;

export const s3 = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

export function buildObjectKey(opts: { folder?: string; fileName: string }): string {
  const { folder, fileName } = opts;
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]+/g, "-");
  const uuid = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`;
  const prefix = folder ? `${folder.replace(/\/$/, "")}/` : "";
  return `${prefix}${yyyy}/${mm}/${uuid}_${safeName}`;
}

export function publicUrlForKey(key: string): string | undefined {
  if (R2_PUBLIC_DOMAIN) {
    // If your custom domain is bound to a specific bucket in R2 (Custom Domains),
    // set R2_PUBLIC_BUCKET_BOUND=true so the URL is https://<domain>/<key>.
    if (R2_PUBLIC_BUCKET_BOUND) {
      return `https://${R2_PUBLIC_DOMAIN}/${key}`;
    }
    // Otherwise, for account-level endpoints where bucket is in the path:
    // https://<domain>/<bucket>/<key>
    return `https://${R2_PUBLIC_DOMAIN}/${R2_BUCKET}/${key}`;
  }
  if (R2_PUBLIC_DEV_URL) {
    const base = R2_PUBLIC_DEV_URL.replace(/\/$/, "");
    return `${base}/${R2_BUCKET}/${key}`;
  }
  // As a last resort, try the S3 API endpoint origin. Note: usually requires auth and may not be publicly readable.
  try {
    const base = new URL(R2_ENDPOINT);
    return `${base.origin}/${R2_BUCKET}/${key}`;
  } catch {
    return undefined;
  }
}
