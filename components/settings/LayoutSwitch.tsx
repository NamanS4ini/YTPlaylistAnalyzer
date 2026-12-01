"use client";

import { useSettings } from "@/hooks/useSettings";

export default function LayoutSwitch({ card = false }: { card?: boolean }) {
  const { settings, updateSettings } = useSettings();
  const enabled = settings.layout === "new";

  return (
    <button
      type="button"
      role="switch"
      aria-label="Use new UI"
      aria-checked={enabled}
      onClick={() => updateSettings({ layout: enabled ? "classic" : "new" })}
      className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 text-left text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-blue-400 ${card ? "rounded-lg bg-zinc-900 p-4 hover:bg-zinc-800" : "rounded-md"}`}
    >
      <span className="space-y-1">
        <span className={card ? "block text-base" : "block"}>Use new UI</span>
        {card && <span className="block text-sm text-zinc-400">Turn this off to use the classic layout.</span>}
      </span>
      <span
        aria-hidden="true"
        className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 ${enabled ? "bg-white" : "bg-zinc-600"}`}
      >
        <span
          className={`size-4 rounded-full bg-zinc-950 transition-transform ${enabled ? "translate-x-4" : ""}`}
        />
      </span>
    </button>
  );
}
