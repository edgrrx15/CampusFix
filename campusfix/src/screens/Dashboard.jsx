import { Activity, CircleCheck, ClipboardList } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import logoImg from '../assets/logo.png'
import { AccountMenu } from '../componentes/AccountMenu'
import { Sidebar } from '../componentes/Sidebar'
import { ThemeToggle } from '../componentes/ThemeToggle'
import { getFirstName, ROLE_LABEL, STATUS_META, STATUS_ORDER } from '../data'
import { icon } from '../ui'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

/** Cifras grandes y barra segmentada de estados. */
function Overview({ scope, title }) {
  const total = scope.length
  const n = (st) => scope.filter((r) => r.status === st).length
  const kpis = [
    { label: 'Abiertas', value: total - n('resolved'), Icon: ClipboardList },
    { label: 'En proceso', value: n('progress'), Icon: Activity },
    { label: 'Resueltas', value: n('resolved'), Icon: CircleCheck },
  ]
  return (
    <div className="rise mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between" style={{ '--i': 0 }}>
      <div className="min-w-0 flex-1 lg:max-w-[560px]">
        <p className="mb-3 text-sm text-muted">{title}</p>
        <div className="flex h-12 gap-1.5" role="img" aria-label={STATUS_ORDER.map((s) => `${STATUS_META[s].label}: ${n(s)}`).join(', ')}>
          {STATUS_ORDER.map((s) => (
            <div
              key={s}
              className="stat-seg flex min-w-12 items-center rounded-full px-4 text-xs font-medium text-white first:rounded-s-full"
              style={{ flexGrow: Math.max(n(s), 0.4), flexBasis: 0, background: STATUS_META[s].color }}
            >
              {n(s)}
            </div>
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
          {STATUS_ORDER.map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_META[s].color }} />
              {STATUS_META[s].label}
            </li>
          ))}
        </ul>
      </div>
      <dl className="flex gap-8 sm:gap-12">
        {kpis.map(({ label, value, Icon }) => (
          <div key={label}>
            <dd className="font-display text-6xl leading-none font-medium tabular-nums sm:text-7xl">{value}</dd>
            <dt className="mt-2 flex items-center gap-2 text-sm text-muted">
              <span className="grid size-6 place-items-center rounded-full bg-[var(--soft)]">
                <Icon {...icon} className="size-3.5" />
              </span>
              {label}
            </dt>
          </div>
        ))}
      </dl>
    </div>
  )
}

function viewFromPath(pathname) {
  if (pathname === '/reportes') return 'reports'
  if (pathname === '/historial') return 'history'
  if (pathname === '/configuracion') return 'settings'
  if (pathname === '/perfil') return 'profile'
  return 'home'
}

export function Dashboard({ user, reports, theme, reportOpen, onTheme, onReport, onLogout }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const view = viewFromPath(pathname)
  const role = user?.role ?? 'user'

  const active = reports.filter((r) => r.status !== 'resolved')
  const resolved = reports.filter((r) => r.status === 'resolved')
  const unassigned = reports.filter((r) => !r.assignee && r.status !== 'resolved')

  const date = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  const subtitle =
    role === 'admin'
      ? unassigned.length === 1
        ? 'Hay 1 incidencia por asignar.'
        : `Hay ${unassigned.length} incidencias por asignar.`
      : role === 'tech'
        ? active.length === 1
          ? `Tienes 1 incidencia pendiente en ${user?.specialty || 'tu especialidad'}.`
          : `Tienes ${active.length} incidencias pendientes en ${user?.specialty || 'tu especialidad'}.`
        : active.length === 0
          ? 'No tienes reportes activos.'
          : active.length === 1
            ? 'Tienes 1 reporte activo.'
            : `Tienes ${active.length} reportes activos.`

  const titles = {
    reports: { title: role === 'user' ? 'Mis reportes' : 'Reportes activos', sub: active.length ? `${active.length} en seguimiento` : 'Sin reportes en seguimiento' },
    history: { title: 'Historial', sub: `${resolved.length} incidencias resueltas` },
    settings: { title: 'Configuración', sub: 'Apariencia, avisos y sesión' },
    profile: { title: 'Mi perfil', sub: 'Tus datos y tu actividad' },
  }

  return (
    <div className="relative">
      <div aria-hidden className="ambient" />
      <Sidebar reportOpen={reportOpen} onReport={onReport} onLogout={onLogout} />
      <main className="relative z-10 min-h-dvh px-4 pt-6 pb-28 lg:ps-[112px] lg:pe-6 lg:pb-6">
        <div className="mx-auto max-w-[1200px]">
          <header className="relative z-40 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {view === 'home' ? (
                <>
                  <p className="flex items-center gap-3 text-sm text-muted">
                    <span className="grid size-7 place-items-center rounded-lg bg-white p-1 shadow-sm ring-1 ring-black/10 lg:hidden">
                      <img src={logoImg} alt="CampusFix" className="size-full object-contain" />
                    </span>
                    <span className="first-letter:uppercase">{date}</span>
                    {role !== 'user' && <span className="rounded-full bg-accent/15 px-3 py-0.5 text-accent-ink">{ROLE_LABEL[role]}</span>}
                  </p>
                  <h1 className="mt-1 text-4xl sm:text-5xl lg:text-6xl">
                    Hola, <span className="text-muted">{getFirstName(user?.name)}</span>
                  </h1>
                  <p className="mt-2 text-base text-muted">{greeting()}. {subtitle}</p>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <span className="grid size-6 place-items-center rounded-md bg-white p-0.5 shadow-sm ring-1 ring-black/10 lg:hidden">
                      <img src={logoImg} alt="CampusFix" className="size-full object-contain" />
                    </span>
                    CampusFix
                  </p>
                  <h1 className="mt-1 text-2xl sm:text-4xl lg:text-5xl">{titles[view].title}</h1>
                  <p className="mt-2 text-base text-muted">{titles[view].sub}</p>
                </>
              )}
            </div>
            <div className="flex items-center justify-end gap-2 sm:gap-4">
              <ThemeToggle theme={theme} onChange={onTheme} />
              <AccountMenu
                user={user}
                onProfile={() => navigate('/perfil')}
                onSettings={() => navigate('/configuracion')}
                onLogout={onLogout}
              />
            </div>
          </header>

          {view === 'home' && (
            <Overview
              scope={reports}
              title={role === 'user' ? 'Estado de tus reportes' : role === 'tech' ? `Estado en ${user?.specialty || 'tu área'}` : 'Estado global del campus'}
            />
          )}

          <Outlet />
        </div>
      </main>
    </div>
  )
}
