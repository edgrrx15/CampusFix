import { Check } from 'lucide-react'
import { PHOTOS, STATUS_META, STATUS_ORDER } from '../data'
import { icon } from '../ui'

/** Seguimiento del reporte activo más reciente. */
export function Tracking({ report }) {
  const current = report ? STATUS_ORDER.indexOf(report.status) : -1
  return (
    <section aria-labelledby="track-title" className="bento lift rise flex flex-col overflow-hidden lg:col-span-4" style={{ '--i': 3 }}>
      <div className="p-6 sm:p-8 pb-6">
        <p className="text-sm text-muted">Seguimiento</p>
        <h2 id="track-title" className="mt-1 text-2xl">
          {report ? report.title : 'Todo en orden'}
        </h2>
        {report ? (
          <>
            <p className="mt-1 text-sm text-muted">{report.id} · {report.place}</p>
            <ol className="mt-6 space-y-3">
              {STATUS_ORDER.map((s, i) => {
                const done = i < current
                const now = i === current
                return (
                  <li key={s} aria-current={now ? 'step' : undefined} className="flex items-center gap-3 text-base">
                    <span
                      aria-hidden
                      className={`grid size-6 shrink-0 place-items-center rounded-full border text-white ${
                        done ? 'border-transparent bg-success' : now ? 'border-accent-ink bg-accent/10' : 'border-line-strong'
                      }`}
                    >
                      {done ? <Check {...icon} className="size-3.5" /> : now ? <span className="size-2 rounded-full bg-accent-ink" /> : null}
                    </span>
                    <span className={now ? 'font-medium' : done ? '' : 'text-muted'}>{STATUS_META[s].label}</span>
                    {now && <span className="ms-auto text-sm text-muted">Ahora</span>}
                  </li>
                )
              })}
            </ol>
          </>
        ) : (
          <p className="mt-2 text-base text-muted">No tienes reportes activos. Cuando registres uno, verás aquí cada cambio de estado.</p>
        )}
      </div>
      <div className="relative min-h-32 flex-1">
        <img
          src={PHOTOS.building}
          alt="Edificio universitario con ventanales azules"
          className="absolute inset-0 size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </div>
    </section>
  )
}
