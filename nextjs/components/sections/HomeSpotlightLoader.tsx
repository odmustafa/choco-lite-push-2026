"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import ArtistSpotlight from "./ArtistSpotlight";

export default function HomeSpotlightLoader() {
  const spotlight = useQuery(api.spotlight.getCurrent, {});
  return <ArtistSpotlight spotlight={spotlight ?? null} />;
}

