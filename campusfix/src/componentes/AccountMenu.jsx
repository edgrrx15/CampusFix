import { ChevronDown, LogOut, Settings, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getInitials, getUserSubtitle, ROLE_LABEL } from '../data'
import { icon } from '../ui'

function Row({ icon: Icon, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start text-base transition-colors duration-150 ease-out hover:bg-ink/10 focus-visible:bg-ink/10"
    >
      <Icon {...icon} className="size-5 text-muted" />
      {children}
    </button>
  )
}

/** Avatar del encabezado convertido en menú desplegable de cuenta (sin cambio de rol). */
export function AccountMenu({ user, onProfile, onSettings, onLogout }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)

  useEffect(() => {
    if (!open) return
    const down = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', down)
    return () => document.removeEventListener('mousedown', down)
  }, [open])

  const pick = (fn) => () => {
    setOpen(false)
    fn()
  }

  const initials = getInitials(user?.name)
  const subtitle = getUserSubtitle(user)
  const roleLabel = ROLE_LABEL[user?.role] ?? 'Estudiante'

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={`Menú de cuenta de ${user?.name || 'usuario'}`}
        onClick={() => setOpen((o) => !o)}
        className="lift flex items-center gap-3 rounded-full py-1 ps-3 pe-2 md:ps-4"
      >
        <span className="hidden text-end md:block">
          <span className="block text-sm font-medium">{user?.name}</span>
          <span className="block text-xs text-muted">{subtitle}</span>
        </span>
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-surface shadow-[var(--card-shadow)] font-display text-lg text-accent-ink">
          {initials}
        </span>
        <ChevronDown {...icon} className={`size-4 text-muted transition-transform duration-300 ease-out ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div id="account-menu" role="group" aria-label="Cuenta" className="glass-menu absolute end-0 top-full z-40 mt-3 w-[min(320px,calc(100vw-32px))] p-2">
          <div className="px-3 pt-3 pb-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-base font-medium">{user?.name}</p>
              <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-ink">
                {roleLabel}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-muted">{user?.email}</p>
          </div>
          <div className="border-t border-line pt-2">
            <Row icon={UserRound} onClick={pick(onProfile)}>Ver perfil</Row>
            <Row icon={Settings} onClick={pick(onSettings)}>Configuración de cuenta</Row>
            <Row icon={LogOut} onClick={pick(onLogout)}>Cerrar sesión</Row>
          </div>
        </div>
      )}
    </div>
  )
}
