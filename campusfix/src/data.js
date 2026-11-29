import {
  Armchair,
  Building2,
  Monitor,
  SprayCan,
  Zap,
} from 'lucide-react'

export const ROLE_LABEL = {
  user: 'Estudiante',
  tech: 'Técnico',
  admin: 'Administrador',
}

export const CAREER_GROUPS = [
  {
    label: 'Licenciaturas',
    options: [
      { value: 'Arquitectura', label: 'Arquitectura' },
      { value: 'Contador Público', label: 'Contador Público' },
      { value: 'Licenciatura en Administración', label: 'Licenciatura en Administración' },
    ],
  },
  {
    label: 'Ingenierías',
    options: [
      { value: 'Ingeniería Aeronáutica', label: 'Ingeniería Aeronáutica' },
      { value: 'Ingeniería Ambiental', label: 'Ingeniería Ambiental' },
      { value: 'Ingeniería Biomédica', label: 'Ingeniería Biomédica' },
      { value: 'Ingeniería Bioquímica', label: 'Ingeniería Bioquímica' },
      { value: 'Ingeniería Civil', label: 'Ingeniería Civil' },
      { value: 'Ingeniería en Ciberseguridad', label: 'Ingeniería en Ciberseguridad' },
      { value: 'Ingeniería en Diseño Industrial', label: 'Ingeniería en Diseño Industrial' },
      { value: 'Ingeniería Electrónica', label: 'Ingeniería Electrónica' },
      { value: 'Ingeniería Electromecánica', label: 'Ingeniería Electromecánica' },
      { value: 'Ingeniería en Gestión Empresarial', label: 'Ingeniería en Gestión Empresarial' },
      { value: 'Ingeniería Industrial', label: 'Ingeniería Industrial' },
      { value: 'Ingeniería Informática', label: 'Ingeniería Informática' },
      { value: 'Ingeniería en Inteligencia Artificial', label: 'Ingeniería en Inteligencia Artificial' },
      { value: 'Ingeniería en Logística', label: 'Ingeniería en Logística' },
      { value: 'Ingeniería Mecánica', label: 'Ingeniería Mecánica' },
      { value: 'Ingeniería en Nanotecnología', label: 'Ingeniería en Nanotecnología' },
      { value: 'Ingeniería Química', label: 'Ingeniería Química' },
      { value: 'Ingeniería en Sistemas Computacionales', label: 'Ingeniería en Sistemas Computacionales' },
      { value: 'Ingeniería en Tecnologías de la Información y Comunicaciones', label: 'Ingeniería en Tecnologías de la Información y Comunicaciones' },
    ],
  },
  {
    label: 'Programas Virtuales (TecNM Virtual)',
    options: [
      { value: 'Ingeniería en Gestión Empresarial (TecNM Virtual)', label: 'Ingeniería en Gestión Empresarial' },
      { value: 'Ingeniería en Sistemas Computacionales (TecNM Virtual)', label: 'Ingeniería en Sistemas Computacionales' },
      { value: 'Ingeniería Industrial (TecNM Virtual)', label: 'Ingeniería Industrial' },
    ],
  },
]

export const STATUS_ORDER = ['pending', 'review', 'progress', 'resolved']

export const STATUS_META = {
  pending: { label: 'Pendiente', color: 'var(--st-pending)' },
  review: { label: 'En revisión', color: 'var(--st-review)' },
  progress: { label: 'En proceso', color: 'var(--st-progress)' },
  resolved: { label: 'Resuelto', color: 'var(--st-resolved)' },
}

export const STATUS_PLURAL = {
  pending: 'Pendientes',
  review: 'En revisión',
  progress: 'En proceso',
  resolved: 'Resueltos',
}

export const PRIORITY_LABEL = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
}

export const CATEGORIES = [
  { id: 'limpieza', label: 'Limpieza', hint: 'Baños, pasillos, residuos', icon: SprayCan },
  { id: 'mobiliario', label: 'Mobiliario', hint: 'Sillas, mesas, pizarrones', icon: Armchair },
  { id: 'electricidad', label: 'Equipo eléctrico', hint: 'Luces, contactos, clima', icon: Zap },
  { id: 'computo', label: 'Cómputo', hint: 'Equipos, proyector, red', icon: Monitor },
  { id: 'infraestructura', label: 'Infraestructura', hint: 'Puertas, techos, tuberías', icon: Building2 },
]

export const PRIORITY_RANK = { high: 3, medium: 2, low: 1 }

export const byPriority = (a, b) =>
  PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || getDaysAgo(a.createdAt) - getDaysAgo(b.createdAt)

export function getDaysAgo(dateValue) {
  if (!dateValue) return 0
  const created = new Date(dateValue)
  const now = new Date()
  const startCreated = new Date(created.getFullYear(), created.getMonth(), created.getDate())
  const startNow = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((startNow - startCreated) / 86400000))
}

export function formatAgo(daysOrDate) {
  const days = typeof daysOrDate === 'number' ? daysOrDate : getDaysAgo(daysOrDate)
  if (days === 0) return 'Hoy'
  if (days === 1) return 'Ayer'
  const d = new Date()
  d.setDate(d.getDate() - days)
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(d).replace('.', '')
}

export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'CF'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function getFirstName(name) {
  if (!name || typeof name !== 'string') return 'Usuario'
  return name.trim().split(/\s+/)[0] || 'Usuario'
}

export function getUserSubtitle(user) {
  if (!user) return ''
  if (user.role === 'tech') {
    return user.specialty ? `Técnico · ${user.specialty}` : 'Técnico de mantenimiento'
  }
  if (user.role === 'admin') {
    return 'Administrador del campus'
  }
  if (user.career && user.semester) {
    return `${user.career} · ${user.semester}.º semestre`
  }
  if (user.career) return user.career
  if (user.matricula) return `Matrícula ${user.matricula}`
  return 'Estudiante · Completa tu perfil'
}

export function isStudentProfileIncomplete(user) {
  if (!user || user.role !== 'user') return false
  return !user.matricula || !user.career || !user.semester || !user.name
}

const img = (id, w) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const PHOTOS = {
  students: img('photo-1520881363902-a0ff4e722963', 1000),
  building: img('photo-1523274158540-2aa98c15ec26', 900),
}
