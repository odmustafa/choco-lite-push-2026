import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { api as generatedApi } from "@/convex/_generated/api";

// Narrow type to avoid any
type MigrateFn = (args: { siteOrigin: string }) => Promise<unknown>;
type ApiShape = { migrations: { migrateConvexImagesToR2: MigrateFn } };

export const runtime = "nodejs";

// Lightweight helper to invoke Convex action from Next.js server
async function runConvexMigrate(siteOrigin: string) {
  // We use dynamic import to avoid bundling server client if not needed
  const { ConvexHttpClient } = await import("convex/browser");
  const url = process.env.NEXT_PUBLIC_CONVEX_URL!;
  const client = new ConvexHttpClient(url);
  const api = generatedApi as unknown as ApiShape;
  // No identity forwarding here; the action itself checks Clerk identity via Convex
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const uploadToken: string | undefined = process.env.MIGRATION_UPLOAD_TOKEN;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return await client.action(api.migrations.migrateConvexImagesToR2 as unknown as any, { siteOrigin, uploadToken });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const originHeader = req.headers.get("origin") ?? undefined;
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    const proto = req.headers.get("x-forwarded-proto") || (originHeader?.startsWith("https") ? "https" : "http");
    const siteOrigin = originHeader || (host ? `${proto}://${host}` : "http://localhost:3000");

    const result = await runConvexMigrate(siteOrigin);
    return NextResponse.json(result);
  } catch (e) {
    console.error("Migration failed:", e);
    return NextResponse.json({ error: "Migration failed" }, { status: 500 });
  }
}
