import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { verificarRol, verificarToken } from './auth.js'
import { pool } from './db.js'

const router = express.Router()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const UPLOADS_DIR = path.join(__dirname, '../uploads')

const VALID_PRIORITIES = ['low', 'medium', 'high']
const VALID_STATUSES = ['pending', 'review', 'progress', 'resolved']

const CATEGORY_SLUG_ALIAS = {
  electricidad: 'electricidad',
  electrical: 'electricidad',
  computo: 'computo',
  computing: 'computo',
  infraestructura: 'infraestructura',
  infrastructure: 'infraestructura',
  mobiliario: 'mobiliario',
  furniture: 'mobiliario',
  limpieza: 'limpieza',
  cleaning: 'limpieza',
}

const SPECIALTY_TO_SLUG = {
  electricidad: 'electricidad',
  computo: 'computo',
  cómputo: 'computo',
  'cómputo y redes': 'computo',
  infraestructura: 'infraestructura',
  mobiliario: 'mobiliario',
  limpieza: 'limpieza',
}

function specialtySlug(specialty) {
  if (!specialty || typeof specialty !== 'string') return null
  return SPECIALTY_TO_SLUG[specialty.trim().toLowerCase()] ?? null
}

function saveBase64Image(dataUrl, prefix) {
  if (!dataUrl || typeof dataUrl !== 'string') return null
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|heic);base64,([A-Za-z0-9+/=]+)$/i)
  if (!match) return null

  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase()
  const buffer = Buffer.from(match[2], 'base64')
  if (buffer.length > 10 * 1024 * 1024) {
    throw new Error('La imagen supera el límite de 10 MB')
  }

  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
  const filename = `${prefix}-${Date.now()}.${ext}`
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer)
  return `/uploads/${filename}`
}

const REPORT_SELECT = `
  SELECT
    r.id,
    r.titulo AS title,
    r.descripcion AS description,
    e.nombre AS building,
    COALESCE(r.salon, '') AS room,
    r.ubicacion AS location,
    CONCAT_WS(' · ', e.nombre, NULLIF(r.ubicacion, ''), NULLIF(r.salon, '')) AS place,
    c.slug AS category,
    c.nombre AS "categoryName",
    r.prioridad AS priority,
    r.estado AS status,
    r.creado_por AS "createdBy",
    uc.nombre AS "createdByName",
    r.asignado_a AS assignee,
    ut.nombre AS "assigneeName",
    ut.especialidad AS "assigneeSpecialty",
    r.nota_tecnico AS note,
    r.foto_url AS "photoUrl",
    r.creado_en AS "createdAt",
    r.actualizado_en AS "updatedAt",
    r.resuelto_en AS "resolvedAt",
    (r.creado_por = $1) AS mine
  FROM reportes r
  JOIN edificios e ON e.id = r.edificio_id
  JOIN categorias c ON c.id = r.categoria_id
  JOIN usuarios uc ON uc.id = r.creado_por
  LEFT JOIN usuarios ut ON ut.id = r.asignado_a
`

async function getReportById(id, userId) {
  const result = await pool.query(`${REPORT_SELECT} WHERE r.id = $2`, [userId, id])
  return result.rows[0] ?? null
}

router.use(verificarToken)

// ==========================================
// GET /api/reports/meta
// Catálogos de categorías, edificios y técnicos (si es admin)
// ==========================================
router.get('/meta', async (req, res) => {
  try {
    const [categoriesRes, buildingsRes, techsRes] = await Promise.all([
      pool.query('SELECT id, slug, nombre AS name FROM categorias ORDER BY id'),
      pool.query('SELECT id, nombre AS name FROM edificios ORDER BY nombre'),
      req.user.role === 'admin'
        ? pool.query(
            `SELECT id, nombre AS name, especialidad AS specialty
             FROM usuarios
             WHERE rol = 'tech'
             ORDER BY nombre`,
          )
        : Promise.resolve({ rows: [] }),
    ])

    res.json({
      categories: categoriesRes.rows,
      buildings: buildingsRes.rows,
      technicians: techsRes.rows,
    })
  } catch (error) {
    console.error('Error obteniendo catálogos:', error)
    res.status(500).json({ error: 'Error al cargar catálogos' })
  }
})

// ==========================================
// GET /api/reports
// Lista de reportes según rol:
// - user: solo sus reportes
// - tech: solo reportes de su especialidad (sin asignar o asignados a él)
// - admin: todos los reportes
// ==========================================
router.get('/', async (req, res) => {
  try {
    const userRes = await pool.query('SELECT id, rol, especialidad FROM usuarios WHERE id = $1', [req.user.id])
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    const currentUser = userRes.rows[0]
    let result

    if (currentUser.rol === 'admin') {
      result = await pool.query(`${REPORT_SELECT} ORDER BY r.creado_en DESC`, [currentUser.id])
    } else if (currentUser.rol === 'tech') {
      const slug = specialtySlug(currentUser.especialidad)
      if (!slug) {
        return res.json([])
      }
      result = await pool.query(
        `${REPORT_SELECT}
         WHERE c.slug = $2
           AND (r.asignado_a IS NULL OR r.asignado_a = $1)
         ORDER BY r.creado_en DESC`,
        [currentUser.id, slug],
      )
    } else {
      result = await pool.query(
        `${REPORT_SELECT}
         WHERE r.creado_por = $1
         ORDER BY r.creado_en DESC`,
        [currentUser.id],
      )
    }

    res.json(result.rows)
  } catch (error) {
    console.error('Error listando reportes:', error)
    res.status(500).json({ error: 'Error al obtener reportes' })
  }
})

// ==========================================
// POST /api/reports
// Crear un nuevo reporte en PostgreSQL
// ==========================================
router.post('/', async (req, res) => {
  const { category, description, building, floor, room, priority = 'medium', photoData } = req.body

  const slug = typeof category === 'string' ? CATEGORY_SLUG_ALIAS[category.trim().toLowerCase()] : null
  if (!slug) {
    return res.status(400).json({ error: 'Categoría inválida' })
  }

  if (typeof building !== 'string' || !building.trim()) {
    return res.status(400).json({ error: 'Indica el edificio donde ocurre la incidencia' })
  }

  if (typeof room !== 'string' || !room.trim()) {
    return res.status(400).json({ error: 'Indica el aula o espacio' })
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: 'Prioridad inválida' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const catRes = await client.query('SELECT id, nombre FROM categorias WHERE slug = $1', [slug])
    if (catRes.rows.length === 0) {
      await client.query('ROLLBACK')
      return res.status(400).json({ error: 'La categoría no existe en la base de datos' })
    }
    const cat = catRes.rows[0]

    const buildingName = building.trim()
    let edifRes = await client.query('SELECT id FROM edificios WHERE LOWER(nombre) = LOWER($1) LIMIT 1', [buildingName])
    if (edifRes.rows.length === 0) {
      edifRes = await client.query('INSERT INTO edificios (nombre) VALUES ($1) RETURNING id', [buildingName])
    }
    const edificioId = edifRes.rows[0].id

    const cleanDesc = typeof description === 'string' ? description.trim() : ''
    const title = cleanDesc ? (cleanDesc.length > 56 ? `${cleanDesc.slice(0, 55)}…` : cleanDesc) : cat.nombre
    const fullDescription = cleanDesc || `Reporte de ${cat.nombre.toLowerCase()} en ${buildingName}`
    const location = typeof floor === 'string' && floor.trim() ? `Piso ${floor.trim()}` : null

    const insertRes = await client.query(
      `INSERT INTO reportes (
        titulo,
        descripcion,
        edificio_id,
        salon,
        ubicacion,
        categoria_id,
        prioridad,
        estado,
        creado_por
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8)
      RETURNING id`,
      [title, fullDescription, edificioId, room.trim(), location, cat.id, priority, req.user.id],
    )

    const reportId = insertRes.rows[0].id

    if (photoData) {
      const photoUrl = saveBase64Image(photoData, reportId)
      if (photoUrl) {
        await client.query('UPDATE reportes SET foto_url = $1 WHERE id = $2', [photoUrl, reportId])
      }
    }

    await client.query(
      `INSERT INTO historial_reportes (reporte_id, estado_anterior, estado_nuevo, cambiado_por, nota)
       VALUES ($1, NULL, 'pending', $2, 'Reporte creado por el usuario')`,
      [reportId, req.user.id],
    )

    await client.query('COMMIT')

    const created = await getReportById(reportId, req.user.id)
    res.status(201).json(created)
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Error creando reporte:', error)
    res.status(500).json({ error: error.message || 'Error al registrar reporte' })
  } finally {
    client.release()
  }
})

// ==========================================
// PATCH /api/reports/:id/status
// Actualizar estado y diagnóstico (técnico de su especialidad o admin)
// ==========================================
router.patch('/:id/status', verificarRol('tech', 'admin'), async (req, res) => {
  const { id } = req.params
  const { status, note, evidenceData } = req.body

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Estado inválido' })
  }

  const cleanNote = typeof note === 'string' ? note.trim() : ''
  if (status === 'resolved' && !cleanNote) {
    return res.status(400).json({ error: 'Describe la solución aplicada antes de marcar como resuelto' })
  }

  try {
    const existingRes = await pool.query(
      `SELECT r.id, r.estado, r.asignado_a, c.slug AS category_slug
       FROM reportes r
       JOIN categorias c ON c.id = r.categoria_id
       WHERE r.id = $1`,
      [id],
    )

    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: 'Reporte no encontrado' })
    }

    const existing = existingRes.rows[0]

    if (req.user.role === 'tech') {
      const techRes = await pool.query('SELECT especialidad FROM usuarios WHERE id = $1', [req.user.id])
      const techSlug = specialtySlug(techRes.rows[0]?.especialidad)
      if (!techSlug || techSlug !== existing.category_slug) {
        return res.status(403).json({ error: 'Solo puedes gestionar reportes de tu especialidad' })
      }
      if (existing.asignado_a !== null && existing.asignado_a !== req.user.id) {
        return res.status(403).json({ error: 'Este reporte está asignado a otro técnico' })
      }
    }

    let photoUrl = null
    if (evidenceData) {
      photoUrl = saveBase64Image(evidenceData, `${id}-evidencia`)
    }

    const nextAssignee = req.user.role === 'tech' && existing.asignado_a === null ? req.user.id : existing.asignado_a

    await pool.query(
      `UPDATE reportes
       SET estado = $1,
           nota_tecnico = $2,
           asignado_a = $3,
           foto_url = COALESCE($4, foto_url),
           actualizado_en = NOW(),
           resuelto_en = CASE WHEN $1 = 'resolved' THEN NOW() ELSE NULL END
       WHERE id = $5`,
      [status, cleanNote || null, nextAssignee, photoUrl, id],
    )

    await pool.query(
      `INSERT INTO historial_reportes (reporte_id, estado_anterior, estado_nuevo, cambiado_por, nota)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, existing.estado, status, req.user.id, cleanNote || null],
    )

    const updated = await getReportById(id, req.user.id)
    res.json(updated)
  } catch (error) {
    console.error('Error actualizando estado:', error)
    res.status(500).json({ error: 'Error al actualizar el reporte' })
  }
})

// ==========================================
// PATCH /api/reports/:id/priority
// Cambiar prioridad (solo admin)
// ==========================================
router.patch('/:id/priority', verificarRol('admin'), async (req, res) => {
  const { id } = req.params
  const { priority } = req.body

  if (!VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: 'Prioridad inválida' })
  }

  try {
    const result = await pool.query(
      `UPDATE reportes
       SET prioridad = $1, actualizado_en = NOW()
       WHERE id = $2
       RETURNING id`,
      [priority, id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reporte no encontrado' })
    }

    const updated = await getReportById(id, req.user.id)
    res.json(updated)
  } catch (error) {
    console.error('Error actualizando prioridad:', error)
    res.status(500).json({ error: 'Error al actualizar la prioridad' })
  }
})

// ==========================================
// PATCH /api/reports/:id/assign
// Asignar técnico (solo admin)
// ==========================================
router.patch('/:id/assign', verificarRol('admin'), async (req, res) => {
  const { id } = req.params
  const { assignee } = req.body
  const assigneeId = assignee == null ? null : Number(assignee)

  if (assigneeId !== null && !Number.isInteger(assigneeId)) {
    return res.status(400).json({ error: 'Técnico inválido' })
  }

  try {
    if (assigneeId !== null) {
      const techRes = await pool.query("SELECT id FROM usuarios WHERE id = $1 AND rol = 'tech'", [assigneeId])
      if (techRes.rows.length === 0) {
        return res.status(404).json({ error: 'Técnico no encontrado' })
      }
    }

    const result = await pool.query(
      `UPDATE reportes
       SET asignado_a = $1, actualizado_en = NOW()
       WHERE id = $2
       RETURNING id`,
      [assigneeId, id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reporte no encontrado' })
    }

    const updated = await getReportById(id, req.user.id)
    res.json(updated)
  } catch (error) {
    console.error('Error asignando técnico:', error)
    res.status(500).json({ error: 'Error al asignar técnico' })
  }
})

export default router
