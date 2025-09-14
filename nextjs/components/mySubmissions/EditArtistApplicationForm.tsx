"use client";

import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useEffect, useState } from "react";

type ExperienceLevel = "beginner" | "intermediate" | "advanced" | "professional";
type AppStatus = "pending" | "under_review" | "approved" | "rejected" | "waitlisted";
interface AppDetails {
  _id: Id<"artistApplications">;
  userId: Id<"users">;
  artistStatement: string;
  medium: string;
  experienceLevel: ExperienceLevel;
  specialRequirements?: string;
  status: AppStatus;
}

export default function EditArtistApplicationForm() {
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

  const updateApplication = useMutation(api.artistApplications.updateArtistApplication);

  const [form, setForm] = useState({
    artistStatement: "",
    medium: "",
    experienceLevel: "intermediate" as "beginner" | "intermediate" | "advanced" | "professional",
    specialRequirements: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (app) {
      const a = app as unknown as Partial<AppDetails>;
      setForm({
        artistStatement: a.artistStatement ?? "",
        medium: a.medium ?? "",
        experienceLevel: (a.experienceLevel ?? "intermediate") as ExperienceLevel,
        specialRequirements: a.specialRequirements ?? "",
      });
    }
  }, [app]);

  if (!user) return null;

  if (app === undefined || convexUser === undefined) {
    return (
      <div className="space-y-4" aria-busy>
        <div className="h-24 bg-gray-800/60 rounded-lg animate-pulse" />
        <div className="h-24 bg-gray-800/60 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!app) {
    return <p className="text-gray-300">Submission not found.</p>;
  }

  const typedApp = app as unknown as AppDetails;
  const editable = typedApp.status === "pending" || typedApp.status === "under_review";
  if (!convexUser || typedApp.userId !== convexUser._id) {
    return <p className="text-red-400">You are not authorized to edit this submission.</p>;
  }

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicationId || !convexUser?._id) return;
    setSaving(true);
    setError("");
    try {
      await updateApplication({
        applicationId,
        userId: convexUser._id as Id<"users">,
        artistStatement: form.artistStatement,
        medium: form.medium,
        experienceLevel: form.experienceLevel,
        specialRequirements: form.specialRequirements || undefined,
      });
      router.push(`/my-applications/${applicationId}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSave} className="space-y-6">
      {!editable && (
        <div className="bg-yellow-900/40 border border-yellow-600 text-yellow-200 rounded-lg p-4">
          This application can no longer be edited.
        </div>
      )}

      <div>
        <label className="block text-gray-300 font-medium mb-2">Artist Statement</label>
        <textarea
          value={form.artistStatement}
          onChange={(e) => setForm((f) => ({ ...f, artistStatement: e.target.value }))}
          rows={6}
          required
          disabled={!editable || saving}
          className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300 disabled:opacity-50"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-gray-300 font-medium mb-2">Medium</label>
          <input
            value={form.medium}
            onChange={(e) => setForm((f) => ({ ...f, medium: e.target.value }))}
            required
            disabled={!editable || saving}
            className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300 disabled:opacity-50"
          />
        </div>
        <div>
          <label className="block text-gray-300 font-medium mb-2">Experience Level</label>
          <select
            value={form.experienceLevel}
            onChange={(e) => setForm((f) => ({ ...f, experienceLevel: e.target.value as ExperienceLevel }))}
            disabled={!editable || saving}
            className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300 disabled:opacity-50"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="professional">Professional</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-gray-300 font-medium mb-2">Special Requirements</label>
        <textarea
          value={form.specialRequirements}
          onChange={(e) => setForm((f) => ({ ...f, specialRequirements: e.target.value }))}
          rows={3}
          disabled={!editable || saving}
          className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300 disabled:opacity-50"
        />
      </div>

      {error && (
        <div className="bg-red-900/40 border border-red-600 text-red-200 rounded-lg p-3">{error}</div>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!editable || saving}
          className="inline-flex items-center px-6 py-3 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all duration-300"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
