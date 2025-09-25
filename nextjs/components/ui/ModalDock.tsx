"use client";
import React from "react";

type DockItem = { id: string; label: string; onRestore: () => void };

export default function ModalDock({ items }: { items: DockItem[] }) {
  if (!items.length) return null;
  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[55]">
      <div className="flex flex-wrap gap-2 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-full px-3 py-2 shadow-lg">
        {items.map((it) => (
          <button
            key={it.id}
            onClick={it.onRestore}
            className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-800 text-gray-100 hover:bg-gray-700 border border-gray-600"
          >
            {it.label}
          </button>
        ))}
      </div>
    </div>
  );
}

