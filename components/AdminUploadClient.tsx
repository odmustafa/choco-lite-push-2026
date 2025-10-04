"use client";

import { useState } from "react";

export default function AdminUploadClient({ folder }: { folder: string }) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setErr(null); setUrl(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const resp = await fetch("/api/r2-upload", { method: "POST", body: fd });
      if (!resp.ok) throw new Error(`Upload failed (${resp.status})`);
      const json = await resp.json();
      setUrl(json.url || json.key);
    } catch (e: any) {
      setErr(e?.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3">
      <label className="inline-flex items-center gap-2">
        <input type="file" onChange={onChange} disabled={busy} className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        {busy && <span className="text-white/70 text-sm">Uploading…</span>}
      </label>
      {url && (
        <div className="mt-2 text-sm flex items-center gap-2">
          <span className="text-white/70">Uploaded:</span>
          <a className="text-neon-pink underline" href={url} target="_blank" rel="noopener">{url}</a>
          <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { } }} className="px-2 py-0.5 border-2 border-white/20 hover:border-white/40">Copy</button>
          {copied && <span className="text-white/60">Copied</span>}
        </div>
      )}
      {err && <div className="mt-2 text-sm text-red-400">{err}</div>}
    </div>
  );
}
