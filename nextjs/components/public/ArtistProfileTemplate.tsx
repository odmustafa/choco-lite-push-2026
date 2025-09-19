"use client";
import Image from "next/image";

export type PublicProfile = {
  displayName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  links?: {
    website?: string;
    instagram?: string;
    facebook?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };
  gallery?: string[];
  locationText?: string | null;
  badges?: { badgeType: string; earnedAt: number }[];
};

export default function ArtistProfileTemplate({ profile }: { profile: PublicProfile }) {
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {profile.coverUrl ? (
        <div className="relative h-56 w-full">
          <Image src={profile.coverUrl} alt="Cover" fill className="object-cover opacity-80" />
        </div>
      ) : (
        <div className="h-24 w-full bg-neutral-800" />
      )}

      <div className="mx-auto max-w-5xl px-4 sm:px-6 -mt-12">
        <div className="flex items-end gap-4">
          <div className="h-24 w-24 rounded-full ring-4 ring-neutral-900 overflow-hidden bg-neutral-700">
            {profile.avatarUrl && (
              <Image src={profile.avatarUrl} alt="Avatar" width={96} height={96} className="object-cover" />
            )}
          </div>
          <div className="pb-2">
            <h1 className="text-2xl font-semibold">{profile.displayName ?? "Artist"}</h1>
            {profile.locationText && (
              <p className="text-neutral-400 text-sm mt-0.5">{profile.locationText}</p>
            )}
            {profile.bio && <p className="text-neutral-300 mt-2 max-w-2xl">{profile.bio}</p>}
          </div>
        </div>

        {/* Links */}
        {profile.links && (
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-neutral-300">
            {Object.entries(profile.links).filter(([, v]) => !!v).map(([k, v]) => (
              <a key={k} href={v as string} target="_blank" rel="noreferrer" className="rounded-md bg-neutral-800 px-3 py-1 hover:bg-neutral-700">
                {k}
              </a>
            ))}
          </div>
        )}

        {/* Badges */}
        {profile.badges && profile.badges.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm uppercase tracking-wide text-neutral-400 mb-2">Badges</h2>
            <div className="flex flex-wrap gap-2">
              {profile.badges.map((b, i) => (
                <span key={i} className="inline-flex items-center rounded-full bg-neutral-800 px-2.5 py-1 text-xs text-neutral-200 border border-neutral-700">
                  {b.badgeType}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Gallery grid (simple) */}
        {profile.gallery && profile.gallery.length > 0 && (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {profile.gallery.map((src, idx) => (
              <div key={idx} className="relative aspect-square overflow-hidden rounded-md">
                <Image src={src} alt={`art-${idx}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
