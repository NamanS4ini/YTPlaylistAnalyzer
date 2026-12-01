"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import LayoutSwitch from "@/components/settings/LayoutSwitch";
import { useSettings } from "@/hooks/useSettings";

const announcements = [
  {
    id: 1034,
    title: "Try the new playlist layout",
    content: (
      <>
        See watch time at each playback speed and analyze links with a more
        compact form.
      </>
    ),
    action: <LayoutSwitch />,
  },
  {
    id: 1033,
    title: "Choose which videos to analyze",
    content: (
      <>
        Select or deselect videos on the results page to adjust your watch time.
      </>
    ),
  },
  {
    id: 1025,
    title: "Support YTPLA",
    content: (
      <a
        className="text-blue-300 underline"
        href="https://buymeacoffee.com/namansaini"
        target="_blank"
        rel="noopener noreferrer"
      >
        Buy me a coffee
      </a>
    ),
  },
];

export default function Announcement() {
  const { settings } = useSettings();
  const [dismissed, setDismissed] = useState<number[] | null>(null);
  const [activeId, setActiveId] = useState(announcements[0].id);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("dismissedAnnouncements") || "[]"
      );
      setDismissed(Array.isArray(saved) ? saved.filter(Number.isInteger) : []);
    } catch {
      setDismissed([]);
    }
  }, []);

  if (!settings.showAnnouncement || !dismissed) return null;
  const visible = announcements.filter((item) => !dismissed.includes(item.id));
  const index = Math.max(
    0,
    visible.findIndex((item) => item.id === activeId)
  );
  const current = visible[index];
  if (!current) return null;

  function dismiss() {
    const next = [...(dismissed ?? []), current.id];
    setDismissed(next);
    localStorage.setItem("dismissedAnnouncements", JSON.stringify(next));
  }

  return (
    <aside
      aria-label="Announcements"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-4 text-white shadow-xl sm:left-auto sm:right-5 sm:w-96"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold">{current.title}</h2>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss this announcement"
          className="rounded p-1 text-zinc-400 hover:text-white"
        >
          <X size={18} />
        </button>
      </div>
      <p className="mt-1 text-sm text-zinc-300">{current.content}</p>
      {current.action && (
        <div className="mt-3 border-t border-zinc-700 pt-3">
          {current.action}
        </div>
      )}
      {visible.length > 1 && (
        <nav
          aria-label="Browse announcements"
          className="mt-2 flex items-center justify-end gap-2 text-xs text-zinc-400"
        >
          <button
            type="button"
            aria-label="Previous announcement"
            className="rounded p-2 hover:text-white"
            onClick={() =>
              setActiveId(
                visible[(index + visible.length - 1) % visible.length].id
              )
            }
          >
            <ChevronLeft size={16} />
          </button>
          <span aria-live="polite">
            {index + 1} of {visible.length}
          </span>
          <button
            type="button"
            aria-label="Next announcement"
            className="rounded p-2 hover:text-white"
            onClick={() =>
              setActiveId(visible[(index + 1) % visible.length].id)
            }
          >
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </aside>
  );
}
