"use client";
import React, { useEffect, useState } from "react";

interface WindowModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onMinimize?: () => void;
  children: React.ReactNode;
}

export default function WindowModal({ open, title, onClose, onMinimize, children }: WindowModalProps) {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!open) return null;

  return (
    <div aria-modal className="fixed inset-0 z-[2000]" role="dialog">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`absolute left-1/2 -translate-x-1/2 ${maximized ? "top-4 w-[min(1100px,95vw)] h-[calc(100vh-2rem)]" : "top-10 w-[min(900px,95vw)]"} bg-gray-900 border-2 border-gray-700 rounded-none shadow-2xl overflow-hidden`}
      >
        {/* Header with macOS-style controls */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700 bg-gray-800">
          <div className="flex items-center gap-2">
            <button aria-label="Close" onClick={onClose} className="h-4 w-4 rounded-full bg-red-500 ring-1 ring-red-300/40 hover:bg-red-400" />
            <button aria-label="Minimize" onClick={onMinimize} className="h-4 w-4 rounded-full bg-yellow-400 ring-1 ring-yellow-200/50 hover:bg-yellow-300" />
            <button aria-label="Maximize" onClick={() => setMaximized((v) => !v)} className="h-4 w-4 rounded-full bg-green-500 ring-1 ring-green-300/40 hover:bg-green-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-100 select-none truncate" title={title}>{title}</h3>
          <div className="w-12" />
        </div>

        {/* Body with 8.5in x 11in aspect (portrait) */}
        <div className="p-4 overflow-auto">
          <div className="mx-auto bg-gray-950 border border-gray-800 shadow-inner" style={{ aspectRatio: "8.5 / 11", width: "min(740px, 90vw)" }}>
            <div className="h-full w-full p-6 overflow-auto">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
