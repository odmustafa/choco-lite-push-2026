"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import FeaturedArtist from "./FeaturedArtist";

export default function HomeFeaturedArtistLoader() {
  const s = useQuery(api.spotlight.getCurrent, {});
  return <FeaturedArtist spotlight={s ?? null} />;
}

