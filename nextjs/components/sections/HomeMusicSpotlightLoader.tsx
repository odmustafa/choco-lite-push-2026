"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import MusicSpotlight from "./MusicSpotlight";

export default function HomeMusicSpotlightLoader() {
  const music = useQuery(api.musicSpotlight.getCurrent, {});
  return <MusicSpotlight music={music ?? null} />;
}

