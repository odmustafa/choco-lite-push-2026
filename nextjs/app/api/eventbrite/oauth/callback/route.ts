import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = req.cookies.get("eb_oauth_state")?.value;

  if (!userId) return NextResponse.redirect(new URL("/sign-in?redirect_url=/profile", req.url));
  if (!code || !state || !cookieState || state !== cookieState) {
    return NextResponse.redirect(new URL("/profile?eventbrite=error_state", req.url));
  }

  const clientId = process.env.EVENTBRITE_CLIENT_ID;
  const clientSecret = process.env.EVENTBRITE_CLIENT_SECRET;
  const redirectUri = process.env.EVENTBRITE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.redirect(new URL("/profile?eventbrite=error_env", req.url));
  }

  try {
    // Exchange code for token
    const tokenRes = await fetch("https://www.eventbrite.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_secret: clientSecret,
        client_id: clientId,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }).toString(),
    });
    if (!tokenRes.ok) {
      const t = await tokenRes.text();
      console.error("Eventbrite token exchange failed:", t);
      return NextResponse.redirect(new URL("/profile?eventbrite=error_token", req.url));
    }
    type EventbriteTokenResponse = {
      access_token: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
      token_type?: string;
    };
    const ebToken = (await tokenRes.json()) as EventbriteTokenResponse;
    const accessToken = ebToken.access_token;
    const refreshToken = ebToken.refresh_token;
    const expiresIn = ebToken.expires_in; // seconds
    const scope = ebToken.scope;

    // Optional: fetch the current EB user id and profile info
    let eventbriteUserId: string | undefined = undefined;
    let eventbriteEmail: string | undefined = undefined;
    let eventbriteName: string | undefined = undefined;
    try {
      const meRes = await fetch("https://www.eventbriteapi.com/v3/users/me/", { headers: { Authorization: `Bearer ${accessToken}` } });
      if (meRes.ok) {
        const meJson = await meRes.json();
        eventbriteUserId = meJson.id as string | undefined;
        const emails = (meJson.emails ?? []) as Array<{ email?: string, verified?: boolean }>;
        eventbriteEmail = (meJson.email as string | undefined) || emails.find(e => !!e.email)?.email;
        eventbriteName = (meJson.name as string | undefined) || [meJson.first_name, meJson.last_name].filter(Boolean).join(" ") || undefined;
      }
    } catch { }

    // Get Clerk session token for Convex authentication
    const { getToken } = await auth();
    const token = await getToken({ template: "convex" });

    const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
    convex.setAuth(token!);

    // Save tokens
    await convex.mutation(api.eventbriteAccounts.saveMyEventbriteTokens, {
      accessToken,
      refreshToken,
      expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : undefined,
      scope,
      eventbriteUserId,
      eventbriteEmail,
      eventbriteName,
    });

    // Sync orders and auto-elevate
    const result = await convex.action(api.eventbriteAccounts.syncMyOrders, {});

    // Mirror to Clerk publicMetadata if elevated
    if (result?.elevated) {
      try {
        const client = await clerkClient();
        await client.users.updateUserMetadata(userId, { publicMetadata: { roleLevel: 2 } });
      } catch (e) {
        console.error("Failed to mirror roleLevel to Clerk:", e);
      }
    }

    const res = NextResponse.redirect(new URL(`
      /profile?eventbrite=connected&orders=${encodeURIComponent(String(result?.totalOrders ?? 0))}&matched=${encodeURIComponent(String(result?.matchedShows ?? 0))}`,
      req.url
    ));
    res.cookies.set("eb_oauth_state", "", { maxAge: 0, path: "/" });
    return res;
  } catch (e) {
    console.error("Eventbrite OAuth callback error:", e);
    return NextResponse.redirect(new URL("/profile?eventbrite=error_general", req.url));
  }
}
