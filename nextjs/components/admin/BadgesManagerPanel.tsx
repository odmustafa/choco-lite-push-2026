"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { Doc } from "@/convex/_generated/dataModel";

import { useUser } from "@clerk/nextjs";

const BADGE_TYPES = ["attendee", "artist", "vendor", "crew", "staff"] as const;
type BadgeType = typeof BADGE_TYPES[number];

export default function BadgesManagerPanel() {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<null | { _id: Id<"users">; fullName?: string; email: string }>(null);
  const [badgeType, setBadgeType] = useState<BadgeType>("attendee");
  const [showId, setShowId] = useState<Id<"shows"> | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const results = useQuery(api.users.searchUsers, search ? { searchTerm: search, limit: 10 } : "skip");
  const allShows = useQuery(api.shows.getAllShows, { limit: 100 });

  useEffect(() => {
    if (!showId && allShows?.page?.length) setShowId(allShows.page[0]._id);
  }, [allShows, showId]);

  const awardAttendee = useMutation(api.badgeSystem.awardAttendeeBadge);
  const awardArtist = useMutation(api.badgeSystem.awardArtistBadge);
  const awardVendor = useMutation(api.badgeSystem.awardVendorBadge);
  const awardCrew = useMutation(api.badgeSystem.awardCrewBadge);
  const awardGeneric = useMutation(api.userBadges.awardBadge);
  const updateRole = useMutation(api.users.updateUserRole);

  const { user } = useUser();
  // Note: We need Convex userId for assignedBy on crew; this panel uses generic method when not available

  const onAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !showId) return;
    try {
      setSubmitting(true);
      if (badgeType === "attendee") {
        await awardAttendee({ userId: selectedUser._id, showId });
      } else if (badgeType === "artist") {
        await awardArtist({ userId: selectedUser._id, showId });
      } else if (badgeType === "vendor") {
        await awardVendor({ userId: selectedUser._id, showId });
      } else if (badgeType === "crew") {
        // Fallback to generic if we don't have an assigning admin user in Convex
        await awardGeneric({ userId: selectedUser._id, showId, badgeType: "crew", isVisible: true });
        await updateRole({ userId: selectedUser._id, newRole: "crew" });
      } else if (badgeType === "staff") {
        await awardGeneric({ userId: selectedUser._id, showId, badgeType: "staff", isVisible: true });
        await updateRole({ userId: selectedUser._id, newRole: "staff" });
      }
      alert("Badge awarded");
      setSearch("");
      setSelectedUser(null);
    } catch (err) {
      console.error(err);
      alert("Failed to award badge");
    } finally {
      setSubmitting(false);
    }
  };

  const ShowsSelect = useMemo(() => (
    <select
      className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
      value={showId ?? ""}
      onChange={(e) => setShowId(e.target.value as Id<"shows">)}
    >
      {allShows?.page?.map((s: Doc<'shows'>) => (
        <option key={s._id} value={s._id as string}>
          {s.title} · {s.date}
        </option>
      ))}
    </select>
  ), [allShows, showId]);

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h4 className="text-white font-medium mb-3">Manually Award Badge</h4>

      <form onSubmit={onAward} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Find User</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email"
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" />
          {search && results && (
            <div className="mt-2 border border-gray-700 rounded divide-y divide-gray-700">
              {results.map((u: { _id: Id<'users'>; fullName?: string; firstName?: string; lastName?: string; email: string }) => (
                <button type="button" key={u._id} onClick={() => setSelectedUser(u)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-700 text-gray-200">
                  {u.fullName || `${u.firstName} ${u.lastName}`} – {u.email}
                </button>
              ))}
              {results.length === 0 && (
                <div className="px-3 py-2 text-gray-400">No results</div>
              )}
            </div>
          )}
          {selectedUser && (
            <div className="mt-2 text-sm text-gray-300">Selected: {selectedUser.fullName || selectedUser.email}</div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Badge Type</label>
            <select className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
              value={badgeType} onChange={(e) => setBadgeType(e.target.value as BadgeType)}>
              {BADGE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Show</label>
            {ShowsSelect}
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={submitting || !selectedUser || !showId}
              className="w-full px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white font-medium">
              {submitting ? "Assigning..." : "Assign Badge"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
