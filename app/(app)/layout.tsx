import { UserButton } from "@clerk/nextjs";
import { Clapperboard, ImageIcon, UploadCloud } from "lucide-react";
import Link from "next/link";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_34rem),linear-gradient(180deg,#080b14_0%,#0b1020_45%,#070a12_100%)] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/home" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20">
              <Clapperboard size={19} />
            </span>
            <span className="text-sm font-semibold tracking-wide text-white sm:text-base">
              Video Studio
            </span>
          </Link>

          <nav className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1">
            <Link
              href="/home"
              className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Clapperboard size={16} />
              <span className="hidden sm:inline">Library</span>
            </Link>
            <Link
              href="/video-upload"
              className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <UploadCloud size={16} />
              <span className="hidden sm:inline">Upload</span>
            </Link>
            <Link
              href="/social"
              className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <ImageIcon size={16} />
              <span className="hidden sm:inline">Social</span>
            </Link>
          </nav>

          <UserButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
