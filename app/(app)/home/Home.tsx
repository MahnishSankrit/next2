"use client"
import React, {useState, useEffect, useCallback} from 'react'
import axios, { AxiosError } from 'axios'
import VideoCard from '@/components/VideoCard'
import { Video } from '@/types'
import { Clapperboard, Film, RefreshCcw } from 'lucide-react'
function Home() {
    const [videos, setVideos] = useState<Video[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchVideos = useCallback(async () => {
        try {
            const response = await axios.get("/api/video")
            if(Array.isArray(response.data)) {
                setVideos(response.data)
            } else {
                throw new Error(" Unexpected response format");

            }
        } catch (error) {
            console.log(error);
            setError("Failed to fetch videos");
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void Promise.resolve().then(fetchVideos)
    }, [fetchVideos])

    const handleDownload = useCallback((url: string, title: string) => {
        return () => {
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${title}.mp4`);
            link.setAttribute("target", "_blank");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        }

    }, [])

    return (
        <div className="space-y-8">
          <section className="flex flex-col justify-between gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 sm:flex-row sm:items-end lg:p-8">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200">
                <Clapperboard size={14} />
                Video library
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Your uploaded videos
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
                Browse processed videos, inspect compression details, and download finished assets.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchVideos}
              className="btn border-white/10 bg-white/10 text-white hover:border-sky-300/40 hover:bg-sky-400/20"
            >
              <RefreshCcw size={16} />
              Refresh
            </button>
          </section>

          {error && (
            <div className="alert border-red-400/20 bg-red-500/10 text-red-100">
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-xl shadow-black/10">
                  <div className="skeleton h-52 w-full rounded-none bg-white/10" />
                  <div className="space-y-4 p-5">
                    <div className="skeleton h-5 w-3/4 bg-white/10" />
                    <div className="skeleton h-4 w-full bg-white/10" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="skeleton h-12 bg-white/10" />
                      <div className="skeleton h-12 bg-white/10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="grid min-h-[360px] place-items-center rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
              <div className="max-w-sm">
                <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-sky-200">
                  <Film size={26} />
                </div>
                <h2 className="text-xl font-semibold text-white">No videos yet</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Upload your first video to start building a polished media library.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {videos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video as unknown as React.ComponentProps<typeof VideoCard>["video"]}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          )}
        </div>
      );
}

export default Home
