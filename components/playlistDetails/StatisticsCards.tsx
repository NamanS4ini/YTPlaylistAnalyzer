import { useEffect, useRef, useState } from "react";
import { useFundingBanner } from "@/contexts/FundingBannerContext";
import { Clock3 } from "lucide-react";
import type { VideoData } from "@/lib/types";

interface StatisticsCardsProps {
  videoData: VideoData[];
  docked: boolean;
  visibleCount: number;
  onReset: () => void;
  speed: string;
  setSpeed: (speed: string) => void;
  convertToHrs: (seconds: number) => string;
}

export default function StatisticsCards({
  docked,
  videoData,
  visibleCount,
  onReset,
  speed,
  setSpeed,
  convertToHrs,
}: StatisticsCardsProps) {
  const timedVideos = videoData.filter((item) => item.duration != null);
  const seconds = timedVideos.reduce(
    (sum, item) => sum + Number(item.duration),
    0
  );
  const average = timedVideos.length
    ? convertToHrs(Math.round(seconds / timedVideos.length))
    : "Unavailable";
  const rate = Number(speed);
  const validRate = rate >= 0.25 && rate <= 5;
  const watchTime = (value: number) =>
    convertToHrs(Math.round(seconds / value));
  const hasDuration = timedVideos.length > 0;

  const heading = useRef<HTMLHeadingElement>(null);
  const [pastHeading, setPastHeading] = useState(false);
  const { isBannerVisible } = useFundingBanner();

  useEffect(() => {
    const target = heading.current;
    if (!target) return;
    const offset = isBannerVisible ? 112 : 80;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setPastHeading(entry.boundingClientRect.bottom <= offset);
      },
      { rootMargin: `-${offset}px 0px 0px 0px` }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isBannerVisible]);

  const selectedTime = !videoData.length
    ? "No videos selected"
    : !hasDuration
      ? "Duration unavailable"
      : validRate
        ? watchTime(rate)
        : "Check playback speed";
  const resetButton = videoData.length < visibleCount && (
    <button
      type="button"
      onClick={onReset}
      aria-label="Reset video selection"
      className="rounded-lg border border-zinc-600 px-3 py-2 text-sm text-white hover:bg-zinc-800"
    >
      Reset
    </button>
  );

  return (
    <section aria-label="Playlist statistics" className={`grid gap-4 pb-3 ${docked ? "" : "lg:grid-cols-[2fr_1fr]"}`}>
      <div className="min-w-0 rounded-2xl border border-blue-400/25 bg-linear-to-br from-blue-950/60 to-zinc-900 p-5 sm:p-7">
        <h2
          id="playlist-watch-time"
          ref={heading}
          tabIndex={-1}
          className="scroll-mt-28 flex items-center gap-2 font-medium text-blue-200"
        >
          <Clock3 className="size-5" aria-hidden="true" /> Selected watch time
        </h2>
        <p className="my-3 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl lg:text-3xl">
          {selectedTime}
        </p>
        <p className="text-sm text-zinc-300">
          {videoData.length} of {visibleCount} selected ·{" "}
          {hasDuration && validRate ? `${rate}× playback · ` : ""}Average video
          length: {average}
        </p>
        {timedVideos.length < videoData.length && (
          <p className="mt-1 text-sm text-amber-200">
            Duration available for {timedVideos.length} of {videoData.length}{" "}
            selected videos.
          </p>
        )}
        {resetButton && <div className="mt-2">{resetButton}</div>}
        <fieldset className="mt-5 border-t border-white/10 pt-2">
          <legend className="pr-3 text-sm font-medium text-zinc-300">
            Playback speed
          </legend>
          <div className="flex flex-wrap items-end gap-2">
            {[1, 1.25, 1.5, 1.75, 2].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={rate === value}
                onClick={() => setSpeed(String(value))}
                className="rounded-lg border border-white/15 px-3 py-2 text-left text-sm hover:border-blue-400 aria-pressed:border-blue-400 aria-pressed:bg-blue-500/20"
              >
                <span className="block font-semibold">{value}×</span>
                {hasDuration && (
                  <span className="block text-xs text-zinc-300">
                    {watchTime(value)}
                  </span>
                )}
              </button>
            ))}
            <label className="text-xs text-zinc-300">
              Custom speed
              <input
                type="number"
                min="0.25"
                max="5"
                step="any"
                value={speed}
                aria-invalid={!validRate}
                onChange={(event) => setSpeed(event.target.value)}
                className="mt-1 block w-20 rounded-md border border-zinc-600 bg-zinc-950 px-2 py-1.5 text-base text-white"
              />
            </label>
          </div>
          {!validRate && (
            <p className="mt-2 text-sm text-amber-200">
              Enter a speed between 0.25× and 5×.
            </p>
          )}
        </fieldset>
      </div>
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-7">
        <h2 className="font-medium text-zinc-200">Engagement</h2>
        <dl className="mt-3 divide-y divide-zinc-800">
          {(["views", "likes", "comments"] as const).map((metric) => {
            const available = videoData.filter(
              (video) => video[metric] != null
            );
            const total = available.reduce(
              (sum, video) => sum + Number(video[metric]),
              0
            );
            return (
              <div
                key={metric}
                className="flex items-baseline justify-between gap-3 py-3"
              >
                <dt className="text-sm capitalize text-zinc-400">{metric}</dt>
                <dd className="font-semibold tabular-nums">
                  {available.length
                    ? total.toLocaleString("en-GB")
                    : "Unavailable"}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      {pastHeading && (
        <div className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-xl border border-blue-400/40 bg-zinc-900 px-4 py-3 shadow-xl lg:hidden">
          <a
            href="#playlist-watch-time"
            aria-label="Back to full watch-time analysis"
            className="min-w-0 rounded hover:underline"
          >
            <span className="block text-xs text-blue-200">
              Selected watch time
            </span>
            <span className="font-semibold tabular-nums">{selectedTime}</span>
            <span className="block text-xs text-zinc-300">
              {videoData.length} of {visibleCount} selected
              {validRate && ` · ${rate}×`}
              {timedVideos.length < videoData.length &&
                ` · ${timedVideos.length} with known duration`}
            </span>
          </a>
          {resetButton}
        </div>
      )}
    </section>
  );
}
