import { useEffect, useState } from 'react'
import { STATUS_META, STATUS_ORDER, STATUS_PLURAL } from '../data'

const R = 76
const C = 2 * Math.PI * R
const GAP = 22 // incluye los extremos redondeados

/** Gráfico de dona con el estado de los reportes. */
export function Metrics({ reports }) {
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState(null)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const total = reports.length
  const counts = STATUS_ORDER.map((s) => ({ s, n: reports.filter((r) => r.status === s).length }))
  const segs = counts.reduce((acc, { s, n }) => {
    const offset = acc.length ? acc[acc.length - 1].nextOffset : 0
    const len = total ? Math.max((n / total) * C - GAP, 1) : 0
    const nextOffset = offset + (total ? (n / total) * C : 0)
    acc.push({ s, n, len, offset, nextOffset })
    return acc
  }, [])

  return (
    <section aria-labelledby="metrics-title" className="bento lift rise p-6 sm:p-8 lg:col-span-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="metrics-title" className="text-2xl">
          Estado de tus reportes
        </h2>
        <p className="text-sm text-muted">Últimos 30 días</p>
      </div>

      <div className="mt-8 grid items-center gap-8 md:grid-cols-[208px_1fr]">
        <div className="relative mx-auto size-52">
          <svg viewBox="0 0 200 200" className="size-full -rotate-90" role="img" aria-label={`${total} reportes en total`}>
            <circle cx="100" cy="100" r={R} fill="none" stroke="var(--line)" strokeWidth="14" />
            {segs.map(({ s, n, len, offset }) =>
              n ? (
                <circle
                  key={s}
                  cx="100"
                  cy="100"
                  r={R}
                  fill="none"
                  stroke={STATUS_META[s].color}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${ready ? len : 0} ${C}`}
                  strokeDashoffset={-(offset + GAP / 2)}
                  style={{
                    opacity: hover && hover !== s ? 0.3 : 1,
                    transition: 'stroke-dasharray 900ms ease-out, opacity 300ms ease-out',
                  }}
                />
              ) : null,
            )}
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <p className="font-display text-6xl leading-none tabular-nums">{total}</p>
            <p className="mt-1 text-sm text-muted">reportes</p>
          </div>
        </div>

        <ul className="space-y-1 md:space-y-1">
          {counts.map(({ s, n }) => {
            const pct = total ? Math.round((n / total) * 100) : 0
            return (
              <li
                key={s}
                onMouseEnter={() => setHover(s)}
                onMouseLeave={() => setHover(null)}
                className="rounded-2xl py-3 transition-colors duration-300 ease-out hover:bg-ink/5 md:px-4"
              >
                {/* Móvil: punto + nombre | barra al 50% | número a la derecha */}
                <div className="flex min-h-11 items-center gap-3 md:hidden">
                  <span className="flex min-w-0 flex-1 items-center gap-3 text-base">
                    <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: STATUS_META[s].color }} />
                    <span className="truncate">{STATUS_PLURAL[s]}</span>
                  </span>
                  <span aria-hidden className="h-1.5 w-1/2 shrink-0 overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full transition-[width] duration-700 ease-out"
                      style={{ width: ready ? `${pct}%` : '0%', background: STATUS_META[s].color }}
                    />
                  </span>
                  <span className="w-6 shrink-0 text-end text-xl font-medium tabular-nums">{n}</span>
                </div>

                <div className="hidden md:block">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-3 text-base">
                      <span aria-hidden className="size-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />
                      {STATUS_PLURAL[s]}
                    </span>
                    <span className="flex items-baseline gap-3 tabular-nums">
                      <span className="text-sm text-muted">{pct}%</span>
                      <span className="w-6 text-end text-xl font-medium">{n}</span>
                    </span>
                  </div>
                  <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                    <div
                      className="h-full rounded-full transition-[width] duration-700 ease-out"
                      style={{ width: ready ? `${pct}%` : '0%', background: STATUS_META[s].color }}
                    />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
