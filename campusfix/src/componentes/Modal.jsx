import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE =
  'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])'

/**
 * Capa flotante con desenfoque de fondo (20px). Mueve el foco al abrir, lo atrapa,
 * cierra con Escape y devuelve el foco al disparador.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  returnFocus,
  maxWidth = 'max-w-[640px]',
  panelClassName = '',
  panelStyle,
  children,
}) {
  const [prevOpen, setPrevOpen] = useState(open)
  const [exiting, setExiting] = useState(false)
  const panel = useRef(null)
  const mounted = open || exiting

  if (open !== prevOpen) {
    setPrevOpen(open)
    setExiting(!open)
  }

  // Salida breve antes de desmontar
  useEffect(() => {
    if (!exiting) return
    const t = setTimeout(() => setExiting(false), 150)
    return () => clearTimeout(t)
  }, [exiting])

  // Foco inicial y restauración
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const returnTarget = returnFocus?.current
    const el = panel.current
    const target = el?.querySelector('[data-autofocus]') ?? el?.querySelector(FOCUSABLE)
    target?.focus()
    return () => {
      const back = returnTarget ?? previous
      if (back?.isConnected) back.focus()
    }
  }, [open, returnFocus])

  // Bloqueo de scroll del fondo
  useEffect(() => {
    if (!mounted) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mounted])

  if (!mounted) return null

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !panel.current) return
    const items = Array.from(panel.current.querySelectorAll(FOCUSABLE)).filter(
      (n) => n.offsetParent !== null,
    )
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || !panel.current.contains(active))) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && (active === last || !panel.current.contains(active))) {
      e.preventDefault()
      first.focus()
    }
  }

  const state = open ? 'open' : 'closed'

  return createPortal(
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 overscroll-contain"
      data-state={state}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={onKeyDown}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        data-state={state}
        inert={!open}
        style={panelStyle}
        className={`modal-panel bento w-full ${panelClassName} ${maxWidth} max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
