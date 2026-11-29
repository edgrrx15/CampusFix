import { LoaderCircle } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken, setToken } from './api'
import { ManageModal } from './componentes/ManageModal'
import { ReportModal } from './componentes/ReportModal'
import { ReportsTable } from './componentes/ReportsTable'
import { SuccessModal } from './componentes/SuccessModal'
import { ThemeToggle } from './componentes/ThemeToggle'
import { STATUS_META } from './data'
import { AdminHome } from './screens/AdminHome'
import { Dashboard } from './screens/Dashboard'
import { Login } from './screens/Login'
import { Profile } from './screens/Profile'
import { TechHome } from './screens/TechHome'
import { UserHome } from './screens/UserHome'
import { btnSecondary, icon } from './ui'

function initialTheme() {
  const saved = localStorage.getItem('campusfix-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function EmptyState({ title, text, onReport }) {
  return (
    <div className="py-12 text-center">
      <p className="font-display text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-base text-muted">{text}</p>
      <button type="button" onClick={onReport} className={`${btnSecondary} mt-6`}>
        Registrar incidencia
      </button>
    </div>
  )
}

function ReportsSection({ title, items, emptyTitle, emptyText, onReport }) {
  return (
    <section aria-labelledby="list-title" className="bento rise mt-8 p-6 sm:p-8">
      <h2 id="list-title" className="sr-only">{title}</h2>
      {items.length ? (
        <ReportsTable reports={items} labelledBy="list-title" />
      ) : (
        <EmptyState title={emptyTitle} text={emptyText} onReport={onReport} />
      )}
    </section>
  )
}

function SettingsSection({ user, theme, onTheme, notify, onNotify, onLogout }) {
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      <section aria-labelledby="set-theme" className="bento lift rise p-6 sm:p-8">
        <h2 id="set-theme" className="text-2xl">Apariencia</h2>
        <p className="mt-2 text-base text-muted">Elige cómo se ve CampusFix en tu dispositivo.</p>
        <div className="mt-6">
          <ThemeToggle theme={theme} onChange={onTheme} />
        </div>
      </section>
      <section aria-labelledby="set-notify" className="bento lift rise p-6 sm:p-8" style={{ '--i': 1 }}>
        <h2 id="set-notify" className="text-2xl">Avisos</h2>
        <div className="mt-6 flex items-center justify-between gap-6">
          <p id="notify-label" className="text-base">Avisarme cuando cambie el estado de un reporte</p>
          <button
            type="button"
            role="switch"
            aria-checked={notify}
            aria-labelledby="notify-label"
            onClick={onNotify}
            className="ios-switch"
            data-on={notify}
          >
            <span className="ios-knob" />
          </button>
        </div>
      </section>
      <section aria-labelledby="set-session" className="bento lift rise p-6 sm:p-8 lg:col-span-2" style={{ '--i': 2 }}>
        <h2 id="set-session" className="text-2xl">Sesión</h2>
        <p className="mt-2 text-base text-muted">Sesión iniciada como {user?.email}.</p>
        <button type="button" onClick={onLogout} className={`${btnSecondary} mt-6`}>Cerrar sesión</button>
      </section>
    </div>
  )
}

export default function App() {
  const navigate = useNavigate()
  const [theme, setTheme] = useState(initialTheme)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [reports, setReports] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [reportOpen, setReportOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [success, setSuccess] = useState({ title: '', text: '' })
  const [managed, setManaged] = useState(null)
  const [manageOpen, setManageOpen] = useState(false)
  const [notify, setNotify] = useState(true)
  const trigger = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('campusfix-theme', theme)
  }, [theme])

  const loadWorkspaceData = useCallback(async () => {
    const [reportsList, meta] = await Promise.all([api.getReports(), api.getMeta()])
    setReports(reportsList)
    setTechnicians(meta.technicians ?? [])
  }, [])

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      if (!getToken()) {
        if (active) setAuthReady(true)
        return
      }
      try {
        const me = await api.me()
        if (!active) return
        setUser(me)
        await loadWorkspaceData()
      } catch {
        clearToken()
        if (active) {
          setUser(null)
          setReports([])
          setTechnicians([])
        }
      } finally {
        if (active) setAuthReady(true)
      }
    }
    restoreSession()
    return () => {
      active = false
    }
  }, [loadWorkspaceData])

  const handleAuth = async ({ mode, name, email, password, remember }) => {
    const res =
      mode === 'register'
        ? await api.register({ name, email, password })
        : await api.login({ email, password })

    setToken(res.token, remember)
    setUser(res.user)
    await loadWorkspaceData()
    navigate(res.user.role === 'user' && (!res.user.matricula || !res.user.career || !res.user.semester) ? '/perfil' : '/')
  }

  const handleLogout = () => {
    clearToken()
    setUser(null)
    setReports([])
    setTechnicians([])
    navigate('/login')
  }

  const handleUpdateProfile = async (payload) => {
    const res = await api.updateProfile(payload)
    setUser(res.user)
  }

  const openReport = () => {
    trigger.current = document.activeElement
    setReportOpen(true)
  }

  const submitReport = async (r) => {
    const created = await api.createReport(r)
    setReports((prev) => [created, ...prev])
    setSuccess({ title: 'Reporte enviado', text: `Tu incidencia ${created.id} quedó registrada. Te avisaremos cuando cambie de estado.` })
    setReportOpen(false)
    setSuccessOpen(true)
  }

  const openManage = (r) => {
    trigger.current = document.activeElement
    setManaged(r)
    setManageOpen(true)
  }

  const saveManage = async (id, patch) => {
    const updated = await api.updateReportStatus(id, patch)
    setReports((prev) => prev.map((r) => (r.id === id ? updated : r)))
    setSuccess({
      title: 'Usuario notificado',
      text: `El reporte ${id} ahora está en estado "${STATUS_META[patch.status].label}". Enviamos tu respuesta a quien lo registró.`,
    })
    setManageOpen(false)
    setSuccessOpen(true)
  }

  const handlePriority = async (id, priority) => {
    const updated = await api.updateReportPriority(id, priority)
    setReports((prev) => prev.map((r) => (r.id === id ? updated : r)))
  }

  const handleAssign = async (id, assignee) => {
    const updated = await api.assignReport(id, assignee)
    setReports((prev) => prev.map((r) => (r.id === id ? updated : r)))
  }

  if (!authReady) {
    return (
      <div className="relative grid min-h-dvh place-items-center">
        <div aria-hidden className="ambient" />
        <div className="relative z-10 flex items-center gap-3 text-muted">
          <LoaderCircle {...icon} className="size-6 animate-spin text-accent-ink" />
          <span>Cargando CampusFix…</span>
        </div>
      </div>
    )
  }

  const signedIn = Boolean(user)
  const sortedReports = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const active = sortedReports.filter((r) => r.status !== 'resolved')
  const resolved = sortedReports.filter((r) => r.status === 'resolved')

  const homeElement =
    user?.role === 'tech' ? (
      <TechHome user={user} reports={reports} onManage={openManage} />
    ) : user?.role === 'admin' ? (
      <AdminHome
        reports={reports}
        technicians={technicians}
        onPriority={handlePriority}
        onAssign={handleAssign}
        onManage={openManage}
      />
    ) : (
      <UserHome reports={reports} onReport={openReport} />
    )

  return (
    <>
      <div inert={reportOpen || successOpen || manageOpen}>
        <Routes>
          <Route
            path="/login"
            element={signedIn ? <Navigate to="/" replace /> : <Login onAuth={handleAuth} theme={theme} onTheme={setTheme} />}
          />
          <Route
            element={
              signedIn ? (
                <Dashboard
                  user={user}
                  reports={reports}
                  theme={theme}
                  reportOpen={reportOpen}
                  onTheme={setTheme}
                  onReport={openReport}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          >
            <Route index element={homeElement} />
            <Route
              path="/reportes"
              element={
                <ReportsSection
                  title="Mis reportes"
                  items={active}
                  emptyTitle="No hay reportes activos"
                  emptyText="Cuando registres o tengas una incidencia en curso, aparecerá aquí."
                  onReport={openReport}
                />
              }
            />
            <Route
              path="/historial"
              element={
                <ReportsSection
                  title="Historial"
                  items={resolved}
                  emptyTitle="Aún no hay incidencias resueltas"
                  emptyText="Las incidencias aparecerán aquí cuando el equipo las resuelva."
                  onReport={openReport}
                />
              }
            />
            <Route
              path="/configuracion"
              element={
                <SettingsSection
                  user={user}
                  theme={theme}
                  onTheme={setTheme}
                  notify={notify}
                  onNotify={() => setNotify((n) => !n)}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/perfil"
              element={<Profile key={user?.id} user={user} reports={reports} onUpdateProfile={handleUpdateProfile} onLogout={handleLogout} />}
            />
          </Route>
          <Route path="*" element={<Navigate to={signedIn ? '/' : '/login'} replace />} />
        </Routes>
      </div>
      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} onSubmit={submitReport} returnFocus={trigger} />
      <ManageModal open={manageOpen} report={managed} onClose={() => setManageOpen(false)} onSave={saveManage} returnFocus={trigger} />
      <SuccessModal open={successOpen} title={success.title} text={success.text} onClose={() => setSuccessOpen(false)} returnFocus={trigger} />
    </>
  )
}
