import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { icon } from '../ui'

/**
 * Selector personalizado con etiqueta flotante, menú cristalino redondeado
 * y animación suave acorde al sistema visual de CampusFix.
 */
export function FloatingSelect({ id, label, value, groups, onChange }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const trigger = useRef(null)
  const menu = useRef(null)

  const allOptions = groups.flatMap((g) => g.options)
  const selectedOption = allOptions.find((o) => o.value === value)
  const displayValue = selectedOption
    ? value.includes('(TecNM Virtual)')
      ? `${selectedOption.label} (TecNM Virtual)`
      : selectedOption.label
    : value || ''

  const close = (restore = false) => {
    setOpen(false)
    if (restore) trigger.current?.focus()
  }

  useLayoutEffect(() => {
    if (!open || !trigger.current || !menu.current) return
    const r = trigger.current.getBoundingClientRect()
    const menuWidth = Math.max(r.width, 320)
    const maxW = Math.min(menuWidth, window.innerWidth - 24)
    const spaceBelow = window.innerHeight - r.bottom - 16
    const spaceAbove = r.top - 16
    const openBelow = spaceBelow >= 220 || spaceBelow >= spaceAbove
    const maxHeight = Math.min(340, Math.max(180, openBelow ? spaceBelow : spaceAbove))

    const h = Math.min(menu.current.scrollHeight, maxHeight)
    const top = openBelow ? r.bottom + 8 : Math.max(12, r.top - 8 - h)
    const left = Math.max(12, Math.min(r.left, window.innerWidth - maxW - 12))

    setPos({ top, left, width: maxW, maxHeight })

    const items = menu.current.querySelectorAll('[role="option"]')
    const checked = Array.from(items).find((el) => el.getAttribute('aria-selected') === 'true')
    if (checked) {
      checked.scrollIntoView({ block: 'nearest' })
      checked.focus()
    } else {
      items[0]?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const down = (e) => {
      const t = e.target
      if (!menu.current?.contains(t) && !trigger.current?.contains(t)) close()
    }
    const onResize = () => close()
    const onScroll = (e) => {
      if (menu.current?.contains(e.target)) return
      close()
    }
    document.addEventListener('mousedown', down)
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', down)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const onKey = (e) => {
    const items = Array.from(menu.current?.querySelectorAll('[role="option"]') ?? [])
    const i = items.indexOf(document.activeElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    } else if (e.key === 'Tab') {
      close()
    } else if (e.key === 'ArrowDown') {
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

  const lifted = open || Boolean(displayValue)

  return (
    <div
      className="field"
      style={
        open
          ? {
              background: 'var(--surface)',
              boxShadow: '0 0 0 2px var(--accent-light), 0 8px 24px -8px color-mix(in oklab, var(--accent-light) 45%, transparent)',
            }
          : undefined
      }
    >
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setPos(null)
          setOpen((o) => !o)
        }}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') && !open) {
            e.preventDefault()
            setPos(null)
            setOpen(true)
          }
        }}
        className="field-input flex items-center justify-between gap-2 pe-10 text-start"
      >
        <span className={`block truncate ${displayValue ? 'text-ink' : 'text-transparent'}`}>
          {displayValue || label}
        </span>
      </button>

      <label
        htmlFor={id}
        className="field-label"
        style={
          lifted
            ? {
                transform: 'translateY(calc(-50% - 12px)) scale(0.78)',
                color: 'var(--accent-ink)',
              }
            : undefined
        }
      >
        {label}
      </label>

      <ChevronDown
        {...icon}
        className={`pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted transition-transform duration-300 ease-out ${
          open ? 'rotate-180 text-accent-ink' : ''
        }`}
      />

      {open &&
        createPortal(
          <div
            ref={menu}
            role="listbox"
            aria-label={label}
            onKeyDown={onKey}
            className="glass-menu glass-scroll fixed z-[60] overflow-y-auto overscroll-contain border border-line p-2 pe-1.5"
            style={{
              top: pos?.top ?? 0,
              left: pos?.left ?? 0,
              width: pos?.width ?? 320,
              maxHeight: pos?.maxHeight ?? 320,
              visibility: pos ? 'visible' : 'hidden',
            }}
          >
            {groups.map((group, gi) => (
              <div key={group.label} className={gi > 0 ? 'mt-2 border-t border-line pt-2' : ''}>
                <p className="px-3 py-1.5 text-xs font-medium tracking-wide text-muted uppercase">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.options.map((opt) => {
                    const selected = opt.value === value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onChange(opt.value)
                          close(true)
                        }}
                        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm transition-colors duration-150 ease-out ${
                          selected
                            ? 'bg-accent/15 font-medium text-accent-ink'
                            : 'text-ink hover:bg-ink/10 focus-visible:bg-ink/10'
                        }`}
                      >
                        <span className="min-w-0 truncate">{opt.label}</span>
                        {selected && <Check {...icon} className="size-4 shrink-0 text-accent-ink" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
