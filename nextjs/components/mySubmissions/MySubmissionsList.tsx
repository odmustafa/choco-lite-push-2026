"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMemo, useState } from "react";

// Temporary until Convex codegen includes draft modules
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const apiAny = api as any;

// Types for strongly-typed rendering (derived from Convex schema)
export type ExperienceLevel = "beginner" | "intermediate" | "advanced" | "professional";
export type AppStatus = "pending" | "under_review" | "approved" | "rejected" | "waitlisted";
export type ShowStatus = "coming_soon" | "early_bird" | "regular_sale" | "low_availability" | "sold_out" | "completed" | "cancelled";
export interface ShowLite { _id: Id<"shows">; title?: string; date?: number; status?: ShowStatus }
export interface UserApplication {
  _id: Id<"artistApplications">;
  userId: Id<"users">;
  showId: Id<"shows">;
  artistStatement: string;
  medium: string;
  experienceLevel: ExperienceLevel;
  specialRequirements?: string;
  status: AppStatus;
  submittedAt: number;
  show?: ShowLite | null;
}

function statusBadgeClasses(status: AppStatus) {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-800 border-green-200";
    case "rejected":
      return "bg-red-100 text-red-800 border-red-200";
    case "under_review":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "waitlisted":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"; // pending
  }
}

function statusText(status: AppStatus) {
  switch (status) {
    case "approved":
      return "Accepted";
    case "rejected":
      return "Not Selected";
    case "under_review":
      return "Under Review";
    case "waitlisted":
      return "Waitlisted";
    default:
      return "Pending";
  }
}

export default function MySubmissionsList() {
  const { user } = useUser();
  const [seeding, setSeeding] = useState(false);

  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const userApplications = useQuery(
    api.artistApplications.getUserArtistApplications,
    convexUser?._id ? { userId: convexUser._id as Id<"users">, limit: 50 } : "skip"
  );

  const shows = useQuery(api.shows.getAllShows, {});

  // Drafts for this user
  const artistDrafts = useQuery(apiAny.artistApplicationDrafts?.listMyDrafts, convexUser?._id ? { userId: convexUser._id as Id<"users"> } : "skip") as unknown as { _id: string }[] | "skip" | undefined;
  const vendorDrafts = useQuery(apiAny.vendorApplicationDrafts?.listMyDrafts, convexUser?._id ? { userId: convexUser._id as Id<"users"> } : "skip") as unknown as { _id: string }[] | "skip" | undefined;

  const submitApplication = useMutation(api.artistApplications.submitArtistApplication);

  const showDate = (ts?: number) => (ts ? new Date(ts).toLocaleDateString() : "");

  const isLoading = user && convexUser === undefined; // waiting for convex user query

  const apps = useMemo(() => (userApplications ?? []) as UserApplication[], [userApplications]);

  const seedDemo = async () => {
    if (!convexUser || seeding) return;
    setSeeding(true);
    try {
      const currentShow: ShowLite | undefined = shows?.page?.find((s: ShowLite) => s.status === "early_bird" || s.status === "regular_sale") || shows?.page?.[0];
      const targetShowId = currentShow?._id as Id<"shows"> | undefined;
      if (!targetShowId) {
        alert("No show found to seed demo applications.");
        return;
      }

      await submitApplication({
        userId: convexUser._id as Id<"users">,
        showId: targetShowId,
        artistStatement: "Exploring light and texture in urban landscapes.",
        medium: "Painting",
        experienceLevel: "intermediate",
        specialRequirements: "",
      });

      await submitApplication({
        userId: convexUser._id as Id<"users">,
        showId: targetShowId,
        artistStatement: "Digital surrealism blending photography and 3D.",
        medium: "Digital Art",
        experienceLevel: "advanced",
        specialRequirements: "",
      });
    } catch (e) {
      console.error("Seeding error", e);
      alert("Failed to seed demo submissions.");
    } finally {
      setSeeding(false);
    }
  };

  if (!user) return null; // parent page already redirects

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy>
        <div className="h-24 bg-gray-800/60 rounded-lg animate-pulse" />
        <div className="h-24 bg-gray-800/60 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!apps || apps.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Applications Yet</h3>
        <p className="text-gray-400 mb-6">
          You haven&apos;t submitted any artwork applications yet. Start by submitting your first piece!
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/artist-application"
            className="inline-flex items-center px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Submit Your First Artwork
          </Link>
          {process.env.NODE_ENV !== "production" && (
            <button
              onClick={seedDemo}
              disabled={seeding}
              className="inline-flex items-center px-6 py-3 border-2 border-gray-600 text-gray-300 hover:text-white hover:border-gray-500 rounded-lg transition-all duration-300 disabled:opacity-50"
            >
              {seeding ? "Seeding..." : "Add Demo Submissions"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {(artistDrafts && artistDrafts !== "skip" && artistDrafts.length > 0) || (vendorDrafts && vendorDrafts !== "skip" && vendorDrafts.length > 0) ? (
        <div className="bg-gray-900 border-2 border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-white">Drafts</h3>
            <span className="text-sm text-gray-400">
              {(artistDrafts && artistDrafts !== "skip" ? artistDrafts.length : 0) + (vendorDrafts && vendorDrafts !== "skip" ? vendorDrafts.length : 0)} total
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/artist-application" className="btn btn-secondary">Continue Artist Draft</Link>
            <Link href="/vendor-application" className="btn btn-secondary">Continue Vendor Draft</Link>
          </div>
        </div>
      ) : null}

      {apps.map((app) => (
        <div key={app._id} className="bg-gray-900 border-2 border-gray-700 rounded-lg p-6 hover:border-pink-500 transition-colors duration-300">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-start">
            <div>
              <div className="flex flex-col gap-1 mb-3">
                <h3 className="text-xl font-bold text-white">
                  {app.show?.title ? app.show.title : "Artist Application"}
                </h3>
                <p className="text-gray-400 text-sm">
                  {app.medium} • Submitted {showDate(app.submittedAt)}
                </p>
              </div>
              {Boolean(app.show?.date) && (
                <div className="mb-4">
                  <p className="text-gray-300 font-medium mb-1">Event:</p>
                  <p className="text-white">{app.show?.title} — {showDate(app.show?.date)}</p>
                </div>
              )}
            </div>
            <div className="md:justify-self-end">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusBadgeClasses(app.status)}`}>
                {statusText(app.status)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3 md:justify-end">
            <Link
              href={`/my-applications/${app._id}`}

              className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View Details
            </Link>

            {(app.status === "under_review" || app.status === "pending") && (
              <Link
                href={`/my-applications/${app._id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
