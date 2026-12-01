"use client";

import type { ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";
import { signInWithGoogle } from "@/lib/auth-actions";
import Link from "next/link";
import { SignOut } from "./signout";

export default function AccountLayout({
  signedIn,
  email,
  children,
}: {
  signedIn: boolean;
  email?: string | null;
  children: ReactNode;
}) {
  const { settings } = useSettings();
  if (settings.layout !== "new") return children;
  const primary =
    "inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500";
  return (
    <main className="mx-auto min-h-screen max-w-lg px-4 pb-12 pt-28">
      <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8">
        <h1 className="text-3xl font-semibold">
          {signedIn ? "Your account" : "Analyze your Liked Videos"}
        </h1>
        <p className="break-words text-zinc-300">
          {signedIn
            ? email || "Signed in with Google"
            : "Connect your Google account to calculate watch time for your Liked Videos playlist."}
        </p>
        {signedIn ? (
          <div className="flex flex-wrap items-center gap-3">
            <Link className={primary} href="/LL">
              Open Liked Videos
            </Link>
            <SignOut />
          </div>
        ) : (
          <form action={signInWithGoogle}>
            <button type="submit" className={primary}>
              Continue with Google
            </button>
          </form>
        )}
        <div className="flex flex-col items-start gap-3 border-t border-zinc-800 pt-4 text-sm">
          <Link href="/" className="text-blue-300 hover:underline">
            Analyze a public playlist
          </Link>
          <Link href="/upload" className="text-blue-300 hover:underline">
            Import Watch Later from Google Takeout
          </Link>
          <Link href="/privacy" className="text-zinc-400 hover:underline">
            Privacy policy
          </Link>
        </div>
      </section>
    </main>
  );
}
