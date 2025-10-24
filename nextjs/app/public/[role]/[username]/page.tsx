import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ArtistProfileTemplate from "@/components/public/ArtistProfileTemplate";
import { notFound } from "next/navigation";

export const revalidate = 300; // ISR: 5 minutes

export async function generateMetadata({ params }: { params: Promise<{ role: string; username: string }> }) {
  const { role: roleParam, username } = await params;
  const role = roleParam === "vendor" ? "vendor" : "artist";
  try {
    const data = await fetchQuery(api.profiles.getPublicProfileBySlug, { role, username });
    if (!data) return { title: "Profile not found" };
    const title = `${data.profile.displayName ?? data.user?.fullName ?? username} | Chocolate and Art Show`;
    const description = data.profile.bio ?? `Public ${role} profile`;
    return { title, description };
  } catch {
    return { title: "Profile" };
  }
}

export default async function Page({ params }: { params: Promise<{ role: string; username: string }> }) {
  const { role: roleParam, username } = await params;
  const role = roleParam === "vendor" ? "vendor" : "artist";
  const data = await fetchQuery(api.profiles.getPublicProfileBySlug, { role, username });
  if (!data) notFound();

  const userId = data.user?._id;
  let gallery: string[] | undefined = data.profile.gallery ?? undefined;
  let badges: { badgeType: string; earnedAt: number }[] | undefined = undefined;

  if (userId) {
    const [artwork, userBadges] = await Promise.all([
      fetchQuery(api.userArtwork.getUserArtwork, { userId, publicOnly: true }),
      fetchQuery(api.userBadges.getUserBadges, { userId, visibleOnly: true }),
    ]);
    if (!gallery || gallery.length === 0) {
      gallery = artwork
        .filter((a: { isPublic?: boolean }) => !!a.isPublic)
        .sort((a: { displayOrder?: number }, b: { displayOrder?: number }) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .map((a: { filePath: string }) => a.filePath)
        .filter((url: string) => !/convex\.cloud\/api\/storage\//.test(url));
    }
    badges = userBadges?.map((b: { badgeType: string; earnedAt: number }) => ({ badgeType: b.badgeType, earnedAt: b.earnedAt }));
  }

  const locationText = data.city ? `${data.city.name}, ${data.city.state}` : null;

  return (
    <ArtistProfileTemplate
      profile={{
        displayName: data.profile.displayName ?? data.user?.fullName,
        bio: data.profile.bio,
        avatarUrl: data.profile.avatarUrl,
        coverUrl: data.profile.coverUrl,
        links: data.profile.links ?? undefined,
        gallery,
        locationText,
        badges,
      }}
    />
  );
}
