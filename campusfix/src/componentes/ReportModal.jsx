import { Camera, Check, CircleAlert, LoaderCircle, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, PRIORITY_LABEL } from '../data'
import { btnPrimary, btnSecondary, icon } from '../ui'
import { FloatingField } from './FloatingField'
import { Modal } from './Modal'

const MAX_BYTES = 10 * 1024 * 1024

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function Form({ onClose, onSubmit }) {
  const [step, setStep] = useState(1)
  const [category, setCategory] = useState(null)
  const [description, setDescription] = useState('')
  const [building, setBuilding] = useState('')
  const [floor, setFloor] = useState('')
  const [room, setRoom] = useState('')
  const [priority, setPriority] = useState('medium')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const heading = useRef(null)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    heading.current?.focus()
  }, [step])

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const take = (f) => {
    if (!f) return
    if (!f.type.startsWith('image/') || f.size > MAX_BYTES) {
      setErrors((e) => ({ ...e, file: 'Adjunta una imagen JPG, PNG o HEIC de hasta 10 MB.' }))
      return
    }
    setErrors((e) => ({ ...e, file: '' }))
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const clearFile = () => {
    setFile(null)
    setPreview(null)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    take(e.dataTransfer.files[0])
  }

  const next = () => {
    if (!category) {
      setErrors({ category: 'Selecciona una categoría para continuar.' })
      return
    }
    setErrors({})
    setStep(2)
  }

  const send = async () => {
    const nextErrors = {}
    if (!building.trim()) nextErrors.building = 'Indica el edificio donde ocurre la incidencia.'
    if (!room.trim()) nextErrors.room = 'Indica el aula o espacio.'
    setErrors(nextErrors)
    if (nextErrors.building) return document.getElementById('building')?.focus()
    if (nextErrors.room) return document.getElementById('room')?.focus()

    setSubmitting(true)
    try {
      const photoData = file ? await readAsDataUrl(file) : null
      await onSubmit({
        category,
        description: description.trim(),
        building: building.trim(),
        floor: floor.trim(),
        room: room.trim(),
        priority,
        photoData,
      })
    } catch (err) {
      setErrors({ submit: err.message || 'No se pudo enviar el reporte. Intenta de nuevo.' })
      setSubmitting(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        step === 1 ? next() : send()
      }}
      className="p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted tabular-nums">Paso {step} de 2</p>
          <h2 id="report-title" ref={heading} tabIndex={-1} className="mt-1 text-3xl outline-none sm:text-4xl">
            {step === 1 ? '¿Qué está ocurriendo?' : '¿Dónde se encuentra?'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar formulario"
          className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-canvas hover:text-ink"
        >
          <X {...icon} className="size-5" />
        </button>
      </div>

      <div aria-hidden className="mt-6 grid grid-cols-2 gap-2">
        {[1, 2].map((n) => (
          <span key={n} className={`h-1 rounded-full transition-colors duration-300 ease-out ${n <= step ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>

      {step === 1 ? (
        <div className="mt-8">
          <fieldset aria-describedby={errors.category ? 'category-error' : undefined}>
            <legend className="mb-3 text-sm font-medium">Categoría</legend>
            <div className="grid grid-cols-6 gap-3">
              {CATEGORIES.map((c, i) => (
                <label key={c.id} className={`relative ${i < 3 ? 'col-span-6 sm:col-span-2' : 'col-span-6 sm:col-span-3'}`}>
                  <input
                    type="radio"
                    name="category"
                    value={c.id}
                    checked={category === c.id}
                    onChange={() => {
                      setCategory(c.id)
                      setErrors({})
                    }}
                    data-autofocus={i === 0 ? '' : undefined}
                    className="peer sr-only"
                  />
                  <div className="lift flex h-full items-center gap-3 rounded-2xl bg-[var(--soft)] p-4 peer-checked:bg-accent/15 peer-checked:shadow-[0_0_0_2px_var(--accent-light)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] sm:flex-col sm:items-start sm:gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-canvas text-accent-ink">
                      <c.icon {...icon} className="size-5" />
                    </span>
                    <span>
                      <span className="block text-base font-medium">{c.label}</span>
                      <span className="block text-sm text-muted">{c.hint}</span>
                    </span>
                  </div>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute end-3 top-3 grid size-6 scale-[0.25] place-items-center rounded-full bg-accent text-white opacity-0 blur-[4px] transition-[opacity,filter,scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)] peer-checked:scale-100 peer-checked:opacity-100 peer-checked:blur-0"
                  >
                    <Check {...icon} strokeWidth={2} className="size-3.5" />
                  </span>
                </label>
              ))}
            </div>
            {errors.category && (
              <p id="category-error" role="alert" className="mt-3 flex items-center gap-2 text-sm text-danger">
                <CircleAlert {...icon} className="size-4 shrink-0" />
                {errors.category}
              </p>
            )}
          </fieldset>

          <div className="mt-6">
            <FloatingField id="description" label="Describe lo que ocurre (opcional)" value={description} onChange={setDescription} multiline />
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_96px_1fr]">
            <FloatingField id="building" label="Edificio" value={building} onChange={setBuilding} error={errors.building} />
            <FloatingField id="floor" label="Piso" value={floor} onChange={setFloor} inputMode="numeric" />
            <FloatingField id="room" label="Aula" value={room} onChange={setRoom} error={errors.room} />
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-medium">Prioridad</legend>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-canvas p-1">
              {['low', 'medium', 'high'].map((p) => (
                <label key={p} className="relative">
                  <input type="radio" name="priority" value={p} checked={priority === p} onChange={() => setPriority(p)} className="peer sr-only" />
                  <span className="grid h-10 place-items-center rounded-lg text-sm font-medium text-muted transition-[background-color,color] duration-300 ease-out peer-checked:bg-surface peer-checked:text-ink peer-checked:outline peer-checked:outline-1 peer-checked:outline-line peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--focus)]">
                    {PRIORITY_LABEL[p]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <p className="mb-3 text-sm font-medium">Adjuntar fotografía</p>
            {file ? (
              <div className="flex items-center gap-4 rounded-2xl bg-[var(--soft)] p-3">
                {preview && <img src={preview} alt="Vista previa de la fotografía adjunta" className="size-14 rounded-xl object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base" title={file.name}>{file.name}</p>
                  <p className="text-sm text-muted tabular-nums">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button type="button" onClick={clearFile} aria-label="Quitar fotografía" className="grid size-10 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-canvas hover:text-ink">
                  <X {...icon} className="size-5" />
                </button>
              </div>
            ) : (
              <label
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className="relative block"
              >
                <input type="file" accept="image/*" className="peer sr-only" onChange={(e) => take(e.target.files?.[0])} />
                <div
                  className={`flex flex-col items-center gap-3 rounded-2xl bg-[var(--soft)] px-6 py-8 text-center transition-[background-color,border-color] duration-300 ease-out peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] ${
                    dragging ? 'bg-accent/15 shadow-[0_0_0_2px_var(--accent-light)]' : 'hover:bg-[var(--soft-hover)]'
                  }`}
                >
                  <span className="grid size-12 place-items-center rounded-full bg-canvas text-accent-ink">
                    <Camera {...icon} className="size-6" />
                  </span>
                  <p className="text-base">
                    {dragging ? 'Suelta la fotografía aquí' : 'Arrastra una fotografía o '}
                    {!dragging && <span className="text-accent-ink underline underline-offset-4">selecciona un archivo</span>}
                  </p>
                  <p className="text-sm text-muted">JPG, PNG o HEIC · hasta 10 MB</p>
                </div>
              </label>
            )}
            {errors.file && (
              <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-danger">
                <CircleAlert {...icon} className="size-4 shrink-0" />
                {errors.file}
              </p>
            )}
          </div>

          {errors.submit && (
            <p role="alert" className="flex items-center gap-2 text-sm text-danger">
              <CircleAlert {...icon} className="size-4 shrink-0" />
              {errors.submit}
            </p>
          )}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-4">
        <button type="button" disabled={submitting} onClick={step === 1 ? onClose : () => setStep(1)} className={btnSecondary}>
          {step === 1 ? 'Cancelar' : 'Volver'}
        </button>
        <button type="submit" disabled={submitting} className={btnPrimary}>
          {submitting && <LoaderCircle {...icon} className="size-5 animate-spin" />}
          {step === 1 ? 'Continuar' : submitting ? 'Enviando…' : 'Enviar reporte'}
        </button>
      </div>
    </form>
  )
}

export function ReportModal({ open, onClose, onSubmit, returnFocus }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="report-title" returnFocus={returnFocus}>
      <Form onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  )
}
