import { Moon, Sun } from 'lucide-react'
import { icon } from '../ui'

/** Interruptor tipo iOS con perilla elástica y cambio de icono suave. */
export function ThemeToggle({ theme, onChange }) {
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Modo oscuro"
      onClick={() => onChange(dark ? 'light' : 'dark')}
      className="ios-switch"
      data-on={dark}
    >
      <span className="ios-knob">
        <Sun {...icon} className={`absolute size-4 transition-all duration-500 ease-out ${dark ? 'scale-50 -rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'}`} />
        <Moon {...icon} className={`absolute size-4 transition-all duration-500 ease-out ${dark ? 'scale-100 rotate-0 opacity-100' : 'scale-50 rotate-90 opacity-0'}`} />
      </span>
    </button>
  )
}
