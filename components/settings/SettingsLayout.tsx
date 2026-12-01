"use client";

import { useSettings } from "@/hooks/useSettings";
import type { ReactNode } from "react";

export default function SettingsLayout({
  sections,
}: {
  sections: { title: string; content: ReactNode }[];
}) {
  const { settings } = useSettings();
  const modern = settings.layout === "new";
  return (
    <main
      className={
        modern
          ? "min-h-screen bg-zinc-950 px-4 pb-12 pt-24 text-white"
          : "min-h-screen bg-zinc-950 pb-10 pt-20 text-white"
      }
    >
      <div
        className={
          modern
            ? "mx-auto max-w-2xl"
            : "mx-auto max-w-2xl px-4 sm:px-6 lg:px-8"
        }
      >
        <h1 className="text-3xl font-bold sm:text-4xl">Settings</h1>
        <p className="mb-8 mt-2 text-zinc-400">
          {modern
            ? "Preferences are saved in this browser."
            : "Customize your YouTube Playlist Analyzer experience"}
        </p>
        {sections.map(({ title, content }, index) =>
          modern ? (
            <details
              key={title}
              open={index === 0}
              className="group mb-3 rounded-xl border border-zinc-800 bg-zinc-900/40"
            >
              <summary className="cursor-pointer rounded-xl px-5 py-4 font-semibold">
                {title}
              </summary>
              <div className="border-t border-zinc-800 p-5 [&_h3:first-child]:sr-only">
                {content}
              </div>
            </details>
          ) : (
            <section
              key={title}
              className={
                index === sections.length - 1
                  ? "mb-12 pb-8"
                  : "mb-8 border-b border-zinc-800 pb-8"
              }
            >
              {content}
            </section>
          )
        )}
        {!modern && (
          <p className="text-center text-sm text-zinc-400">
            Settings are saved locally on your device
          </p>
        )}
      </div>
    </main>
  );
}
