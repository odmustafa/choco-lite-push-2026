import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

function randomState(len = 24) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.redirect(new URL("/sign-in?redirect_url=/profile", req.url));

  const clientId = process.env.EVENTBRITE_CLIENT_ID;
  const redirectUri = process.env.EVENTBRITE_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return NextResponse.json({ error: "Missing Eventbrite OAuth env (EVENTBRITE_CLIENT_ID / EVENTBRITE_REDIRECT_URI)" }, { status: 500 });
  }

  const state = randomState();
  const res = NextResponse.redirect(`https://www.eventbrite.com/oauth/authorize?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=${encodeURIComponent("public orders.read")}`);
  res.cookies.set("eb_oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 10 * 60 });
  return res;
}

