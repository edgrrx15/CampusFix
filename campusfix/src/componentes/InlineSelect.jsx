import { Check } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { icon } from '../ui'

/**
 * Menú desplegable en línea. Se renderiza en un portal con posición fija para que
 * no lo recorte el contenedor con scroll de la tabla.
 */
export function InlineSelect({ value, options, onChange, ariaLabel, triggerClassName = '', children }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const trigger = useRef(null)
  const menu = useRef(null)

  const close = (restore = false) => {
    setOpen(false)
    if (restore) trigger.current?.focus()
  }

  useLayoutEffect(() => {
    if (!open || !trigger.current || !menu.current) return
    const r = trigger.current.getBoundingClientRect()
    const h = menu.current.offsetHeight
    const w = menu.current.offsetWidth
    const below = r.bottom + 8 + h <= window.innerHeight - 8
    setPos({
      top: below ? r.bottom + 8 : Math.max(8, r.top - 8 - h),
      left: Math.max(8, Math.min(r.left, window.innerWidth - w - 8)),
    })
    const items = menu.current.querySelectorAll('[role^="menuitem"]')
    const checked = Array.from(items).find((i) => i.getAttribute('aria-checked') === 'true')
    ;(checked ?? items[0])?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const down = (e) => {
      const t = e.target
      if (!menu.current?.contains(t) && !trigger.current?.contains(t)) close()
    }
    const away = () => close()
    document.addEventListener('mousedown', down)
    window.addEventListener('resize', away)
    window.addEventListener('scroll', away, true)
    return () => {
      document.removeEventListener('mousedown', down)
      window.removeEventListener('resize', away)
      window.removeEventListener('scroll', away, true)
    }
  }, [open])

  const onKey = (e) => {
    const items = Array.from(menu.current?.querySelectorAll('[role^="menuitem"]') ?? [])
    const i = items.indexOf(document.activeElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    } else if (e.key === 'Tab') close()
    else if (e.key === 'ArrowDown') {
      e.preventDefault()
      items[(i + 1) % items.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      items[(i - 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      items[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      items[items.length - 1]?.focus()
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setPos(null)
          setOpen((o) => !o)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            setPos(null)
            setOpen(true)
          }
        }}
        className={triggerClassName}
      >
        {children}
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            aria-label={ariaLabel}
            onKeyDown={onKey}
            className="glass-menu fixed z-[60] min-w-60 p-2"
            style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden' }}
          >
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                role="menuitemradio"
                aria-checked={o.value === value}
                onClick={() => {
                  if (o.value !== value) onChange(o.value)
                  close(true)
                }}
                className="flex min-h-11 w-full items-center justify-between gap-4 rounded-xl px-3 py-2 text-start text-base transition-colors duration-150 ease-out hover:bg-ink/10 focus-visible:bg-ink/10"
              >
                <span className="min-w-0">
                  <span className="block">{o.label}</span>
                  {o.hint && <span className="block text-sm text-muted">{o.hint}</span>}
                </span>
                {o.value === value && <Check {...icon} className="size-4 shrink-0 text-accent-ink" />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
