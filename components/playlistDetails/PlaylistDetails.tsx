"use client";

import { BookmarkIcon, Clock3, FileSpreadsheet, RefreshCw } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { useEffect, useMemo, useState } from "react";
import { ImageLoaderProps } from "next/image";
import type { VideoData, PlaylistCard } from "@/lib/types";
import DetailsSkeleton from "./DetailsSkeleton";
import ClassicStatisticsCards from "./ClassicStatisticsCards";
import { useFundingBanner } from "@/contexts/FundingBannerContext";
import StatisticsCards from "./StatisticsCards";
import VideoCard from "./VideoCard";
import SettingsPopover from "../settings/SettingsPopover";
import SortControls from "./SortControls";
import PlaylistRangeControls from "./PlaylistRangeControls";
import PlaylistSelectionControls from "./PlaylistSelectionControls";
import ErrorDisplay from "./ErrorDisplay";
import ExportCsvModal from "./ExportCsvModal";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import { useSettings } from "@/hooks/useSettings";
import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePlaylistDetailsData } from "@/hooks/usePlaylistDetailsData";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const sortFunctions: Record<string, (a: VideoData, b: VideoData) => number> = {
    position: (a, b) => a.position - b.position,
    title: (a, b) => a.title.localeCompare(b.title),
    newest: (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    oldest: (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime(),
    views: (a, b) => (b.views || 0) - (a.views || 0),
    likes: (a, b) => (b.likes || 0) - (a.likes || 0),
    comments: (a, b) => (b.comments || 0) - (a.comments || 0),
    duration: (a, b) => Number(b.duration || 0) - Number(a.duration || 0),
};

export default function PlaylistDetails({
    id,
    start,
    end,
}: {
    id?: string;
    start?: string;
    end?: string;
}) {
    const normalizedStart = start || "0";
    const normalizedEnd = end || "5000";
    const { settings } = useSettings();
    const classic = settings.layout !== "new";
    const { isBannerVisible } = useFundingBanner();
    const thumbnail = settings.thumbnail;
    const [analysisSlot, setAnalysisSlot] = useState<HTMLDivElement | null>(null);
    const [reservedHeight, setReservedHeight] = useState(0);
    const docked = reservedHeight > 0;

    useEffect(() => {
        if (!analysisSlot) return;
        const desktop = window.matchMedia("(min-width: 64rem)");
        const navbarOffset = isBannerVisible ? 112 : 80;
        const observer = new IntersectionObserver(([entry]) => {
            const pastAnalysis = desktop.matches && !entry.isIntersecting &&
                entry.boundingClientRect.bottom <= navbarOffset;
            // Keep the original row in place so docking cannot move its own threshold.
            setReservedHeight(pastAnalysis ? entry.boundingClientRect.height : 0);
        }, { rootMargin: `-${navbarOffset}px 0px 0px` });
        function trackDesktop() {
            observer.disconnect();
            setReservedHeight(0);
            if (desktop.matches && analysisSlot) observer.observe(analysisSlot);
        }
        trackDesktop();
        desktop.addEventListener("change", trackDesktop);
        return () => {
            desktop.removeEventListener("change", trackDesktop);
            observer.disconnect();
        };
    }, [analysisSlot, isBannerVisible]);

    const [isReversed, setIsReversed] = useState<boolean>(false);
    const [sortBy, setSortBy] = useState<string>("position");
    const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
    const [optionsOpen, setOptionsOpen] = useState(false);
    const [speed, setSpeed] = useState<string>("1");
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [rangeVideoData, setRangeVideoData] = useState<VideoData[] | null>(null);
    const [excludedVideoIds, setExcludedVideoIds] = useState<Set<string>>(new Set());
    const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
    const videosPerPage = 30;

    const {
        videoData,
        fullVideoData,
        playlistData,
        totalVideos,
        loadedVideos,
        remainingVideos,
        isProgressiveLoading,
        error,
        errorMsg,
        loading,
        isUsingCache,
        cacheAgeLabel,
        refreshPlaylistData,
        isRefreshing,
    } = usePlaylistDetailsData({
        id,
        start: normalizedStart,
        end: normalizedEnd,
    });
    const rangeBaseVideoData = rangeVideoData ?? videoData;
    const visibleVideoData = useMemo<VideoData[]>(() => {
        if (!rangeBaseVideoData) {
            return [];
        }

        const sortFunction = sortFunctions[sortBy] ?? sortFunctions.position;
        const sortedVideos = [...rangeBaseVideoData].sort(sortFunction);

        return isReversed ? sortedVideos.reverse() : sortedVideos;
    }, [isReversed, rangeBaseVideoData, sortBy]);
    const selectedVideoData = useMemo(
        () => visibleVideoData.filter((item) => !excludedVideoIds.has(item.id)),
        [excludedVideoIds, visibleVideoData]
    );
    const playlistLength = totalVideos ?? 0;
    const visibleVideoCount = visibleVideoData.length;
    const selectedVideoCount = selectedVideoData.length;
    const totalPages = Math.max(1, Math.ceil(visibleVideoData.length / videosPerPage));
    const displayPage = Math.min(currentPage, totalPages);
    const progress = !classic && isProgressiveLoading ? (
        <p role="status" className="mx-auto mb-3 w-full max-w-6xl rounded-lg bg-blue-950/50 px-4 py-2 text-sm text-blue-200">
            Loaded {loadedVideos} of {totalVideos ?? loadedVideos} videos. Watch time updates as videos load.
        </p>
    ) : null;

    const wsrvLoader = ({ src, width, quality }: ImageLoaderProps) => {
        const encoded = encodeURIComponent(src);
        return `https://wsrv.nl/?url=${encoded}&w=${width}&q=${quality || 75}`;
    };

    function convertToHrs(seconds: number) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60) || 0;
        const secs = seconds % 60 || 0;
        return hours > 0 ? `${hours}h ${minutes}m ${secs}s` : `${minutes}m ${secs}s`;
    }

    function handleSort(e: React.ChangeEvent<HTMLSelectElement>) {
        setSortBy(e.target.value);
        setIsReversed(false);
        setCurrentPage(1);
    }

    function handleReverse() {
        setIsReversed((prev) => !prev);
        setCurrentPage(1);
    }

    function handleToggleVideoSelection(videoId: string, selected: boolean) {
        setExcludedVideoIds((current) => {
            const next = new Set(current);

            if (selected) {
                next.delete(videoId);
            } else {
                next.add(videoId);
            }

            return next;
        });
    }

    function handleToggleVisibleRangeSelection(selected: boolean) {
        const videos = visibleVideoData;

        setExcludedVideoIds((current) => {
            const next = new Set(current);

            for (const video of videos) {
                if (selected) {
                    next.delete(video.id);
                } else {
                    next.add(video.id);
                }
            }

            return next;
        });
    }

    function handleInvertSelection() {
        const videos = visibleVideoData;

        setExcludedVideoIds((current) => {
            const next = new Set(current);

            for (const video of videos) {
                if (next.has(video.id)) {
                    next.delete(video.id);
                } else {
                    next.add(video.id);
                }
            }

            return next;
        });
    }

    function handleBookmark() {
        const savedPlaylists = JSON.parse(localStorage.getItem("bookmarks") || "[]");
        const bookmarked = savedPlaylists.some((playlist: { id: string }) => playlist.id === id);

        if (bookmarked) {
            const updatedPlaylists = savedPlaylists.filter(
                (playlist: { id: string }) => playlist.id !== id
            );
            localStorage.setItem("bookmarks", JSON.stringify(updatedPlaylists));
        } else if (playlistData) {
            savedPlaylists.push(playlistData);
            localStorage.setItem("bookmarks", JSON.stringify(savedPlaylists));
        }

        setIsBookmarked(!bookmarked);
    }

    function convertDate(dateString: string) {
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };

        return new Date(dateString).toLocaleDateString("en-IN", options);
    }

    useEffect(() => {
        if (!id) return;

        const savedPlaylists = JSON.parse(localStorage.getItem("bookmarks") || "[]");
        const bookmarked = savedPlaylists.some((playlist: { id: string }) => playlist.id === id);
        setIsBookmarked(bookmarked);
    }, [id]);

    useEffect(() => {
        if (!playlistData) return;

        document.title = playlistData.title;

        const currentPlaylist: PlaylistCard = {
            id: playlistData.id,
            title: playlistData.title,
            thumbnail: playlistData.thumbnail || "",
            channelTitle: playlistData.channelTitle,
            channelId: playlistData.channelId || "",
            totalDuration: convertToHrs(
                visibleVideoData.reduce(
                    (accumulator, item) => accumulator + (item.duration ? Number(item.duration) : 0),
                    0
                )
            ),
        };

        const recentPlaylists = JSON.parse(localStorage.getItem("recentPlaylists") || "[]");
        const filteredPlaylists = recentPlaylists.filter(
            (playlist: { id: string }) => playlist.id !== currentPlaylist.id
        );

        filteredPlaylists.unshift(currentPlaylist);
        localStorage.setItem("recentPlaylists", JSON.stringify(filteredPlaylists.slice(0, 10)));
    }, [playlistData, visibleVideoData]);

    useEffect(() => {
        setCurrentPage(1);
    }, [visibleVideoData]);

    useEffect(() => {
        if (error && visibleVideoData.length > 0) {
            toast.error(`Some videos could not be loaded. Showing ${loadedVideos} loaded videos.`);
        }
    }, [error, loadedVideos, visibleVideoData.length]);

    useEffect(() => {
        if (!classic || !isProgressiveLoading) return;
        toast.info(`Loaded ${loadedVideos} videos. Remaining videos: ${remainingVideos}.`, {
            id: "playlist-processing", duration: Infinity,
        });
    }, [classic, isProgressiveLoading, loadedVideos, remainingVideos]);

    useEffect(() => {
        return () => { toast.dismiss("playlist-processing"); };
    }, [classic, isProgressiveLoading]);

    const shouldShowSkeleton =
        (() => {
            const mode = settings.loadScreenMode ?? "instant";

            if (mode === "default") {
                // Keep skeleton visible until full load completes
                return loading && error === null;
            }

            if (mode === "spinner") {
                // Spinner mode will be handled separately
                return false;
            }

            // instant (default behavior) - show skeleton only if no data yet
            return (
                loading &&
                error === null &&
                (rangeBaseVideoData === null || (isProgressiveLoading && loadedVideos === 0))
            );
        })();

    const shouldShowSpinner = (() => {
        const mode = settings.loadScreenMode ?? "instant";
        if (mode !== "spinner") return false;
        return loading && error === null;
    })();

    if (shouldShowSkeleton) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white px-4">
                {progress}
                <DetailsSkeleton classic={classic} />
            </div>
        );
    }

    if (shouldShowSpinner) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white px-4">
                <div className="flex flex-col items-center gap-4">
                    <div className="p-6 rounded-full bg-zinc-900 border border-zinc-800">
                        <svg className="animate-spin h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <circle className="opacity-25" cx="12" cy="12" r="10" strokeWidth="4"></circle>
                            <path className="opacity-75" d="M4 12a8 8 0 018-8v8z" strokeWidth="4"></path>
                        </svg>
                    </div>
                    <p className="text-zinc-400">Loading playlist…</p>
                </div>
            </div>
        );
    }

    if (error && visibleVideoData.length === 0) {
        return <ErrorDisplay error={error} errorMsg={errorMsg || ""} id={id} />;
    }

    return (
        <div className="min-h-screen flex flex-col pt-16 items-center bg-zinc-950 text-white px-4">
            <div className="w-full max-w-6xl mx-auto">
                <div className="flex items-center justify-between md:flex-row flex-col gap-4 py-5">
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                        <h1 className="text-xl md:text-4xl text-center font-bold">
                            {id === "uploaded" ? (
                                playlistData?.title
                            ) : (
                                <a
                                    className="hover:underline"
                                    href={`https://www.youtube.com/playlist?list=${playlistData?.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {playlistData?.title}
                                </a>
                            )}
                        </h1>

                        {isUsingCache && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Badge
                                        variant="secondary"
                                        className="cursor-default border-blue-500/40 bg-blue-500/10 text-blue-200"
                                    >
                                        <Clock3 className="h-10 w-10" />
                                        Cached
                                    </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                    Loaded from local cache{cacheAgeLabel ? ` (${cacheAgeLabel})` : ""}. Refreshes after {Math.max(24, settings.cacheExpireTime)} hours.
                                </TooltipContent>
                            </Tooltip>
                        )}

                        {id !== "uploaded" && isUsingCache && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={refreshPlaylistData}
                                disabled={isRefreshing}
                                className="dark cursor-pointer"
                            >
                                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                                {isRefreshing ? "Refreshing" : "Refresh"}
                            </Button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap justify-center">
                        <Button
                            variant="outline"
                            size="lg"
                            onClick={() => setIsExportModalOpen(true)}
                            disabled={loading || visibleVideoData.length === 0}
                            className="dark cursor-pointer text-sm md:text-base border-emerald-500/40 hover:border-emerald-500 hover:bg-emerald-500/10 text-emerald-400 hover:text-emerald-300 flex items-center gap-2"
                        >
                            <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
                            <span>Export CSV</span>
                        </Button>

                        {id !== "uploaded" && (
                            <Toggle
                                onClick={handleBookmark}
                                size="lg"
                                variant="outline"
                                className="dark text-lg cursor-pointer"
                            >
                                <BookmarkIcon fill={isBookmarked ? "white" : "black"} />
                                <p className="text-sm md:text-base">
                                    {isBookmarked ? " Bookmarked" : " Bookmark"}
                                </p>
                            </Toggle>
                        )}
                    </div>
                </div>

                {progress}
                {classic && <ClassicStatisticsCards videoData={selectedVideoData} speed={speed}
                    setSpeed={setSpeed} convertToHrs={convertToHrs} />}
            </div>

            <div className={classic ? "contents" : `grid w-full max-w-6xl grid-cols-1 items-start gap-4 [overflow-anchor:none] ${docked ? "lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]" : ""}`}>
                {!classic && (
                    <>
                    <div ref={setAnalysisSlot} aria-hidden="true"
                        className="pointer-events-none hidden self-stretch lg:col-span-full lg:row-start-1 lg:block"
                        style={docked ? { height: reservedHeight } : undefined} />
                    <aside className={`min-w-0 ${docked
                        ? `lg:sticky lg:col-start-2 lg:row-start-2 lg:overflow-y-auto ${isBannerVisible ? "lg:top-28 lg:max-h-[calc(100dvh-7.5rem)]" : "lg:top-20 lg:max-h-[calc(100dvh-5.5rem)]"}`
                        : "lg:col-span-full lg:row-start-1"}`}>
                        <StatisticsCards docked={docked} videoData={selectedVideoData} speed={speed} setSpeed={setSpeed}
                            convertToHrs={convertToHrs} visibleCount={visibleVideoCount}
                            onReset={() => handleToggleVisibleRangeSelection(true)} />
                    </aside>
                    </>
                )}
            <div className={classic ? undefined : "min-w-0 w-full pb-32 lg:col-start-1 lg:row-start-2 lg:pb-8"}>
                {!classic && <div className="flex items-center justify-between gap-3 py-3">
                    <div><h2 className="text-xl font-semibold">Videos in playlist</h2>
                        <p className="text-xs text-zinc-400">{selectedVideoCount} of {visibleVideoCount} selected</p></div>
                    <div className="flex items-center gap-2">
                        <button type="button" aria-expanded={optionsOpen} aria-controls="playlist-list-options"
                            onClick={() => setOptionsOpen(open => !open)} className="rounded-lg border border-zinc-700 px-3 py-2 text-sm md:hidden">
                            List options
                        </button>
                        <SettingsPopover currentPage="playlist" />
                    </div>
                </div>}
                <div id="playlist-list-options" className={classic ? "contents" : `${optionsOpen ? "block" : "hidden"} rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-4 p-4 md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:gap-x-8 md:gap-y-3 md:space-y-0`}>
                    <SortControls
                        handelSort={handleSort}
                        handelReverse={handleReverse}
                        sortBy={sortBy}
                        compact={!classic}
                        Reversed={isReversed}
                    />

                    <PlaylistRangeControls
                        compact={!classic}
                        videoData={fullVideoData}
                        playlistLength={playlistLength}
                        initialStart={Number.parseInt(normalizedStart, 10) || 1}
                        initialEnd={Number.parseInt(normalizedEnd, 10) || playlistLength}
                        disabled={loading}
                        onFilteredVideosChange={setRangeVideoData}
                    />

                    <PlaylistSelectionControls
                        compact={!classic}
                        visibleCount={visibleVideoCount}
                        selectedCount={selectedVideoCount}
                        disabled={loading || visibleVideoCount === 0}
                        onToggleAll={handleToggleVisibleRangeSelection}
                        onInvertSelection={handleInvertSelection}
                        onExportCsv={() => setIsExportModalOpen(true)}
                    />

                </div>

                <div className="flex justify-center items-center gap-2 text-sm text-zinc-400 mt-4">
                    <span>
                        Showing{" "}
                        {Math.min((displayPage - 1) * videosPerPage + 1, visibleVideoData.length)}-
                        {Math.min(displayPage * videosPerPage, visibleVideoData.length)} of {visibleVideoData.length} videos
                    </span>
                </div>

                <div className={classic ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-5 max-w-6xl w-full mx-auto" : "mt-3 divide-y divide-zinc-800 rounded-xl border border-zinc-800"}>
                    {visibleVideoData
                        .slice((displayPage - 1) * videosPerPage, displayPage * videosPerPage)
                        .map((item) => (
                            <VideoCard
                                key={item.id}
                                item={item}
                                playlistId={playlistData?.id}
                                thumbnail={thumbnail}
                                selected={!excludedVideoIds.has(item.id)}
                                onToggleSelected={handleToggleVideoSelection}
                                convertToHrs={convertToHrs}
                                convertDate={convertDate}
                                wsrvLoader={wsrvLoader}
                            />
                        ))}
                </div>

                {visibleVideoData.length > videosPerPage && (
                    <div className="flex justify-center mt-8 mb-28">
                        <Pagination className="dark">
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious
                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                        className={displayPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    />
                                </PaginationItem>

                                {Array.from({ length: totalPages }, (_, index) => {
                                    const pageNumber = index + 1;

                                    if (
                                        pageNumber === 1 ||
                                        pageNumber === totalPages ||
                                        Math.abs(pageNumber - displayPage) <= 1
                                    ) {
                                        return (
                                            <PaginationItem key={pageNumber}>
                                                <PaginationLink
                                                    onClick={() => setCurrentPage(pageNumber)}
                                                    isActive={displayPage === pageNumber}
                                                    className="cursor-pointer"
                                                >
                                                    {pageNumber}
                                                </PaginationLink>
                                            </PaginationItem>
                                        );
                                    }

                                    if (Math.abs(pageNumber - displayPage) === 2) {
                                        return (
                                            <PaginationItem key={pageNumber}>
                                                <PaginationEllipsis />
                                            </PaginationItem>
                                        );
                                    }

                                    return null;
                                })}

                                <PaginationItem>
                                    <PaginationNext
                                        onClick={() =>
                                            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                                        }
                                        className={
                                            displayPage === totalPages
                                                ? "pointer-events-none opacity-50"
                                                : "cursor-pointer"
                                        }
                                    />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    </div>
                )}

                {visibleVideoData.length > 0 && (
                    <ExportCsvModal
                        isOpen={isExportModalOpen}
                        onClose={() => setIsExportModalOpen(false)}
                        playlistTitle={playlistData?.title}
                        playlistId={playlistData?.id || id}
                        visibleVideos={visibleVideoData}
                        selectedVideos={selectedVideoData}
                        fullVideos={fullVideoData}
                    />
                )}
            </div>
            </div>
        </div>
    );
}
