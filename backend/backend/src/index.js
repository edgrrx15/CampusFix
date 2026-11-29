import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import authRoutes from './auth.js'
import { conectarDB, pool } from './db.js'
import reportRoutes from './reports.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// ==========================================
// MIDDLEWARES
// ==========================================

const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origen no permitido por CORS'))
    },
  }),
)

app.use(express.json({ limit: '15mb' }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// ==========================================
// RUTA PRINCIPAL
// ==========================================

app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenido a la API de CampusFix',
    version: '1.0.0',
  })
})

// ==========================================
// VERIFICAR ESTADO DE LA API
// ==========================================

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')

    res.json({
      status: 'ok',
      server: 'Activo',
      database: 'Conectada',
    })
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'Sin conexión',
    })
  }
})

// ==========================================
// RUTAS DE LA API
// ==========================================

app.use('/api/auth', authRoutes)
app.use('/api/reports', reportRoutes)

// ==========================================
// RUTA NO ENCONTRADA
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
  })
})

// ==========================================
// INICIAR SERVIDOR
// ==========================================

async function iniciarServidor() {
  try {
    await conectarDB()

    app.listen(PORT, () => {
      console.log('================================')
      console.log('CampusFix API iniciada')
      console.log(`Servidor: http://localhost:${PORT}`)
      console.log('================================')
    })
  } catch {
    console.error('No se pudo iniciar el servidor')
    process.exit(1)
  }
}

iniciarServidor()
