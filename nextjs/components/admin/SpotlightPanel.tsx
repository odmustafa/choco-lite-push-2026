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
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-1">City</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={city} onChange={e=>setCity(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-1">State</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={state} onChange={e=>setState(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm text-gray-300 mb-1">Short Blurb</label>
          <textarea rows={4} className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={blurb} onChange={e=>setBlurb(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-2">Headshot</label>
          <FileUpload
            uploadType="profile"
            maxFiles={1}
            onUploadComplete={(url)=>setHeadshotUrl(url)}
            onUploadError={(err)=>alert(err)}
          />
          {headshotUrl && <p className="text-xs text-gray-400 mt-2 break-all">{headshotUrl}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-2">Gallery (up to 3)</label>
          <FileUpload
            uploadType="gallery"
            maxFiles={3}
            onUploadComplete={(url)=>setGalleryUrls(prev=>[...prev, url].slice(0,3))}
            onUploadError={(err)=>alert(err)}
          />
          {galleryUrls?.length>0 && (
            <ul className="text-xs text-gray-400 mt-2 space-y-1">
              {galleryUrls.slice(0,3).map((u,i)=>(<li key={i} className="break-all">{u}</li>))}
            </ul>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm text-gray-300 mb-1">Artist Profile URL</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={profileUrl} onChange={e=>setProfileUrl(e.target.value)} placeholder="/artists/jane-doe" />
        </div>
      </div>

      <div className="mt-6">
        <button
          disabled={busy}
          onClick={async ()=>{
            try {
              setBusy(true);
              await save({ name, city, state, blurb, headshotUrl, galleryUrls: galleryUrls.slice(0,3), profileUrl });
              alert("Spotlight saved");
            } catch (e) {
              console.error(e);
              alert("Failed to save spotlight");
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

