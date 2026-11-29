import 'dotenv/config'
import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { pool } from './db.js'

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error('Falta configurar JWT_SECRET en .env')
}

const USER_PUBLIC_COLUMNS = `
  id,
  nombre AS name,
  correo AS email,
  rol AS role,
  especialidad AS specialty,
  matricula,
  carrera AS career,
  semestre AS semester,
  creado_en AS "createdAt"
`

// ==========================================
// GENERAR TOKEN JWT
// ==========================================
function generarToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '7d', algorithm: 'HS256' },
  )
}

// ==========================================
// MIDDLEWARE: VERIFICAR TOKEN JWT
// ==========================================
export function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Token no proporcionado',
    })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
    })

    req.user = decoded
    next()
  } catch {
    return res.status(401).json({
      error: 'Token inválido o expirado',
    })
  }
}

// ==========================================
// MIDDLEWARE: VERIFICAR ROLES
// ==========================================
export function verificarRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Usuario no autenticado',
      })
    }

    if (!rolesPermitidos.includes(req.user.role)) {
      return res.status(403).json({
        error: 'No tienes permisos para realizar esta acción',
      })
    }

    next()
  }
}

// ==========================================
// POST /api/auth/register
// Registro exclusivo para estudiantes (rol = 'user')
// ==========================================
router.post('/register', async (req, res) => {
  const { name, email, password, matricula, career, semester } = req.body

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string') {
    return res.status(400).json({
      error: 'Faltan campos obligatorios',
    })
  }

  const correo = email.trim().toLowerCase()

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return res.status(400).json({
      error: 'Correo electrónico inválido',
    })
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres y máximo 72 bytes',
    })
  }

  if (name != null && typeof name !== 'string') {
    return res.status(400).json({ error: 'El nombre no es válido' })
  }

  if (matricula != null && typeof matricula !== 'string') {
    return res.status(400).json({ error: 'La matrícula no es válida' })
  }

  if (career != null && typeof career !== 'string') {
    return res.status(400).json({ error: 'La carrera no es válida' })
  }

  const semestreValido = semester == null || semester === '' ? null : Number(semester)
  if (semestreValido !== null && (!Number.isInteger(semestreValido) || semestreValido < 1 || semestreValido > 12)) {
    return res.status(400).json({
      error: 'El semestre debe estar entre 1 y 12',
    })
  }

  const nombreFinal = typeof name === 'string' && name.trim() ? name.trim() : correo.split('@')[0]

  try {
    const existe = await pool.query('SELECT id FROM usuarios WHERE correo = $1', [correo])

    if (existe.rows.length > 0) {
      return res.status(409).json({
        error: 'El correo ya está registrado',
      })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO usuarios (
        nombre,
        correo,
        contrasena_hash,
        rol,
        matricula,
        carrera,
        semestre
      )
      VALUES ($1, $2, $3, 'user', $4, $5, $6)
      RETURNING ${USER_PUBLIC_COLUMNS}`,
      [
        nombreFinal,
        correo,
        passwordHash,
        matricula?.trim() || null,
        career?.trim() || null,
        semestreValido,
      ],
    )

    const user = result.rows[0]
    const token = generarToken(user)

    res.status(201).json({
      token,
      user,
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'El correo ya está registrado',
      })
    }

    console.error('Error en register:', error)

    res.status(500).json({
      error: 'Error al registrar usuario',
    })
  }
})

// ==========================================
// POST /api/auth/login
// Inicio de sesión obligatorio para todos los roles
// ==========================================
router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({
      error: 'Ingresa un correo y contraseña válidos',
    })
  }

  try {
    const result = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [email.trim().toLowerCase()])

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
      })
    }

    const usuarioDB = result.rows[0]

    const valida = await bcrypt.compare(password, usuarioDB.contrasena_hash)

    if (!valida) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
      })
    }

    const user = {
      id: usuarioDB.id,
      name: usuarioDB.nombre,
      email: usuarioDB.correo,
      role: usuarioDB.rol,
      specialty: usuarioDB.especialidad,
      matricula: usuarioDB.matricula,
      career: usuarioDB.carrera,
      semester: usuarioDB.semestre,
      createdAt: usuarioDB.creado_en,
    }

    const token = generarToken(user)

    res.status(200).json({
      token,
      user,
    })
  } catch (error) {
    console.error('Error en login:', error)

    res.status(500).json({
      error: 'Error al iniciar sesión',
    })
  }
})

// ==========================================
// GET /api/auth/me
// Obtener información del usuario conectado
// ==========================================
router.get('/me', verificarToken, async (req, res) => {
  try {
    const result = await pool.query(`SELECT ${USER_PUBLIC_COLUMNS} FROM usuarios WHERE id = $1`, [req.user.id])

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
      })
    }

    res.status(200).json(result.rows[0])
  } catch (error) {
    console.error('Error en perfil:', error)

    res.status(500).json({
      error: 'Error al obtener perfil',
    })
  }
})

// ==========================================
// PATCH /api/auth/profile
// Completar o actualizar datos del perfil del estudiante
// ==========================================
router.patch('/profile', verificarToken, async (req, res) => {
  const { name, matricula, career, semester } = req.body

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'El nombre completo es obligatorio' })
  }

  if (matricula != null && typeof matricula !== 'string') {
    return res.status(400).json({ error: 'La matrícula no es válida' })
  }

  if (career != null && typeof career !== 'string') {
    return res.status(400).json({ error: 'La carrera no es válida' })
  }

  const semestreValido = semester == null || semester === '' ? null : Number(semester)
  if (semestreValido !== null && (!Number.isInteger(semestreValido) || semestreValido < 1 || semestreValido > 12)) {
    return res.status(400).json({ error: 'El semestre debe estar entre 1 y 12' })
  }

  try {
    const currentRes = await pool.query('SELECT rol FROM usuarios WHERE id = $1', [req.user.id])
    if (currentRes.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    const rolActual = currentRes.rows[0].rol

    const result =
      rolActual === 'user'
        ? await pool.query(
            `UPDATE usuarios
             SET nombre = $1, matricula = $2, carrera = $3, semestre = $4
             WHERE id = $5
             RETURNING ${USER_PUBLIC_COLUMNS}`,
            [name.trim(), matricula?.trim() || null, career?.trim() || null, semestreValido, req.user.id],
          )
        : await pool.query(
            `UPDATE usuarios
             SET nombre = $1
             WHERE id = $2
             RETURNING ${USER_PUBLIC_COLUMNS}`,
            [name.trim(), req.user.id],
          )

    res.status(200).json({ user: result.rows[0] })
  } catch (error) {
    console.error('Error actualizando perfil:', error)
    res.status(500).json({ error: 'Error al actualizar perfil' })
  }
})

export default router
