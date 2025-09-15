import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ArtistProfileTemplate from "@/components/public/ArtistProfileTemplate";
import { notFound } from "next/navigation";

export const revalidate = 300; // ISR: 5 minutes

export async function generateMetadata({ params }: { params: { role: string; username: string } }) {
  const role = params.role === "vendor" ? "vendor" : "artist";
  try {
    const data = await fetchQuery(api.profiles.getPublicProfileBySlug, { role, username: params.username });
    if (!data) return { title: "Profile not found" };
    const title = `${data.profile.displayName ?? data.user?.fullName ?? params.username} | Chocolate & Art Show`;
    const description = data.profile.bio ?? `Public ${role} profile`;
    return { title, description };
  } catch {
    return { title: "Profile" };
  }
}

export default async function Page({ params }: { params: { role: string; username: string } }) {
  const role = params.role === "vendor" ? "vendor" : "artist";
  const data = await fetchQuery(api.profiles.getPublicProfileBySlug, { role, username: params.username });
  if (!data) notFound();
  return <ArtistProfileTemplate profile={{
    displayName: data.profile.displayName ?? data.user?.fullName,
    bio: data.profile.bio,
    avatarUrl: data.profile.avatarUrl,
    coverUrl: data.profile.coverUrl,
    links: data.profile.links ?? undefined,
    gallery: data.profile.gallery ?? undefined,
  }} />;
}

