import { CheckCircle2, CircleAlert, LoaderCircle, Pencil } from 'lucide-react'
import { useState } from 'react'
import { FloatingField } from '../componentes/FloatingField'
import { FloatingSelect } from '../componentes/FloatingSelect'
import { CAREER_GROUPS, getInitials, getUserSubtitle, isStudentProfileIncomplete, ROLE_LABEL } from '../data'
import { btnPrimary, btnSecondary, icon } from '../ui'

/** Módulo de perfil del usuario autenticado. */
export function Profile({ user, reports, onUpdateProfile, onLogout }) {
  const isStudent = user?.role === 'user'
  const incomplete = isStudentProfileIncomplete(user)

  const [editing, setEditing] = useState(incomplete)
  const [name, setName] = useState(user?.name ?? '')
  const [matricula, setMatricula] = useState(user?.matricula ?? '')
  const [career, setCareer] = useState(user?.career ?? '')
  const [semester, setSemester] = useState(user?.semester ? String(user.semester) : '')
  const [error, setError] = useState('')
  const [savedMsg, setSavedMsg] = useState('')
  const [saving, setSaving] = useState(false)

  const stats =
    user?.role === 'admin'
      ? [
          { label: 'Total de reportes', n: reports.length },
          { label: 'Por asignar', n: reports.filter((r) => !r.assignee && r.status !== 'resolved').length },
          { label: 'Resueltos', n: reports.filter((r) => r.status === 'resolved').length },
        ]
      : user?.role === 'tech'
        ? [
            { label: 'En tu área', n: reports.length },
            { label: 'Pendientes', n: reports.filter((r) => r.status !== 'resolved').length },
            { label: 'Resueltos', n: reports.filter((r) => r.status === 'resolved').length },
          ]
        : [
            { label: 'Reportes creados', n: reports.length },
            { label: 'En seguimiento', n: reports.filter((r) => r.status !== 'resolved').length },
            { label: 'Resueltos', n: reports.filter((r) => r.status === 'resolved').length },
          ]

  const fields =
    user?.role === 'tech'
      ? [
          ['Nombre completo', user?.name || 'Sin registrar'],
          ['Correo institucional', user?.email || '—'],
          ['Rol', 'Técnico de mantenimiento'],
          ['Especialidad', user?.specialty || 'Sin asignar'],
        ]
      : user?.role === 'admin'
        ? [
            ['Nombre completo', user?.name || 'Sin registrar'],
            ['Correo institucional', user?.email || '—'],
            ['Rol', 'Administrador del campus'],
            ['Permisos', 'Control global y asignación'],
          ]
        : [
            ['Nombre completo', user?.name || 'Pendiente'],
            ['Correo institucional', user?.email || '—'],
            ['Matrícula', user?.matricula || 'Pendiente por completar'],
            ['Carrera', user?.career || 'Pendiente por completar'],
            ['Semestre', user?.semester ? `${user.semester}.º semestre` : 'Pendiente por completar'],
          ]

  const startEdit = () => {
    setName(user?.name ?? '')
    setMatricula(user?.matricula ?? '')
    setCareer(user?.career ?? '')
    setSemester(user?.semester ? String(user.semester) : '')
    setError('')
    setSavedMsg('')
    setEditing(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSavedMsg('')

    if (!name.trim()) {
      setError('Escribe tu nombre completo.')
      document.getElementById('profile-input-name')?.focus()
      return
    }
    if (semester.trim()) {
      const n = Number(semester)
      if (!Number.isInteger(n) || n < 1 || n > 12) {
        setError('El semestre debe ser un número entero entre 1 y 12.')
        document.getElementById('profile-input-semester')?.focus()
        return
      }
    }

    setSaving(true)
    try {
      await onUpdateProfile({
        name: name.trim(),
        matricula: matricula.trim(),
        career: career.trim(),
        semester: semester.trim() ? Number(semester) : null,
      })
      setEditing(false)
      setSavedMsg('Datos guardados correctamente.')
    } catch (err) {
      setError(err.message || 'No se pudieron guardar los cambios.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
      <section aria-labelledby="profile-name" className="bento lift rise flex flex-col items-start gap-6 p-6 sm:p-8 lg:col-span-5">
        <div role="img" aria-label={`Avatar de ${user?.name || 'usuario'}`} className="grid size-24 place-items-center rounded-full bg-surface shadow-[var(--card-shadow)] font-display text-4xl text-accent-ink">
          {getInitials(user?.name)}
        </div>
        <div>
          <h2 id="profile-name" className="text-4xl">{user?.name}</h2>
          <p className="mt-2 text-base text-muted">{getUserSubtitle(user)}</p>
          <p className="mt-4 inline-flex rounded-full bg-accent/15 px-3 py-1 text-sm text-accent-ink">{ROLE_LABEL[user?.role]}</p>
        </div>
        <button type="button" onClick={onLogout} className={`${btnSecondary} mt-auto`}>Cerrar sesión</button>
      </section>

      <div className="grid gap-4 lg:col-span-7">
        <section aria-labelledby="profile-stats" className="bento lift rise p-6 sm:p-8" style={{ '--i': 1 }}>
          <h2 id="profile-stats" className="text-2xl">Tu actividad</h2>
          <dl className="mt-6 grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="font-display text-5xl leading-none font-medium tabular-nums">{s.n}</dd>
                <dt className="mt-2 text-sm text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="profile-data" className="bento lift rise p-6 sm:p-8" style={{ '--i': 2 }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="profile-data" className="text-2xl">Datos personales</h2>
            {isStudent && !editing && (
              <button type="button" onClick={startEdit} className={`${btnSecondary} h-10 px-4 text-sm`}>
                <Pencil {...icon} className="size-4" />
                {incomplete ? 'Completar perfil' : 'Editar datos'}
              </button>
            )}
          </div>

          {isStudent && incomplete && (
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-warn/10 px-4 py-3 text-sm text-warn">
              <CircleAlert {...icon} className="size-4 shrink-0" />
              Completa tu nombre, matrícula, carrera y semestre para terminar tu registro.
            </p>
          )}

          {savedMsg && !editing && (
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-success/10 px-4 py-3 text-sm text-success">
              <CheckCircle2 {...icon} className="size-4 shrink-0" />
              {savedMsg}
            </p>
          )}

          {isStudent && editing ? (
            <form onSubmit={handleSave} noValidate className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FloatingField id="profile-input-name" label="Nombre completo" value={name} onChange={setName} />
                <FloatingField id="profile-input-matricula" label="Matrícula" value={matricula} onChange={setMatricula} />
                <FloatingSelect
                  id="profile-input-career"
                  label="Carrera"
                  value={career}
                  groups={CAREER_GROUPS}
                  onChange={setCareer}
                />
                <FloatingField
                  id="profile-input-semester"
                  label="Semestre (1 - 12)"
                  value={semester}
                  onChange={setSemester}
                  inputMode="numeric"
                />
              </div>

              {error && (
                <p role="alert" className="flex items-center gap-2 text-sm text-danger">
                  <CircleAlert {...icon} className="size-4 shrink-0" />
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                {!incomplete && (
                  <button type="button" disabled={saving} onClick={() => setEditing(false)} className={`${btnSecondary} h-10 px-5 text-sm`}>
                    Cancelar
                  </button>
                )}
                <button type="submit" disabled={saving} className={`${btnPrimary} h-10 px-5 text-sm`}>
                  {saving && <LoaderCircle {...icon} className="size-4 animate-spin" />}
                  {saving ? 'Guardando…' : 'Guardar perfil'}
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {fields.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="mt-1 text-base break-words">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
    </div>
  )
}
