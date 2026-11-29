import { ArrowRight, Building2, DoorOpen, MapPin } from 'lucide-react'
import { CATEGORIES, PRIORITY_LABEL, STATUS_META, byPriority, formatAgo } from '../data'
import { btnPrimary, btnSecondary, icon } from '../ui'

const actionLabel = (r) => (r.status === 'pending' || r.status === 'review' ? 'Atender incidencia' : 'Actualizar estado')

function Location({ r, large }) {
  return (
    <dl className={`grid gap-x-8 gap-y-3 ${large ? 'sm:grid-cols-2' : 'grid-cols-2'}`}>
      <div className="flex items-center gap-3">
        <Building2 {...icon} className="size-5 shrink-0 text-accent-ink" />
        <div className="min-w-0">
          <dt className="text-xs text-muted">Edificio</dt>
          <dd className={`truncate ${large ? 'text-lg' : 'text-sm'}`}>{r.building}</dd>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <DoorOpen {...icon} className="size-5 shrink-0 text-accent-ink" />
        <div className="min-w-0">
          <dt className="text-xs text-muted">Aula o espacio</dt>
          <dd className={`truncate ${large ? 'text-lg' : 'text-sm'}`}>{r.room || 'General'}</dd>
        </div>
      </div>
    </dl>
  )
}

/** Panel del técnico: lista de enfoque filtrada por su especialidad y ordenada por prioridad. */
export function TechHome({ user, reports, onManage }) {
  const queue = reports.filter((r) => r.status !== 'resolved').sort(byPriority)
  const done = reports.filter((r) => r.status === 'resolved')
  const [next, ...rest] = queue
  const counts = ['high', 'medium', 'low'].map((p) => ({ p, n: queue.filter((r) => r.priority === p).length }))
  const nextCat = next ? CATEGORIES.find((c) => c.id === next.category)?.label ?? next.categoryName : ''

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
      <section aria-labelledby="focus-title" className="bento lift rise p-6 sm:p-8 lg:col-span-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="focus-title" className="text-2xl">Tu lista de enfoque</h2>
          <p className="text-sm text-muted">Solo reportes de {user?.specialty || 'tu especialidad'}</p>
        </div>

        {next ? (
          <>
            <article aria-labelledby="next-title" className="card-dark mt-6 rounded-[24px] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">Siguiente tarea</p>
                <span className={`pill pill-${next.priority}`}>Prioridad {PRIORITY_LABEL[next.priority].toLowerCase()}</span>
              </div>
              <h3 id="next-title" className="mt-3 text-4xl">{next.title}</h3>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                {next.id} · {nextCat} · {formatAgo(next.createdAt)} ·
                <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: STATUS_META[next.status].color }} />
                {STATUS_META[next.status].label}
              </p>
              <div className="mt-6">
                <Location r={next} large />
              </div>
              <button type="button" onClick={() => onManage(next)} className={`${btnPrimary} group mt-8`}>
                {actionLabel(next)}
                <ArrowRight {...icon} className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </button>
            </article>

            {rest.length > 0 && (
              <ol className="mt-4 space-y-2">
                {rest.map((r, i) => (
                  <li key={r.id} className="grid items-center gap-x-4 gap-y-3 rounded-2xl px-4 py-4 transition-colors duration-300 ease-out hover:bg-ink/5 md:grid-cols-[32px_1fr_auto]">
                    <span aria-hidden className="hidden size-8 place-items-center rounded-full bg-[var(--soft)] text-sm text-muted tabular-nums md:grid">
                      {i + 2}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-base">{r.title}</p>
                        <span className={`pill pill-${r.priority}`}>{PRIORITY_LABEL[r.priority]}</span>
                      </div>
                      <div className="mt-3">
                        <Location r={r} />
                      </div>
                    </div>
                    <button type="button" onClick={() => onManage(r)} className={`${btnSecondary} h-10 rounded-full px-4 text-sm`}>
                      {actionLabel(r)}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : (
          <div className="py-12 text-center">
            <p className="font-display text-2xl">No tienes tareas pendientes</p>
            <p className="mx-auto mt-2 max-w-sm text-base text-muted">Cuando ingresen reportes de tu especialidad, aparecerán aquí con su ubicación exacta.</p>
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:col-span-4 lg:grid-rows-[auto_1fr]">
        <section aria-labelledby="load-title" className="bento lift rise p-6 sm:p-8" style={{ '--i': 1 }}>
          <h2 id="load-title" className="text-2xl">Carga de trabajo</h2>
          <p className="mt-6 font-display text-7xl leading-none font-medium tabular-nums">{queue.length}</p>
          <p className="mt-2 text-sm text-muted">{queue.length === 1 ? 'tarea pendiente' : 'tareas pendientes'}</p>
          <ul className="mt-6 space-y-3">
            {counts.map(({ p, n }) => (
              <li key={p} className="flex items-center justify-between gap-4">
                <span className={`pill pill-${p}`}>{PRIORITY_LABEL[p]}</span>
                <span className="text-xl font-medium tabular-nums" aria-label={`${n} con prioridad ${PRIORITY_LABEL[p].toLowerCase()}`}>{n}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="done-title" className="bento lift rise flex flex-col justify-between gap-6 p-6 sm:p-8" style={{ '--i': 2 }}>
          <div>
            <h2 id="done-title" className="text-2xl">Resueltas</h2>
            <p className="mt-6 font-display text-7xl leading-none font-medium tabular-nums text-success">{done.length}</p>
            <p className="mt-2 text-sm text-muted">{done.length === 1 ? 'incidencia cerrada en tu área' : 'incidencias cerradas en tu área'}</p>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted">
            <MapPin {...icon} className="size-4" />
            Especialidad: {user?.specialty || 'General'}
          </p>
        </section>
      </div>
    </div>
  )
}
