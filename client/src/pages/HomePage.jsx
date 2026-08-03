import { InfoTile } from '../components/InfoTile.jsx'
import { StatusCard } from '../components/StatusCard.jsx'
import { useHealth } from '../hooks/useHealth.js'
import { getApiBaseUrl } from '../services/api.js'

export function HomePage() {
  const { status, payload, error } = useHealth()
  const apiBaseUrl = getApiBaseUrl()
  const isConnected = payload?.mongodb?.connected
  const connectionLabel = isConnected ? 'MongoDB connected' : 'MongoDB not connected yet'

  return (
    <main className="min-h-[calc(100vh-3rem)] bg-slate-950 text-slate-50">
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.22),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)]" />
        <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center py-12">
          <div className="grid w-full gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl sm:p-10">
              <div className="mb-6 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                Full-stack starter
              </div>
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Smart civic issue reporting starts with a protected, modular authentication flow.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                The frontend still calls the backend through the Vite proxy, and the backend still exposes the sample API response while connecting to MongoDB with Mongoose.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <StatusCard label="Frontend" value="Vite + React" />
                <StatusCard label="Backend" value="Express API" />
                <StatusCard label="Database" value={connectionLabel} />
              </div>
            </section>

            <aside className="rounded-[2rem] border border-emerald-300/10 bg-slate-900/80 p-6 shadow-glow backdrop-blur-xl sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-white">Live response</h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
                    status === 'ready'
                      ? 'bg-emerald-400/15 text-emerald-300'
                      : status === 'error'
                        ? 'bg-rose-400/15 text-rose-300'
                        : 'bg-amber-400/15 text-amber-300'
                  }`}
                >
                  {status}
                </span>
              </div>

              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/60 p-5 text-sm leading-6 text-slate-300">
                {status === 'loading' && <p>Loading API health from the backend...</p>}
                {status === 'error' && <p>{error}</p>}
                {payload && (
                  <pre className="whitespace-pre-wrap break-words text-[13px] text-slate-200">
{JSON.stringify(payload, null, 2)}
                  </pre>
                )}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <InfoTile label="API route" value={`${apiBaseUrl}/health`} />
                <InfoTile label="Connection" value={isConnected ? 'Ready' : 'Pending'} />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  )
}