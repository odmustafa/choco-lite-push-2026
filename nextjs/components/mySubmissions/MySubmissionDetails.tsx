"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

type ExperienceLevel = "beginner" | "intermediate" | "advanced" | "professional";
type AppStatus = "pending" | "under_review" | "approved" | "rejected" | "waitlisted";
interface ShowLite { title?: string; date?: number }
interface AppDetails {
  _id: Id<"artistApplications">;
  userId: Id<"users">;
  artistStatement: string;
  medium: string;
  experienceLevel: ExperienceLevel;
  specialRequirements?: string;
  status: AppStatus;
  submittedAt: number;
  show?: ShowLite | null;
}

export default function MySubmissionDetails() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useUser();

  const clerkId = user?.id;
  const convexUser = useQuery(api.users.getUserByClerkId, clerkId ? { clerkId } : "skip");

  const applicationId = params?.id as unknown as Id<"artistApplications"> | undefined;
  const app = useQuery(
    api.artistApplications.getArtistApplicationWithDetails,
    applicationId ? { applicationId } : "skip"
  );

  if (!user) return null; // parent page should handle auth redirect

  if (app === undefined || convexUser === undefined) {
    return (
      <div className="space-y-4" aria-busy>
        <div className="h-24 bg-gray-800/60 rounded-lg animate-pulse" />
        <div className="h-24 bg-gray-800/60 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-300 mb-6">Submission not found.</p>
        <Link href="/my-applications" className="text-pink-400 hover:text-pink-300">Back to My Applications</Link>
      </div>
    );
  }

  if (!convexUser || app.userId !== convexUser._id) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400 mb-6">You are not authorized to view this submission.</p>
        <Link href="/my-applications" className="text-pink-400 hover:text-pink-300">Back to My Applications</Link>
      </div>
    );
  }

  const showDate = (ts?: number) => (ts ? new Date(ts).toLocaleDateString() : "");

  const a = app as unknown as AppDetails;

  return (
    <div className="space-y-6">
      <div className="bg-gray-900 border-2 border-gray-700 rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white">{a.show?.title || "Artist Application"}</h2>
            <p className="text-gray-400 text-sm">Submitted {showDate(a.submittedAt)}</p>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-800">
            {a.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-white font-semibold mb-2">Application Details</h3>
            <dl className="space-y-2 text-gray-300">
              <div>
                <dt className="text-sm text-gray-400">Medium</dt>
                <dd className="text-white">{a.medium}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-400">Experience</dt>
                <dd className="text-white">{a.experienceLevel}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-400">Artist Statement</dt>
                <dd className="text-white whitespace-pre-wrap">{a.artistStatement}</dd>
              </div>
              {a.specialRequirements && (
                <div>
                  <dt className="text-sm text-gray-400">Special Requirements</dt>
                  <dd className="text-white">{a.specialRequirements}</dd>
                </div>
              )}
            </dl>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-2">Show</h3>
            {a.show ? (
              <dl className="space-y-2 text-gray-300">
                <div>
                  <dt className="text-sm text-gray-400">Title</dt>
                  <dd className="text-white">{a.show.title}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-400">Date</dt>
                  <dd className="text-white">{showDate(a.show.date)}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-gray-400">Show information unavailable.</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>
        {(a.status === "under_review" || a.status === "pending") && (
          <Link
            href={`/my-applications/${a._id}/edit`}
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
  );
}
