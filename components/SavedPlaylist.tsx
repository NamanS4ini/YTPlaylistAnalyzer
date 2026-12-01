"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import Empty from "@/lib/Empty";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import PlaylistCard from "./ui/playlistCard";
import { Playlist } from "@/lib/types";

export default function SavedPlaylist() {
  const { settings } = useSettings();
  const [thumbnail, setThumbnail] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<Playlist[]>([]);
  useEffect(() => {
    const savedBookmarks = JSON.parse(
      localStorage.getItem("bookmarks") || "[]"
    );
    setThumbnail(JSON.parse(localStorage.getItem("thumbnail") || "false"));
    setBookmarks(savedBookmarks);
  }, []);

  function handleThumbnail() {
    setThumbnail(!thumbnail);
    localStorage.setItem("thumbnail", JSON.stringify(!thumbnail));
  }

  if (settings.layout === "new") {
    return (
      <main className="mx-auto min-h-screen max-w-3xl px-4 pb-12 pt-24 text-white">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Saved playlists</h1>
            <p className="mt-1 text-sm text-zinc-400">
              {bookmarks.length} saved in this browser
            </p>
          </div>
          {bookmarks.length > 0 && (
            <div className="flex items-center gap-2">
              <Label htmlFor="saved-thumbnails">Thumbnails</Label>
              <Switch
                id="saved-thumbnails"
                checked={thumbnail}
                onCheckedChange={handleThumbnail}
              />
            </div>
          )}
        </header>
        {bookmarks.length ? (
          <ul className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900/40">
            {bookmarks.map((playlist) => (
              <li
                key={playlist.id}
                className="flex items-center gap-3 px-4 py-3"
              >
                {thumbnail && playlist.thumbnail && (
                  <Image
                    src={playlist.thumbnail}
                    width={96}
                    height={54}
                    alt=""
                    className="aspect-video w-20 rounded object-cover"
                  />
                )}
                <div className="min-w-0">
                  <Link
                    href={`/${playlist.id}`}
                    className="break-words font-semibold hover:text-blue-300 hover:underline"
                  >
                    {playlist.title}
                  </Link>
                  <p className="mt-1 text-sm text-zinc-400">
                    {playlist.channelId ? (
                      <a
                        href={`https://www.youtube.com/channel/${playlist.channelId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {playlist.channelTitle}
                      </a>
                    ) : (
                      playlist.channelTitle
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <Bookmark
              className="mb-3 size-6 text-blue-300"
              aria-hidden="true"
            />
            <h2 className="text-lg font-semibold">No saved playlists yet</h2>
            <p className="my-3 text-sm text-zinc-400">
              Open a playlist and choose Bookmark to find it here.
            </p>
            <Link
              href="/"
              className="text-sm font-medium text-blue-300 hover:underline"
            >
              Analyze a playlist
            </Link>
          </section>
        )}
      </main>
    );
  }
  if (bookmarks?.length === 0) {
    return (
      <div className="flex h-dvh justify-center items-center">
        <Empty
          title="No Saved Playlists"
          desc="You haven't saved any playlists yet. Start by exploring and saving a playlist to keep it here for quick access."
        />
      </div>
    );
  }
  return (
    <div className="bg-zinc-950">
      <div className="min-h-dvh pt-20 mx-auto md:min-h-screen w-fit bg-zinc-950 text-white flex flex-col ">
        <div className="flex items-center w-full justify-between px-6 pt-6">
          <h1 className="text-2xl md:text-3xl font-bold">
            Your Saved Playlists
          </h1>
          <span>
            <Switch
              id="thumbnail"
              onClick={() => {
                handleThumbnail();
              }}
              defaultChecked={thumbnail}
              className="dark cursor-pointer"
            />
            <Label
              htmlFor="thumbnail"
              className="inline-flex items-center cursor-pointer"
            >
              <span className="ms-3 text-2xl font-medium dark">Thumbnails</span>
            </Label>
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5 max-w-6xl w-full mx-auto">
          {bookmarks?.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              thumbnail={thumbnail}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
