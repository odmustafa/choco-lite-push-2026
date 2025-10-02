"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function MusicSpotlightPanel() {
  const music = useQuery(api.musicSpotlight.getCurrent, {});
  const save = useMutation(api.musicSpotlight.upsertCurrent);

  const [name, setName] = useState(music?.name ?? "");
  const [city, setCity] = useState(music?.city ?? "");
  const [state, setState] = useState(music?.state ?? "");
  const [blurb, setBlurb] = useState(music?.blurb ?? "");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [profileUrl, setProfileUrl] = useState(music?.profileUrl ?? "");
  const [busy, setBusy] = useState(false);

  if (music && name === "" && city === "" && state === "" && blurb === "" && profileUrl === "") {
    setName(music.name); setCity(music.city); setState(music.state); setBlurb(music.blurb); setProfileUrl(music.profileUrl);
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-white font-medium mb-4">Homepage Music Spotlight</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Name</label>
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
          <textarea rows={3} className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={blurb} onChange={e=>setBlurb(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm text-gray-300 mb-1">YouTube URL</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={youtubeUrl} onChange={e=>setYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm text-gray-300 mb-1">Profile URL</label>
          <input className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white" value={profileUrl} onChange={e=>setProfileUrl(e.target.value)} placeholder="/music/artist-slug" />
        </div>
      </div>

      {/* Preview */}
      <div className="mt-6 border-t border-gray-800 pt-6">
        <p className="text-sm text-gray-400 mb-3">Live preview</p>
        <div className="bg-black/60 border border-gray-800 rounded p-4">
          <div className="text-xl font-semibold text-white">{name || 'Music Group/Artist'}</div>
          <div className="text-sm text-gray-400">{[city, state].filter(Boolean).join(', ') || 'City, State'}</div>
          <p className="mt-2 text-gray-300 text-sm line-clamp-3">{blurb || 'Short blurb will appear here.'}</p>
        </div>
      </div>

      <div className="mt-6">
        <button
          disabled={busy}
          onClick={async ()=>{
            try {
              setBusy(true);
              await save({ name, city, state, blurb, youtubeUrl, profileUrl });
              alert('Music Spotlight saved');
            } catch (e) {
              console.error(e);
              alert((e as Error)?.message || 'Failed to save');
            } finally { setBusy(false); }
          }}
          className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white"
        >
          {busy ? 'Saving…' : 'Save Music Spotlight'}
        </button>
      </div>
    </div>
  );
}

