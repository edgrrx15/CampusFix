import {
  CirclePlus,
  ClipboardList,
  History,
  House,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import logoImg from '../assets/logo.png'
import { icon } from '../ui'

function NavItem({ label, Icon, to, end, expanded }) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      className={({ isActive }) =>
        `lift group relative flex size-11 shrink-0 items-center justify-center rounded-full active:scale-[0.96] ${
          expanded ? 'lg:h-12 lg:w-full lg:justify-start lg:gap-3 lg:rounded-xl lg:px-4' : 'lg:size-12'
        } ${isActive ? 'bg-accent/20 text-accent-ink' : 'text-muted hover:text-ink'}`
      }
    >
      <Icon {...icon} className="size-6 shrink-0" />
      {expanded ? (
        <span aria-hidden className="hidden text-base whitespace-nowrap lg:inline">
          {label}
        </span>
      ) : (
        <span
          aria-hidden
          className="pointer-events-none absolute start-full ms-4 hidden rounded-lg bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-canvas opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
        >
          {label}
        </span>
      )}
    </NavLink>
  )
}

function ActionItem({ label, Icon, active, onClick, expanded }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`lift group relative flex size-11 shrink-0 items-center justify-center rounded-full active:scale-[0.96] ${
        expanded ? 'lg:h-12 lg:w-full lg:justify-start lg:gap-3 lg:rounded-xl lg:px-4' : 'lg:size-12'
      } ${active ? 'bg-accent/20 text-accent-ink' : 'text-muted hover:text-ink'}`}
    >
      <Icon {...icon} className="size-6 shrink-0" />
      {expanded ? (
        <span aria-hidden className="hidden text-base whitespace-nowrap lg:inline">
          {label}
        </span>
      ) : (
        <span
          aria-hidden
          className="pointer-events-none absolute start-full ms-4 hidden rounded-lg bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-canvas opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
        >
          {label}
        </span>
      )}
    </button>
  )
}

/**
 * Escritorio: barra flotante vertical, compacta o expandida (etiquetas).
 * Móvil: cápsula inferior de 85% del ancho, 64px de alto, centrada.
 */
export function Sidebar({ reportOpen, onReport, onLogout }) {
  const [expanded, setExpanded] = useState(false)
  const p = { expanded }
  const row = `flex h-12 items-center ${expanded ? 'gap-3 px-4' : 'justify-center'}`
  return (
    <aside
      className={`fixed inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-30 mx-auto w-[85%] max-w-[480px] lg:inset-x-auto lg:start-4 lg:top-4 lg:bottom-auto lg:mx-0 lg:max-w-none lg:transition-[width] lg:duration-300 lg:ease-out ${
        expanded ? 'lg:w-[232px]' : 'lg:w-[72px]'
      }`}
    >
      <nav
        aria-label="Principal"
        className={`sidebar flex h-16 items-center justify-between rounded-[32px] px-6 lg:h-[calc(100dvh-32px)] lg:flex-col lg:items-stretch lg:rounded-[36px] lg:py-4 ${
          expanded ? 'lg:px-2' : 'lg:px-3'
        }`}
      >
        <div className="hidden flex-col gap-2 lg:flex">
          <div className={row}>
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white p-1 shadow-[0_2px_8px_rgb(13_17_23/0.14)] ring-1 ring-black/10">
              <img src={logoImg} alt="CampusFix" className="size-full object-contain" />
            </span>
            {expanded && <span className="font-display text-xl whitespace-nowrap">CampusFix</span>}
          </div>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Contraer barra lateral' : 'Expandir barra lateral'}
            className={`${row} rounded-xl text-muted transition-colors duration-150 ease-out hover:text-ink ${expanded ? '' : 'rounded-full'}`}
          >
            {expanded ? <PanelLeftClose {...icon} className="size-6 shrink-0" /> : <PanelLeftOpen {...icon} className="size-6 shrink-0" />}
            {expanded && <span className="text-base">Contraer</span>}
          </button>
        </div>

        <div className="flex w-full items-center justify-between lg:flex-col lg:items-stretch lg:gap-2">
          <NavItem {...p} label="Inicio" Icon={House} to="/" end />
          <ActionItem {...p} label="Reportar incidencia" Icon={CirclePlus} active={reportOpen} onClick={onReport} />
          <NavItem {...p} label="Mis reportes" Icon={ClipboardList} to="/reportes" />
          <NavItem {...p} label="Historial" Icon={History} to="/historial" />
          <NavItem {...p} label="Configuración" Icon={Settings} to="/configuracion" />
        </div>

        <div className="hidden flex-col gap-2 lg:flex">
          <NavItem {...p} label="Mi Perfil" Icon={UserRound} to="/perfil" />
          <ActionItem {...p} label="Cerrar sesión" Icon={LogOut} active={false} onClick={onLogout} />
        </div>
      </nav>
    </aside>
  )
}
