import { ArrowRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Metrics } from '../componentes/Metrics'
import { ReportsTable } from '../componentes/ReportsTable'
import { Tracking } from '../componentes/Tracking'
import { byPriority } from '../data'
import { icon } from '../ui'

/** Bento del usuario: métricas, acceso rápido, últimas incidencias y seguimiento. */
export function UserHome({ reports, onReport }) {
  const sorted = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const active = sorted.filter((r) => r.status !== 'resolved').sort(byPriority)
  return (
    <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Metrics reports={reports} />

      <section
        aria-labelledby="quick-title"
        className="bento card-dark lift rise relative flex flex-col justify-between gap-8 overflow-hidden p-6 sm:p-8 lg:col-span-4"
        style={{ '--i': 1 }}
      >
        <div aria-hidden className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,var(--accent-light),transparent_68%)] opacity-30" />
        <svg aria-hidden viewBox="0 0 240 240" className="pointer-events-none absolute -end-16 -top-16 size-64 text-accent-ink/25" fill="none" stroke="currentColor" strokeWidth="1">
          {[40, 70, 100, 130].map((r) => (
            <circle key={r} cx="120" cy="120" r={r} />
          ))}
        </svg>
        <div className="relative">
          <p className="text-sm text-muted">Acceso rápido</p>
          <h2 id="quick-title" className="mt-2 text-3xl">¿Algo no funciona en el campus?</h2>
          <p className="mt-3 max-w-[30ch] text-base text-muted">Repórtalo en menos de dos minutos y sigue su avance desde aquí.</p>
        </div>
        <button
          type="button"
          onClick={onReport}
          className="btn-shine group relative inline-flex h-14 w-full items-center justify-between gap-4 rounded-full bg-white ps-6 pe-2 text-base font-medium text-[#0d1117] transition-[scale,box-shadow,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgb(140_196_232/0.7)] active:scale-[0.96] sm:w-auto sm:self-start"
        >
          Registrar nueva incidencia
          <span className="grid size-10 place-items-center rounded-full bg-[#0d1117] text-white transition-transform duration-300 ease-out group-hover:rotate-90">
            <Plus {...icon} className="size-5" />
          </span>
        </button>
      </section>

      <section aria-labelledby="latest-title" className="bento lift rise p-6 sm:p-8 lg:col-span-8" style={{ '--i': 2 }}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="latest-title" className="text-2xl">Últimas incidencias</h2>
          <Link to="/reportes" className="inline-flex min-h-10 items-center gap-2 text-sm text-accent-ink underline-offset-4 hover:underline">
            Ver mis reportes
            <ArrowRight {...icon} className="size-4" />
          </Link>
        </div>
        {sorted.length ? (
          <ReportsTable reports={sorted.slice(0, 5)} labelledBy="latest-title" />
        ) : (
          <p className="py-8 text-center text-base text-muted">Aún no has registrado incidencias.</p>
        )}
      </section>

      <Tracking report={active[0]} />
    </div>
  )
}
