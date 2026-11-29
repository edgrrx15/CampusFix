import { CircleAlert } from 'lucide-react'
import { icon } from '../ui'

/** Campo con etiqueta flotante: la etiqueta sube 12px y se reduce al enfocar o escribir. */
export function FloatingField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  name,
  autoComplete,
  inputMode,
  error,
  multiline,
  rows = 3,
  trailing,
  autoFocus,
}) {
  const errorId = `${id}-error`
  const shared = {
    id,
    name: name ?? id,
    value,
    placeholder: ' ',
    autoComplete,
    autoFocus,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    onChange: (e) => onChange(e.target.value),
    className: `field-input ${trailing ? 'pe-14' : ''}`,
  }

  return (
    <div>
      <div className="field" data-invalid={error ? 'true' : undefined}>
        {multiline ? (
          <textarea rows={rows} {...shared} />
        ) : (
          <input type={type} inputMode={inputMode} {...shared} />
        )}
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        {trailing && <div className="absolute end-2 top-2 z-10">{trailing}</div>}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 flex items-start gap-2 text-sm text-danger">
          <CircleAlert {...icon} className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
