import { ChevronDown, CircleAlert, TriangleAlert, UserRoundX, Wrench } from 'lucide-react'
import { useState } from 'react'
import { InlineSelect } from '../componentes/InlineSelect'
import {
  byPriority,
  CATEGORIES,
  formatAgo,
  PRIORITY_LABEL,
  STATUS_META,
} from '../data'
import { btnSecondary, icon } from '../ui'

const PRIORITY_OPTIONS = ['high', 'medium', 'low'].map((p) => ({
  value: p,
  text: PRIORITY_LABEL[p],
  label: <span className={`pill pill-${p}`}>{PRIORITY_LABEL[p]}</span>,
}))

const pickerBase = 'inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm whitespace-nowrap transition-[background-color,border-color] duration-300 ease-out'

/** Panel del administrador: métricas críticas y control global con asignación. */
export function AdminHome({ reports, technicians, onPriority, onAssign, onManage }) {
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(8)

  const assignOptions = [
    {
      value: 'none',
      text: 'Sin asignar',
      label: (
        <span className="inline-flex items-center gap-2 text-warn">
          <CircleAlert {...icon} className="size-4" />
          Sin asignar
        </span>
      ),
    },
    ...technicians.map((t) => ({
      value: String(t.id),
      text: `${t.name} - ${t.specialty}`,
      label: `${t.name} - ${t.specialty}`,
    })),
  ]

  const open = reports.filter((r) => r.status !== 'resolved')
  const sets = {
    unassigned: open.filter((r) => !r.assignee),
    critical: open.filter((r) => r.priority === 'high'),
    progress: reports.filter((r) => r.status === 'progress'),
  }

  const tiles = [
    { id: 'unassigned', label: 'Por asignar', caption: 'Esperan un técnico', Icon: UserRoundX, color: 'var(--st-review)' },
    { id: 'critical', label: 'Críticos', caption: 'Prioridad alta sin resolver', Icon: TriangleAlert, color: 'var(--danger)' },
    { id: 'progress', label: 'En proceso', caption: 'Con un técnico trabajando', Icon: Wrench, color: 'var(--st-progress)' },
  ]

  const base = filter === 'all' ? reports : sets[filter]
  const rows = [...base].sort((a, b) => Number(a.status === 'resolved') - Number(b.status === 'resolved') || byPriority(a, b))
  const shown = rows.slice(0, limit)

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
      {tiles.map(({ id, label, caption, Icon, color }, i) => {
        const selected = filter === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            onClick={() => {
              setFilter(selected ? 'all' : id)
              setLimit(8)
            }}
            className={`bento lift rise flex flex-col gap-8 p-6 sm:p-8 text-start ${selected ? 'bg-[color-mix(in_oklab,var(--tile)_12%,var(--glass-card))] shadow-[0_0_0_2px_var(--tile),0_18px_44px_-14px_color-mix(in_oklab,var(--tile)_55%,transparent)]' : ''}`}
            style={{ '--i': i, '--tile': color }}
          >
            <span className="flex items-center gap-3 text-base">
              <span className="grid size-10 place-items-center rounded-xl" style={{ background: `color-mix(in oklab, ${color} 16%, transparent)`, color }}>
                <Icon {...icon} className="size-5" />
              </span>
              {label}
            </span>
            <span>
              <span className="block font-display text-7xl leading-none font-medium tabular-nums">{sets[id].length}</span>
              <span className="mt-2 block text-sm text-muted">{caption}</span>
            </span>
          </button>
        )
      })}

      <section aria-labelledby="global-title" className="bento rise p-6 sm:p-8 md:col-span-3" style={{ '--i': 3 }}>
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="global-title" className="text-2xl">Control global de incidencias</h2>
          <p className="flex items-center gap-4 text-sm text-muted tabular-nums">
            {rows.length} de {reports.length} incidencias
            {filter !== 'all' && (
              <button type="button" onClick={() => setFilter('all')} className="min-h-10 text-accent-ink underline-offset-4 hover:underline">
                Mostrar todas
              </button>
            )}
          </p>
        </div>

        {shown.length ? (
          <div className="overflow-x-auto">
            <table aria-labelledby="global-title" className="w-full min-w-[960px] border-separate border-spacing-0">
              <thead>
                <tr className="text-xs text-muted">
                  <th scope="col" className="pb-3 ps-2 pe-4 text-start font-medium">Folio</th>
                  <th scope="col" className="pb-3 pe-4 text-start font-medium">Incidencia</th>
                  <th scope="col" className="pb-3 pe-4 text-start font-medium">Prioridad</th>
                  <th scope="col" className="pb-3 pe-4 text-start font-medium">Estado</th>
                  <th scope="col" className="pb-3 pe-4 text-start font-medium">Asignado a</th>
                  <th scope="col" className="pb-3 pe-4 text-start font-medium">Fecha</th>
                  <th scope="col" className="pb-3 pe-2 text-end font-medium"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const Cat = CATEGORIES.find((c) => c.id === r.category)?.icon ?? CATEGORIES[0].icon
                  const tech = technicians.find((t) => t.id === r.assignee)
                  return (
                    <tr key={r.id} className="transition-colors duration-300 ease-out hover:bg-ink/5">
                      <td className="py-2 ps-2 pe-4 text-sm text-muted tabular-nums">{r.id}</td>
                      <td className="max-w-[18rem] py-2 pe-4">
                        <div className="flex items-center gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink/5 text-muted">
                            <Cat {...icon} className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-base" title={r.title}>{r.title}</p>
                            <p className="truncate text-sm text-muted" title={r.place}>{r.place}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 pe-4">
                        <InlineSelect
                          value={r.priority}
                          options={PRIORITY_OPTIONS}
                          onChange={(p) => onPriority(r.id, p)}
                          ariaLabel={`Cambiar prioridad de ${r.id}, actual ${PRIORITY_LABEL[r.priority]}`}
                          triggerClassName="flex min-h-10 items-center rounded-full"
                        >
                          <span className={`pill pill-${r.priority}`}>
                            {PRIORITY_LABEL[r.priority]}
                            <ChevronDown {...icon} className="size-3.5" />
                          </span>
                        </InlineSelect>
                      </td>
                      <td className="py-2 pe-4">
                        <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
                          <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_META[r.status].color }} />
                          {STATUS_META[r.status].label}
                        </span>
                      </td>
                      <td className="py-2 pe-4">
                        <InlineSelect
                          value={r.assignee ? String(r.assignee) : 'none'}
                          options={assignOptions}
                          onChange={(v) => onAssign(r.id, v === 'none' ? null : Number(v))}
                          ariaLabel={`Asignar técnico a ${r.id}, actual ${tech ? tech.name : 'sin asignar'}`}
                          triggerClassName={`${pickerBase} ${
                            tech
                              ? 'bg-[var(--soft)] hover:bg-[var(--soft-hover)]'
                              : 'bg-warn/10 text-warn hover:bg-warn/20'
                          }`}
                        >
                          {tech ? (
                            `${tech.name} - ${tech.specialty}`
                          ) : (
                            <>
                              <CircleAlert {...icon} className="size-4" />
                              Sin asignar
                            </>
                          )}
                          <ChevronDown {...icon} className="size-3.5" />
                        </InlineSelect>
                      </td>
                      <td className="py-2 pe-4 text-sm whitespace-nowrap text-muted tabular-nums">{formatAgo(r.createdAt)}</td>
                      <td className="py-2 pe-2 text-end">
                        <button type="button" onClick={() => onManage(r)} className={`${btnSecondary} h-10 rounded-full px-4 text-sm`}>
                          Actualizar estado
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="font-display text-2xl">No hay incidencias en este filtro</p>
            <p className="mt-2 text-base text-muted">Cuando una incidencia cumpla el criterio, aparecerá aquí.</p>
            <button type="button" onClick={() => setFilter('all')} className={`${btnSecondary} mt-6`}>Mostrar todas</button>
          </div>
        )}

        {rows.length > limit && (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={() => setLimit((l) => l + 8)} className={btnSecondary}>
              Mostrar más incidencias
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
