import { CircleAlert, Clock, Eye, EyeOff, LoaderCircle, TrendingUp } from 'lucide-react'
import { useRef, useState } from 'react'
import logoImg from '../assets/logo.png'
import { FloatingField } from '../componentes/FloatingField'
import { ThemeToggle } from '../componentes/ThemeToggle'
import { PHOTOS } from '../data'
import { btnPrimary, icon } from '../ui'

export function BrandMark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="grid size-11 place-items-center rounded-2xl bg-white p-1.5 shadow-[0_8px_20px_-6px_rgb(13_17_23/0.25)] ring-1 ring-black/10">
        <img src={logoImg} alt="Logo CampusFix" className="size-full object-contain" />
      </span>
      <span className="font-display text-2xl">CampusFix</span>
    </span>
  )
}

export function Login({ onAuth, theme, onTheme }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const tabs = useRef([])

  const submit = async (e) => {
    e.preventDefault()
    setServerError('')
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Escribe un correo con formato nombre@universidad.edu.'
    if (mode === 'login' && !password) next.password = 'Escribe tu contraseña.'
    if (mode === 'register' && password.length < 8) next.password = 'Elige una contraseña de al menos 8 caracteres.'
    setErrors(next)
    const first = ['email', 'password'].find((k) => next[k])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }

    setLoading(true)
    try {
      await onAuth({
        mode,
        name: name.trim(),
        email: email.trim(),
        password,
        remember,
      })
    } catch (err) {
      setServerError(err.message || 'No se pudo iniciar sesión.')
      setLoading(false)
    }
  }

  const switchMode = (m) => {
    setMode(m)
    setErrors({})
    setServerError('')
  }

  const onTabKey = (e, index) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (index + 1) % 2
    switchMode(next === 0 ? 'login' : 'register')
    tabs.current[next]?.focus()
  }

  const isLogin = mode === 'login'

  return (
    <div className="relative grid min-h-dvh gap-4 p-3 lg:grid-cols-[1.15fr_1fr] lg:p-4">
      <div aria-hidden className="ambient" />

      {/* Panel visual */}
      <section aria-label="Resumen del campus" className="rise relative z-10 hidden min-h-[640px] overflow-hidden rounded-[32px] lg:block">
        <img src={PHOTOS.students} alt="Tres estudiantes conversando en el campus" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1117]/85 via-[#0d1117]/10 to-[#0d1117]/20" />

        <div className="absolute start-8 top-8 inline-flex items-center gap-3 rounded-full bg-[#0d1117]/55 py-2 ps-2 pe-5 text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.45)] backdrop-blur-xl ring-1 ring-white/15">
          <span className="grid size-10 place-items-center rounded-full bg-white p-1.5 shadow-sm">
            <img src={logoImg} alt="Logo CampusFix" className="size-full object-contain" />
          </span>
          <span className="font-display text-xl">CampusFix</span>
        </div>

        <div className="float-slow absolute end-8 top-24 w-60 rounded-3xl bg-white/80 p-5 text-[#0d1117] shadow-[0_24px_48px_-16px_rgb(0_0_0/0.4)] backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#586174]">Resueltas esta semana</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#dff1e0] px-2.5 py-0.5 text-xs font-medium text-[#1f5c25]">
              <TrendingUp {...icon} className="size-3.5" />
              +6
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <p className="font-display text-6xl leading-none tabular-nums">94%</p>
            <div aria-hidden className="flex h-12 items-end gap-1">
              {[38, 52, 46, 64, 58, 80, 94].map((h, i) => (
                <span key={i} className={`w-2 rounded-full ${i === 6 ? 'bg-[#1f618d]' : 'bg-[#0d1117]/15'}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>

        <div className="float-slow absolute start-8 top-1/2 flex items-center gap-4 rounded-3xl bg-[#0d1117]/60 p-4 pe-6 text-white backdrop-blur-2xl" style={{ animationDelay: '-3s' }}>
          <span className="grid size-11 place-items-center rounded-full bg-white/15">
            <Clock {...icon} className="size-5" />
          </span>
          <div>
            <p className="font-display text-3xl leading-none tabular-nums">2,4 días</p>
            <p className="mt-1 text-xs text-white/70">Tiempo medio de respuesta</p>
          </div>
        </div>

        <div className="absolute inset-x-8 bottom-8 text-white">
          <p className="max-w-[18ch] font-display text-5xl leading-[1.05]">Un campus que se cuida entre todos.</p>
          <div className="mt-6 flex items-center gap-3 text-sm text-white/80">
            <span className="rounded-full bg-white/15 px-4 py-1.5 backdrop-blur-xl">1 280 reportes atendidos</span>
            <span className="rounded-full bg-white/15 px-4 py-1.5 backdrop-blur-xl">+40 espacios</span>
          </div>
        </div>
      </section>

      {/* Formulario */}
      <main className="relative z-10 flex items-center justify-center px-2 py-16 lg:px-8">
        <div className="absolute end-2 top-2 lg:end-4 lg:top-4">
          <ThemeToggle theme={theme} onChange={onTheme} />
        </div>

        <div className="rise w-full max-w-[420px]">
          <BrandMark className="lg:hidden" />

          <div role="tablist" aria-label="Acceso" className="relative mt-8 grid grid-cols-2 rounded-full bg-[var(--soft)] p-1 lg:mt-0">
            <span
              aria-hidden
              className="absolute inset-y-1 start-1 w-[calc(50%-4px)] rounded-full bg-surface shadow-[0_2px_8px_rgb(0_0_0/0.12)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
              style={{ transform: `translateX(${isLogin ? '0' : '100%'})` }}
            />
            {['login', 'register'].map((m, i) => (
              <button
                key={m}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                role="tab"
                type="button"
                id={`tab-${m}`}
                aria-selected={mode === m}
                aria-controls="auth-panel"
                tabIndex={mode === m ? 0 : -1}
                onClick={() => switchMode(m)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`relative z-10 h-11 rounded-full text-sm font-medium transition-colors duration-300 ease-out ${
                  mode === m ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {m === 'login' ? 'Ingresar' : 'Crear cuenta'}
              </button>
            ))}
          </div>

          <div id="auth-panel" role="tabpanel" aria-labelledby={`tab-${mode}`}>
            <h1 className="mt-10 text-4xl sm:text-5xl">{isLogin ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h1>
            <p className="mt-2 text-base text-muted">
              {isLogin
                ? 'Inicia sesión con tus credenciales para entrar al sistema.'
                : 'Regístrate como estudiante; luego podrás completar tu perfil.'}
            </p>

            <form onSubmit={submit} noValidate className="mt-8 space-y-4">
              {!isLogin && (
                <FloatingField
                  id="name"
                  label="Nombre completo (opcional)"
                  value={name}
                  onChange={setName}
                  autoComplete="name"
                  error={errors.name}
                />
              )}
              <FloatingField
                id="email"
                type="email"
                inputMode="email"
                label="Correo institucional"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                error={errors.email}
              />
              <FloatingField
                id="password"
                type={show ? 'text' : 'password'}
                label="Contraseña"
                value={password}
                onChange={setPassword}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                error={errors.password}
                trailing={
                  <button
                    type="button"
                    aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={show}
                    onClick={() => setShow((s) => !s)}
                    className="grid size-10 place-items-center rounded-lg text-muted transition-colors duration-150 hover:text-ink"
                  >
                    {show ? <EyeOff {...icon} className="size-5" /> : <Eye {...icon} className="size-5" />}
                  </button>
                }
              />

              {isLogin && (
                <div className="flex items-center justify-between gap-4 pt-1 text-sm">
                  <label className="flex min-h-10 items-center gap-3">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="size-4 rounded accent-[var(--accent)]"
                    />
                    Mantener sesión iniciada
                  </label>
                </div>
              )}

              {serverError && (
                <p role="alert" className="flex items-start gap-2 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
                  <CircleAlert {...icon} className="mt-0.5 size-4 shrink-0" />
                  {serverError}
                </p>
              )}

              <button type="submit" disabled={loading} className={`${btnPrimary} mt-2 w-full`}>
                {loading && <LoaderCircle {...icon} className="size-5 animate-spin" />}
                {loading ? (isLogin ? 'Ingresando…' : 'Creando cuenta…') : isLogin ? 'Ingresar' : 'Crear cuenta'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
