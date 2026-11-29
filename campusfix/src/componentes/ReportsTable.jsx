import { CATEGORIES, PRIORITY_LABEL, STATUS_META, formatAgo } from '../data'
import { icon } from '../ui'

/** Tabla minimalista de incidencias. */
export function ReportsTable({ reports, labelledBy }) {
  return (
    <div className="overflow-x-auto">
      <table aria-labelledby={labelledBy} className="w-full border-separate border-spacing-0 text-start">
        <thead>
          <tr className="text-start text-xs text-muted">
            <th scope="col" className="hidden pb-3 pe-4 text-start font-medium sm:table-cell">Folio</th>
            <th scope="col" className="pb-3 pe-4 text-start font-medium">Incidencia</th>
            <th scope="col" className="pb-3 pe-4 text-start font-medium">Prioridad</th>
            <th scope="col" className="hidden pb-3 pe-4 text-start font-medium md:table-cell">Estado</th>
            <th scope="col" className="hidden pb-3 text-end font-medium sm:table-cell">Fecha</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => {
            const Cat = CATEGORIES.find((c) => c.id === r.category)?.icon ?? CATEGORIES[0].icon
            return (
              <tr key={r.id} className="transition-colors duration-300 ease-out hover:bg-canvas">
                <td className="hidden py-3 ps-2 pe-4 text-sm text-muted tabular-nums sm:table-cell">{r.id}</td>
                <td className="max-w-[16rem] py-3 pe-4 lg:max-w-[22rem]">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-canvas text-muted">
                      <Cat {...icon} className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-base" title={r.title}>{r.title}</p>
                      <p className="truncate text-sm text-muted" title={r.place}>{r.place}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pe-4">
                  <span className={`pill pill-${r.priority}`}>{PRIORITY_LABEL[r.priority]}</span>
                </td>
                <td className="hidden py-3 pe-4 md:table-cell">
                  <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
                    <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_META[r.status].color }} />
                    {STATUS_META[r.status].label}
                  </span>
                </td>
                <td className="hidden py-3 pe-2 text-end text-sm whitespace-nowrap text-muted tabular-nums sm:table-cell">{formatAgo(r.createdAt)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
