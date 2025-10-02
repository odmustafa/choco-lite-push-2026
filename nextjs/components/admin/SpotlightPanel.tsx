"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import FileUpload from "@/components/upload/FileUpload";

export default function SpotlightPanel() {
  const spotlight = useQuery(api.spotlight.getCurrent, {});
  const save = useMutation(api.spotlight.upsertCurrent);

  const [name, setName] = useState(spotlight?.name ?? "");
  const [city, setCity] = useState(spotlight?.city ?? "");
  const [state, setState] = useState(spotlight?.state ?? "");
  const [blurb, setBlurb] = useState(spotlight?.blurb ?? "");
  const [headshotUrl, setHeadshotUrl] = useState(spotlight?.headshotUrl ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(spotlight?.galleryUrls ?? []);
  const [profileUrl, setProfileUrl] = useState(spotlight?.profileUrl ?? "");
  const [busy, setBusy] = useState(false);

  // Sync form when data loads
  if (spotlight && name === "" && headshotUrl === "" && city === "" && state === "" && blurb === "" && profileUrl === "") {
    setName(spotlight.name);
    setCity(spotlight.city);
    setState(spotlight.state);
    setBlurb(spotlight.blurb);
    setHeadshotUrl(spotlight.headshotUrl);
    setGalleryUrls(spotlight.galleryUrls || []);
    setProfileUrl(spotlight.profileUrl);
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-white font-medium mb-4">Homepage Artist Spotlight</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Artist Name</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-1">City</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={city} onChange={e => setCity(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-1">State</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={state} onChange={e => setState(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm text-gray-300 mb-1">Short Blurb</label>
          <textarea rows={4} className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={blurb} onChange={e => setBlurb(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-2">Headshot</label>
          <FileUpload
            uploadType="profile"
            maxFiles={1}
            onUploadComplete={(url) => setHeadshotUrl(url)}
            onUploadError={(err) => alert(err)}
          />
          {headshotUrl && <p className="text-xs text-gray-400 mt-2 break-all">{headshotUrl}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-2">Gallery (up to 3)</label>
          <FileUpload
            uploadType="gallery"
            maxFiles={3}
            onUploadComplete={(url) => setGalleryUrls(prev => [...prev, url].slice(0, 3))}
            onUploadError={(err) => alert(err)}
          />
          {galleryUrls?.length > 0 && (
            <ul className="text-xs text-gray-400 mt-2 space-y-1">
              {galleryUrls.slice(0, 3).map((u, i) => (<li key={i} className="break-all">{u}</li>))}
            </ul>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm text-gray-300 mb-1">Artist Profile URL</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={profileUrl} onChange={e => setProfileUrl(e.target.value)} placeholder="/artists/jane-doe" />
        </div>
      </div>

      {/* Preview */}
      <div className="mt-8 border-t border-gray-800 pt-6">
        <p className="text-sm text-gray-400 mb-3">Live preview</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="bg-black/60 border border-gray-800 rounded p-4">
          {/* Lightweight inline preview */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative w-28 h-28 shrink-0 overflow-hidden rounded border border-pink-500/40">
              {headshotUrl ? (
                <img src={headshotUrl} alt="headshot" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-800" />
              )}
            </div>
            <div className="flex-1">
              <div className="text-xl font-semibold text-white">{name || 'Artist Name'}</div>
              <div className="text-sm text-gray-400">{[city, state].filter(Boolean).join(', ') || 'City, State'}</div>
              <p className="mt-2 text-gray-300 text-sm line-clamp-3">{blurb || 'Short blurb will appear here.'}</p>
              <div className="mt-3 flex gap-2">
                <span className="inline-flex px-2 py-1 text-xs rounded bg-pink-600/20 text-pink-300 border border-pink-600/40">View Profile</span>
                <span className="inline-flex px-2 py-1 text-xs rounded bg-gray-700 text-gray-200 border border-gray-600">View all our artists & vendors</span>
              </div>
            </div>
          </div>
          {galleryUrls?.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {galleryUrls.slice(0, 3).map((u, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={u} alt="art" className="w-full h-20 object-cover rounded border border-gray-700" />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <button
          disabled={busy}
          onClick={async () => {
            try {
              setBusy(true);
              await save({ name, city, state, blurb, headshotUrl, galleryUrls: galleryUrls.slice(0, 3), profileUrl });
              alert("Spotlight saved");
            } catch (e) {
              console.error(e);
              alert((e as Error)?.message || "Failed to save spotlight");
            } finally { setBusy(false); }
          }}
          className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white"
        >
          {busy ? "Saving…" : "Save Spotlight"}
        </button>
      </div>
    </div>
  );
}
