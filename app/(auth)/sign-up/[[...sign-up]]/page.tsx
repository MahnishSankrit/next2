import { SignUp } from '@clerk/nextjs'
import { Clapperboard } from 'lucide-react'

export default function Page() {
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.22),transparent_32rem),linear-gradient(180deg,#080b14_0%,#070a12_100%)] px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20">
            <Clapperboard size={23} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Create your workspace</h1>
          <p className="mt-2 text-sm text-slate-400">Start uploading videos and preparing social images.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-3 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <SignUp />
        </div>
      </div>
    </main>
  )
}
