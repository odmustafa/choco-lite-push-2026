import { NextResponse } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

const FALLBACKS: Record<string, string[]> = {
  global: [
    "Our chocolate fountain overflowed onto the server rack. We’ll mop it up and be right back.",
    "This page tried to do abstract expressionism with the code. The compiler wasn’t amused.",
    "Like a truffle without a filling, something essential is missing here.",
    "We hung the code slightly crooked. It’s modern art now — but also an error.",
    "Someone ate the semicolons. Never code on an empty stomach.",
    "This canvas wasn’t primed. Technical term: kaboom.",
    "Our curator mislabeled the imports. Please forgive the chaos.",
    "A rogue vendor sold us a null pointer. We’re requesting a refund.",
    "We dropped a brush in the rendering pipeline. Getting tweezers…",
    "The stage lights flickered and the script forgot its lines.",
    "A stray glitter bomb hit the call stack. Sparkly… and broken.",
    "On the bright side, errors are just performance art with extra steps.",
  ],
};

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type") || "global";

    let message: string | null = null;
    try {
      const doc = await fetchQuery(api.wittyMessages.getRandomMessageByType, { errorType: type });
      if (doc?.message) message = doc.message;
    } catch (err) {
      // Fallback silently if Convex is unavailable
    }

    if (!message) {
      const pool = FALLBACKS[type] || FALLBACKS.global;
      message = pool[Math.floor(Math.random() * pool.length)];
    }

    return NextResponse.json({ message, type });
  } catch (e) {
    return NextResponse.json({ message: "Unexpected error while crafting a witty message.", type: "global" }, { status: 500 });
  }
}

