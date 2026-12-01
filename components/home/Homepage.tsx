"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Heart } from "lucide-react";
import Faq from "./Faq";
import Recent from "./Recent";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "next-auth";
import { useSettings } from "@/hooks/useSettings";
import Footer from "./Footer";

export default function Homepage({ session }: { session: Session | null }) {
  const router = useRouter();
  const { settings } = useSettings();
  const classic = settings.layout !== "new";
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [url, setURL] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = url.trim();
    try {
      const parsed = new URL(
        input.includes("://") ? input : `https://${input}`
      );
      const playlistId = parsed.searchParams.get("list") || "";
      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        ![
          "youtube.com",
          "www.youtube.com",
          "m.youtube.com",
          "music.youtube.com",
          "youtu.be",
        ].includes(parsed.hostname) ||
        !/^[A-Za-z0-9_-]+$/.test(playlistId)
      ) {
        throw new Error();
      }
      setError("");
      const params = new URLSearchParams();
      if (start) params.set("start", start);
      if (end) params.set("end", end);
      startTransition(() =>
        router.push(`/${playlistId}${params.size ? "?" + params : ""}`)
      );
    } catch {
      setError(
        "Paste a YouTube playlist link or a video link that includes list=."
      );
      document.getElementById("url")?.focus();
    }
  }

  // Keyboard shortcut: Cmd/Ctrl + K to focus URL input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("url")?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className="min-h-screen max-w-4xl mx-auto bg-zinc-950 text-white px-6 py-24 flex flex-col items-center relative">
      {/* Subtle gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 max-w-150 w-full h-75 bg-blue-600/10 rounded-full blur-[120px] overflow-hidden pointer-events-none" />

      <div className="flex flex-col items-center w-full relative z-10">
        {/* YouTube Logo */}
        <Image src="/youtube.svg" alt="YouTube Logo" width={64} height={64} />

        {/* Heading and Subtext */}
        <div className="flex items-center justify-center gap-3 my-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-center">
            YouTube Playlist Analyzer
          </h1>
        </div>
        {classic ? (
          <>
            <p className="max-w-xl text-center text-zinc-400 mb-2">
              Instantly calculate total duration, likes, views, and more. Get
              insights before you even press play.
            </p>
            <p className="text-blue-400 text-center max-w-lg mb-10 font-medium">
              Know if a playlist is worth finishing before you commit hours of
              time.
            </p>
          </>
        ) : (
          <p className="mb-8 max-w-lg text-center text-zinc-400">
            See how long a playlist takes at your playback speed.
          </p>
        )}

        <div className="w-full max-w-2xl flex flex-col gap-6">
          <form
            onSubmit={analyze}
            className={
              classic
                ? "flex flex-col gap-3"
                : "rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-6"
            }
          >
            <Label htmlFor="url" className="mb-2">
              {classic ? "YouTube Playlist URL" : "YouTube playlist link"}
            </Label>
            <div
              className={
                classic ? "contents" : "flex flex-col gap-2 sm:flex-row"
              }
            >
              <Input
                id="url"
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                value={url}
                onChange={(event) => {
                  setURL(event.target.value);
                  setError("");
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "url-error" : undefined}
                placeholder="Paste a YouTube link"
                className="dark h-12 min-w-0 bg-zinc-950 sm:flex-1"
              />
              {!classic && (
                <Button
                  type="submit"
                  disabled={pending}
                  className="h-12 cursor-pointer bg-blue-600 px-5 text-white hover:bg-blue-500"
                >
                  {pending ? (
                    <>
                      <Spinner /> Analyzing…
                    </>
                  ) : (
                    <>
                      Analyze playlist <ArrowRight aria-hidden="true" />
                    </>
                  )}
                </Button>
              )}
            </div>
            {error && (
              <p
                id="url-error"
                role="alert"
                className="mt-2 text-sm text-rose-300"
              >
                {error}
              </p>
            )}
            {classic && (
              <p className="hidden text-xs text-zinc-400 sm:block">
                Press ⌘K or Ctrl+K to focus the input.
              </p>
            )}
            <div
              className={
                classic
                  ? "mt-2 rounded-lg border border-zinc-800 p-3"
                  : "mt-4 border-t border-zinc-800 pt-3"
              }
            >
              <button
                type="button"
                aria-expanded={showAdvanced}
                aria-controls="playlist-range"
                onClick={(event) => {
                  if (
                    showAdvanced &&
                    !event.currentTarget.form?.reportValidity()
                  )
                    return;
                  setShowAdvanced(!showAdvanced);
                }}
                className="flex min-h-9 cursor-pointer items-center gap-2 rounded text-sm font-medium text-zinc-300 hover:text-white"
              >
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                />
                {start || end
                  ? `Video range · ${start || 1} to ${end || "end"}`
                  : classic
                    ? "Advanced Options"
                    : "Choose a video range"}
              </button>
              <div id="playlist-range" hidden={!showAdvanced}>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="start" className="mb-2">
                      First video
                    </Label>
                    <Input
                      id="start"
                      type="number"
                      min="1"
                      max={end || 5000}
                      placeholder="1"
                      value={start}
                      onChange={(event) => setStart(event.target.value)}
                      className="dark"
                    />
                  </div>
                  <div>
                    <Label htmlFor="end" className="mb-2">
                      Last video
                    </Label>
                    <Input
                      id="end"
                      type="number"
                      min={start || 1}
                      max="5000"
                      placeholder="Last"
                      value={end}
                      onChange={(event) => setEnd(event.target.value)}
                      className="dark"
                    />
                  </div>
                </div>
              </div>
            </div>
            {classic && (
              <Button
                type="submit"
                disabled={pending}
                className="mx-auto mt-4 w-48 cursor-pointer bg-blue-700 text-white hover:bg-blue-800"
              >
                {pending ? (
                  <>
                    <Spinner /> Analyzing…
                  </>
                ) : (
                  "Analyze Playlist"
                )}
              </Button>
            )}
          </form>

          {/* Liked Videos Card - Only shown when logged in */}
          {session?.user && (
            <div className="mt-6 p-4 border border-zinc-800 bg-linear-to-br from-pink-950/30 to-zinc-900 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-pink-500/10 rounded-lg">
                  <Heart className="h-5 w-5 text-pink-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1">
                    Your Liked Videos
                  </h3>
                  <p className="text-sm text-zinc-400 mb-3">
                    Analyze your personal collection of liked videos with
                    detailed statistics.
                  </p>
                  <Link href="/LL">
                    <Button
                      variant="outline"
                      className="dark bg-pink-600/20 border-pink-600/50 hover:bg-pink-600/30 text-pink-300 hover:text-pink-200"
                    >
                      View Liked Videos →
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Divider */}

      {(settings.showRecentPlaylists ||
        settings.showNeedHelp ||
        settings.showFooter) && (
        <div className="w-full max-w-2xl my-8 h-px bg-linear-to-r from-transparent via-zinc-800 to-transparent" />
      )}
      {settings.showRecentPlaylists && (
        <div className="w-full relative z-10">
          <Recent />
        </div>
      )}

      {/* Divider */}
      {settings.showNeedHelp && settings.showRecentPlaylists && (
        <div className="w-full max-w-2xl mt-16 h-px bg-linear-to-r from-transparent via-zinc-800 to-transparent" />
      )}

      {settings.showNeedHelp && (
        <div className="w-full relative z-10">
          <Faq />
        </div>
      )}

      {/* Footer with Privacy and Terms */}
      {settings.showFooter && <Footer />}
    </main>
  );
}
