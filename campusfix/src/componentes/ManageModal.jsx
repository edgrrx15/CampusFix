import { ArrowRight, CircleAlert, CircleCheck, Clock, Eye, LoaderCircle, Paperclip, Wrench, X } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, STATUS_META, STATUS_ORDER } from '../data'
import { btnPrimary, btnSecondary, icon } from '../ui'
import { FloatingField } from './FloatingField'
import { Modal } from './Modal'

const STATUS_ICON = {
  pending: Clock,
  review: Eye,
  progress: Wrench,
  resolved: CircleCheck,
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/** Modal para cambiar el estado y responder una incidencia (técnico / admin). */
export function ManageModal({ open, report, onClose, onSave, returnFocus }) {
  const [status, setStatus] = useState('pending')
  const [note, setNote] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [prev, setPrev] = useState({ open: false, id: null })

  // Reinicia el formulario cada vez que se abre con un reporte
  if (open && report && (!prev.open || prev.id !== report.id)) {
    setPrev({ open: true, id: report.id })
    setStatus(report.status)
    setNote(report.note ?? '')
    setFile(null)
    setError('')
    setSaving(false)
  } else if (!open && prev.open) {
    setPrev({ open: false, id: null })
  }

  if (!report) return null
  const Cat = CATEGORIES.find((c) => c.id === report.category)?.icon ?? CATEGORIES[0].icon

  const submit = async () => {
    if (status === 'resolved' && !note.trim()) {
      setError('Describe la solución aplicada antes de marcar el reporte como resuelto.')
      document.getElementById('manage-note')?.focus()
      return
    }
    setSaving(true)
    try {
      const evidenceData = file ? await readAsDataUrl(file) : null
      await onSave(report.id, { status, note: note.trim(), evidenceData })
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el reporte.')
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="manage-title"
      returnFocus={returnFocus}
      maxWidth="max-w-[720px]"
      panelClassName="state-glow"
      panelStyle={{ '--state': STATUS_META[status].color }}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="manage-title" className="text-3xl sm:text-4xl">Gestionar reporte {report.id}</h2>
            <p className="mt-3 flex items-center gap-2 text-base text-muted">
              <Cat {...icon} className="size-5 shrink-0" />
              <span className="min-w-0 truncate" title={`${report.title} - ${report.building}`}>
                {report.title} - {report.building}
              </span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar formulario" className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-ink/10 hover:text-ink">
            <X {...icon} className="size-5" />
          </button>
        </div>

        <fieldset className="mt-8">
          <legend className="mb-3 text-sm font-medium">Estado actual</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATUS_ORDER.map((s, i) => {
              const Icon = STATUS_ICON[s]
              return (
                <label key={s} className="relative" style={{ '--c': STATUS_META[s].color }}>
                  <input
                    type="radio"
                    name="status"
                    value={s}
                    checked={status === s}
                    onChange={() => setStatus(s)}
                    data-autofocus={i === 0 ? '' : undefined}
                    className="peer sr-only"
                  />
                  <div className="lift flex h-full flex-col items-center gap-3 rounded-2xl px-3 py-4 text-center text-muted transition-[background-color,border-color,color] duration-300 ease-out peer-checked:shadow-[0_0_0_2px_var(--c)] peer-checked:bg-[color-mix(in_oklab,var(--c)_14%,transparent)] peer-checked:text-[var(--c)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]">
                    <Icon {...icon} className="size-6" />
                    <span className="text-sm font-medium text-ink">{STATUS_META[s].label}</span>
                  </div>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-8">
          <FloatingField
            id="manage-note"
            label="Respuesta oficial o diagnóstico técnico"
            value={note}
            onChange={(v) => {
              setNote(v)
              setError('')
            }}
            multiline
            rows={4}
            error={error}
          />
          <p className="mt-2 text-sm text-muted">Ejemplo: Se cambió la lámpara del proyector y la prueba de imagen fue exitosa.</p>
        </div>

        <div className="mt-6">
          {file ? (
            <div className="inline-flex max-w-full items-center gap-3 rounded-full py-1 ps-4 pe-1">
              <Paperclip {...icon} className="size-4 shrink-0 text-accent-ink" />
              <span className="min-w-0 truncate text-sm" title={file.name}>{file.name}</span>
              <button type="button" onClick={() => setFile(null)} aria-label="Quitar evidencia" className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-ink/10 hover:text-ink">
                <X {...icon} className="size-4" />
              </button>
            </div>
          ) : (
            <label className="relative inline-flex">
              <input type="file" accept="image/*" className="peer sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <span className={`${btnSecondary} rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]`}>
                <Paperclip {...icon} className="size-5" />
                Adjuntar evidencia de solución
              </span>
            </label>
          )}
        </div>

        {error && !error.includes('solución') && (
          <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-danger">
            <CircleAlert {...icon} className="size-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <button type="button" disabled={saving} onClick={onClose} className={btnSecondary}>Cancelar</button>
          <button type="submit" disabled={saving} className={`${btnPrimary} group`}>
            {saving && <LoaderCircle {...icon} className="size-5 animate-spin" />}
            {saving ? 'Guardando…' : 'Guardar y notificar al usuario'}
            {!saving && <ArrowRight {...icon} className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />}
          </button>
        </div>
      </form>
    </Modal>
  )
}
