"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function ChangelogCone() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "width" | "height">("idle");
  const [hidden, setHidden] = useState(false);
  const [markdown, setMarkdown] = useState<string>("");
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem("changelog_cone_hidden") === "1") {
      setHidden(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    // Sequence the animation: width first, then height
    setPhase("width");
    const t = setTimeout(() => setPhase("height"), 260);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    // Fetch changelog text from public file
    fetch("/changelog-read.md", { cache: "no-store" })
      .then((r) => r.text())
      .then(setMarkdown)
      .catch(() => setMarkdown("No changelog available."));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === 'Tab' && open && panelRef.current) {
        const els = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button, textarea, input, select, [tabindex]:not([tabindex='-1'])"))
          .filter(el => !el.hasAttribute('disabled'));
        if (els.length > 0) {
          const first = els[0];
          const last = els[els.length - 1];
          const active = document.activeElement as HTMLElement | null;
          if (e.shiftKey) {
            if (active === first || !panelRef.current.contains(active)) {
              last.focus();
              e.preventDefault();
            }
          } else {
            if (active === last || !panelRef.current.contains(active)) {
              first.focus();
              e.preventDefault();
            }
          }
        }
      }
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Move focus into the panel when it opens
  useEffect(() => {
    if (open && panelRef.current) {
      const btn = panelRef.current.querySelector<HTMLButtonElement>('button[aria-label="Close"]');
      (btn || panelRef.current).focus();
    }
  }, [open]);

  function close() {
    // reverse sequence: height collapse then width
    setPhase("width");
    const t = setTimeout(() => { setOpen(false); setPhase("idle"); }, 240);
    return () => clearTimeout(t);
  }

  if (hidden) return null;

  return (
    <>
      {/* Cone button (fixed, top-right under navbar area) */}
      <div className="fixed z-50 right-4 top-20 flex items-start gap-2 select-none">
        <button
          aria-label="Open changelog"
          onClick={() => setOpen(true)}
          className="relative focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 rounded"
        >
          <Image src="/traffic-cone.svg" alt="Changelog" width={44} height={44} priority />
        </button>
        {/* Hide cone until reload */}
        <button
          aria-label="Hide changelog cone"
          onClick={() => { sessionStorage.setItem("changelog_cone_hidden", "1"); setHidden(true); }}
          className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700"
        >
          ×
        </button>
      </div>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40"
          onClick={(e) => {
            // Only close when clicking outside the panel
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
              close();
            }
          }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        </div>
      )}

      {/* Panel */}
      <div
        role="dialog"
        aria-modal={open}
        aria-label="Changelog panel"
        className={`fixed z-50 right-4 top-20 overflow-hidden rounded-lg border border-white/10 bg-gray-900/95 shadow-xl ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        style={{
          width: open ? (phase === "width" || phase === "height" ? "min(45vw, 560px)" : 0) : 0,
          height: open ? (phase === "height" ? "min(75vh, 560px)" : 44) : 44,
          transition: "width 240ms cubic-bezier(0.2,0.8,0.2,1), height 240ms cubic-bezier(0.2,0.8,0.2,1)",
        }}
        ref={panelRef}
      >
        {/* Header aligned with cone top */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-gray-900/90">
          <div className="text-sm font-medium text-white">Changelog</div>
          <button onClick={close} aria-label="Close" className="text-gray-300 hover:text-white">×</button>
        </div>
        {/* Scrollable content */}
        <div className="p-4 text-gray-200 text-sm leading-6 h-[calc(100%-40px)] overflow-auto">
          <pre className="whitespace-pre-wrap">{markdown}</pre>
        </div>
      </div>
    </>
  );
}
